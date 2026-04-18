# MIFOS X Platform — Complete Capabilities & Business Enablement Guide

> **Purpose:** Comprehensive catalog of every feature, model, product, service, and capability available on the MIFOS X / Apache Fineract platform — what can be created, activated, upgraded, or built — and how each helps a microfinance institution operate, grow, and serve its clients.

---

## Table of Contents

1. [Financial Products](#1-financial-products)
2. [Client & Entity Management](#2-client--entity-management)
3. [Loan Lifecycle & Operations](#3-loan-lifecycle--operations)
4. [Savings & Deposit Operations](#4-savings--deposit-operations)
5. [Share Account Operations](#5-share-account-operations)
6. [Group & Center Lending](#6-group--center-lending)
7. [Accounting & General Ledger](#7-accounting--general-ledger)
8. [Charges, Fees & Tax](#8-charges-fees--tax)
9. [Interest Rates & Rate Management](#9-interest-rates--rate-management)
10. [Collateral & Guarantor Management](#10-collateral--guarantor-management)
11. [Fund Transfers & Standing Instructions](#11-fund-transfers--standing-instructions)
12. [Collection & Repayment Operations](#12-collection--repayment-operations)
13. [Maker-Checker Approval Workflows](#13-maker-checker-approval-workflows)
14. [Reports & Analytics](#14-reports--analytics)
15. [User Management & Access Control](#15-user-management--access-control)
16. [System Configuration & Business Rules](#16-system-configuration--business-rules)
17. [Custom Data & Data Tables](#17-custom-data--data-tables)
18. [Document & Note Management](#18-document--note-management)
19. [Surveys & Social Performance](#19-surveys--social-performance)
20. [Communication & Campaigns](#20-communication--campaigns)
21. [Self-Service Portal](#21-self-service-portal)
22. [Scheduled Jobs & Automation](#22-scheduled-jobs--automation)
23. [Multi-Tenancy & Branch Operations](#23-multi-tenancy--branch-operations)
24. [Teller & Cash Management](#24-teller--cash-management)
25. [External Integrations](#25-external-integrations)
26. [Event System & Webhooks](#26-event-system--webhooks)
27. [Plugin & Custom Module System](#27-plugin--custom-module-system)
28. [Observability & Monitoring](#28-observability--monitoring)
29. [Deployment & Infrastructure](#29-deployment--infrastructure)
30. [Security & Authentication](#30-security--authentication)
31. [Internationalization & Localization](#31-internationalization--localization)
32. [Batch & Bulk Operations](#32-batch--bulk-operations)
33. [Search & Discovery](#33-search--discovery)
34. [Features Awaiting Activation](#34-features-awaiting-activation)
35. [AI & Intelligent Automation Opportunities](#35-ai--intelligent-automation-opportunities)
36. [Recommended New Integrations](#36-recommended-new-integrations)

---

## 1. Financial Products

Products are the foundation of MFI operations. Each product type is a configurable template that defines the terms, interest rates, fees, and accounting rules for individual accounts.

### Loan Products (`/loanproducts`)

**What you can create:**
- Individual lending products (personal loans, emergency loans, education loans)
- Group lending products (joint liability, solidarity group)
- Agricultural and seasonal lending products
- SME and business expansion loans
- Housing and construction finance products
- Consumer asset finance products

**Configurable fields:**
- Principal range (minimum, default, maximum)
- Number of repayments (minimum, default, maximum)
- Repayment frequency (days, weeks, months)
- Interest rate range (minimum, default, maximum per period)
- Interest type: Declining Balance or Flat
- Amortization: Equal Principal or Equal Installments
- Interest calculation period: Daily or Same-as-Repayment
- Days in year: Actual, 360, 364, 365
- Days in month: Actual, 30
- Accounting rule: None, Cash-based, Accrual-Periodic, Accrual-Upfront
- Transaction processing strategy (7 available — controls payment allocation order)
- Borrower cycle tracking with principal/rate/term variations per cycle
- Minimum days between disbursement and first repayment
- Maximum outstanding balance for multi-tranche products
- Fixed EMI amount capability
- In-arrears tolerance threshold
- NPA (Non-Performing Asset) overdue day threshold
- Interest recalculation settings (compounding method, frequency, pre-closure strategy)
- Multi-disbursement / tranche support
- Linked charges and fees
- Linked fund source
- GL account mappings for all transaction types
- Allow attribute overrides per individual loan

**Business value:**
- Design unlimited product variants for different market segments
- Control risk with configurable limits and thresholds
- Automate interest calculations across methodologies
- Support complex lending models (graduated, seasonal, progressive)
- Track borrower maturity through cycle-based lending

### Savings Products (`/savingsproducts`)

**What you can create:**
- Regular savings accounts
- Mandatory savings (compulsory group savings)
- Voluntary savings (flexible deposits)
- Youth and children's savings
- Special purpose savings (education, wedding, harvest)
- Overdraft-enabled savings accounts

**Configurable fields:**
- Interest rate (nominal annual)
- Interest compounding period: Daily, Monthly
- Interest posting period: Monthly, Quarterly, Annually
- Interest calculation type: Daily Balance, Average Daily Balance
- Days in year for interest calculation: 360 or 365
- Minimum opening balance
- Lock-in period (days, weeks, months, years)
- Withdrawal fee for transfers
- Overdraft allowance and limit
- Withholding tax and tax group linkage
- Accounting rule and GL mappings
- Linked charges

**Business value:**
- Mobilize deposits to fund lending operations
- Build client savings discipline (mandatory savings)
- Generate fee income from account services
- Offer competitive deposit rates to retain clients
- Enable overdraft as a lending alternative

### Fixed Deposit Products (`/fixeddepositproducts`)

**What you can create:**
- Term deposit products (30-day, 90-day, 180-day, 365-day, etc.)
- High-yield fixed deposits
- Institutional deposit products
- Certificate of deposit equivalents

**Configurable fields (inherits savings + adds):**
- Pre-closure penalty interest rate and basis (whole term vs. till withdrawal)
- Minimum and maximum deposit terms
- Term multiplier requirements
- Interest rate charts with tiered rates based on amount and tenure
- Chart slabs with period and amount ranges

**Business value:**
- Diversify funding sources beyond lending capital
- Offer competitive time-deposit rates
- Lock in longer-term funding with penalty-protected terms
- Tier rates to incentivize larger or longer deposits

### Recurring Deposit Products (`/recurringdepositproducts`)

**What you can create:**
- Monthly recurring savings plans
- Goal-based recurring deposits (education, housing)
- Contractual savings products
- Piggyback savings (linked to loan repayment)

**Configurable fields (inherits fixed deposit + adds):**
- Mandatory recommended deposit amount
- Is deposit mandatory (boolean)
- Adjust advance payments toward future installments

**Business value:**
- Encourage regular savings habits among low-income clients
- Predictable deposit inflows for treasury management
- Build creditworthiness data for future lending decisions

### Share Products (`/shareproducts`)

**What you can create:**
- Cooperative membership shares
- Investment share products
- Savings-linked share products

**Configurable fields:**
- Total shares available, shares issued
- Unit price per share
- Minimum, maximum, and nominal share quantities
- Dividend calculation for inactive clients
- Accounting rule and GL mappings
- Linked charges

**Business value:**
- Build member equity and cooperative ownership
- Distribute profits through dividends
- Capitalize the institution through member contributions
- Align member interests with institutional performance

### Product Mix Rules (`/loanproducts/{id}/productmix`)

**What you can configure:**
- Which loan products can and cannot be held simultaneously by the same client
- Restricted product combinations

**Business value:**
- Prevent over-indebtedness by controlling multi-product exposure
- Enforce responsible lending policies
- Manage portfolio concentration risk

---

## 2. Client & Entity Management

### Client Records (`/clients`)

**What you can create and manage:**
- Individual client profiles (borrowers, depositors, members)
- Client lifecycle management: Pending → Active → Closed / Rejected / Withdrawn
- Reactivation of closed or rejected clients
- Client transfers between offices, groups, and staff

**Data captured:**
- Personal details: name, date of birth, gender, mobile number
- Legal identity: external ID, account number (auto-generated or manual)
- Organizational: assigned office, assigned staff (loan officer), group membership
- Classification: client type, client classification (coded values)
- Status tracking with activation date, closure date, rejection reason
- Default savings account linkage

**Sub-resources per client:**
- **Identifiers** — National ID, passport, voter registration, tax ID, etc. (CRUD)
- **Addresses** — Street, postal, residential, business addresses with configurable fields
- **Family Members** — Dependents, spouse, emergency contacts with relationship types
- **Images** — Photo ID upload (Data URI or binary), used for client verification
- **Documents** — KYC documents, contracts, proof of income (S3 or filesystem)
- **Notes** — Free-text annotations by staff
- **Custom Data** — Unlimited custom fields via data tables
- **Charges** — Client-level fees (membership, annual, etc.)
- **Transactions** — Client-level charge payments and waivers
- **Accounts** — Summary view of all loans, savings, shares, and deposits

**Business value:**
- Single source of truth for all client data
- KYC compliance with identity and document management
- Track client relationships across all financial products
- Enable portfolio analysis by client demographics
- Support anti-money laundering (AML) due diligence
- Photo verification reduces fraud risk

### Client Transfers

**Available operations:**
- `proposeTransfer` — Propose moving client to different office/group
- `withdrawTransfer` — Cancel pending transfer
- `rejectTransfer` — Deny transfer request
- `acceptTransfer` — Complete transfer with new group/staff assignment
- `proposeAndAcceptTransfer` — Atomic immediate transfer

**Business value:**
- Handle client relocations without data loss
- Transfer portfolios between loan officers smoothly
- Support branch consolidation or restructuring

---

## 3. Loan Lifecycle & Operations

### Loan Application & Approval

**States and transitions:**
1. **Submitted / Pending Approval** — Application received
   - Actions: Approve, Reject, Modify, Withdraw, Delete, Add Charge, Add Collateral, Add Guarantor
2. **Approved** — Reviewed and accepted
   - Actions: Disburse, Disburse to Savings, Undo Approval, Add Charge
3. **Active** — Funds disbursed, repayment in progress
   - Actions: Make Repayment, Waive Interest, Write Off, Foreclosure, Reschedule, Close, Undo Disbursal, Add Charge, Recover from Guarantor, Sell Loan, Goodwill Credit, Interest Payment Waiver, Payout Refund, Merchant Issued Refund
4. **Overpaid** — Client has paid more than owed
   - Actions: Transfer Funds, Credit Balance Refund
5. **Closed (Obligations Met)** — Fully repaid
   - Actions: Goodwill Credit, Payout Refund
6. **Closed (Written Off)** — Marked as uncollectible
   - Actions: Recovery Payment, Undo Write-off
7. **Closed (Rescheduled)** — Original loan replaced by rescheduled terms
8. **Rejected** — Application denied
9. **Withdrawn by Applicant** — Client withdrew application

### Loan Transaction Types (`/loans/{loanId}/transactions`)

- **repayment** — Standard scheduled or ad-hoc repayment
- **waiveInterest** — Cancel accrued interest charges
- **writeoff** — Declare loan uncollectible (charge to loss reserve)
- **prepayLoan** — Early full/partial settlement
- **recoverypayment** — Collection after write-off
- **refundByCash** — Return overpayment to client
- **foreclosure** — Immediate closure with all amounts due
- **undowriteoff** — Reverse write-off and reactivate loan
- **goodwillCredit** — Credit adjustment as goodwill gesture
- **interestPaymentWaiver** — Waive interest portion only
- **payoutRefund** — Refund for overpayment via payout
- **merchantIssuedRefund** — Refund initiated by merchant partner
- **Transaction operations:** View details, Adjust amount/date, Undo transaction

### Payment Processing Strategies

Seven strategies control how payments are allocated across loan components:

1. **Mifos Standard:** Penalties → Fees → Interest → Principal
2. **HeavensFamily:** Principal → Interest → Penalties → Fees
3. **Creocore:** Interest → Principal → Penalties → Fees
4. **RBI India Standard:** All interest (current + overdue) → Principal → Penalties → Fees
5. **Principal-Interest-Penalties-Fees:** Principal first
6. **Interest-Principal-Penalties-Fees:** Interest first
7. **Early Payment Strategy:** Future principal allocation with interest/fees waived

**Business value:**
- Match payment allocation to regulatory requirements (e.g., RBI India mandates interest before principal)
- Optimize for borrower benefit (principal-first reduces total interest)
- Support multiple jurisdictions with different allocation rules

### Loan Rescheduling (`/rescheduleloans`)

**Capabilities:**
- Create reschedule request with new terms
- Preview impact on repayment schedule
- Approve or reject request
- Automatic creation of rescheduled loan

**Business value:**
- Retain clients who face temporary hardship
- Reduce write-offs by offering restructured terms
- Maintain performing portfolio quality
- Comply with regulatory restructuring requirements

### Loan Term Variations (`/loans/{loanId}/schedule`)

**What you can modify mid-loan:**
- Exception dates (skip payments)
- Due date variations (shift specific installments)
- Installment amount changes
- Interest rate changes

**Business value:**
- Handle seasonal income variations (agricultural lending)
- Accommodate client life events (illness, natural disaster)
- Offer flexibility without full rescheduling

### Delinquency Management

**Features:**
- Delinquency buckets and ranges (1-30 days, 31-60, 61-90, 90+)
- Delinquency tags automatically applied based on overdue days
- Delinquency action tracking (calls, visits, letters)
- NPA (Non-Performing Asset) automatic classification
- Delinquency-based provisioning

**Business value:**
- Early warning system for portfolio at risk
- Automated classification reduces manual oversight
- Drive collection actions based on delinquency severity
- Meet regulatory reporting requirements for NPAs

### Advanced Loan Features

- **Multi-disbursement / Tranches** — Phased disbursement for construction or project loans
- **Interest Recalculation** — Dynamic recalculation on early/late payments
- **Loan Interest Pause** — Temporarily halt interest accrual
- **Loan Re-aging** — Reset delinquency clock after partial payment
- **Progressive/Incremental Lending** — Increase loan sizes based on repayment history
- **Post-Dated Check Support** — Track PDC-based repayment commitments
- **External Asset Owner / Loan Sales** — Sell loan portfolios to external investors
- **GLIM (Group Lending for Individual Monitoring)** — Group loan with individual tracking
- **Disbursement to Savings** — Direct disbursement into client's savings account
- **Loan Officer Assignment/Reassignment** — Track and transfer portfolio responsibility

**Business value:**
- Construction finance with tranche releases
- Accurate interest calculations regardless of payment timing
- Portfolio liquidity through loan sales
- Incentive-aligned lending through progressive limits

---

## 4. Savings & Deposit Operations

### Savings Account Lifecycle

**States:** Submitted → Approved → Active → Closed / Withdrawn / Rejected

**Account commands:**
- approve, undoApproval, reject, withdraw, activate, close
- calculateInterest, postInterest
- block, unblock (restrict all transactions)
- blockCredit, unblockCredit (restrict deposits)
- blockDebit, unblockDebit (restrict withdrawals)
- assignSavingsOfficer, unassignSavingsOfficer
- updateWithHoldTax

### Savings Transactions

- **deposit** — Add funds to account
- **withdrawal** — Remove funds from account
- **holdAmount** — Place temporary hold (e.g., pending settlement)
- **releaseAmount** — Release held funds
- **modify** — Adjust transaction amount/date
- **undo** — Reverse a transaction

### Fixed Deposit Operations

- All savings operations plus:
- **prematureClose** — Early withdrawal with penalty
- **calculatePrematureAmount** — Preview penalty before closing
- Maturity handling and automatic renewal options

### Recurring Deposit Operations

- All fixed deposit operations plus:
- **updateDepositAmount** — Change recurring deposit amount

### Account Blocking

- Full account block (no transactions allowed)
- Credit-only block (deposits allowed, no withdrawals)
- Debit-only block (withdrawals allowed, no deposits)
- Hold amounts for pending clearance

**Business value:**
- Complete lifecycle management for all deposit types
- Interest posting automation reduces manual calculations
- Account blocking supports legal holds, dispute resolution
- Penalty enforcement for early withdrawal protects MFI funding
- Tax withholding automation for regulatory compliance

---

## 5. Share Account Operations

### Share Account Lifecycle

**States:** Pending → Approved → Active → Closed / Rejected

**Operations:**
- apply, approve, undoApproval, reject, activate, close
- **applyadditionalshares** — Request more shares
- **approveadditionalshares** — Approve share increase
- **rejectadditionalshares** — Deny share increase
- **redeemshares** — Cash out shares at current price

### Dividend Management (`/shareproducts/{id}/dividends`)

- Create dividend distribution per product
- Calculate dividends based on share holdings
- Post dividends to linked savings accounts
- Track dividend history

**Business value:**
- Build cooperative equity base
- Incentivize membership through profit sharing
- Track capital adequacy through share records
- Enable member governance through ownership records

---

## 6. Group & Center Lending

### Group Management (`/groups`)

**What you can create:**
- Solidarity groups (5-10 members)
- Self-help groups (10-20 members)
- Village banking groups (20-50 members)

**Operations:**
- Create, activate, close groups
- Associate/disassociate clients
- Assign staff and roles
- Transfer clients between groups
- Committee role assignment (chairman, secretary, treasurer)

**Group-level financial products:**
- **GLIM** — Group Loan with Individual Monitoring: single group loan, individual tracking per member
- **GSIM** — Group Savings with Individual Monitoring: single savings account, individual member deposits
- Group-level savings accounts
- Group-level charges

### Center Management (`/centers`)

**What you can create:**
- Centers (collections of groups, typically 4-8 groups)
- Center-level meetings and attendance tracking
- Center-level collection sheets

**Operations:**
- Create, activate, close centers
- Associate/disassociate groups
- Generate and save collection sheets

### Collection Sheets

**Available at three levels:**
- Individual collection sheets (`/collectionsheet`)
- Group collection sheets (`/groups/{id}?command=generateCollectionSheet`)
- Center collection sheets (`/centers/{id}?command=generateCollectionSheet`)

**What they capture:**
- Loan repayment amounts per member
- Savings deposit amounts per member
- Client attendance (present/absent/approved/leave)
- Dynamic transaction dates

**Business value:**
- Enable field officer operations in areas without connectivity
- Standardize group meeting collection process
- Track attendance patterns that correlate with repayment behavior
- Support joint liability models that reduce default risk
- Hierarchy (Client → Group → Center) mirrors MFI organizational structure

---

## 7. Accounting & General Ledger

### Chart of Accounts (`/glaccounts`)

**Account types:**
- Asset (1) — Cash, loans outstanding, fixed assets
- Liability (2) — Client deposits, borrowings, provisions
- Equity (3) — Share capital, retained earnings
- Income (4) — Interest income, fee income
- Expense (5) — Interest expense, operating costs, write-offs

**Features:**
- Hierarchical account structure (parent-child with header/detail accounts)
- Manual entries allowed flag per account
- Tag-based categorization
- GL code uniqueness enforcement
- Enable/disable accounts

### Journal Entries (`/journalentries`)

**Operations:**
- Create manual journal entries (multi-debit/multi-credit)
- Automated entries from loan, savings, and share transactions
- Update running balances
- Reverse specific entries
- Search and filter by account, date, office

### Accounting Rules (`/accountingrules`)

**What you can configure:**
- Automated GL posting rules
- Debit and credit account mappings per transaction type
- Rule templates for common patterns

### Financial Activity Mappings (`/financialactivityaccounts`)

**Map business events to GL accounts:**
- Loan disbursement → Asset/Liability accounts
- Interest accrual → Income accounts
- Fee collection → Income accounts
- Write-offs → Expense accounts
- Savings deposits → Liability accounts

### GL Closures (`/glclosures`)

- Close accounting periods
- Prevent posting to closed periods
- Support monthly, quarterly, annual close cycles

### Accrual Accounting (`/accrualaccounting`)

- Execute periodic accrual calculations
- Match revenue recognition to reporting periods
- Accrue interest income on active loans
- Accrue interest expense on deposits

### Provisioning (`/provisioningentries`, `/provisioningcriteria`)

**Provisioning criteria rules:**
- Define provision percentages by delinquency range
- Example: 0-30 days = 1%, 31-60 = 5%, 61-90 = 25%, 91-180 = 50%, 180+ = 100%
- Link criteria to loan products and offices

**Provisioning entries:**
- Generate provisioning journal entries
- Recreate provisions when criteria change
- Track provision adequacy over time

### Product-to-GL Account Mappings

- Map each loan product's transactions to specific GL accounts
- Map savings product transactions to GL accounts
- Map share product transactions to GL accounts

**Business value:**
- Complete double-entry bookkeeping system
- Regulatory-compliant financial reporting
- Automated transaction posting reduces errors
- Period-close process ensures reporting integrity
- Loan loss provisioning meets IFRS 9 / local requirements
- Multi-product GL mapping enables product-level profitability analysis

---

## 8. Charges, Fees & Tax

### Charge Definitions (`/charges`)

**Charge applies to:** Clients, Loans, Savings

**Charge time types:**
- Specified due date (manual billing)
- Loan disbursement (upfront fee)
- Loan approval
- Loan interest accrual
- First repayment
- Overdraft (savings)
- Deposit activation
- Share creation

**Calculation types:**
- Flat amount (fixed fee)
- Percentage of principal
- Percentage of interest
- Percentage of total outstanding

**Operations per entity:**
- Add charge, pay charge, waive charge, inactivate charge
- Track amounts: charged, paid, waived, outstanding

### Tax Management

**Tax Components (`/taxes/component`):**
- Define individual tax rates (e.g., VAT at 16%, withholding at 10%)
- Track rate history with effective dates
- Link to GL accounts for tax liability posting

**Tax Groups (`/taxes/group`):**
- Combine multiple tax components into groups
- Apply tax groups to savings products for automatic withholding
- Map tax groups to product configurations

**Business value:**
- Diversify revenue beyond interest (fees, commissions)
- Automate fee collection during disbursement, repayment, or closure
- Regulatory compliance with tax withholding requirements
- Track tax liability separately in GL
- Flexible fee structures per product and market segment

---

## 9. Interest Rates & Rate Management

### Floating Rates (`/floatingrates`)

**What you can create:**
- Benchmark interest rate definitions (central bank rate, LIBOR equivalent)
- Floating rate periods with effective dates and rates
- Rate change history tracking

**How they work:**
- Link floating rate to loan products
- Loan interest = floating rate + spread
- Automatic recalculation when benchmark changes

### Interest Rate Charts (`/interestratecharts`, `/interestratecharts/{chartId}/chartslabs`)

**What you can create:**
- Tiered interest rate structures for deposits
- Rate slabs based on deposit amount ranges
- Rate slabs based on tenure ranges
- Period types: days, weeks, months, years

**Used by:**
- Fixed deposit products
- Recurring deposit products

### Rate Management (`/rates`)

- Define custom rate definitions
- Apply rates to loan products

**Business value:**
- Market-responsive lending through floating rates
- Incentivize larger/longer deposits with tiered rates
- Transparent rate management with full history
- Regulatory compliance with rate disclosure requirements

---

## 10. Collateral & Guarantor Management

### Collateral Management

**Three levels:**

1. **Collateral Definitions** (`/collaterals`) — Master list of collateral types (property, vehicle, equipment, livestock, jewelry)

2. **Client Collateral** (`/clients/{id}/collateralmanagements`) — Register collateral owned by specific client, track quantity, unit price, total value

3. **Loan Collateral** (`/loans/{loanId}/collateralmanagements`) — Link client collateral to specific loan, allocate quantity against loan

**Business value:**
- Reduce lending risk through asset-backed security
- Track collateral coverage ratios across portfolio
- Support collateral-based lending products
- Enable collateral substitution and reallocation

### Guarantor Management (`/loans/{loanId}/guarantors`)

**Guarantor types:**
- Individual person guarantor
- Institution guarantor
- Another loan as guarantee (cross-guarantee)

**Data captured:**
- Personal details, identification, contact information
- Guarantee amount and relationship to borrower

**Operations:**
- Add/remove guarantors
- Recover from guarantors on default (`?command=recoverGuarantees`)
- Track guarantor liability and obligations

**Business value:**
- Social collateral through personal guarantees
- Cross-guarantee structures in group lending
- Institutional backing for larger loans
- Automated recovery workflow reduces collection costs

---

## 11. Fund Transfers & Standing Instructions

### Account Transfers (`/accounttransfers`)

**Transfer types:**
- Savings to Savings (same client or different)
- Savings to Loan (loan repayment from savings)
- Loan to Savings (refund to savings)
- Third-party transfers (between different clients)

**Features:**
- One-time transfer execution
- Refund by transfer capability
- Template-based transfer creation

### Standing Instructions (`/standinginstructions`)

**What you can create:**
- Automated recurring transfers between accounts
- Scheduled loan repayments from savings accounts
- Regular savings transfers between accounts

**Configuration:**
- Amount: fixed or calculated
- Frequency: Monthly, Quarterly, Half-yearly, Yearly, One-time
- Validity period: from date to date
- Status tracking: Active, Closed, Closed by User
- Execution history with success/failure tracking

**Business value:**
- Automate loan repayments from savings (reduces delinquency)
- Enable sweep arrangements between accounts
- Reduce manual transaction processing
- Improve payment discipline through automation

---

## 12. Collection & Repayment Operations

### Collection Sheets

**Individual collection:** Process payments for individual clients in bulk
**Group collection:** Process payments for all members of a group in one operation
**Center collection:** Process payments for all groups in a center

**Data captured per sheet:**
- Loan repayment amounts
- Savings deposit amounts
- Attendance tracking (present, absent, approved leave)
- Payment date

### Bulk Operations

- **Bulk Loan Reassignment** — Transfer portfolios between loan officers
- **Bulk Import** — Template-based mass data import for clients, loans, savings, products
- **Batch API** — Send multiple API requests in a single call with cross-request dependencies

**Business value:**
- Efficient field operations — process entire meeting in one transaction
- Attendance tracking correlates with repayment patterns
- Bulk reassignment enables smooth staff transitions
- Import capabilities speed up onboarding of existing portfolios

---

## 13. Maker-Checker Approval Workflows

### How It Works

**Configuration:** Enable/disable per permission via `/permissions`

**Process:**
1. **Maker** performs an action (create client, approve loan, etc.)
2. Action is held in pending state
3. **Checker** reviews pending actions in checker inbox (`/makercheckers`)
4. Checker approves or rejects each pending action
5. On approval, action is committed to the system

**Supported operations:**
- Client creation and modification
- Loan application approval
- Loan disbursement
- Loan rescheduling
- Savings account creation
- Product creation and modification
- Configuration changes
- Any operation with maker-checker flag enabled

**Business value:**
- Dual-authorization control prevents unauthorized actions
- Fraud prevention through separation of duties
- Regulatory compliance with internal controls
- Audit trail for all approvals and rejections
- Risk management through review workflows

---

## 14. Reports & Analytics

### Report Management

**Report types:**
- **Table reports** — Structured data tables
- **Chart reports** — Bar charts, pie charts, visual analytics
- **Pentaho reports** — Business intelligence and formatted reports

**Report categories:**
- Loan portfolio reports (PAR, aging, delinquency, disbursement)
- Client reports (demographics, lifecycle, activation)
- Savings reports (balances, transactions, interest)
- Financial reports (trial balance, income statement, balance sheet)
- Group and center reports
- Staff performance reports

### Report Execution (`/runreports/{reportName}`)

**Output formats:** JSON, CSV, XLS (Excel binary)

**Dynamic parameters (19 types):**
- Date range selection (start/end dates)
- Office filter
- Loan officer filter
- Currency filter
- Fund filter
- Product filters (loan, savings, share)
- Loan purpose filter
- PAR type selection
- Pretty print formatting

### Report Mailing Jobs (`/reportmailingjob`)

**What you can configure:**
- Schedule: Daily, Weekly, Monthly
- Recipients: Multiple email addresses
- Report with parameters
- Date range specification

**Business value:**
- Automated regulatory reporting
- Management dashboards without manual generation
- Portfolio-at-risk monitoring
- Staff KPI tracking and performance reviews
- Donor and investor reporting
- Board-ready financial statements

### MIX Reports (`/mixreport`, `/mixtaxonomy`)

- Generate Microfinance Information Exchange standard reports
- Map internal data to MIX taxonomy fields
- International benchmarking and transparency

---

## 15. User Management & Access Control

### User Management (`/users`)

**What you can create:**
- Staff user accounts (loan officers, tellers, managers)
- Self-service user accounts (linked to specific clients)
- Administrative accounts

**User properties:**
- Username, password, email
- First name, last name
- Assigned office
- Assigned roles (multiple)
- Password expiration settings
- Self-service flag with client linkage

### Role-Based Access Control (`/roles`)

**What you can configure:**
- Custom roles with granular permissions
- 100+ individual permission codes covering every system action
- Permission examples:
  - `CREATE_CLIENT`, `READ_CLIENT`, `UPDATE_CLIENT`, `DELETE_CLIENT`
  - `APPROVE_LOAN`, `DISBURSE_LOAN`, `REPAYMENT_LOAN`
  - `CREATE_LOANCHARGE`, `WAIVECHARGE_LOAN`
  - `WRITEOFF_LOAN`, `FORECLOSURE_LOAN`
  - `CREATE_GUARANTOR`, `CREATE_COLLATERAL`
  - `APPROVE_SAVINGS`, `DEPOSIT_SAVINGS`, `WITHDRAWAL_SAVINGS`
  - `READ_REPORT`, `CREATE_DATATABLE`
  - And many more

### Authentication Methods

1. **Basic Authentication** — Username/password with Base64 encoding
2. **OAuth2** — Token-based auth with refresh tokens (configurable providers)
3. **Two-Factor Authentication (2FA)** — One-time codes via SMS or email
4. **OIDC (OpenID Connect)** — Integration with Zitadel, Keycloak, or any OIDC provider

**Business value:**
- Least-privilege access ensures data security
- Role-based access matches organizational hierarchy
- Segregation of duties supports regulatory compliance
- SSO integration reduces password fatigue
- 2FA protects high-risk operations

---

## 16. System Configuration & Business Rules

### Global Configurations (`/configurations`)

**Key configurable business rules:**
- `maker-checker` — Enable/disable dual authorization (default: false)
- `amazon-S3` — Enable cloud document storage
- `reschedule-future-repayments` — Allow future repayment rescheduling
- `allow-transactions-on-non-workingday` — Allow business on non-working days
- `reschedule-repayments-on-holidays` — Auto-adjust due dates around holidays
- `allow-transactions-on-holiday` — Allow holiday transactions
- `savings-interest-posting-current-period-end` — Interest posting timing
- `financial-year-beginning-month` — Financial year start (1-12)
- `meetings-mandatory-for-jlg-loans` — Require group meetings for JLG loans

### Organizational Codes & Values (`/codes`, `/codes/{id}/codevalues`)

**What you can define:**
- Gender classifications
- Client types and categories
- Loan purposes
- Payment types
- Address types
- Relationship types
- Any custom enumeration

### Account Number Formats (`/accountnumberformats`)

- Define auto-numbering strategies for loans, savings, shares, clients
- Prefix patterns, sequential numbering, check digits

### Holidays (`/holidays`)

- Define institution-wide holidays
- Specify affected offices
- Automatic repayment date adjustment around holidays

### Working Days (`/workingdays`)

- Define business days (e.g., Mon-Fri, Mon-Sat)
- Impact on transaction processing, due dates, and scheduling

### Password Preferences (`/passwordpreferences`)

- Minimum password length
- Password complexity regex patterns
- Password expiration policies

**Business value:**
- Customize platform behavior to local regulations and culture
- Automate holiday handling across multi-branch operations
- Standardize data entry through coded values
- Enforce security policies organization-wide

---

## 17. Custom Data & Data Tables

### Data Tables (`/datatables`)

**What you can create:**
- Custom field sets attached to any core entity
- Unlimited additional data collection beyond standard fields
- Both one-to-one and one-to-many relationships

**Supported entities:**
- Clients (m_client)
- Loans (m_loan)
- Savings (m_savings_account)
- Groups (m_group)
- Offices (m_office)
- Loan Products (m_product_loan)
- Savings Products (m_savings_product)

**Column types:**
- Boolean, Date, DateTime
- Decimal, Number
- String, Text
- Dropdown (linked to code values)

### Entity-Datatable Checks (`/entityDatatableChecks`)

**What you can enforce:**
- Require specific data table entries before lifecycle transitions
- Example: Require KYC data table completion before client activation
- Example: Require risk assessment before loan approval

**Business value:**
- Capture any data field without modifying core code
- Enforce data collection workflows at critical lifecycle points
- Customize data capture per product, office, or client type
- Build compliance checklists that block operations until complete
- Support donor-specific reporting requirements

---

## 18. Document & Note Management

### Document Management (`/{entityType}/{entityId}/documents`)

**Supported entities:** Clients, Loans, Savings, Groups, Centers

**Operations:**
- Upload documents (multipart file upload)
- Download binary files
- List and retrieve document metadata
- Update descriptions
- Delete documents

**Storage options:**
- Local filesystem storage
- Amazon S3 cloud storage (with IAM credentials)
- File type validation (PDF, DOC, XLS, images via regex/MIME whitelist)

### Notes (`/{resource}/{resourceId}/notes`)

**Supported resources:** Clients, Loans, Savings, Groups

**Operations:** Create, List, Retrieve, Update, Delete

**Fields:** Note type, content, creator, timestamps

**Business value:**
- Digital document management eliminates paper files
- Cloud storage ensures document availability across branches
- Notes enable institutional knowledge sharing
- Audit trail on all document and note modifications

---

## 19. Surveys & Social Performance

### Survey Management (`/surveys`, `/surveys/{id}/scorecards`)

**What you can create:**
- Social performance measurement (SPM) surveys
- Progress out of Poverty Index (PPI) questionnaires
- Client satisfaction surveys
- Impact assessment surveys

**Components:**
- Survey definitions with questions
- Lookup tables for scoring
- Scorecards mapping answers to scores
- Likelihood values for poverty measurement
- Poverty line definitions per country/region

### Self-Service Surveys

- Clients can complete surveys through self-service API
- Historical scorecard tracking shows trends over time

**Business value:**
- Measure social impact alongside financial performance
- PPI compliance for social investors and donors
- Track client wellbeing and business growth over time
- Support Social Performance Management (SPM) framework
- Evidence-based reporting for impact investors

---

## 20. Communication & Campaigns

### SMS System (`/sms`, `/smscampaigns`)

**What you can create:**
- Individual SMS messages
- SMS campaigns with targeting rules
- Triggered SMS notifications (event-based)
- Scheduled campaigns (one-time or recurring)

**Features:**
- Template-based message composition with variable substitution
- Campaign activation/deactivation
- Delivery status tracking
- Business rule-based targeting

### Email System (`/email`, `/emailcampaigns`, `/emailconfiguration`)

**What you can create:**
- Individual emails
- Email campaigns with templates
- Scheduled email delivery
- Attachment support

**Configuration:**
- SMTP server settings
- Authentication credentials
- Provider integration

### Push Notifications

- Firebase Cloud Messaging (FCM) integration
- In-app notification system
- Event-triggered notifications
- Read/unread tracking

**Business value:**
- Automated payment reminders reduce delinquency
- Campaign marketing for new products
- Regulatory notices and account statements
- Event-driven alerts (approval, disbursement, due date)
- Multi-channel reach (SMS for unbanked, email for digital users)

---

## 21. Self-Service Portal

### Available Self-Service APIs (`/self/` prefix)

**Client operations:**
- View own profile and linked accounts
- View own account summaries (loans, savings, shares)
- Update own password

**Loan self-service:**
- Browse available loan products
- Submit loan application
- View own loan details, schedule, transactions, charges
- Withdraw own loan application
- View guarantor obligations

**Savings self-service:**
- Browse available savings products
- Open savings account
- View own savings details, transactions, charges

**Share self-service:**
- Browse available share products
- Apply for shares
- View own share account

**Transfer self-service:**
- Transfer between own accounts
- Third-party transfers to beneficiaries
- Manage beneficiary list (CRUD)

**Other self-service:**
- Pocket accounts (favorites/quick-access grouping)
- Self-scoped report execution
- Survey completion and scorecard submission
- Device registration for push notifications
- Self-registration for new users

**Current status:** Backend APIs exist but **no frontend UI is built yet**

**Business value:**
- Reduce branch foot traffic and operational costs
- 24/7 account access for clients
- Enable mobile and digital banking channels
- Client empowerment through self-service
- Reduce transaction processing costs
- **Major opportunity:** Building the self-service UI would immediately enable digital banking

---

## 22. Scheduled Jobs & Automation

### Job Management (`/jobs`, `/scheduler`)

**Available scheduled jobs:**
- **Loan COB (Close of Business)** — End-of-day loan processing (interest accrual, delinquency updates, fee posting)
- **Journal Entry Aggregation** — Consolidate GL entries for performance
- **Report Mailing** — Scheduled report delivery
- **Interest Posting** — Periodic savings interest calculation and posting
- **Standing Instruction Execution** — Process recurring transfers
- **Delinquency Classification** — Update delinquency tags
- **Provisioning Calculation** — Compute loan loss provisions

**Job features:**
- Configurable schedule (cron-based)
- Partitioned processing for large portfolios (chunk size, partition count)
- Thread pool configuration per job
- Retry mechanisms with configurable limits
- Stuck job detection and recovery
- Job execution history and monitoring
- Manual job triggering

### COB (Close of Business) Processing

**Specialized capabilities:**
- Loan account locking during processing (prevents concurrent modifications)
- Business step configuration (customize COB workflow)
- COB catch-up for missed processing days
- Multi-threaded partitioned execution for performance

**Business value:**
- Automate daily/periodic processing that would require manual effort
- Ensure consistent interest calculations and fee posting
- Automated delinquency tracking and classification
- Scheduled reporting without staff intervention
- Scalable processing for growing portfolios

---

## 23. Multi-Tenancy & Branch Operations

### Multi-Tenancy Architecture

**How it works:**
- Each tenant has its own database (complete data isolation)
- Tenant identification via HTTP header: `Fineract-Platform-TenantId`
- Default tenant pre-configured, additional tenants addable

**Tenant configuration:**
- Database host, port, credentials per tenant
- Timezone per tenant
- Connection pool sizing per tenant
- Master password for encryption per tenant
- Read-only replica support per tenant

### Office Hierarchy (`/offices`)

**What you can create:**
- Head office (root)
- Regional offices (branches of head office)
- Branch offices (sub-branches)
- Service points or satellite offices
- Unlimited nesting depth

**Features:**
- Staff assignment to offices
- Client assignment to offices
- Report scoping by office hierarchy
- GL account scoping by office

### Instance Modes

**Three deployment modes:**
1. **Standalone** — Single server handles everything (default)
2. **Batch Manager** — Schedules and coordinates batch jobs, runs Liquibase migrations
3. **Batch Worker** — Executes batch jobs assigned by manager, no migration responsibility

**Scaling pattern:**
- 1 Manager + N Workers for large portfolios
- Workers can be scaled horizontally
- Communication via message broker (ActiveMQ, Kafka)

**Business value:**
- Serve multiple MFIs from a single platform (SaaS model)
- Complete data isolation between tenants
- Branch hierarchy mirrors organizational structure
- Scale processing capacity by adding workers
- Read replicas for reporting without impacting transactions

---

## 24. Teller & Cash Management

### Teller Management (`/tellers`)

**What you can create:**
- Teller stations per branch/office
- Teller configurations with operating hours

### Cashier Management (`/tellers/{id}/cashiers`)

**What you can create:**
- Cashier assignments to tellers
- Cash allocation (opening float)
- Cash settlement (end-of-day reconciliation)

**Operations:**
- Allocate cash to cashier
- Settle cash from cashier
- View cashier transaction history
- Cashier transaction journal
- Summary reports

**Business value:**
- Track cash across all teller points
- Daily cash reconciliation
- Fraud prevention through cash tracking
- Opening/closing balance management
- Accountability per cashier

---

## 25. External Integrations

### Credit Bureau Integration (`/CreditBureauConfiguration`, `/creditBureauIntegration`)

**What you can configure:**
- Credit bureau provider settings
- Organisation-to-bureau linkage
- Loan product-to-bureau mappings
- Credit report retrieval for loan applicants

**Business value:**
- Informed lending decisions through external credit data
- Reduce default risk with credit history checks
- Regulatory compliance with credit reporting requirements

### Interoperability — Mojaloop (`/interop`)

**What you can do:**
- Register client identifiers for mobile money
- Process KYC lookups
- Create and process quotes
- Prepare and commit transfers
- Track interoperability transactions

**Business value:**
- Connect to national payment switches
- Enable mobile money integration
- Cross-institution transfers
- Financial inclusion through interoperability

### Amazon S3

**Configuration:** `fineract.content.s3.*`

**Features:**
- Cloud document storage
- Configurable bucket, region, credentials
- Path-style or virtual-host addressing

### SMTP Email

- Configurable via external services
- Used for report delivery, campaigns, notifications

### SMS Gateway

- Pluggable provider interface
- Used for campaigns, reminders, OTP delivery

**Business value:**
- Leverage existing financial infrastructure (payment switches, credit bureaus)
- Cloud storage for document durability
- Multi-channel communication with clients

---

## 26. Event System & Webhooks

### Business Events

**Event architecture:**
- All business operations emit events
- Events can be consumed internally or externally
- Bulk event support for batch operations

**Event categories:**
- Client lifecycle events (creation, activation, closure)
- Loan lifecycle events (application, approval, disbursement, repayment, write-off)
- Savings lifecycle events (creation, deposit, withdrawal, closure)
- Deposit lifecycle events
- Group and center events
- Share account events
- Data table events (entry created, updated, deleted)
- Journal entry events
- Custom events via hooks

### External Event Configuration (`/externalservice`)

**Event delivery options:**
1. **Spring Events** — Internal pub-sub (default, single instance)
2. **JMS / ActiveMQ** — Durable message queuing for multi-instance
3. **Apache Kafka** — High-throughput distributed streaming
4. **AWS MSK** — Managed Kafka on AWS

**Event status tracking:** Pending → Sent → Failed → Acknowledged

### Webhooks (`/hooks`)

**What you can configure:**
- HTTP endpoint URL for event delivery
- Event types to listen for (loan.create, savings.deposit, etc.)
- Custom HTTP headers
- Auto-generated headers: X-Mifos-Entity, X-Mifos-Action, X-Mifos-Platform-TenantId

**Business value:**
- Real-time integration with external systems
- Event-driven architecture for modern applications
- Webhook notifications to partner systems
- Audit stream for compliance systems
- Foundation for AI/ML event processing

---

## 27. Plugin & Custom Module System

### Architecture

**Pattern:** `custom/{company}/{category}/{module}/`

**Each plugin module contains:**
- Java source code (custom business logic)
- Database migrations (Liquibase XML changelogs)
- Spring Boot AutoConfiguration
- Custom API resources
- Custom event handlers

**Example modules:**
- `custom/acme/loan/cob/` — Custom close-of-business processor
- `custom/acme/loan/job/` — Custom batch job
- `custom/acme/loan/processor/` — Custom transaction processor
- `custom/acme/event/externalevent/` — Custom event source
- `custom/acme/note/service/` — Custom note handling

### How it works

- Modules auto-discovered via `settings.gradle` pattern matching
- Each module is an isolated Gradle subproject
- Spring Boot auto-configuration wires modules at startup
- Custom Docker image builds include all custom modules

**Business value:**
- Extend platform without forking core code
- Custom business logic for specific market requirements
- Custom integrations with local payment systems
- Upgradeable: custom modules survive core platform updates
- Partner/vendor ecosystem for specialized modules

---

## 28. Observability & Monitoring

### Prometheus Metrics

**What's monitored:**
- Spring Boot Actuator metrics (JVM, threads, memory, GC)
- HTTP request metrics (count, latency, error rate)
- Database connection pool metrics
- Custom application metrics
- Scrape interval: 5 seconds for Fineract, 15 seconds global

### Grafana Dashboards

**Pre-built dashboards:**
- `fineract-spring-boot.json` — JVM, HTTP, and application metrics
- `fineract-loki.json` — Log search and analysis

**Data sources pre-configured:**
- Prometheus (metrics)
- Loki (logs)
- Tempo (traces)

### Loki Log Aggregation

- Centralized log collection from all services
- Multiline log parsing and regex extraction
- Docker logging driver integration
- Log search through Grafana

### Tempo Distributed Tracing

**Supported protocols:**
- Jaeger (port 14268)
- OTLP gRPC (port 4317) and HTTP (port 4318)
- Zipkin (port 9411)

**Features:**
- End-to-end request tracing
- Service-to-service call visualization
- Performance bottleneck identification

### CloudWatch Integration

- Export metrics to AWS CloudWatch
- Configurable namespace and region
- 1-minute step intervals

**Current status:** All configured in Docker Compose but **disabled by default**

**Business value:**
- Proactive issue detection before client impact
- Performance optimization through metrics analysis
- Compliance with SLA monitoring
- Root cause analysis with distributed tracing
- Centralized logging for multi-instance deployments

---

## 29. Deployment & Infrastructure

### Deployment Targets

1. **Railway** — PaaS deployment (recommended for quick setup)
   - Frontend + Backend + MySQL as Railway services
   - Auto-SSL, health checks, restart policies
   - Environment variable management

2. **Cloudflare Pages + Oracle Cloud** — Split deployment
   - Frontend on Cloudflare CDN (global edge)
   - Backend on Oracle Cloud VM (Always Free tier eligible)
   - MariaDB on Oracle VM

3. **Docker Compose (Local/VPS)** — Full control
   - Multiple compose variants:
     - MariaDB, PostgreSQL, or H2
     - With ActiveMQ or Kafka
     - With observability stack
     - With custom modules
   - Manager + Worker scaling

4. **Kubernetes** — Enterprise scaling (via Docker images)

5. **AWS** — CloudWatch, MSK, S3 integrations ready

### Database Options

- **MariaDB 11.4** — Default, well-tested
- **PostgreSQL 16** — Alternative with advanced features
- **MySQL** — Railway deployment default
- **H2** — Development and testing

### Frontend Infrastructure

- **Nginx** — Production web server with:
  - SPA routing (try_files → index.html)
  - Asset caching (1-year immutable for hashed files)
  - No-cache for runtime config (env.js, manifest, service worker)
  - Gzip compression

- **Runtime Configuration** — Environment variables injected at container start via `envsubst`

- **Service Worker (PWA)** — Offline capability, asset caching, update detection

### CI/CD Pipelines

**Frontend (GitHub Actions):**
- Lint (ESLint), Style (Stylelint), Format (Prettier), HTML (HTMLHint)
- Build verification
- Deploy to GitHub Pages
- TestRigor integration tests

**Backend (GitHub Actions):**
- Multi-database test matrix (MariaDB, MySQL, PostgreSQL)
- Docker image builds and Docker Hub publishing
- Cucumber behavior tests
- End-to-end tests
- SonarQube code quality
- Message broker smoke tests

**Business value:**
- Multiple deployment options for different budget and scale needs
- Database flexibility for vendor preferences
- CI/CD ensures code quality before deployment
- PWA capability enables mobile-like experience
- Infrastructure-as-code through Docker Compose

---

## 30. Security & Authentication

### Authentication Methods

1. **Basic Auth** — Username/password (default)
2. **OAuth2** — Token-based with configurable providers
3. **OIDC** — OpenID Connect (Zitadel, Keycloak)
4. **Two-Factor Authentication** — OTP via SMS or email

### Security Features

- **HSTS** — HTTP Strict Transport Security (flag-gated)
- **SSL/TLS** — Native TLS support on port 8443
- **CORS** — Cross-origin request handling
- **Session Management** — Configurable idle timeout (default 5 minutes)
- **Password Policies** — Minimum length, complexity regex, expiration
- **SQL Injection Protection** — Multi-pattern detection (blind, timing, entry-point)
- **File Upload Validation** — MIME type and extension whitelisting
- **IP Tracking** — Client IP logging capability
- **Correlation IDs** — Request tracing across services
- **Idempotency Keys** — Prevent duplicate transaction processing
- **Audit Trails** — Complete command audit with who/when/what
- **Role-Based Access** — 100+ granular permissions

**Business value:**
- Multi-layer security protects financial data
- Regulatory compliance with data protection requirements
- Fraud prevention through authentication and authorization
- Complete audit trail for regulatory examination
- Protection against common web vulnerabilities

---

## 31. Internationalization & Localization

### Supported Languages (12)

- English (en-US)
- Spanish (es-MX)
- French (fr-FR)
- German (de-DE)
- Portuguese (pt-PT)
- Italian (it-IT)
- Korean (ko-KO)
- Czech (cs-CS)
- Lithuanian (lt-LT)
- Latvian (lv-LV)
- Nepali (ne-NE)
- Swahili (sw-SW)

### Localization Features

- Date format localization per locale
- Currency formatting per locale
- Number formatting per locale
- Translation file loading via ngx-translate
- Locale-based API calls for correct formatting
- Multi-currency support (enable any ISO currency)

**Business value:**
- Deploy in any country with local language support
- Serve multi-language client bases
- Regulatory compliance with local language requirements
- Easy to add new languages through translation files

---

## 32. Batch & Bulk Operations

### Batch API (`/batches`)

**What you can do:**
- Submit multiple API requests in a single HTTP call
- Chain requests with dependency references (use result of request A in request B)
- Wrap all requests in a single transaction (atomic processing)
- Error handling per individual request

**Use cases:**
- Bulk client creation
- Batch loan applications
- Mass disbursement processing
- Bulk payment posting

### Bulk Import

- Template-based CSV/Excel import
- Supported entities: Clients, Loans, Savings, Products, Charges
- Validation and error reporting

### Bulk Loan Operations

- Bulk loan reassignment between officers
- Collection sheet bulk processing

**Business value:**
- Dramatically reduce processing time for batch operations
- Data migration from other systems
- Month-end bulk processing
- Portfolio transfers between officers or branches

---

## 33. Search & Discovery

### Global Search (`/search`)

- Search across clients, loans, savings, groups, centers
- Search by name, ID, account number, external ID
- Result type identification
- Configurable result limit

### Advanced Client Search (`/search/advance`)

- Search by client name, loan account number, savings account number
- Pagination support (offset, limit)
- Detailed result information

### Ad-Hoc Queries (`/adhocquery`)

- Custom SQL-based queries
- Dynamic parameter support

**Business value:**
- Quick client lookup for teller and call center operations
- Cross-entity search reduces navigation time
- Advanced search for compliance investigations

---

## 34. Features Awaiting Activation

These features exist in the codebase and need only configuration changes to enable:

### Config-Only Activation (Environment Variables)

1. **Prometheus Metrics** — Set `FINERACT_MANAGEMENT_ENDPOINT_WEB_EXPOSURE_INCLUDE=health,info,prometheus`
   - **Impact:** Real-time system monitoring and alerting

2. **Structured JSON Logging** — Set `fineract.logging.json.enabled=true`
   - **Impact:** Machine-parseable logs for centralized analysis

3. **HSTS Headers** — Set `fineract.security.hsts.enabled=true`
   - **Impact:** Force HTTPS connections, prevent downgrade attacks

4. **Correlation ID Tracking** — Set `fineract.correlation.enabled=true`
   - **Impact:** End-to-end request tracing across services

5. **Two-Factor Authentication** — Set `fineract.security.2fa.enabled=true`
   - **Impact:** Additional security layer for sensitive operations

6. **OAuth2 Authentication** — Set `fineract.security.oauth2.enabled=true`
   - **Impact:** Token-based authentication, SSO capability

7. **OIDC Authentication** — Set `FINERACT_PLUGIN_OIDC_ENABLED=true` with provider details
   - **Impact:** Enterprise SSO with Zitadel, Keycloak, etc.

8. **Maker-Checker Workflow** — Enable per-permission in `/configurations`
   - **Impact:** Dual authorization for critical operations

9. **HTTP Response Caching** — Set `MIFOS_HTTP_CACHE_ENABLED=true`
   - **Impact:** Faster repeated queries, reduced server load

10. **External Events (Kafka)** — Set `FINERACT_EXTERNAL_EVENTS_KAFKA_ENABLED=true`
    - **Impact:** Real-time event streaming to external consumers

11. **External Events (ActiveMQ)** — Set `FINERACT_EXTERNAL_EVENTS_PRODUCER_JMS_ENABLED=true`
    - **Impact:** Durable message queuing for event consumers

12. **Self-Service Module** — Set `fineract.module.self-service.enabled=true`
    - **Impact:** Enable client-facing API endpoints

13. **Investor Module** — Set `fineract.module.investor.enabled=true`
    - **Impact:** External asset owner and loan sale capabilities

14. **IP Tracking** — Set `fineract.ip-tracking.enabled=true`
    - **Impact:** Client IP logging for security and audit

### Features Needing UI Development

15. **Self-Service Portal** — Backend APIs exist at `/self/*`, needs Angular frontend
    - **Impact:** Digital banking channel for clients

16. **Advanced Analytics Dashboard** — Data exists in APIs, needs visualization components
    - **Impact:** Real-time portfolio monitoring and decision support

17. **Mobile App** — All APIs are REST/JSON, needs mobile frontend
    - **Impact:** Field officer and client mobile access

18. **Client Onboarding Wizard** — Data tables and templates exist, needs guided UI
    - **Impact:** Streamlined new client enrollment

---

## 35. AI & Intelligent Automation Opportunities

### Credit Scoring & Risk Assessment

**What can be built:**
- ML model that analyzes repayment history, savings patterns, and client demographics
- Automated credit scoring at loan application
- Risk-based pricing (interest rate adjustment based on score)
- Pre-approved loan offers based on client behavior

**Data available:**
- Complete loan repayment history
- Savings transaction patterns
- Delinquency history
- Client demographics and KYC data
- Group membership and peer behavior
- Credit bureau reports

**Business impact:** Faster loan decisions, reduced default rates, data-driven lending

### Delinquency Prediction & Prevention

**What can be built:**
- Early warning model using payment pattern changes
- Automated collection priority scoring
- Trigger-based intervention (SMS, call, visit) based on risk level
- Portfolio-at-risk forecasting

**Data available:**
- Payment timing patterns (early/on-time/late)
- Payment amount patterns (full/partial)
- Savings balance trends
- Group attendance records
- Season and economic indicators

**Business impact:** Proactive collections reduce write-offs by 20-40%

### Intelligent Product Recommendations

**What can be built:**
- Product recommendation engine based on client profile and lifecycle
- Cross-sell and upsell suggestions (savings to loan, loan to insurance)
- Optimal loan sizing based on repayment capacity analysis
- Graduation pathway recommendations

**Business impact:** Higher products-per-client ratio, increased revenue per client

### Chatbot & Conversational Interface

**What can be built:**
- WhatsApp/SMS chatbot for account inquiries
- Automated FAQ responses
- Transaction processing via conversational interface
- Loan application via chat

**Business impact:** 24/7 client service, reduced call center costs

### Fraud Detection

**What can be built:**
- Anomaly detection on transaction patterns
- Duplicate client detection (identity matching)
- Unusual loan officer behavior flagging
- Ghost client detection

**Business impact:** Reduce fraud losses, protect institutional reputation

### Portfolio Optimization

**What can be built:**
- Optimal branch allocation models
- Loan officer territory optimization
- Product mix optimization by region
- Cash flow forecasting for liquidity management

**Business impact:** Better resource allocation, improved capital efficiency

### Document Intelligence

**What can be built:**
- OCR for KYC document processing
- Automated document classification
- Identity verification through photo matching
- Contract generation with AI-assisted terms

**Business impact:** Faster onboarding, reduced manual data entry

### MCP Server Integration

**What can be built (8 proposed servers):**

1. **Fineract Core MCP Server** — AI agent access to all CRUD operations
2. **Portfolio Analytics MCP Server** — Real-time portfolio metrics and trends
3. **Client Intelligence MCP Server** — 360-degree client view with behavioral analysis
4. **Risk Management MCP Server** — Portfolio risk metrics and stress testing
5. **Compliance MCP Server** — Regulatory reporting and audit automation
6. **Operations MCP Server** — Branch performance and staff KPIs
7. **Treasury MCP Server** — Liquidity management and cash flow forecasting
8. **Impact Measurement MCP Server** — Social performance and ESG metrics

**Business impact:** AI agents can autonomously query, analyze, and act on banking data

---

## 36. Recommended New Integrations

### Payment & Financial Infrastructure

1. **Mobile Money APIs** (M-Pesa, MTN MoMo, Airtel Money)
   - Enable loan disbursement and repayment via mobile money
   - Reach unbanked clients without bank accounts
   - Reduce cash handling costs

2. **National Payment Switches** (via Mojaloop — already partially integrated)
   - Cross-institution transfers
   - National identity verification
   - Real-time gross settlement

3. **Card Payment Integration** (Visa, Mastercard, local schemes)
   - Debit card-linked savings accounts
   - ATM access for depositors
   - POS payment collection

4. **USSD Gateway**
   - Feature phone access for basic transactions
   - Account balance inquiries
   - Loan repayment
   - Reaches clients without smartphones

### Identity & Compliance

5. **National ID Verification APIs**
   - Automated KYC verification
   - Reduce identity fraud
   - Regulatory compliance

6. **Credit Reference Bureau APIs** (additional bureaus beyond current integration)
   - Multi-bureau credit checks
   - Automated credit reporting
   - Industry-wide default prevention

7. **Anti-Money Laundering (AML) Services**
   - Transaction monitoring
   - Sanctions screening
   - Suspicious activity reporting

### Business Tools

8. **Accounting Software Integration** (QuickBooks, Sage, Tally)
   - Export GL data to external accounting systems
   - Reconciliation automation
   - Tax filing preparation

9. **Insurance Partner APIs**
   - Credit life insurance linkage
   - Crop insurance for agricultural lending
   - Health insurance products

10. **CRM Integration** (Salesforce, HubSpot)
    - Client relationship tracking beyond financial transactions
    - Sales pipeline for new products
    - Client communication history

### Communication & Engagement

11. **WhatsApp Business API**
    - Transactional notifications
    - Document sharing (statements, receipts)
    - Two-way client communication
    - Chatbot integration

12. **Email Service Providers** (SendGrid, Mailgun, SES)
    - High-volume email delivery
    - Email template management
    - Delivery analytics

### Data & Analytics

13. **Business Intelligence Tools** (Metabase, Superset, Power BI)
    - Advanced portfolio analytics
    - Custom dashboard creation
    - Self-service reporting for management

14. **Data Warehouse** (BigQuery, Snowflake, Redshift)
    - Historical data analysis
    - Trend analysis and forecasting
    - Cross-tenant analytics (for SaaS operators)

### Cloud & Infrastructure

15. **Cloud Object Storage** (Azure Blob, Google Cloud Storage)
    - Alternative to S3 for document storage
    - Multi-cloud strategy

16. **Identity Providers** (Auth0, Okta, Microsoft Entra)
    - Enterprise SSO
    - Multi-factor authentication
    - User lifecycle management

17. **API Gateway** (Kong, AWS API Gateway, Azure APIM)
    - Rate limiting and throttling
    - API key management
    - Usage analytics and billing

18. **Container Orchestration** (Kubernetes, ECS)
    - Auto-scaling for variable workloads
    - Zero-downtime deployments
    - Multi-region deployment

---

## Summary: Platform Capabilities at a Glance

| Category | Count | Status |
|----------|-------|--------|
| Financial product types | 5 (Loan, Savings, FD, RD, Share) | Active |
| Product configuration fields | 100+ per product type | Active |
| API endpoints | 200+ | Active |
| Frontend modules | 63 | Active (23 eagerly loaded) |
| Frontend components | 540+ | Active |
| Frontend services | 48+ | Active |
| Backend modules | 21 core + custom | Active |
| Payment processing strategies | 7 | Active |
| Loan transaction types | 12+ | Active |
| Savings transaction types | 6+ | Active |
| GL account types | 5 | Active |
| Permission codes | 100+ | Active |
| Supported languages | 12 | Active |
| Supported databases | 3 (MariaDB, PostgreSQL, MySQL) | Active |
| Message brokers | 4 (Spring, ActiveMQ, Kafka, AWS MSK) | Configurable |
| Deployment targets | 5+ | Active |
| Observability tools | 4 (Prometheus, Grafana, Loki, Tempo) | Configured, disabled by default |
| CI/CD workflows | 12+ | Active |
| Feature flags (frontend) | 15+ | Configurable |
| Feature flags (backend) | 20+ | Configurable |
| Self-service API endpoints | 40+ | Backend ready, no frontend |
| Scheduled job types | 7+ | Active |
| Report types | 3 (Table, Chart, Pentaho) | Active |
| Survey/scorecard features | Full SPM framework | Active |
| Webhook event types | 20+ | Active |
| Config-only features to activate | 14 | Awaiting activation |
| AI/ML opportunities | 8 major areas | Not started |
| Proposed MCP servers | 8 | Not started |
| Recommended new integrations | 18 | Not started |

---

> **Generated:** 2026-03-21
> **Source:** Complete scan of frontend (Angular 19), backend (Spring Boot 3 / Fineract), deployment configs, API documentation, and memory-stored API reference files.
