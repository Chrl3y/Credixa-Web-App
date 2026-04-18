#!/usr/bin/env python3
from __future__ import annotations

import argparse
import asyncio
import csv
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import date
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any
from zipfile import ZipFile

from openpyxl import load_workbook


DEFAULT_MATRIX_XLSX = Path("/home/veni-vidi-vici/Desktop/HelaPlus_Access Control_Matrix.xlsx")
DEFAULT_MAPPING_DOCX = Path("/home/veni-vidi-vici/Desktop/HelaPlus_Role_Permission_Mapping.docx")
DEFAULT_GOD_MODE_SERVER = Path("/home/veni-vidi-vici/PROJECT VICI/GOD_MODE/server")
DEFAULT_OUTPUT_DIR = Path(__file__).resolve().parent.parent / "docs" / "generated"

DOCX_NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
MEGA_MATRIX_SHEET = "🔐 Mega Permission Matrix"
ROLE_COUNT_SHEET = "📊 Role Permission Count"


@dataclass
class TargetRole:
    role_id: str
    name: str
    category: str
    status: str
    description: str
    target_permission_count: int
    target_permissions: set[str]
    domain_access_levels: dict[str, str]


def collapse_spaces(value: str) -> str:
    return re.sub(r"\s+", " ", value.replace("\xa0", " ")).strip()


def normalize_permission_code(value: str | None) -> str:
    if value is None:
        return ""
    cleaned = collapse_spaces(str(value)).upper()
    cleaned = cleaned.replace("/", " ")
    cleaned = re.sub(r"[^A-Z0-9]+", "_", cleaned)
    cleaned = re.sub(r"_+", "_", cleaned).strip("_")
    return cleaned


def normalize_role_name(value: str | None) -> str:
    if value is None:
        return ""
    cleaned = collapse_spaces(str(value)).lower()
    cleaned = cleaned.replace("&", " and ")
    cleaned = re.sub(r"\bmgr\b", "manager", cleaned)
    cleaned = re.sub(r"\bops\b", "operations", cleaned)
    cleaned = re.sub(r"\bit\b", "it", cleaned)
    cleaned = re.sub(r"\buser activtn\b", "user activation", cleaned)
    cleaned = re.sub(r"[^a-z0-9]+", "", cleaned)
    return cleaned


def parse_docx_tables(path: Path) -> list[list[list[str]]]:
    with ZipFile(path) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))

    body = root.find("w:body", DOCX_NS)
    if body is None:
        return []

    tables: list[list[list[str]]] = []
    for table in body.findall(".//w:tbl", DOCX_NS):
        rows: list[list[str]] = []
        for row in table.findall("./w:tr", DOCX_NS):
            cells: list[str] = []
            for cell in row.findall("./w:tc", DOCX_NS):
                text = "".join((node.text or "") for node in cell.findall(".//w:t", DOCX_NS))
                cells.append(collapse_spaces(text))
            rows.append(cells)
        tables.append(rows)
    return tables


def load_target_roles(matrix_xlsx: Path, mapping_docx: Path) -> tuple[dict[str, TargetRole], dict[str, Any]]:
    workbook = load_workbook(matrix_xlsx, data_only=True)
    matrix_sheet = workbook[MEGA_MATRIX_SHEET]
    count_sheet = workbook[ROLE_COUNT_SHEET]

    docx_tables = parse_docx_tables(mapping_docx)
    role_summary_rows = docx_tables[1]
    access_legend_rows = docx_tables[2]
    master_access_rows = docx_tables[3]

    role_summary_by_id: dict[str, dict[str, str]] = {}
    for row in role_summary_rows[1:]:
        if len(row) < 5 or not row[0]:
            continue
        role_summary_by_id[row[0]] = {
            "role_id": row[0],
            "name": row[1],
            "category": row[2],
            "status": row[3],
            "description": row[4],
        }

    target_counts: dict[str, int] = {}
    for row in count_sheet.iter_rows(min_row=3, max_row=count_sheet.max_row, values_only=True):
        role_id = row[0]
        if role_id and str(role_id).startswith("R"):
            target_counts[str(role_id)] = int(row[2] or 0)

    role_columns: dict[str, tuple[int, str]] = {}
    for column in range(6, 26):
        header = matrix_sheet.cell(row=3, column=column).value
        if not header:
            continue
        role_id, role_name = str(header).split("\n", 1)
        role_columns[role_id.strip()] = (column, collapse_spaces(role_name))

    domain_access_by_role: dict[str, dict[str, str]] = defaultdict(dict)
    header_row = master_access_rows[0]
    role_ids_in_access_table = [f"R{i:02d}" for i in range(1, 21)]
    for row in master_access_rows[1:]:
        if not row:
            continue
        domain = row[0]
        if not domain:
            continue
        for idx, role_id in enumerate(role_ids_in_access_table, start=1):
            if idx >= len(row):
                continue
            level = collapse_spaces(row[idx])
            if level and level != "—":
                domain_access_by_role[role_id][domain] = level

    permissions_by_role: dict[str, set[str]] = {role_id: set() for role_id in role_columns}
    domain_permission_counts: Counter[str] = Counter()
    checker_codes: set[str] = set()

    for row_idx in range(4, matrix_sheet.max_row + 1):
        raw_code = matrix_sheet.cell(row=row_idx, column=4).value
        if not raw_code:
            continue

        permission_code = normalize_permission_code(str(raw_code))
        domain = collapse_spaces(str(matrix_sheet.cell(row=row_idx, column=1).value or "Unassigned"))
        domain_permission_counts[domain] += 1
        if matrix_sheet.cell(row=row_idx, column=5).value:
            checker_codes.add(permission_code)

        for role_id, (column, _role_name) in role_columns.items():
            marker = matrix_sheet.cell(row=row_idx, column=column).value
            if collapse_spaces(str(marker or "")) == "✓":
                permissions_by_role[role_id].add(permission_code)

    access_legend = [
        {"code": row[0], "label": row[1], "meaning": row[2]}
        for row in access_legend_rows[1:]
        if len(row) >= 3 and row[0]
    ]

    target_roles: dict[str, TargetRole] = {}
    for role_id, (column, fallback_name) in role_columns.items():
        summary = role_summary_by_id.get(role_id, {})
        target_roles[role_id] = TargetRole(
            role_id=role_id,
            name=summary.get("name") or fallback_name,
            category=summary.get("category") or "",
            status=summary.get("status") or "",
            description=summary.get("description") or "",
            target_permission_count=target_counts.get(role_id, len(permissions_by_role.get(role_id, set()))),
            target_permissions=permissions_by_role.get(role_id, set()),
            domain_access_levels=domain_access_by_role.get(role_id, {}),
        )

    source_summary = {
        "access_legend": access_legend,
        "domain_permission_counts": dict(domain_permission_counts.most_common()),
        "checker_permission_count": len(checker_codes),
        "matrix_unique_permission_count": len(
            {code for codes in permissions_by_role.values() for code in codes}
        ),
    }
    return target_roles, source_summary


async def load_live_state(god_mode_server: Path) -> dict[str, Any]:
    sys.path.insert(0, str(god_mode_server))
    from config import load_settings  # type: ignore
    from clients import FineractClient  # type: ignore

    client = FineractClient(load_settings())
    live_roles = await client.get("roles")
    live_permissions = await client.get("permissions")

    normalized_permissions_endpoint: dict[str, dict[str, Any]] = {}
    for permission in live_permissions:
        normalized_permissions_endpoint[normalize_permission_code(permission.get("code"))] = permission

    role_details: list[dict[str, Any]] = []
    role_permission_catalog: dict[str, dict[str, Any]] = {}
    for role in live_roles:
        detail = await client.get(f"roles/{role['id']}/permissions")
        permission_rows = detail.get("permissionUsageData", [])
        for item in permission_rows:
            code = normalize_permission_code(item.get("code"))
            if code:
                role_permission_catalog.setdefault(code, item)
        selected_permissions = {
            normalize_permission_code(item.get("code"))
            for item in permission_rows
            if item.get("selected")
        }
        role_details.append(
            {
                "id": detail.get("id"),
                "name": detail.get("name"),
                "description": detail.get("description"),
                "disabled": bool(detail.get("disabled")),
                "selected_permissions": selected_permissions,
            }
        )

    return {
        "roles": role_details,
        "permissions_endpoint_catalog": normalized_permissions_endpoint,
        "role_permission_catalog": role_permission_catalog,
    }


def best_live_role_match(target_role: TargetRole, live_roles: list[dict[str, Any]]) -> dict[str, Any] | None:
    target_key = normalize_role_name(target_role.name)
    exact = [role for role in live_roles if normalize_role_name(role["name"]) == target_key]
    if exact:
        return exact[0]

    best_role: dict[str, Any] | None = None
    best_score = 0.0
    for role in live_roles:
        score = SequenceMatcher(None, target_key, normalize_role_name(role["name"])).ratio()
        if score > best_score:
            best_score = score
            best_role = role
    if best_score >= 0.88:
        return best_role
    return None


def classify_role_action(
    target_role: TargetRole,
    live_role: dict[str, Any] | None,
    add_codes: set[str],
    remove_codes: set[str],
    unavailable_codes: set[str],
) -> str:
    if live_role is None:
        return "create_role"

    rename_needed = collapse_spaces(live_role["name"]) != collapse_spaces(target_role.name)
    enabled_target = target_role.status.lower() == "enabled"
    status_needed = bool(live_role["disabled"]) == enabled_target

    if rename_needed or status_needed or add_codes or remove_codes or unavailable_codes:
        return "modify_role"
    return "no_change"


def build_markdown_report(
    report_date: str,
    target_roles: dict[str, TargetRole],
    source_summary: dict[str, Any],
    live_state: dict[str, Any],
    comparison_rows: list[dict[str, Any]],
    unmatched_live_roles: list[dict[str, Any]],
    missing_permission_codes: list[str],
    output_files: dict[str, Path],
) -> str:
    matched_count = sum(1 for row in comparison_rows if row["live_role_id"] is not None)
    create_count = sum(1 for row in comparison_rows if row["role_action"] == "create_role")
    modify_count = sum(1 for row in comparison_rows if row["role_action"] == "modify_role")
    no_change_count = sum(1 for row in comparison_rows if row["role_action"] == "no_change")

    top_domain_lines = []
    for domain, count in list(source_summary["domain_permission_counts"].items())[:15]:
        top_domain_lines.append(f"- `{domain}`: `{count}` permission rows")

    role_lines = []
    for row in comparison_rows:
        role_lines.append(
            f"- `{row['role_id']}` `{row['target_role_name']}` | live `{row['live_role_name'] or 'missing'}` | "
            f"action `{row['role_action']}` | target `{row['target_permission_count']}` | "
            f"live `{row['live_permission_count']}` | add `{row['add_count']}` | remove `{row['remove_count']}` | "
            f"unavailable `{row['unavailable_target_count']}`"
        )

    top_missing = "\n".join(f"- `{code}`" for code in missing_permission_codes[:25]) or "- None"
    orphan_lines = "\n".join(
        f"- `{role['name']}` (id `{role['id']}`)" for role in unmatched_live_roles
    ) or "- None"

    execution_order = "\n".join(
        [
            "- Rename role labels first where the target document is more precise than the live tenant name.",
            "- Enable `Self Service User` before permission updates if the target state should be active.",
            "- Apply removals and additions role by role through `PUT /roles/{id}/permissions`.",
            "- Re-check the unavailable matrix codes before execution; those cannot be applied until the tenant exposes them.",
            "- Use `PUT /roles/{id}` for name/description/disabled-state cleanup and `POST /roles` only if a role is actually missing.",
        ]
    )

    return "\n".join(
        [
            f"# HelaPlus Access Control Execution Pack - {report_date}",
            "",
            "## Scope",
            "",
            f"- Source matrix: `{DEFAULT_MATRIX_XLSX.name}`",
            f"- Source mapping: `{DEFAULT_MAPPING_DOCX.name}`",
            "- Comparison basis: target matrix + role mapping document + live HelaPlus roles and permissions",
            "- Preparation only: this pack does not change the live tenant",
            "",
            "## Summary",
            "",
            f"- Target roles in mapping: `{len(target_roles)}`",
            f"- Live roles in HelaPlus: `{len(live_state['roles'])}`",
            f"- Matched target roles to live roles: `{matched_count}`",
            f"- Roles needing creation: `{create_count}`",
            f"- Roles needing modification: `{modify_count}`",
            f"- Roles already aligned: `{no_change_count}`",
            f"- Matrix unique permission codes: `{source_summary['matrix_unique_permission_count']}`",
            f"- Permission codes from `/permissions`: `{len(live_state['permissions_endpoint_catalog'])}`",
            f"- Permission codes from `/roles/{{id}}/permissions`: `{len(live_state['role_permission_catalog'])}`",
            f"- Matrix codes missing from live permission catalog: `{len(missing_permission_codes)}`",
            "",
            "## Matrix Excerpt",
            "",
            f"- Checker-marked permission rows: `{source_summary['checker_permission_count']}`",
            *top_domain_lines,
            "",
            "## Role-by-Role Delta",
            "",
            *role_lines,
            "",
            "## Live Role Cleanup",
            "",
            "- Known naming/status cleanups from the live tenant:",
            "- `Patnerships Manager` should be corrected to `Partnerships Manager`.",
            "- `Collections Officers` should be corrected to `Collections Officer`.",
            "- `Self Service User` is currently disabled live while the mapping marks it `Enabled`.",
            "- `IT SUPPORT`, `Super user`, and `Troubleshooter/Reviewer` should be normalized to the target naming convention if the institution wants clean parity with the mapping document.",
            "",
            "## Missing Matrix Codes In Live Tenant",
            "",
            top_missing,
            "",
            "## Unmatched Live Roles",
            "",
            orphan_lines,
            "",
            "## Execution Order",
            "",
            execution_order,
            "",
            "## Output Files",
            "",
            f"- JSON pack: `{output_files['json'].name}`",
            f"- Role delta CSV: `{output_files['role_csv'].name}`",
            f"- Permission delta CSV: `{output_files['permission_csv'].name}`",
            "",
        ]
    ) + "\n"


async def build_execution_pack(
    matrix_xlsx: Path,
    mapping_docx: Path,
    output_dir: Path,
    god_mode_server: Path,
) -> dict[str, Path]:
    target_roles, source_summary = load_target_roles(matrix_xlsx, mapping_docx)
    live_state = await load_live_state(god_mode_server)

    live_roles = live_state["roles"]
    live_permission_catalog = set(live_state["role_permission_catalog"].keys())
    matched_live_ids: set[int] = set()

    comparison_rows: list[dict[str, Any]] = []
    permission_delta_rows: list[dict[str, Any]] = []
    missing_permission_codes: set[str] = set()

    for role_id in sorted(target_roles):
        target_role = target_roles[role_id]
        live_role = best_live_role_match(target_role, live_roles)
        if live_role:
            matched_live_ids.add(int(live_role["id"]))
            live_permissions = set(live_role["selected_permissions"])
        else:
            live_permissions = set()

        unavailable_target = target_role.target_permissions - live_permission_catalog
        effective_target_permissions = target_role.target_permissions & live_permission_catalog
        add_codes = effective_target_permissions - live_permissions
        remove_codes = live_permissions - effective_target_permissions
        missing_permission_codes.update(unavailable_target)

        role_action = classify_role_action(target_role, live_role, add_codes, remove_codes, unavailable_target)
        comparison_rows.append(
            {
                "role_id": role_id,
                "target_role_name": target_role.name,
                "category": target_role.category,
                "target_status": target_role.status,
                "target_permission_count": target_role.target_permission_count,
                "live_role_id": live_role["id"] if live_role else None,
                "live_role_name": live_role["name"] if live_role else None,
                "live_disabled": live_role["disabled"] if live_role else None,
                "live_permission_count": len(live_permissions),
                "add_count": len(add_codes),
                "remove_count": len(remove_codes),
                "unavailable_target_count": len(unavailable_target),
                "role_action": role_action,
                "target_description": target_role.description,
                "live_description": live_role["description"] if live_role else None,
            }
        )

        for code in sorted(add_codes):
            permission_delta_rows.append(
                {
                    "role_id": role_id,
                    "target_role_name": target_role.name,
                    "live_role_id": live_role["id"] if live_role else None,
                    "delta_action": "add_permission",
                    "permission_code": code,
                }
            )
        for code in sorted(remove_codes):
            permission_delta_rows.append(
                {
                    "role_id": role_id,
                    "target_role_name": target_role.name,
                    "live_role_id": live_role["id"] if live_role else None,
                    "delta_action": "remove_permission",
                    "permission_code": code,
                }
            )
        for code in sorted(unavailable_target):
            permission_delta_rows.append(
                {
                    "role_id": role_id,
                    "target_role_name": target_role.name,
                    "live_role_id": live_role["id"] if live_role else None,
                    "delta_action": "missing_in_live_catalog",
                    "permission_code": code,
                }
            )

    unmatched_live_roles = [role for role in live_roles if int(role["id"]) not in matched_live_ids]
    report_date = str(date.today())

    output_dir.mkdir(parents=True, exist_ok=True)
    json_path = output_dir / f"helaplus-access-control-execution-pack-{report_date}.json"
    role_csv_path = output_dir / f"helaplus-access-control-role-deltas-{report_date}.csv"
    permission_csv_path = output_dir / f"helaplus-access-control-permission-deltas-{report_date}.csv"
    markdown_path = output_dir / f"helaplus-access-control-execution-report-{report_date}.md"

    pack = {
        "generated_on": report_date,
        "sources": {
            "matrix_xlsx": str(matrix_xlsx),
            "mapping_docx": str(mapping_docx),
            "god_mode_server": str(god_mode_server),
        },
        "source_summary": source_summary,
        "target_roles": {
            role_id: {
                "name": role.name,
                "category": role.category,
                "status": role.status,
                "description": role.description,
                "target_permission_count": role.target_permission_count,
                "target_permissions": sorted(role.target_permissions),
                "domain_access_levels": role.domain_access_levels,
            }
            for role_id, role in target_roles.items()
        },
        "live_roles": [
            {
                "id": role["id"],
                "name": role["name"],
                "description": role["description"],
                "disabled": role["disabled"],
                "selected_permission_count": len(role["selected_permissions"]),
                "selected_permissions": sorted(role["selected_permissions"]),
            }
            for role in live_roles
        ],
        "permissions_endpoint_catalog_count": len(live_state["permissions_endpoint_catalog"]),
        "role_permission_catalog_count": len(live_state["role_permission_catalog"]),
        "missing_matrix_permission_codes": sorted(missing_permission_codes),
        "comparison_rows": comparison_rows,
        "permission_delta_rows": permission_delta_rows,
        "unmatched_live_roles": unmatched_live_roles,
        "execution_endpoints": {
            "create_role": {"method": "POST", "path": "/roles"},
            "update_role": {"method": "PUT", "path": "/roles/{roleId}"},
            "role_permissions": {"method": "PUT", "path": "/roles/{roleId}/permissions"},
            "list_permissions": {"method": "GET", "path": "/permissions"},
        },
    }
    json_path.write_text(json.dumps(pack, indent=2), encoding="utf-8")

    with role_csv_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "role_id",
                "target_role_name",
                "category",
                "target_status",
                "target_permission_count",
                "live_role_id",
                "live_role_name",
                "live_disabled",
                "live_permission_count",
                "add_count",
                "remove_count",
                "unavailable_target_count",
                "role_action",
                "target_description",
                "live_description",
            ],
        )
        writer.writeheader()
        writer.writerows(comparison_rows)

    with permission_csv_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=["role_id", "target_role_name", "live_role_id", "delta_action", "permission_code"],
        )
        writer.writeheader()
        writer.writerows(permission_delta_rows)

    markdown = build_markdown_report(
        report_date=report_date,
        target_roles=target_roles,
        source_summary=source_summary,
        live_state=live_state,
        comparison_rows=comparison_rows,
        unmatched_live_roles=unmatched_live_roles,
        missing_permission_codes=sorted(missing_permission_codes),
        output_files={
            "json": json_path,
            "role_csv": role_csv_path,
            "permission_csv": permission_csv_path,
        },
    )
    markdown_path.write_text(markdown, encoding="utf-8")

    return {
        "json": json_path,
        "role_csv": role_csv_path,
        "permission_csv": permission_csv_path,
        "markdown": markdown_path,
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Build a HelaPlus access control execution pack.")
    parser.add_argument("--matrix-xlsx", type=Path, default=DEFAULT_MATRIX_XLSX)
    parser.add_argument("--mapping-docx", type=Path, default=DEFAULT_MAPPING_DOCX)
    parser.add_argument("--god-mode-server", type=Path, default=DEFAULT_GOD_MODE_SERVER)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    outputs = asyncio.run(
        build_execution_pack(
            matrix_xlsx=args.matrix_xlsx,
            mapping_docx=args.mapping_docx,
            output_dir=args.output_dir,
            god_mode_server=args.god_mode_server,
        )
    )
    print(json.dumps({key: str(value) for key, value in outputs.items()}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
