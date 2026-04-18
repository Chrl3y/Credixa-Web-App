import {
  Document, Packer, Paragraph, Table, TableRow, TableCell,
  TextRun, HeadingLevel, AlignmentType, WidthType, BorderStyle,
  ShadingType, TableLayoutType, VerticalAlign, convertInchesToTwip,
  PageBreak, Header, Footer, PageNumber, PageNumberElement
} from "docx";
import { writeFileSync, readFileSync } from "fs";

// ── Load data ─────────────────────────────────────────────────────────────────
const TMPDIR = "C:/Users/charl/AppData/Local/Temp";
const loanProducts   = JSON.parse(readFileSync(`${TMPDIR}/all_loan_products.json`, "utf-8"));
const savingsProds   = JSON.parse(readFileSync(`${TMPDIR}/all_savings_products.json`, "utf-8"));
const glAccounts     = JSON.parse(readFileSync(`${TMPDIR}/gl_all.json`, "utf-8"));
const charges        = JSON.parse(readFileSync(`${TMPDIR}/charges_full.json`, "utf-8"));

// ── Color palette ─────────────────────────────────────────────────────────────
const C = {
  navy:      "1B3A5C",
  teal:      "0E7490",
  gold:      "B45309",
  lightBlue: "DBEAFE",
  lightTeal: "CCFBF1",
  lightGold: "FEF3C7",
  lightGrey: "F1F5F9",
  midGrey:   "94A3B8",
  white:     "FFFFFF",
  red:       "DC2626",
  green:     "15803D",
};

// ── Text helpers ──────────────────────────────────────────────────────────────
const bold   = (t, sz=22, color="000000") => new TextRun({ text: String(t), bold: true,  size: sz, color });
const normal = (t, sz=20, color="000000") => new TextRun({ text: String(t), bold: false, size: sz, color });
const mono   = (t, sz=18, color="1B3A5C") => new TextRun({ text: String(t), font: "Courier New", size: sz, color });

const h1 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 40, color: C.navy })],
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 480, after: 180 },
  shading: { type: ShadingType.CLEAR, fill: "EFF6FF" },
  border: { bottom: { style: BorderStyle.THICK, size: 6, color: C.navy } },
});

const h2 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 30, color: C.navy })],
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 360, after: 120 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.teal } },
});

const h3 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 26, color: C.teal })],
  heading: HeadingLevel.HEADING_3,
  spacing: { before: 260, after: 80 },
});

const h4 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 22, color: C.gold })],
  spacing: { before: 180, after: 60 },
});

const para = (children, opts = {}) => new Paragraph({
  children: Array.isArray(children) ? children : [normal(String(children))],
  spacing: { before: 60, after: 60 },
  ...opts,
});

const bullet = (text, lvl = 0) => new Paragraph({
  children: [normal(text, 20)],
  bullet: { level: lvl },
  spacing: { before: 40, after: 40 },
});

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

// ── Table helpers ─────────────────────────────────────────────────────────────
function makeCell(text, opts = {}) {
  const {
    fill = C.white, isBold = false, color = "000000", sz = 19,
    vAlign = VerticalAlign.CENTER, isHeader = false, isMono = false
  } = opts;
  const run = isMono
    ? mono(text, sz, color)
    : new TextRun({ text: String(text ?? ""), bold: isBold || isHeader, size: sz, color: isHeader ? C.white : color });
  return new TableCell({
    children: [new Paragraph({ children: [run], spacing: { before: 60, after: 60 } })],
    shading: { type: ShadingType.CLEAR, fill: isHeader ? fill : fill },
    verticalAlign: vAlign,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
  });
}

function makeTable(headers, rows, headerFill = C.navy) {
  const headerRow = new TableRow({
    children: headers.map(h => makeCell(h, { fill: headerFill, isHeader: true, sz: 19 })),
    tableHeader: true,
  });
  const dataRows = rows.map((row, ri) =>
    new TableRow({
      children: row.map(val =>
        makeCell(val, { fill: ri % 2 === 0 ? C.white : C.lightGrey })
      ),
    })
  );
  return new Table({
    rows: [headerRow, ...dataRows],
    width: { size: 9500, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
  });
}

function journalTable(entries, title) {
  return [
    new Paragraph({
      children: [bold(title, 21, C.navy)],
      spacing: { before: 180, after: 80 },
      shading: { type: ShadingType.CLEAR, fill: C.lightBlue },
      indent: { left: 120 },
    }),
    new Table({
      rows: [
        new TableRow({
          children: [
            makeCell("DR/CR", { fill: C.teal, isHeader: true }),
            makeCell("Account Name", { fill: C.teal, isHeader: true }),
            makeCell("GL Code", { fill: C.teal, isHeader: true }),
            makeCell("Note", { fill: C.teal, isHeader: true }),
          ],
          tableHeader: true,
        }),
        ...entries.map(([side, acct, code, note]) => {
          const isDR = side === "DR";
          const fill = isDR ? "FEE2E2" : "DCFCE7";
          const sideColor = isDR ? C.red : C.green;
          return new TableRow({
            children: [
              makeCell(side, { fill, isBold: true, color: sideColor }),
              makeCell(acct, { fill }),
              makeCell(code, { fill, isMono: true }),
              makeCell(note, { fill }),
            ],
          });
        }),
      ],
      width: { size: 9500, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
    }),
    para(""),
  ];
}

// ── GL account lookup ─────────────────────────────────────────────────────────
const glMap = {};
glAccounts.forEach(a => { glMap[a.id] = a; glMap[a.glCode] = a; });
const glName = (code) => glMap[code]?.name ?? code;

// ── Category definitions ──────────────────────────────────────────────────────
const CATS = {
  "Individual Business Loans": {
    fund:"11001",portfolio:"18043",intRec:"18012",feeRec:"19003",penRec:"18019",
    susp:"17003",overPay:"28004",intInc:"42004",feeInc:"46003",penInc:"47003",recov:"44103",writeOff:"53003"
  },
  "Group Business Loans": {
    fund:"11001",portfolio:"18042",intRec:"18011",feeRec:"19002",penRec:"18018",
    susp:"17002",overPay:"28003",intInc:"42003",feeInc:"46002",penInc:"47002",recov:"44102",writeOff:"53002"
  },
  "Salary Loans": {
    fund:"11001",portfolio:"18044",intRec:"18014",feeRec:"19007",penRec:"18020",
    susp:"17004",overPay:"28005",intInc:"42005",feeInc:"46004",penInc:"47004",recov:"44104",writeOff:"53004"
  },
  "Education Loans": {
    fund:"11001",portfolio:"18045",intRec:"18032",feeRec:"19008",penRec:"18021",
    susp:"17005",overPay:"28008",intInc:"42006",feeInc:"46005",penInc:"47005",recov:"44105",writeOff:"53005"
  },
  "Asset Finance / Boda Loans": {
    fund:"11001",portfolio:"18051",intRec:"18061",feeRec:"19009",penRec:"18022",
    susp:"17006",overPay:"28009",intInc:"42007",feeInc:"46006",penInc:"47006",recov:"44106",writeOff:"53006"
  },
  "Bonds & Contract Financing": {
    fund:"11001",portfolio:"18036",intRec:"18010",feeRec:"19001",penRec:"18017",
    susp:"17001",overPay:"28002",intInc:"42002",feeInc:"46001",penInc:"47001",recov:"44101",writeOff:"53001"
  },
};

const catProducts = {
  "Individual Business Loans": ["Nova Personal Development Loan","Flexi Working Capital Loan - Bi-Weekly","Flexi Working Capital Loan - Weekly"],
  "Group Business Loans": ["Enterprise Group loan(11%/12 weeks)","Enterprise Group Loan(12%/16 weeks)","Enterprise Group Loan(16%/20 weeks)","Enterprise Group Loan(20%/24 weeks)"],
  "Salary Loans": ["Civil Salary Loan (1-3 months)","Civil Salary Loan (4-36 months)","Private Salary Loans( 1-3 Months)","Private Salary Loans( 4-36 Months)"],
  "Education Loans": ["School Fees Loan"],
  "Asset Finance / Boda Loans": ["LogBook Loan (1-3 months)","LogBook Loan (4-36 months)","BODA LOAN - Spiro","BODA LOAN - ZEMBO","BODA LOAN - UNION RAPTOR","BODA LOAN - UNION BOSS","BODA LOAN UNION RAPTOR","BODA LOAN SIMBA RAPTOR","BODA LOAN SIMBA BOSS","BODA HONDA ACE 150-Weekly","BODA HONDA ACE 110-Weekly","BODA HONDA ACE 125-Weekly","BODA HONDA ACE 125TUFF-Weekly"],
  "Bonds & Contract Financing": ["Bonds and Contract Financing"],
};

const GL_ROLES = {
  fund:"Fund Source",portfolio:"Loan Portfolio",intRec:"Interest Receivable",
  feeRec:"Fees Receivable",penRec:"Penalty Receivable",susp:"Transfers in Suspense",
  overPay:"Overpayment Liability",intInc:"Interest Income",feeInc:"Fee Income",
  penInc:"Penalty Income",recov:"Recovery Income",writeOff:"Write-Off (Expense)",
};
const GL_TYPE = {
  fund:"Asset",portfolio:"Asset",intRec:"Asset",feeRec:"Asset",penRec:"Asset",susp:"Asset",
  overPay:"Liability",intInc:"Income",feeInc:"Income",penInc:"Income",recov:"Income",writeOff:"Expense",
};

// ── Build document children ───────────────────────────────────────────────────
const children = [];

// COVER
children.push(
  new Paragraph({ spacing: { before: 1600 } }),
  new Paragraph({ children: [bold("CREDIXA / HELAPLUS", 72, C.navy)], alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
  new Paragraph({ children: [bold("General Ledger Mapping", 40, C.teal)], alignment: AlignmentType.CENTER, spacing: { after: 80 } }),
  new Paragraph({ children: [bold("& Funds Flow Reference", 40, C.teal)], alignment: AlignmentType.CENTER, spacing: { after: 320 } }),
  new Paragraph({ children: [normal("Prepared from live Fineract API data  •  1 April 2026", 24, C.midGrey)], alignment: AlignmentType.CENTER, spacing: { after: 120 } }),
  new Paragraph({ children: [normal("Classification: Internal — Finance & Operations", 22, C.gold)], alignment: AlignmentType.CENTER }),
  pageBreak(),
);

// TABLE OF CONTENTS
children.push(
  h1("Table of Contents"),
  ...[
    "1.   System Overview & Platform Statistics",
    "2.   Chart of Accounts — Full Reference (Assets / Liabilities / Income / Expense / Equity)",
    "3.   Active Loan Products — Master List",
    "4.   GL Mapping by Loan Category",
    "     4.1   Individual Business Loans",
    "     4.2   Group Business Loans",
    "     4.3   Salary Loans",
    "     4.4   Education Loans",
    "     4.5   Asset Finance / Boda Loans",
    "     4.6   Bonds & Contract Financing",
    "     4.7   Products with No GL Mapping",
    "5.   Savings / Wallet Products — GL Mapping & Charges",
    "6.   Charges & Fees — Complete Register",
    "7.   Funds Flow — Full Customer Journey Trail",
    "     7.1   Client Onboarding & KYC",
    "     7.2   Loan Application & Appraisal Charges",
    "     7.3   Loan Disbursement",
    "     7.4   Periodic Accrual",
    "     7.5   Loan Repayment (Principal + Interest + Fees)",
    "     7.6   Penalty / Overdue Fee",
    "     7.7   Prepayment & Overpayment",
    "     7.8   Loan Write-Off",
    "     7.9   Recovery after Write-Off",
    "     7.10  Inter-Branch Transfer (Suspense)",
    "     7.11  Wallet Deposit & Withdrawal",
    "     7.12  Wallet-to-Wallet Transfer",
    "8.   Issues & Anomalies",
  ].map(t => para([normal(t, 20)])),
  pageBreak(),
);

// ── 1. OVERVIEW ───────────────────────────────────────────────────────────────
children.push(
  h1("1.  System Overview & Platform Statistics"),
  makeTable(
    ["Item","Value"],
    [
      ["Core Banking System","Apache Fineract (nova.helaplus.com)"],
      ["Tenant ID","default"],
      ["Accounting Method — Loans","Accrual Periodic"],
      ["Accounting Method — Savings / Wallets","Cash Based"],
      ["Total Active Clients","4,154"],
      ["Total Active Loans","2,166"],
      ["Total Savings Accounts","2,254"],
      ["Total GL Accounts","394"],
      ["Offices","6 (Head Office + Kyengera, Jinja, Iganga + 2 branches)"],
      ["Staff / Loan Officers","61"],
      ["Scheduler Jobs","30 (0 failed)"],
      ["Loan Products — Total / Active Mapped","108 total / 26 fully GL-mapped"],
      ["Savings Products","2 (Nova Wallet, Settlement Wallet)"],
      ["Charges on Record",`${charges.length} (${charges.filter(c=>!c.penalty).length} fees, ${charges.filter(c=>c.penalty).length} penalties)`],
      ["Journal Entries (recent)","515,093"],
      ["Chart of Accounts — Assets","133 accounts"],
      ["Chart of Accounts — Liabilities","62 accounts"],
      ["Chart of Accounts — Income","100 accounts"],
      ["Chart of Accounts — Expenses","89 accounts"],
      ["Chart of Accounts — Equity","10 accounts"],
    ],
    C.navy
  ),
  pageBreak(),
);

// ── 2. CHART OF ACCOUNTS ──────────────────────────────────────────────────────
children.push(h1("2.  Chart of Accounts — Full Reference"));

const typeColors = { ASSET:"EFF6FF", LIABILITY:"FEF2F2", INCOME:"F0FDF4", EXPENSE:"FFFBEB", EQUITY:"F5F3FF" };
const typeOrder = ["ASSET","LIABILITY","INCOME","EXPENSE","EQUITY"];
const glByType = {};
glAccounts.forEach(a => {
  const t = a.type?.value || "UNKNOWN";
  if (!glByType[t]) glByType[t] = [];
  glByType[t].push(a);
});

for (const type of typeOrder) {
  const accs = glByType[type];
  if (!accs) continue;
  children.push(
    h3(`${type}  (${accs.length} accounts)`),
    makeTable(
      ["GL Code","Account Name","Usage","Disabled"],
      accs.sort((a,b) => a.glCode.localeCompare(b.glCode, undefined, { numeric: true }))
          .map(a => [a.glCode, a.name, a.usage?.value || "—", a.disabled ? "Yes" : "No"]),
      C.teal
    ),
    para(""),
  );
}
children.push(pageBreak());

// ── 3. ACTIVE LOAN PRODUCTS ───────────────────────────────────────────────────
const activeMapped = loanProducts.filter(p => p.accountingMappings && Object.keys(p.accountingMappings).length > 0);
const activeNoMap  = loanProducts.filter(p => !p.accountingMappings || Object.keys(p.accountingMappings).length === 0);

children.push(
  h1("3.  Active Loan Products — Master List"),
  h3(`Fully Mapped Products (${activeMapped.length})`),
  makeTable(
    ["ID","Product Name","Short Name","Accounting Rule","Loan Portfolio GL Code","Charges"],
    activeMapped.map(p => {
      const port = p.accountingMappings?.loanPortfolioAccount;
      return [p.id, p.name, p.shortName||"", p.accountingRule?.value||"", port ? `${port.glCode} — ${port.name}` : "—", (p.charges||[]).map(c=>c.name).join("; ")||"None"];
    }),
    C.navy
  ),
  para(""),
  h3(`Products with No GL Mapping — NONE Accounting (${activeNoMap.length})`),
  para([bold("Warning: ", 20, C.red), normal("These products post no journal entries. Disbursements and repayments are invisible in the GL.", 20)]),
  para(""),
  makeTable(
    ["ID","Product Name","Accounting Rule","Impact"],
    activeNoMap.map(p => [p.id, p.name, p.accountingRule?.value||"NONE", "No GL entries generated"]),
    C.gold
  ),
  pageBreak(),
);

// ── 4. GL MAPPING BY CATEGORY ─────────────────────────────────────────────────
children.push(h1("4.  GL Mapping by Loan Category"));

let secNum = 1;
for (const [catName, codes] of Object.entries(CATS)) {
  const prods = catProducts[catName] || [];
  children.push(h2(`4.${secNum}  ${catName}`));

  // Products list
  children.push(h4("Products in this category:"), ...prods.map(n => bullet(n)), para(""));

  // Master GL table
  children.push(
    h4("GL Account Mapping — All products in this category share these accounts:"),
    makeTable(
      ["GL Role","GL Code","Account Name","Account Type","BS / P&L"],
      Object.entries(codes).map(([role, code]) => {
        const t = GL_TYPE[role];
        const bspl = (t === "Asset" || t === "Liability") ? "Balance Sheet" : "P&L";
        return [GL_ROLES[role], code, glName(code), t, bspl];
      }),
      C.navy
    ),
    para(""),
  );

  // Per-product detail with full individual mappings
  for (const prodName of prods) {
    const p = loanProducts.find(x => x.name === prodName);
    if (!p) continue;
    const m = p.accountingMappings || {};
    if (Object.keys(m).length === 0) continue;

    children.push(h4(`Full Mapping Detail — ${prodName}`));
    children.push(
      makeTable(
        ["Fineract Field","GL Code","Account Name","Account Type"],
        Object.entries(m)
          .filter(([,v]) => typeof v === "object" && v !== null)
          .map(([k, v]) => [
            k.replace(/([A-Z])/g," $1").trim(),
            v.glCode, v.name,
            glMap[v.glCode]?.type?.value || "—"
          ]),
        C.teal
      ),
      para(""),
    );

    const prodCharges = p.charges || [];
    if (prodCharges.length > 0) {
      children.push(
        h4(`Charges for ${prodName}:`),
        makeTable(
          ["Charge Name","When Applied","Calculation Method","Rate / Amount","Penalty?"],
          prodCharges.map(c => [
            c.name,
            c.chargeTimeType?.value || "—",
            c.chargeCalculationType?.value || "—",
            `${c.amount} ${c.currency?.code||""}`,
            c.penalty ? "Yes" : "No",
          ]),
          C.gold
        ),
        para(""),
      );
    }
  }

  secNum++;
}

// 4.7 No-mapping
children.push(
  h2("4.7  Products with No GL Mapping"),
  para([bold("These 17 active products have accounting rule set to NONE. ", 20, C.red), normal("No accounting entries are generated for disbursements, repayments, or any transaction.", 20)]),
  para(""),
  makeTable(
    ["ID","Product Name","Accounting Rule","Recommendation"],
    activeNoMap.map(p => [p.id, p.name, p.accountingRule?.value||"NONE", "Assign Accrual Periodic and map GL accounts"]),
    C.red
  ),
  pageBreak(),
);

// ── 5. SAVINGS / WALLETS ──────────────────────────────────────────────────────
children.push(h1("5.  Savings / Wallet Products"));

for (const sp of savingsProds) {
  const m = sp.accountingMappings || {};
  children.push(
    h2(`${sp.name}  (Product ID: ${sp.id})`),
    makeTable(
      ["Field","Value"],
      [
        ["Accounting Rule", sp.accountingRule?.value || "—"],
        ["Currency", sp.currency?.code || "—"],
        ["Nominal Annual Interest", `${sp.nominalAnnualInterestRate ?? 0}%`],
        ["Withdrawal Fee (flat)", sp.withdrawalFeeForTransfers != null ? sp.withdrawalFeeForTransfers : "—"],
        ["Enforce Minimum Balance", sp.enforceMinRequiredBalance ? "Yes" : "No"],
        ["Min Required Balance", sp.minRequiredBalance ?? "—"],
      ],
      C.teal
    ),
    para(""),
    h4("GL Account Mapping:"),
    makeTable(
      ["Fineract Field","GL Code","Account Name","Account Type","Balance Sheet / P&L"],
      Object.entries(m)
        .filter(([,v]) => typeof v === "object" && v !== null)
        .map(([k, v]) => {
          const t = glMap[v.glCode]?.type?.value || "—";
          return [k.replace(/([A-Z])/g," $1").trim(), v.glCode, v.name, t, (t==="Asset"||t==="Liability") ? "Balance Sheet" : "P&L"];
        }),
      C.navy
    ),
    para(""),
  );

  if (sp.charges && sp.charges.length > 0) {
    children.push(
      h4("Charges:"),
      makeTable(
        ["Charge Name","When Applied","Calculation","Amount","Penalty?"],
        sp.charges.map(c => [c.name, c.chargeTimeType?.value||"—", c.chargeCalculationType?.value||"—", `${c.amount} ${c.currency?.code||""}`, c.penalty?"Yes":"No"]),
        C.gold
      ),
      para(""),
    );
  }
}
children.push(pageBreak());

// ── 6. CHARGES REGISTER ───────────────────────────────────────────────────────
children.push(
  h1("6.  Charges & Fees — Complete Register"),
  makeTable(
    ["ID","Charge Name","Applies To","When Applied","Calc. Method","Amount / Rate","Currency","Penalty?","Active?"],
    charges.map(c => [
      c.id, c.name, c.chargeAppliesTo?.value||"—", c.chargeTimeType?.value||"—",
      c.chargeCalculationType?.value||"—", String(c.amount), c.currency?.code||"—",
      c.penalty?"Yes":"No", c.active!==false?"Yes":"No",
    ]),
    C.navy
  ),
  pageBreak(),
);

// ── 7. FUNDS FLOW ─────────────────────────────────────────────────────────────
children.push(h1("7.  Funds Flow — Full Customer Journey Trail"));

children.push(
  para([normal("This section documents every GL posting in chronological order from the moment a client is registered through to loan closure or wallet termination. All entries are based on ", 20), bold("Accrual Periodic", 20, C.teal), normal(" accounting for loans and ", 20), bold("Cash Based", 20, C.teal), normal(" for savings/wallets.", 20)]),
  para(""),
);

// 7.1 Onboarding
children.push(
  h2("7.1  Client Onboarding & KYC"),
  para("Client records are created in Fineract (name, ID, address, group membership). No GL entries are generated at this stage. The customer journey splits at step 7.2 depending on whether the client opens a wallet or applies for a loan."),
  para(""),
  h4("Key data recorded (no GL impact):"),
  bullet("Client personal details, national ID, date of birth"),
  bullet("Office / branch assignment"),
  bullet("Group membership (for group loans)"),
  bullet("External ID, phone, email"),
  para(""),
);

// 7.2 Loan application charges
children.push(
  h2("7.2  Loan Application & Appraisal Charges"),
  para("Charges defined on the product are queued but not posted until disbursement. The table below shows all upfront charges that will fire at disbursement."),
  para(""),
  makeTable(
    ["Charge Name","Product(s)","When Fires","Method","Rate / Amount","GL Debit (Receivable)","GL Credit (Income)"],
    [
      ["Loan processing fees","Nova Personal Dev't Loan, Flexi WCL Bi-Weekly/Weekly","Disbursement","% Amount","2%","19003","46003"],
      ["Insurance Fees","Nova PDL, Flexi WCL, Enterprise Group, FLEXI RECHARGE","Disbursement","% Amount","2%","19003/19002","46003/46002"],
      ["CRB Charge","Nova PDL","Disbursement","Flat","UGX 5,000","19003","46003"],
      ["Processing & Credit App Fee (PDL)","Nova PDL","Disbursement","Flat","UGX 20,000","19003","46003"],
      ["Loan Processing Fees (Enterprise Groups)","Enterprise Group loans","Disbursement","% Amount","2%","19002","46002"],
      ["Arrangement Fee (Contract & Bonds)","Bonds & Contract Financing","Disbursement","% Amount","1.3%","19001","46001"],
      ["Amendment/Extension Fee","Bonds & Contract Financing","Disbursement","Flat","UGX 100,000","19001","46001"],
      ["Loan Arrangement Fees (Civil Salary)","Civil Salary Loans","Disbursement","% Amount","5%","19007","46004"],
      ["Loan Arrangement Fees (Private Salary)","Private Salary Loans","Disbursement","% Amount","10%","19007","46004"],
      ["Appraisal Fees (Private Salary MOU)","Private Salary Loans","Disbursement","% Amount","5%","19007","46004"],
      ["Arrangement Fee 10% (School Fees)","School Fees Loan","Disbursement","% Amount","10%","19008","46005"],
      ["Loan Arrangement Fees (LogBook)","LogBook Loans","Disbursement","% Amount","10%","19009","46006"],
      ["Tracking Fee (Boda) 52 wks","Asset Finance / Boda","Disbursement","Flat","UGX 266,400","19009","46006"],
      ["Tracking Fee (Boda) 78 wks","Asset Finance / Boda","Disbursement","Flat","UGX 399,600","19009","46006"],
      ["Tracking Fee (Boda) 104 wks","Asset Finance / Boda","Disbursement","Flat","UGX 532,800","19009","46006"],
      ["Tracking Fee (LOGBOOK)","LogBook Loans","Disbursement","% Interest","75%","19009","46006"],
    ],
    C.teal
  ),
  para(""),
);

// 7.3 Disbursement
children.push(
  h2("7.3  Loan Disbursement"),
  para([normal("Accounting rule: ", 20), bold("Accrual Periodic.", 20, C.teal), normal("  At the moment of disbursement approval, Fineract simultaneously disburses principal, recognises all accrued interest for the loan term as a receivable, and records upfront fee income.", 20)]),
  para(""),
  ...journalTable([
    ["DR","Loan Portfolio  [18xxx — category specific]","18043 / 18042 / 18044 / 18045 / 18051 / 18036","Principal disbursed to client"],
    ["DR","Interest Receivable  [18xxx — category specific]","18012 / 18011 / 18014 / 18032 / 18061 / 18010","Full loan-term interest accrued upfront as receivable"],
    ["DR","Fees Receivable  [19xxx — category specific]","19003 / 19002 / 19007 / 19008 / 19009 / 19001","Arrangement / processing / tracking fees receivable"],
    ["CR","Fund Source Control Account","11001","Cash leaves fund source (disbursed to client)"],
    ["CR","Interest Income  [42xxx — category specific]","42004 / 42003 / 42005 / 42006 / 42007 / 42002","Interest income recognised immediately"],
    ["CR","Fee Income  [46xxx — category specific]","46003 / 46002 / 46004 / 46005 / 46006 / 46001","Fee income recognised immediately"],
  ], "Journal Entry: Loan Disbursement (Accrual Periodic)"),
  h4("GL Code Reference by Category:"),
  makeTable(
    ["Category","Fund Source","Portfolio","Int. Receivable","Fee Receivable","Pen. Receivable","Suspense","Overpayment Liab.","Int. Income","Fee Income","Pen. Income","Recovery Inc.","Write-Off Exp."],
    Object.entries(CATS).map(([name, c]) => [name, c.fund, c.portfolio, c.intRec, c.feeRec, c.penRec, c.susp, c.overPay, c.intInc, c.feeInc, c.penInc, c.recov, c.writeOff]),
    C.navy
  ),
  para(""),
);

// 7.4 Accrual
children.push(
  h2("7.4  Periodic Accrual"),
  para("Under Accrual Periodic accounting, Fineract recognises interest income at disbursement. Scheduler jobs run daily/monthly to process accrual entries.  The interest receivable balance is maintained as an asset until cleared by client payments."),
  para(""),
  ...journalTable([
    ["DR","Interest Receivable  [18xxx]","18012 etc","Accrued interest for the period"],
    ["CR","Interest Income  [42xxx]","42004 etc","Income recognised in the period"],
  ], "Journal Entry: Periodic Accrual"),
);

// 7.5 Repayment
children.push(
  h2("7.5  Loan Repayment (Principal + Interest + Fees)"),
  para("Each instalment received clears principal, interest receivable, and fee receivable in the order defined by the transaction processing strategy. Cash enters Fund Source."),
  para(""),
  ...journalTable([
    ["DR","Fund Source Control Account","11001","Cash received from client (instalment)"],
    ["CR","Loan Portfolio  [18xxx]","18043 etc","Principal portion — loan balance reduced"],
    ["CR","Interest Receivable  [18xxx]","18012 etc","Interest portion — receivable cleared"],
    ["CR","Fees Receivable  [19xxx]","19003 etc","Fee portion — fee receivable cleared"],
  ], "Journal Entry: Loan Repayment"),
  para([bold("Net effect: ", 20, C.navy), normal("Asset (loan portfolio) decreases. Asset (cash) increases by equal amount. Net BS impact = zero on total assets. P&L already recognised at disbursement.", 20)]),
  para(""),
);

// 7.6 Penalty
children.push(
  h2("7.6  Penalty / Overdue Fee"),
  para("When a scheduled payment is missed, Fineract raises a penalty charge. Income is recognised at accrual; cash entry clears the receivable when paid."),
  para(""),
  ...journalTable([
    ["DR","Penalty Receivable  [18xxx]","18019 / 18018 / 18020 / 18021 / 18022 / 18017","Penalty accrued on overdue loan"],
    ["CR","Penalty Income  [47xxx]","47003 / 47002 / 47004 / 47005 / 47006 / 47001","Penalty income recognised"],
  ], "Journal Entry: Penalty Accrual (Overdue)"),
  ...journalTable([
    ["DR","Fund Source Control Account","11001","Cash received — penalty payment"],
    ["CR","Penalty Receivable  [18xxx]","18019 etc","Penalty receivable cleared"],
  ], "Journal Entry: Penalty Payment"),
  h4("Active Penalty Charges:"),
  makeTable(
    ["Charge Name","Product","Type","Rate","GL Income Account"],
    [
      ["Late Payment fee 2.5% (School Fees)","School Fees Loan","Overdue Fees","2.5%","47005 — Penalty Income - Education Loans"],
      ["Late Payment Fees (Enterprise groups)","Enterprise Group Loans","Overdue Fees","Flat UGX 2","47002 — Penalty Income - Group Business Loans"],
    ],
    C.gold
  ),
  para(""),
);

// 7.7 Prepayment
children.push(
  h2("7.7  Prepayment & Overpayment"),
  para("If a client pays more than the scheduled instalment, the excess is credited to the Overpayment Liability account, then either applied to the next instalment or refunded."),
  para(""),
  ...journalTable([
    ["DR","Fund Source Control Account","11001","Cash received — includes excess amount"],
    ["CR","Loan Portfolio / Receivables  [18xxx/19xxx]","18043 etc","Scheduled instalment cleared normally"],
    ["CR","Overpayment Liability  [28xxx]","28004 / 28003 / 28005 / 28008 / 28009 / 28002","Excess amount held as liability"],
  ], "Journal Entry: Prepayment — Excess Cash"),
  ...journalTable([
    ["DR","Overpayment Liability  [28xxx]","28004 etc","Overpayment applied or refunded"],
    ["CR","Loan Portfolio  [18xxx]  OR  Fund Source  [11001]","18043 / 11001","Applied to balance (CR portfolio) or refunded (CR cash)"],
  ], "Journal Entry: Overpayment Application or Refund"),
);

// 7.8 Write-off
children.push(
  h2("7.8  Loan Write-Off"),
  para("A non-performing loan is written off when recovery is considered irrecoverable. The full outstanding balance is removed from assets and expensed."),
  para(""),
  ...journalTable([
    ["DR","Losses Written Off  [53xxx]","53003 / 53002 / 53004 / 53005 / 53006 / 53001","Loss recognised as expense (P&L)"],
    ["CR","Loan Portfolio  [18xxx]","18043 etc","Principal balance removed from asset"],
    ["CR","Interest Receivable  [18xxx]","18012 etc","Outstanding accrued interest removed"],
    ["CR","Fees Receivable  [19xxx]","19003 etc","Outstanding fee receivable removed"],
    ["CR","Penalty Receivable  [18xxx]","18019 etc","Outstanding penalty receivable removed"],
  ], "Journal Entry: Loan Write-Off"),
  h4("Write-Off GL Expense Accounts by Category:"),
  makeTable(
    ["Category","Write-Off GL Code","Account Name"],
    [
      ["Individual Business Loans","53003","Losses written off - Individual Business Loans"],
      ["Group Business Loans","53002","Losses written off - Group Business Loans"],
      ["Salary Loans","53004","Losses written off - Salary Loans"],
      ["Education Loans","53005","Losses written off - Education Loans"],
      ["Asset Finance / Boda Loans","53006","Losses written off - Asset Finance Loans"],
      ["Bonds & Contract Financing","53001","Losses written off - Bonds & Contract Financing"],
      ["Wallets","53013","Income Written Off - Wallets"],
    ],
    C.red
  ),
  para(""),
);

// 7.9 Recovery
children.push(
  h2("7.9  Recovery after Write-Off"),
  para("Any cash recovered after write-off does not reinstate the loan. It is posted directly to Recovery Income."),
  para(""),
  ...journalTable([
    ["DR","Fund Source Control Account","11001","Cash received — recovered amount"],
    ["CR","Recovery Payments Income  [44xxx]","44103 / 44102 / 44104 / 44105 / 44106 / 44101","Recovery income recognised (P&L credit)"],
  ], "Journal Entry: Post Write-Off Recovery"),
  h4("Recovery Income Accounts by Category:"),
  makeTable(
    ["Category","GL Code","Account Name"],
    [
      ["Individual Business Loans","44103","Recovery Payments - Individual Business Loans"],
      ["Group Business Loans","44102","Recovery Payments - Group Business Loans"],
      ["Salary Loans","44104","Recovery Payments - Salary Loans"],
      ["Education Loans","44105","Recovery Payments - Education Loans"],
      ["Asset Finance / Boda Loans","44106","Recovery Payments - Asset Finance Loans"],
      ["Bonds & Contract Financing","44101","Recovery Payments - Bonds & Contract Financing"],
    ],
    C.green
  ),
  para(""),
);

// 7.10 Transfer suspense
children.push(
  h2("7.10  Inter-Branch Transfer (Transfer in Suspense)"),
  para("Payments or disbursements originating at one branch and settled at another pass through a per-category suspense account. The suspense net-zeros after confirmation."),
  para(""),
  ...journalTable([
    ["DR","Transfer in Suspense  [17xxx — category specific]","17003 / 17002 / 17004 / 17005 / 17006 / 17001","Funds in transit — debit at originating branch"],
    ["CR","Fund Source Control Account  OR  Loan Portfolio","11001 / 18xxx","Offset at originating branch"],
  ], "Journal Entry: Transfer Initiation (Originating Branch)"),
  ...journalTable([
    ["DR","Fund Source Control Account  OR  Loan Portfolio","11001 / 18xxx","Funds received at destination branch"],
    ["CR","Transfer in Suspense  [17xxx]","17003 etc","Suspense cleared — net zero after completion"],
  ], "Journal Entry: Transfer Settlement (Destination Branch)"),
  h4("Suspense Accounts by Category:"),
  makeTable(
    ["Category","GL Code","Account Name"],
    [
      ["Individual Business Loans","17003","Transfer in suspense - Individual Business Loans"],
      ["Group Business Loans","17002","Transfer in suspense - Group Business Loans"],
      ["Salary Loans","17004","Transfer in suspense - Salary Loans"],
      ["Education Loans","17005","Transfer in suspense - Education Loans"],
      ["Asset Finance / Boda Loans","17006","Transfer in suspense - Asset Finance Loans"],
      ["Bonds & Contract Financing","17001","Transfer in suspense - Bonds & Contract Financing"],
    ],
    C.teal
  ),
  para(""),
);

// 7.11 Wallet
children.push(
  h2("7.11  Wallet Deposit & Withdrawal (Cash Based)"),
  para("Nova Wallet and Settlement Wallet use Cash Based accounting. The wallet control liability account (27015 / 27009) moves with every transaction. No accruals."),
  para(""),
  ...journalTable([
    ["DR","Fund Source Control Account","11001","Cash in — client deposits funds into wallet"],
    ["CR","Nova Wallet Control  OR  Settlement Wallet Funds","27015 / 27009","Client liability increases (wallet balance credited)"],
  ], "Journal Entry: Wallet Deposit"),
  ...journalTable([
    ["DR","Nova Wallet Control  OR  Settlement Wallet Funds","27015 / 27009","Client liability decreases (wallet debited)"],
    ["CR","Fund Source Control Account","11001","Cash out to client"],
  ], "Journal Entry: Wallet Withdrawal"),
  ...journalTable([
    ["DR","Fund Source Control Account","11001","Registration fee cash received (UGX 10,000)"],
    ["CR","Registration fees","43011","Fee income recognised"],
  ], "Journal Entry: Wallet Activation / Registration Fee"),
);

// 7.12 Wallet transfer
children.push(
  h2("7.12  Wallet-to-Wallet Transfer"),
  para("In-transit wallet transfers pass through the wallet's dedicated suspense accounts (27002 / 27004) until confirmed."),
  para(""),
  ...journalTable([
    ["DR","Transfers in Suspense - Nova Wallet  OR  Settlement Wallet","27002 / 27004","Sender wallet suspended — funds in transit"],
    ["CR","Nova Wallet Control  OR  Settlement Wallet Funds","27015 / 27009","Sender balance reduced"],
  ], "Journal Entry: Wallet Transfer — Sender"),
  ...journalTable([
    ["DR","Nova Wallet Control  OR  Settlement Wallet Funds","27015 / 27009","Recipient balance increased"],
    ["CR","Transfers in Suspense - Nova Wallet  OR  Settlement Wallet","27002 / 27004","Suspense cleared"],
  ], "Journal Entry: Wallet Transfer — Recipient (Confirmation)"),
  pageBreak(),
);

// ── 8. ISSUES ─────────────────────────────────────────────────────────────────
children.push(
  h1("8.  Issues & Anomalies"),
  makeTable(
    ["#","Severity","Issue Description","Affected","Recommended Action"],
    [
      ["1","HIGH","17 active loan products set to NONE accounting — no GL entries are generated for any transactions on these products","BODA HONDA XI 125-Weekly, HAOJUE, TVS series, Kevla series, SIMBA SUMO series, UNION Kevla, FLEXI RECHARGE NEW","Assign Accrual Periodic accounting rule to each product and configure all 9 required GL account mappings (portfolio, interest receivable, fees receivable, penalty receivable, suspense, overpayment liability, interest income, fee income, penalty income)"],
      ["2","MEDIUM","Nova Wallet incomeFromInterest is mapped to Penalty Income account 47040 instead of an interest income account","Nova Wallet (ID:1)","Create or assign a dedicated wallet interest income account; remap incomeFromInterest away from 47040"],
      ["3","MEDIUM","Settlement Wallet incomeFromInterest is mapped to Penalty Income account 47018","Settlement Wallet (ID:2)","Same corrective action as Issue #2"],
      ["4","MEDIUM","Fund Source 11001 serves as both savingsReferenceAccount AND overdraftPortfolioControl for both wallets — no separation of wallet float from lending capital","Nova Wallet, Settlement Wallet","Create distinct overdraft control liability accounts to isolate wallet overdraft exposure from lending fund source"],
      ["5","LOW","Collateral Management API returns 404 Not Found on nova.helaplus.com — collateral postings unavailable","All secured loan products","Verify collateral management module deployment on the server; check application.properties for module enablement"],
      ["6","INFO","63 inactive legacy loan products still present in the system — creates noise in product selection and reporting","All inactive products","Archive or soft-delete obsolete products; ensure no standing instructions reference them"],
    ],
    C.red
  ),
  para(""),
);

// ── Build & save ──────────────────────────────────────────────────────────────
const doc = new Document({
  creator: "Credixa Finance System",
  title: "GL Mapping & Funds Flow Reference",
  description: "Complete GL mapping and funds flow documentation — CREDIXA/Helaplus Fineract",
  sections: [{
    properties: {
      page: {
        margin: {
          top:    convertInchesToTwip(1.0),
          bottom: convertInchesToTwip(1.0),
          left:   convertInchesToTwip(1.1),
          right:  convertInchesToTwip(1.1),
        },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          children: [
            new TextRun({ text: "CREDIXA / HELAPLUS  —  GL Mapping & Funds Flow Reference", bold: true, size: 16, color: C.navy }),
            new TextRun({ text: "   |   INTERNAL / CONFIDENTIAL", size: 16, color: C.midGrey }),
          ],
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.teal } },
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          children: [
            new TextRun({ text: "As at 1 April 2026  •  Generated from live Fineract API  •  Page ", size: 16, color: C.midGrey }),
            new PageNumberElement({ type: PageNumber.CURRENT }),
          ],
          alignment: AlignmentType.CENTER,
        })],
      }),
    },
    children,
  }],
});

const outPath = "C:/Users/charl/Credixa-CBS-Web-App/docs/GL-Mapping-FundsFlow.docx";
const buf = await Packer.toBuffer(doc);
writeFileSync(outPath, buf);
console.log(`Written: ${outPath}  (${(buf.length / 1024).toFixed(1)} KB)`);
