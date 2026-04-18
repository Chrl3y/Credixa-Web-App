# Consolidated AI Strategy for CREDIXA

## Planning Basis

This consolidated strategy now inherits the live-metadata planning rule:

- [LIVE-HELAPLUS-METADATA-BASELINE.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/LIVE-HELAPLUS-METADATA-BASELINE.md)
- [PLANNING-WITH-LIVE-METADATA.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/PLANNING-WITH-LIVE-METADATA.md)

Interpretation rule:

- keep the strategic architecture choices in this document
- derive concrete module, report, route, and permission assumptions from live tenant captures before implementation
- treat older unverified details in the source plans as proposed until refreshed

## 1. Inputs Reviewed
- [AI-INTEGRATION-PLAN.md](c:/Users/charl/CREDIXA/docs/AI-INTEGRATION-PLAN.md)
- [AI-ASSISTANT-DEPLOYMENT-PLAN.md](c:/Users/charl/CREDIXA/docs/AI-ASSISTANT-DEPLOYMENT-PLAN.md)

## 2. What Both Plans Already Agree On
- Primary outcomes:
  - module navigation assistance,
  - report Q&A in natural language,
  - guided setup/help workflows.
- Mandatory controls:
  - tenant isolation,
  - role/permission enforcement,
  - auditability and source-grounded answers.
- Delivery approach:
  - phased rollout from navigation -> retrieval -> report intelligence -> governance.

## 3. Gaps and Conflicts Identified

### 3.1 Architecture Specificity
- `AI-INTEGRATION-PLAN` is strong on business outcomes but high-level on service design.
- `AI-ASSISTANT-DEPLOYMENT-PLAN` is strong on architecture/tooling/security but needs stack-level decisions aligned to this repository.

### 3.2 Backend Implementation Choice
- Deployment plan allowed Node.js or Spring Boot.
- This repo backend is already a large Java/Spring Fineract ecosystem.
- Best fit: implement orchestrator as a Spring Boot service/module to reduce ops complexity and auth integration friction.

### 3.3 "Full Access" Interpretation
- Request is for assistant access across the platform.
- Best interpretation: full **functional coverage** via controlled tools, not unrestricted model access to backend/database.

## 4. Selected Strategy (Recommended)

### 4.1 Service Topology
- Keep existing `frontend` and `fineract`.
- Add new `ai-orchestrator` service in backend stack (Spring Boot).
- Add vector search support (`pgvector`) in existing PostgreSQL estate or managed vector DB.

### 4.2 Access Model
- Frontend sends authenticated request to `ai-orchestrator`.
- Orchestrator resolves tenant + roles from token/session context.
- Every action is performed through approved tools:
  - `NavigationTool`
  - `ModuleInfoTool`
  - `ReportCatalogTool`
  - `ReportRunTool`
  - `KnowledgeTool`

### 4.3 UX Scope
- Toolbar assistant trigger (global).
- Home assistant card (quick prompts).
- Reports page "Ask Assistant" contextual entry point.
- Response includes:
  - concise answer,
  - confidence,
  - citations,
  - actionable links.

### 4.4 Security and Governance
- Deny-by-default tool policy.
- No raw SQL or unrestricted exports.
- Redaction for sensitive prompt/log fields.
- Full audit records:
  - user, tenant, prompt, tools called, entities accessed, outcome, latency.

## 5. Phased Build Plan (Merged)

### Phase 0: Foundation (1-2 weeks)
- Define tool contracts and permission matrix.
- Scaffold Spring Boot `ai-orchestrator`.
- Implement auth/tenant middleware and audit storage schema.
- Build route/module metadata index from Angular routes.

### Phase 1: Navigation and Module Guidance (2-3 weeks)
- Implement `NavigationTool` + `ModuleInfoTool`.
- Add assistant panel to toolbar/home.
- Support route deep-link responses and guided steps.

### Phase 2: Knowledge Retrieval (2-4 weeks)
- Ingest manuals/SOP/module docs into vector index.
- Implement citation-backed retrieval responses.
- Add cache + TTL strategy for common intents.

### Phase 3: Report Q&A MVP (3-4 weeks)
- Implement `ReportCatalogTool` and `ReportRunTool`.
- Extract parameters from natural language with validation.
- Return summaries + report deep links + key KPI extraction.

### Phase 4: Reliability and Scale (ongoing)
- Evaluation suite for navigation/report answer quality.
- Hallucination and policy-violation monitoring.
- Model routing/cost controls and SLO-driven optimization.

## 6. Engineering Decisions Locked
- Use Spring Boot for `ai-orchestrator` in this repo context.
- Use tool-mediated orchestration only.
- Enforce tenant/role checks on every tool call.
- Require citations for knowledge/report answers.
- Feature flag all assistant capabilities:
  - `AI_ASSISTANT_ENABLED`
  - `AI_REPORT_QA_ENABLED`

## 7. Sprint 1 Execution Backlog (Concrete)
- Create `backend/custom/credixa/ai/orchestrator` scaffold.
- Add endpoint: `POST /ai/query`.
- Add `NavigationTool` and `ModuleInfoTool` with permission gate.
- Add `assistant_audit_log` table migration.
- Add toolbar trigger + minimal assistant panel in frontend.
- Add staging-only configuration and observability metrics.

## 8. Acceptance Criteria for First Release
- User can ask navigation/setup questions and receive valid deep links.
- Unauthorized queries return controlled denial responses.
- Every request is logged with tenant/user/tool metadata.
- P95 latency < 4s for non-report prompts in staging.
- No cross-tenant response leakage in integration tests.

## 9. Implementation Status (2026-03-23)
- Completed:
  - scaffolded `backend/custom/credixa/ai/orchestrator`,
  - added `POST /v1/ai/query`,
  - added `NavigationTool` and `ModuleInfoTool` contracts with mock implementations,
  - added tenant/user context resolver from platform security context,
  - added in-memory audit log stub.
- Pending for Sprint 1:
  - persistent audit migration (`assistant_audit_log`),
  - authorization matrix enforcement per tool action,
  - frontend assistant trigger/panel wiring,
  - integration tests with tenant isolation assertions.
