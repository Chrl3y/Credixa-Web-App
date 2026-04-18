# MIFOS X — Complete Integration, Module & Feature Map

> **Generated:** 2026-03-21
> **Branch:** MIFOS-X-FULLSTACK
> **Scope:** Full-stack monorepo (Angular 19 frontend + Apache Fineract / Spring Boot 3 / Java 21 backend)

---

## Table of Contents

1. [External Integrations](#1-external-integrations)
2. [Frontend Modules & Status](#2-frontend-modules--status)
3. [Backend Modules & Architecture](#3-backend-modules--architecture)
4. [Services Inventory](#4-services-inventory)
5. [Feature Flags & Toggles](#5-feature-flags--toggles)
6. [Plugin & Extension System](#6-plugin--extension-system)
7. [Messaging & Event Systems](#7-messaging--event-systems)
8. [Scheduled Jobs & Batch Processing](#8-scheduled-jobs--batch-processing)
9. [Security & Authentication](#9-security--authentication)
10. [Monitoring & Observability](#10-monitoring--observability)
11. [Deployment Targets & CI/CD](#11-deployment-targets--cicd)
12. [Database & Multi-Tenancy](#12-database--multi-tenancy)
13. [Export & Reporting Capabilities](#13-export--reporting-capabilities)
14. [Internationalization & Accessibility](#14-internationalization--accessibility)
15. [HTTP Interceptor Chain](#15-http-interceptor-chain)
16. [Awaiting Connection / Activation](#16-awaiting-connection--activation)
17. [Incomplete / Stub Features](#17-incomplete--stub-features)
18. [AI Integration Opportunities](#18-ai-integration-opportunities)
19. [MCP Server Opportunities](#19-mcp-server-opportunities)
20. [Recommended Integrations to Add](#20-recommended-integrations-to-add)
21. [Statistics Summary](#21-statistics-summary)

---

## 1. External Integrations

### 1.1 Fineract REST API (Core)

- **Status:** ACTIVE
- **What it does:** The backbone of the entire application. Every frontend service calls the Fineract backend through a centralized HTTP service wrapper with interceptors for auth, caching, error handling, and progress bar.
- **Frontend entry point:** `frontend/src/app/core/http/http.service.ts` — wraps Angular `HttpClient` with custom methods:
  - `.cache(forceUpdate?)` — enables per-request HTTP response caching
  - `.skipErrorHandler()` — bypasses global error dialog for specific calls
  - `.disableApiPrefix()` — skips prepending the API base URL (for external calls)
- **Backend entry point:** `backend/fineract-provider/` — Spring Boot app serving 200+ REST endpoints
- **API base path:** `{baseApiUrl}/fineract-provider/api/v1/`
- **Authentication:** Basic Auth (default) or Bearer token (OAuth2/OIDC)
- **Tenant header:** Every request includes `Fineract-Platform-TenantId` (default: `"default"`)

### 1.2 OIDC / Zitadel (Identity Provider)

- **Status:** ACTIVE but flag-gated (`OIDC.oidcServerEnabled = false` by default)
- **What it does:** Full OpenID Connect authentication using the Authorization Code flow with PKCE (Proof Key for Code Exchange). Supports automatic token refresh, user provisioning, and role synchronization with the Fineract backend.
- **Frontend files:**
  - `frontend/src/app/zitadel/auth.service.ts` (442 lines) — the complete OIDC lifecycle:
    - Builds authorization URL with PKCE challenge
    - Exchanges authorization code for tokens
    - Schedules automatic token refresh 59 minutes before expiry
    - Stores `access_token`, `refresh_token`, `id_token`, `refresh_expires_in` in localStorage
    - User management: create, update, activate, deactivate users
    - Role management: create, update, delete roles
  - `frontend/src/app/zitadel/token.interceptor.ts` (65 lines) — injects Bearer token on every request, handles 401 errors by auto-refreshing token and retrying
  - `frontend/src/app/zitadel/auth-callback.component.ts` — handles the OAuth2 redirect callback
- **Backend support:** Spring Boot OAuth2 resource server with JWT validation (`spring-boot-starter-oauth2-resource-server`)
- **Configuration:** Set via environment variables:
  - `FINERACT_PLUGIN_OIDC_ENABLED` — master toggle
  - `FINERACT_PLUGIN_OIDC_BASE_URL` — identity provider URL
  - `FINERACT_PLUGIN_OIDC_CLIENT_ID` — OAuth2 client ID
  - `FINERACT_PLUGIN_OIDC_API_URL` — API endpoint for user management
  - `FINERACT_PLUGIN_OIDC_FRONTEND_URL` — redirect URI base
- **To activate:** Set `OIDC.oidcServerEnabled=true` in environment config + deploy a Zitadel or Keycloak instance

### 1.3 Basic Auth + Two-Factor Authentication

- **Status:** ACTIVE (Basic Auth is the default authentication method)
- **What it does:** Standard HTTP Basic Authentication with Base64-encoded credentials. Optionally adds a second factor via a one-time token.
- **Frontend files:**
  - `frontend/src/app/core/authentication/authentication.service.ts` — handles login/logout, stores credentials in either `sessionStorage` (default) or `localStorage` (when "Remember Me" is checked)
  - `frontend/src/app/core/authentication/authentication.interceptor.ts` — injects `Authorization: Basic {base64}` header + optional 2FA token on every request
- **Backend files:**
  - `backend/fineract-provider/.../infrastructure/security/` — contains:
    - `TwoFactorAuthenticationFilter.java` — servlet filter that validates 2FA tokens
    - `TwoFactorService.java` / `TwoFactorServiceImpl.java` — generates and validates OTP tokens
    - `TwoFactorConfiguration.java` — entity storing 2FA settings per user
    - `TwoFactorApiResource.java` — REST endpoints for 2FA management
    - `TwoFactorConfigurationApiResource.java` — admin endpoints for 2FA configuration
- **Storage keys:**
  - `mifosXUsername`, `mifosXBase64EncodedAuthenticationKey` — credential storage
  - `mifosXTwoFactorAuthenticationToken` — 2FA token
  - `mifosXOAuthTokenDetails` — OAuth token details
- **To activate 2FA:** Set `FINERACT_SECURITY_2FA_ENABLED=true`

### 1.4 SMTP Email Service

- **Status:** CONFIGURABLE (not active by default — requires SMTP credentials)
- **What it does:** Sends transactional emails and supports email marketing campaigns with scheduling, business rules, and template support.
- **Frontend files:**
  - `frontend/src/app/system/external-services/email/email.component.ts` (80+ lines) — configuration UI showing SMTP host, port, username, and masked password
  - `frontend/src/app/system/external-services/email/email.resolver.ts` — loads existing SMTP config from the backend
  - `frontend/src/app/system/external-services/email/edit-email/edit-email.component.ts` — form to update SMTP settings
- **Backend files:**
  - `backend/fineract-provider/.../infrastructure/campaigns/email/` — full email campaign engine:
    - Email campaign creation with scheduling (immediate, scheduled, or triggered)
    - Business rule engine for targeting specific client segments
    - Template-based message composition with variable substitution
    - Delivery tracking and status management
    - `EmailCampaignApiResource.java` — REST endpoints for campaign CRUD
    - `EmailConfigurationApiResource.java` — REST endpoints for SMTP config
- **To activate:** Navigate to System → External Services → Email, enter SMTP credentials (host, port, username, password)

### 1.5 SMS Gateway

- **Status:** CONFIGURABLE (not active by default — requires SMS provider credentials)
- **What it does:** Sends SMS messages through a configurable gateway. Supports bulk SMS campaigns with scheduling, targeting rules, and delivery tracking.
- **Frontend files:**
  - `frontend/src/app/system/external-services/sms/sms.component.ts` (83 lines) — shows current SMS gateway configuration
  - `frontend/src/app/system/external-services/sms/sms.resolver.ts` — loads existing config
  - `frontend/src/app/system/external-services/sms/edit-sms/edit-sms.component.ts` — form to update gateway settings
- **Backend files:**
  - `backend/fineract-provider/.../infrastructure/sms/` — SMS framework:
    - Supports custom SMS providers via `SmsProvider` interface
    - Scheduled bulk SMS sending via background job
    - Status tracking and delivery reports
    - `SmsApiResource.java` — REST endpoints for SMS operations
  - SMS Campaigns subsystem:
    - `frontend/src/app/organization/sms-campaigns/` — full campaign management:
      - Create, edit, view campaigns with business rule parameters
      - Schedule-based or event-triggered sending
      - Target specific client segments based on loan/savings status
- **To activate:** Navigate to System → External Services → SMS, configure provider API key and endpoint

### 1.6 Push Notifications (Firebase Cloud Messaging)

- **Status:** CONFIGURABLE (not active by default — requires FCM server key)
- **What it does:** Delivers push notifications to users via Firebase Cloud Messaging. Integrates with the backend notification system to alert users about approvals, transactions, and system events.
- **Frontend files:**
  - `frontend/src/app/system/external-services/notification/notification.component.ts` (91 lines) — displays current FCM configuration with server key masking for security (only shows last 4 characters)
  - `frontend/src/app/system/external-services/notification/notification.resolver.ts` — loads config
  - `frontend/src/app/system/external-services/notification/edit-notification/edit-notification.component.ts` — form to update FCM settings
- **Backend files:**
  - `backend/fineract-provider/.../notification/` — notification engine:
    - `NotificationConfiguration.java` — Spring config for notification delivery
    - Event-based notification triggers (loan approvals, disbursements, etc.)
    - User notification service with read/unread tracking
    - Supports ActiveMQ and Spring Events as message transport
    - Property: `FINERACT_USER_NOTIFICATION_SYSTEM_ENABLED=true` (enabled by default)
- **To activate:** Navigate to System → External Services → Notification, enter FCM server key

### 1.7 Amazon S3 Cloud Storage

- **Status:** CONFIGURABLE (alternative to filesystem document storage)
- **What it does:** Stores uploaded documents (loan applications, client photos, KYC documents) in Amazon S3 instead of the local filesystem. Also used for report export to S3.
- **Frontend files:**
  - `frontend/src/app/system/external-services/amazon-s3/amazon-s3.component.ts` (80+ lines) — S3 bucket configuration UI
  - Referenced in `table-and-sms.component.ts` (line 98) — `exportS3` toggle for report export to S3
- **Backend files:**
  - `backend/fineract-provider/.../infrastructure/s3/`:
    - `AmazonS3Config.java` — Spring configuration for S3 client
    - `AmazonS3ConfigCondition.java` — conditional bean activation
    - Properties: `fineract.content.s3.*` — bucket name, region, access keys
  - Default storage: `~/.fineract` on the local filesystem
  - LocalStack support for local development (`AWS_ENDPOINT_URL` in `aws.env`)
- **To activate:** Configure S3 bucket name and AWS credentials via System → External Services → Amazon S3

### 1.8 Credit Bureau Integration

- **Status:** CONFIGURABLE (backend fully implemented, no frontend management UI)
- **What it does:** Pulls credit reports from external credit bureaus during loan origination. Supports multiple bureaus configurable per loan product, with token-based API authentication.
- **Backend files:**
  - `backend/fineract-provider/.../infrastructure/creditbureau/`:
    - Multi-bureau support — each loan product can be mapped to a different bureau
    - Organization-level credit bureau mappings
    - Token management for API authentication with automatic refresh
    - `CreditBureauConfigurationApiResource.java` — admin endpoints for bureau setup
    - `CreditBureauIntegrationApiResource.java` — endpoints for pulling reports
- **Frontend:** No dedicated UI exists — backend API is fully functional but there are no Angular components to manage credit bureau configuration or view reports
- **To activate:** Requires building frontend UI components + configuring bureau API credentials

### 1.9 Mojaloop Interoperability

- **Status:** AVAILABLE (code present, requires Mojaloop hub deployment)
- **What it does:** Enables interoperable payments between financial institutions via the Mojaloop open-source payment switch. Supports real-time gross settlement (RTGS) and instant payments across different providers.
- **Backend files:**
  - `backend/fineract-provider/.../interoperation/`:
    - Full KYC/AML support with identity verification
    - Quote request and response handling for transfer pricing
    - Transaction request/response lifecycle management
    - Refund support for failed or disputed transfers
    - `InteropApiResource.java` — REST endpoints for interop operations
- **Frontend:** No UI exists — would need new components for initiating interop transfers
- **To activate:** Deploy a Mojaloop hub, configure interop endpoints in Fineract properties

### 1.10 vNext / FlexCore API

- **Status:** FLAG-GATED (`interbankTransfers = false` by default)
- **What it does:** Connects to an alternate API (FlexCore / vNext) for interbank transfer operations. Provides a second API layer alongside Fineract for specialized financial operations.
- **Configuration:**
  - `vNextApiUrl`: `https://apis.flexcore.mx` (dev) / `https://apis.mifos.community` (prod)
  - `vNextApiProvider`: `/vnext1`
  - `vNextApiVersion`: `/v1.0`
- **Frontend files:**
  - `frontend/src/app/account-transfers/` — includes `make-account-interbank-transfers` component
  - Configured in `environment.ts` (lines 67-70) and `environment.prod.ts` (lines 65-68)
- **To activate:** Set `interbankTransfers=true` in environment config + ensure vNext API is reachable

### 1.11 External Asset Owner (Loan Selling)

- **Status:** ACTIVE
- **What it does:** Manages the transfer of loan assets to external investors or asset owners. Supports the full lifecycle of loan sales: initiating a transfer, tracking status (PENDING → ACTIVE → BUYBACK → CANCELLED), and managing buyback operations.
- **Frontend files:**
  - `frontend/src/app/loans/services/external-asset-owner.service.ts` — API client for asset transfer operations
  - `frontend/src/app/loans/services/external-asset-owner.ts` (56 lines) — TypeScript model defining transfer statuses and data structures
- **Backend module:** `backend/fineract-investor/` — dedicated module for investor/asset owner features

### 1.12 Elasticsearch (via Hook Processor)

- **Status:** HOOK-BASED (available through the hooks framework, not directly integrated)
- **What it does:** Indexes Fineract entities (clients, loans, savings, etc.) into Elasticsearch for full-text search. Triggered by business events through the hook system — when a client is created/updated, the hook sends the data to Elasticsearch for indexing.
- **Backend file:** `backend/fineract-provider/.../infrastructure/hooks/processor/ElasticSearchHookProcessor.java`
- **To activate:** Deploy an Elasticsearch cluster, create a hook in System → Manage Hooks pointing to the ES endpoint, select which events to index

### 1.13 Twilio (via Hook Processor)

- **Status:** HOOK-BASED (available through the hooks framework)
- **What it does:** Sends SMS notifications via Twilio's API when specific business events occur (loan approved, payment received, etc.). Uses the hook system rather than the dedicated SMS service.
- **Backend file:** `backend/fineract-provider/.../infrastructure/hooks/processor/TwilioHookProcessor.java`
- **To activate:** Create a hook in System → Manage Hooks with Twilio credentials, select trigger events

### 1.14 Webhooks (HTTP Callbacks)

- **Status:** ACTIVE
- **What it does:** Sends HTTP POST requests to external URLs when specified business events occur. This is the most flexible integration point — any external system that can receive HTTP webhooks can subscribe to Fineract events.
- **Frontend files:**
  - `frontend/src/app/system/manage-hooks/` — UI for creating, editing, viewing webhook configurations
  - Supports template-based hook configuration with event schema definitions
- **Backend file:** `backend/fineract-provider/.../infrastructure/hooks/processor/WebHookProcessor.java`
- **How it works:**
  1. Admin creates a hook via System → Manage Hooks
  2. Selects target URL and events to subscribe to
  3. When event occurs (e.g., loan approved), Fineract POSTs event payload to the URL
  4. Supports retry logic for failed deliveries

### 1.15 Message Gateway (Generic)

- **Status:** AVAILABLE (hook processor exists)
- **What it does:** Sends events to a generic message gateway service. Acts as an abstraction layer between Fineract and any messaging platform (SMS, email, push, WhatsApp, etc.).
- **Backend file:** `backend/fineract-provider/.../infrastructure/hooks/processor/MessageGatewayHookProcessor.java`
- **To activate:** Deploy a message gateway service, configure hook to point to it

### 1.16 Google Fonts CDN

- **Status:** ACTIVE
- **What it does:** Loads the Inter and Roboto Mono font families from Google Fonts CDN for the frontend UI.
- **File:** `frontend/src/index.html` — preconnect to `fonts.googleapis.com` and `fonts.gstatic.com`, loads `Inter:wght@300;400;500;600;700` and `Roboto+Mono:wght@300;400`
- **Note:** The app previously used Roboto as the primary font; we switched to Inter as part of the Glass Fintech theme

### 1.17 PWA / Service Worker

- **Status:** ACTIVE (production only)
- **What it does:** Turns the web app into a Progressive Web App with offline caching, install prompts, and background sync. Caches the app shell and static assets for offline-first access.
- **Configuration:** `frontend/ngsw-config.json` (34 lines):
  - **App assets** (prefetch): favicon, index.html, all CSS/JS files — loaded immediately
  - **Static assets** (lazy, update on prefetch): everything in `/assets/**` except `env.js` and `env.template.js` (runtime config must always be fresh)
- **Registration:** `frontend/src/app/app.module.ts` (lines 100-102) — `ServiceWorkerModule.register()` enabled only in production
- **Update detection:** `frontend/src/app/web-app.component.ts` — listens for new versions and prompts user with "A new version is available"
- **Manifest:** `frontend/src/manifest.json` — `display: standalone`, theme color `#2563EB`

---

## 2. Frontend Modules & Status

### Summary

- **Total modules:** 63
- **Total components:** 540+
- **Total services:** 48
- **Eagerly loaded:** 23 modules (all in `AppModule`)
- **Lazily loaded:** 4 modules (via Angular Router)

### 2.1 Core & Shell Modules (Always Loaded)

- **CoreModule** (`core/core.module.ts`)
  - Singleton services for the entire app: HTTP service, authentication, logging, progress bar
  - HTTP interceptor chain (5 interceptors — see Section 15)
  - Route guards for authentication and authorization
  - Route reuse strategy for SPA navigation
  - ~8 core services

- **NavigationModule** (`navigation/navigation.module.ts`)
  - The app shell: sidenav, toolbar, footer
  - Sidenav: 10 hard-coded menu sections with icons — Dashboard, Clients, Groups, Centers, Accounting, Reports, Admin (Organization, System, Products, Templates)
  - Toolbar: 4 main tabs (Institution, Accounting, Reports, Admin) with dropdown menus
  - Footer: version info, copyright, backend system info display
  - TODO comment in sidenav: "Allow customization by organization"

- **HomeModule** (`home/home.module.ts`)
  - Dashboard with Chart.js widgets (client trends bar, amount disbursed pie, amount collected pie)
  - Business date display (from server)
  - Idle timeout dialog with session countdown
  - Activity history from localStorage (`mifosXLocation`)
  - Uses `UntypedFormControl` for chart filters (modernization candidate)

- **LoginModule** (`login/login.module.ts`)
  - Login form with username/password fields
  - OIDC/Zitadel login button (shown when OIDC enabled)
  - Password visibility toggle
  - Two-factor authentication token entry
  - Forgot password link (STUB — logs to console only)
  - "Remember Me" checkbox (flag-gated, defaults to disabled)

- **ProfileModule** (`profile/profile.module.ts`) — User profile viewing
- **SettingsModule** (`settings/settings.module.ts`) — Server URL, tenant, language, date format settings

### 2.2 Business Domain Modules (Eagerly Loaded)

- **ClientsModule** (`clients/clients.module.ts`) — **48 components**
  - Client CRUD (create with 6-step wizard, view, edit, close, reactivate)
  - Client lifecycle: pending → active → closed/rejected/withdrawn
  - Client charges: view, pay, waive, undo
  - Client identifiers: national ID, passport, etc.
  - Client addresses: multiple address types
  - Client family members: add, view, edit
  - Client documents: upload, view, delete
  - Client images: capture/upload profile photo
  - Client transfers: transfer between offices/groups
  - Client notes: add, view
  - Data tables: custom fields attached to clients
  - Survey: take and view surveys
  - Standing instructions: per-client transfer schedules
  - Savings/loan/deposit/share account access from client view

- **LoansModule** (`loans/loans.module.ts`) — **73 components**
  - Loan application: 6-step stepper (details, terms, charges, collateral, co-borrowers, review)
  - GLIM (Group Loan Individual Monitoring): specialized group lending
  - Loan lifecycle: submitted → approved → disbursed → active → closed
  - 30+ loan actions: approve, reject, withdraw, disburse, undo disburse, waive interest, write off, reschedule, foreclose, prepay, refund, etc.
  - 17+ tabbed views: general, repayment schedule, transactions, charges, collateral, guarantors, notes, documents, data tables, standing instructions, delinquency, external asset owner
  - Repayment schedule with export to Excel
  - Transaction reversal and adjustment
  - Guarantor management (internal clients or external parties)
  - Loan reschedule and restructure workflows
  - Maker-checker integration for loan approvals

- **SavingsModule** (`savings/savings.module.ts`) — **46 components**
  - Savings account CRUD with 4-step stepper (details, terms, charges, review)
  - GSIM (Group Savings Individual Monitoring)
  - 18+ actions: approve, activate, deposit, withdraw, close, calculate interest, post interest, block, unblock, hold amount, release amount, etc.
  - Transaction views with filtering
  - Charge management (apply, pay, waive)
  - Standing instructions for automated transfers
  - Data tables for custom fields

- **DepositsModule** (`deposits/`) — **~60 components**
  - **Fixed Deposits** (31 components): create, approve, activate, premature close, calculate/post interest, topup, view schedules
  - **Recurring Deposits** (40+ components): create, approve, activate, deposit, premature close, calculate/post interest, view schedules, update deposit amount

- **SharesModule** (`shares/shares.module.ts`) — **24 components**
  - Share account application and approval
  - Share purchase, redeem, and dividend declaration
  - Share account lifecycle management

- **GroupsModule** (`groups/groups.module.ts`) — **21 components**
  - Group CRUD with member management
  - Meeting scheduling and attendance tracking
  - Group-level loan and savings operations
  - Transfer groups between offices
  - Assign/unassign staff

- **CentersModule** (`centers/centers.module.ts`)
  - Center management (umbrella for groups)
  - Collection sheets for centers
  - Center meetings and attendance

- **AccountingModule** (`accounting/accounting.module.ts`) — **27 components**
  - **Chart of Accounts**: Create, view, edit, enable/disable GL accounts; tree visualization of account hierarchy
  - **Journal Entries**: Create manual entries, search by transaction ID/office/GL account/date range, revert transactions
  - **Financial Activity Mappings**: Map income/expense activities to GL accounts
  - **Accounting Rules**: Define rules for automated posting
  - **Period Closing**: Create and view closing entries
  - **Provisioning**: Create provisioning entries for loan loss reserves, view provisioning journal entries
  - **Frequent Postings**: Templates for commonly used journal entries
  - **Periodic Accruals**: Run accrual calculations
  - **Opening Balance Migration**: Import historical balances

- **ProductsModule** (`products/products.module.ts`) — **98+ components**
  - **Loan Products** (45+ components): product definition with interest rates, repayment schedules, charges, accounting mappings, multi-disburse settings, floating rates
  - **Savings Products** (21 components): product definition with interest calculation, withdrawal limits, dormancy tracking
  - **Fixed Deposit Products** (23 components): term deposit products with charts, premature closure rules
  - **Recurring Deposit Products** (22 components): recurring deposit products with mandatory/voluntary deposit rules
  - **Share Products**: share product definition with pricing, capital targets
  - **Charges**: fee and penalty definitions (flat, percentage, installment-based)
  - **Floating Rates**: variable interest rate period definitions
  - **Tax Configuration**: tax component and group management
  - **Delinquency Buckets**: aging ranges for overdue classification (1-30 days, 31-60 days, etc.)
  - **Product Mix**: rules for which products can coexist for a single client
  - **Collateral Management**: collateral type definitions

- **OrganizationModule** (`organization/organization.module.ts`) — **66+ components**
  - **Offices**: hierarchical office structure (head office → regional → branches)
  - **Staff**: employee management with assignment to offices
  - **Funds**: fund source tracking
  - **Holidays**: holiday calendar management per office
  - **Currencies**: manage supported currencies
  - **Payment Types**: define payment channels (cash, mobile money, bank transfer)
  - **SMS Campaigns**: create, edit, view, schedule SMS campaigns with business rule targeting
  - **Bulk Import**: Excel-based bulk data import for clients, loans, savings, etc.
  - **Tellers/Cashiers**: teller window management with cashier assignment and cash handling
  - **Ad-Hoc Queries**: custom SQL query builder and executor
  - **Standing Instructions History**: view execution history of automated transfers
  - **Working Days**: configure business working days

- **SystemModule** (`system/system.module.ts`) — **66+ components**
  - **Configurations**: global system settings (key-value pairs)
  - **Roles & Permissions**: role-based access control with granular permissions
  - **Data Tables**: create and manage custom data tables attached to any entity
  - **Manage Hooks**: webhook and event hook configuration
  - **Manage Surveys**: create and edit survey questionnaires
  - **Scheduler Jobs**: view, run, pause, resume background jobs
  - **Reports**: create, edit, view report definitions (SQL-based, Pentaho, or table-based)
  - **Audit Trails**: view system audit logs with user, action, timestamp
  - **External Services**: configure Email, SMS, Notification, Amazon S3
  - **Configure Maker-Checker**: select which operations require two-person approval
  - **Manage Codes**: codelist management for dropdowns (client types, loan purposes, etc.)
  - **Entity-Data Table Checks**: configure required data table entries before entity state transitions

- **ReportsModule** (`reports/reports.module.ts`)
  - Report list view with category filtering
  - Report execution with dynamic parameter forms
  - Output formats: HTML table display, Excel export, CSV export, PDF export
  - Pentaho report integration for complex reports
  - SMS integration for report distribution

- **SearchModule** (`search/search.module.ts`) — 1 component
  - Global entity search across clients, loans, groups, savings, shares
  - API: `GET /search?query=...&resource=...&exactMatch=false`
  - Limitations: basic exact/substring matching only — no faceted search, no advanced filters

- **NotificationsModule** (`notifications/notifications.module.ts`) — 1 component
  - Notification inbox with read/unread tracking
  - API: `GET /notifications?isRead={bool}&limit={n}` and `PUT /notifications` (mark all read)
  - Includes mock data generator for testing (`getMockUnreadNotification()`)
  - Polling-based refresh (no real-time WebSocket)

- **TasksModule** (`tasks/tasks.module.ts`) — **7 components**
  - **Checker Inbox**: view all pending maker-checker approvals
  - **Client Approval**: approve/reject pending client applications
  - **Loan Approval**: approve/reject pending loan applications
  - **Loan Disbursal Approval**: approve pending loan disbursements
  - **Reschedule Loan Approval**: approve/reject loan reschedule requests
  - **View Checker Inbox**: detailed view of a single pending approval
  - Batch operations support for bulk approve/reject

- **CollectionsModule** (`collections/collections.module.ts`) — 2 components
  - Individual collection sheet
  - Group collection sheet
  - Tracks loan repayments collected in the field

- **ConfigurationWizardModule** (`configuration-wizard/configuration-wizard.module.ts`)
  - Initial setup wizard for new deployments
  - Dialog-based stepper with popover guidance
  - 3 sub-dialogs: completion, continue-setup, next-step

- **AccountTransfersModule** (`account-transfers/account-transfers.module.ts`) — 8 components
  - Account-to-account transfers (within same client or across clients)
  - Standing instructions (automated recurring transfers)
  - Interbank transfers (via vNext API, flag-gated)
  - View standing instruction execution history

- **TemplatesModule** (`templates/templates.module.ts`)
  - System templates for automated messages (client welcome, loan approval, etc.)
  - Template types: client, group, center, loan, savings
  - CKEditor 5 rich text editing for template content

- **UsersModule** (`users/users.module.ts`)
  - User CRUD (create, view, edit, delete)
  - Password reset
  - Role assignment

- **CollateralsModule** (`collaterals/collaterals.module.ts`)
  - Collateral management for loans
  - Create, view, edit, delete collateral entries

### 2.3 Lazily Loaded Modules (via Router)

- **AccountTransfersModule** — loaded from client/loan/savings views when navigating to transfers
- **CollateralsModule** — loaded from loan views when navigating to collateral tab
- **TemplatesModule** — loaded from system module
- **UsersModule** — loaded from system module

> **Critical finding:** Only 4 modules are lazy-loaded. The other 23 are eagerly imported in `AppModule`, which is the #1 cause of the 9.52 MB production bundle. Converting feature modules (Clients, Loans, Savings, Products, Organization, System, Accounting, Reports, etc.) to lazy-loaded routes would cut the initial bundle to approximately 3-4 MB.

---

## 3. Backend Modules & Architecture

### 3.1 Core Fineract Modules (29+ in settings.gradle)

- **fineract-core** — Base services: security framework, database access, tenant management, exception handling, serialization. The foundation everything else builds on.
- **fineract-provider** — Main Spring Boot application entry point. Contains the Jersey REST resources, Spring configuration, and wires all modules together. This is the deployable artifact.
- **fineract-command** — Command pattern implementation for all write operations. Every create/update/delete flows through a command handler, enabling maker-checker and audit logging.
- **fineract-validation** — Bean validation framework with custom validators for financial domain rules (positive amounts, valid dates, valid currency codes, etc.)
- **fineract-accounting** — General ledger accounts, journal entries, accrual calculations, financial activity mappings, provisioning entries, closing entries.
- **fineract-cob** — Close of Business processing engine. Runs nightly batch operations: interest calculation, fee application, delinquency classification, aging, penalties.
- **fineract-loan** — Loan product definitions and loan account management. Interest calculation engines, repayment schedule generation, amortization methods, disbursement handling.
- **fineract-progressive-loan** — Progressive (advanced) loan features: step-up/step-down repayment schedules, balloon payments, flexible repayment structures.
- **fineract-savings** — Savings account management: interest calculation, transaction processing, dormancy tracking, hold/release amounts.
- **fineract-branch** — Branch/office management, teller/cashier operations, staff assignment. Hierarchical office tree.
- **fineract-document** — Document management: upload, store (filesystem or S3), retrieve, delete. Content type whitelisting (PDF, Office docs, images).
- **fineract-investor** — External asset owner / investor module: manages loan asset transfers to external parties, buyback operations, settlement.
- **fineract-charge** — Charge (fee/penalty) definitions and application logic. Supports flat, percentage, installment-based, and overdue-penalty charge types.
- **fineract-rates** — Interest rate management: fixed rates, floating rates with period definitions, rate lookups.
- **fineract-tax** — Tax component and tax group configuration. Tax calculation on transactions.
- **fineract-report** — Report definitions (SQL-based, Pentaho, table), report execution engine, report mailing jobs.
- **fineract-avro-schemas** — Apache Avro schema definitions for event serialization. Used when publishing events to Kafka for type-safe deserialization.

### 3.2 Test Modules

- **integration-tests** — Integration test suite running against a live Fineract instance
- **twofactor-tests** — Dedicated test suite for 2FA functionality
- **oauth2-tests** — Dedicated test suite for OAuth2 authentication
- **fineract-e2e-tests-core/runner** — End-to-end test framework with Cucumber BDD support

### 3.3 Custom Plugin Modules (Dynamic Loading)

The `backend/custom/` directory uses a dynamic module loader in `settings.gradle` (lines 77-92) that automatically discovers and includes modules matching the pattern `custom/{company}/{category}/{module}/`.

**Existing example modules (ACME company):**

- **custom/acme/event/externalevent/** — Example external event source provider. Shows how to implement a custom event producer that publishes domain events to external systems.
- **custom/acme/event/starter/** — Spring Boot auto-configuration for the event module. Demonstrates the starter pattern for module initialization.
- **custom/acme/loan/cob/** — Example custom COB (Close of Business) business step (`AcmeNoopBusinessStep.java`). Shows how to add a new processing step to the nightly batch run.
- **custom/acme/loan/job/** — Example custom batch job (`AcmeNoopJobConfiguration.java` + `AcmeNoopJobTasklet.java`). Shows how to create scheduled background tasks.
- **custom/acme/loan/processor/** — Example custom loan repayment processor (`AcmeLoanRepaymentScheduleTransactionProcessor.java`). Shows how to implement a custom payment allocation strategy.
- **custom/acme/loan/starter/** — Spring Boot auto-configuration for all loan customizations.
- **custom/acme/note/service/** — Example custom note service. Shows how to override the default note read/write behavior.
- **custom/acme/note/starter/** — Spring Boot auto-configuration for the note customization.
- **custom/docker/** — Docker image builder for custom modules. Packages all custom modules into a single deployable image using Gradle task `:custom:docker:prepareRailwayBundle`.

---

## 4. Services Inventory

### 4.1 Frontend API Services (28 domain services)

- **clients.service.ts** — Calls `/clients` endpoints. Client CRUD, lifecycle management, charges, identifiers, addresses, images, documents, transfers, notes.
- **loans.service.ts** — Calls `/loans` endpoints. Loan applications, approvals, disbursement, transactions, charges, guarantors, collateral, reschedule, delinquency, external asset transfers.
- **savings.service.ts** — Calls `/savingsaccounts` endpoints. Savings account CRUD, charges, transactions, hold/release amounts.
- **fixed-deposits.service.ts** — Calls `/fixeddepositaccounts` endpoints. Fixed deposit account lifecycle.
- **recurring-deposits.service.ts** — Calls `/recurringdepositaccounts` endpoints. Recurring deposit lifecycle.
- **shares.service.ts** — Calls `/shareaccounts` endpoints. Share accounts, dividends.
- **groups.service.ts** — Calls `/groups` endpoints. Group CRUD, meetings, member management.
- **centers.service.ts** — Calls `/centers` endpoints. Center management.
- **accounting.service.ts** — Calls `/glaccounts`, `/journalentries`, `/financialactivityaccounts`, `/accountingrules`, `/closures`, `/provisioning` endpoints. Full accounting operations.
- **gl-account-tree.service.ts** — Builds and manages the GL account hierarchy tree structure for display.
- **products.service.ts** — Calls `/loanproducts`, `/savingsproducts`, `/fixeddepositproducts`, `/recurringdepositproducts`, `/shareproducts` endpoints. All product type management.
- **processing-strategy.service.ts** — Loan payment processing strategy selection and configuration.
- **organization.service.ts** — Calls `/offices`, `/staff`, `/funds`, `/holidays`, `/paymenttypes`, `/currencies` endpoints. Organization structure management.
- **office-tree-service.service.ts** — Builds the office hierarchy tree for display.
- **reports.service.ts** — Calls `/reports` (CRUD) and `/runreports` (execution) endpoints. Report parameter fetching, Pentaho integration.
- **system.service.ts** — Calls `/configurations`, `/datatables`, `/hooks`, `/surveys`, `/roles`, `/jobs` endpoints. System administration.
- **version.service.ts** — Calls the version endpoint. Displays backend system info.
- **users.service.ts** — Calls `/users` endpoints. User CRUD, roles, permissions.
- **usersZitadel.service.ts** — Zitadel OIDC user management (create, update, activate, deactivate).
- **tasks.service.ts** — Calls `/makercheckers` endpoints. Maker-checker approval operations, batch approve/reject.
- **notifications.service.ts** — Calls `/notifications` endpoints. Fetch notifications, mark as read, includes mock data generator.
- **search.service.ts** — Calls `/search` endpoint. Global entity search with resource type and exact match options.
- **account-transfers.service.ts** — Calls `/accounttransfers` and `/standinginstructions` endpoints. Account transfers, standing instruction CRUD, interbank transfers.
- **external-asset-owner.service.ts** — Calls `/external-asset-owners` endpoints. Loan asset transfer to/from external investors.
- **collections.service.ts** — Calls `/loans` with collection filters. Collection sheet data retrieval.
- **templates.service.ts** — Calls `/templates` endpoints. Email/SMS template CRUD.
- **settings.service.ts** — No API calls — uses localStorage for user preferences (server URL, tenant ID, theme, language, date format, business date).
- **configuration-wizard.service.ts** — Manages wizard state, popover guidance for initial setup.

### 4.2 Frontend Infrastructure Services (20 services)

- **http.service.ts** (123 lines) — Custom HTTP client wrapper with interceptor support and convenience methods (`.cache()`, `.skipErrorHandler()`, `.disableApiPrefix()`)
- **http-cache.service.ts** — HTTP response caching service with force-update support
- **authentication.service.ts** — Basic auth login/logout, credential storage (sessionStorage or localStorage), 2FA token management
- **auth.service.ts** (Zitadel, 442 lines) — Full OIDC lifecycle: authorization, token exchange, refresh, user/role management
- **token.interceptor.ts** (65 lines) — Bearer token injection for OIDC, 401 auto-retry with token refresh
- **authentication.interceptor.ts** — Basic auth + 2FA token injection
- **api-prefix.interceptor.ts** — Prepends API base URL to requests
- **error-handler.interceptor.ts** — Global error handling with snackbar notifications
- **cache.interceptor.ts** — HTTP response caching at the interceptor level
- **progress.interceptor.ts** — Shows/hides loading progress bar during HTTP calls
- **alert.service.ts** (32 lines) — EventEmitter-based toast/snackbar notification system
- **idle-timeout.service.ts** (70 lines) — Session idle tracking via DOM events (mousemove, keydown, wheel, mousedown, scroll), triggers timeout dialog after 5 minutes (configurable)
- **i18n.service.ts** (15 lines) — Translation management via ngx-translate, sets default language from environment config
- **logger.service.ts** — Logging utility with log levels
- **route.service.ts** — Route-related utilities for navigation
- **navigation.service.ts** — Navigation and breadcrumb state management
- **theme-manager.service.ts** — Theme management (loads/applies theme CSS classes)
- **theme-storage.service.ts** — Theme persistence to localStorage
- **theming.service.ts** — Dark/light mode toggle, detects `prefers-color-scheme`
- **popover.service.ts** — Configuration wizard popover positioning

### 4.3 Backend Key API Resources

- **ClientsApiResource** — `/clients/**` — Full client lifecycle REST endpoints
- **LoansApiResource** — `/loans/**` — Loan operations REST endpoints
- **SavingsAccountsApiResource** — `/savingsaccounts/**` — Savings operations REST endpoints
- **BatchApiResource** — `/batches` — Batch request processing (40+ command strategies for bundled operations)
- **InteropApiResource** — `/interoperation/**` — Mojaloop interoperability endpoints
- **HookApiResource** — `/hooks/**` — Webhook/hook management endpoints
- **SchedulerJobApiResource** — `/jobs/**` — Background job management endpoints
- **SchedulerApiResource** — `/scheduler` — Scheduler start/stop/status
- **AuthenticationApiResource** — `/authentication` — Login and session management
- **TwoFactorApiResource** — `/twofactor/**` — 2FA token management
- **CreditBureauConfigurationApiResource** — `/creditBureauConfiguration/**` — Credit bureau admin
- **CreditBureauIntegrationApiResource** — `/creditBureauIntegration/**` — Credit report operations
- **SmsApiResource** — `/sms/**` — SMS sending and status tracking
- **EmailCampaignApiResource** — `/email/campaign/**` — Email campaign management
- **EmailConfigurationApiResource** — `/email/configuration/**` — SMTP setup
- **InlineJobApiResource** — `/jobs/inline/**` — Synchronous job execution
- **InstanceModeApiResource** — `/instance-mode/**` — Read/write/batch mode control
- **UserDetailsApiResource** — `/userdetails` — Authenticated user details

---

## 5. Feature Flags & Toggles

### 5.1 Frontend Feature Flags (environment.ts / runtime-env.ts)

- **`oauth.enabled`** (default: `false`)
  - Controls whether OAuth2 authentication is available
  - When `true`, shows OAuth login option alongside Basic Auth
  - Configured in `environment.ts` line 37

- **`OIDC.oidcServerEnabled`** (default: `false`)
  - Master toggle for OIDC/Zitadel integration
  - When `true`, replaces the standard login form with OIDC redirect flow
  - Configured in `environment.ts` line 75

- **`enableRememberMe`** (default: `false`)
  - Shows/hides the "Remember Me" checkbox on the login form
  - When checked, credentials stored in `localStorage` instead of `sessionStorage`
  - Configured in `environment.ts` line 35

- **`allowServerSwitch`** (default: `true`)
  - Shows a server URL selector in the login page
  - Allows connecting to different Fineract backend instances
  - Uses `baseApiUrls` (comma-separated) for the dropdown options
  - Configured in `environment.ts` line 30

- **`preloadClients`** (default: `true`)
  - Pre-fetches client list data on login for faster navigation
  - Configured in `environment.ts` line 50

- **`displayBackEndInfo`** (default: `true`)
  - Shows backend version, build info, and tenant in the footer
  - Configured in `environment.ts` line 54

- **`displayTenantSelector`** (default: `true`)
  - Shows the tenant ID selector on the login page
  - Configured in `environment.ts` line 55

- **`httpCacheEnabled`** (default: `false`)
  - Enables HTTP response caching via the cache interceptor
  - When `true`, GET responses are cached and reused until explicitly refreshed
  - Configured in `environment.ts` line 65

- **`interbankTransfers`** (default: `false`)
  - Enables interbank transfer functionality via the vNext/FlexCore API
  - Shows the "Interbank Transfer" option in account transfers
  - Configured in `environment.ts` line 70

### 5.2 Frontend Configuration Parameters

- **`fineractPlatformTenantId`** (default: `"default"`) — Tenant identifier sent with every API request
- **`baseApiUrl`** (default: `window.location.origin`) — Fineract backend URL
- **`baseApiUrls`** — Comma-separated list of server URLs for the server switcher
- **`apiProvider`** (default: `"/fineract-provider/api"`) — API path prefix
- **`apiVersion`** (default: `"/v1"`) — API version path
- **`defaultLanguage`** (default: `"en-US"`) — Default UI language
- **`supportedLanguages`** — 12 language codes: cs-CS, de-DE, en-US, es-MX, es-CL, fr-FR, it-IT, ko-KO, lt-LT, lv-LV, ne-NE, pt-PT, sw-SW
- **`defaultCharDelimiter`** (default: `","`) — CSV export delimiter
- **`waitTimeForNotifications`** (default: `60` seconds) — Notification polling interval
- **`waitTimeForCOBCatchUp`** (default: `30` seconds) — COB catch-up check interval
- **`sessionIdleTimeout`** (default: `300000` ms / 5 minutes) — Idle session timeout
- **`minPasswordLength`** (default: `12`) — Minimum password length for user creation

### 5.3 Runtime Environment Injection

- **How it works:** Configuration values are NOT baked into the build. Instead:
  1. `frontend/src/assets/env.template.js` contains placeholders like `$FINERACT_API_URL`
  2. At container start, Docker's `envsubst` replaces placeholders with actual env vars
  3. The generated `env.js` is loaded in `index.html` as `window['env']`
  4. `runtime-env.ts` provides helper functions (`readStringEnv()`, `readBooleanEnv()`, `readNumberEnv()`) that safely read from `window['env']` with type validation and defaults
- **Cloudflare alternative:** `frontend/functions/assets/env.js.ts` — a Cloudflare Pages Worker function that dynamically generates `env.js` from the platform's environment context at request time

### 5.4 Backend Feature Flags (application.properties)

- **`FINERACT_SECURITY_BASICAUTH_ENABLED`** (default: `true`) — Enables Basic Authentication
- **`FINERACT_SECURITY_OAUTH_ENABLED`** (default: `false`) — Enables OAuth2 resource server
- **`FINERACT_SECURITY_2FA_ENABLED`** (default: `false`) — Enables Two-Factor Authentication
- **`FINERACT_EXTERNAL_EVENTS_ENABLED`** (default: `false`) — Enables external event publishing to Kafka/ActiveMQ
- **`FINERACT_USER_NOTIFICATION_SYSTEM_ENABLED`** (default: `true`) — Enables in-app notification system
- **`FINERACT_LOGGING_JSON_ENABLED`** (default: `false`) — Enables structured JSON logging via Logback
- **`FINERACT_LOGGING_HTTP_CORRELATION_ID_ENABLED`** (default: `false`) — Adds `X-Correlation-ID` header to requests for distributed tracing
- **`FINERACT_CLIENT_IP_TRACKING_ENABLED`** (default: `false`) — Logs client IP address for audit trails
- **`FINERACT_MANAGEMENT_PROMETHEUS_ENABLED`** (default: `false`) — Exposes Prometheus metrics at `/actuator/prometheus`
- **`FINERACT_SECURITY_HSTS_ENABLED`** (default: `false`) — Enables HTTP Strict Transport Security headers
- **`FINERACT_STATEMENT_LOGGING_ENABLED`** (default: `false`) — Logs SQL statements for debugging
- **`fineract.mode.read-enabled`** (default: `true`) — Allows read (GET) API operations
- **`fineract.mode.write-enabled`** (default: `true`) — Allows write (POST/PUT/DELETE) API operations
- **`fineract.mode.batch-worker-enabled`** (default: `true`) — Enables batch processing worker mode
- **`fineract.mode.batch-manager-enabled`** (default: `true`) — Enables batch processing manager mode

---

## 6. Plugin & Extension System

### 6.1 Extension Points

- **Loan Repayment Processor** (Strategy Pattern)
  - Implement `LoanRepaymentScheduleTransactionProcessor` interface
  - Controls how payments are allocated across principal, interest, fees, and penalties
  - Example: `AcmeLoanRepaymentScheduleTransactionProcessor.java`
  - Use case: implement custom payment waterfall rules for specific jurisdictions

- **COB (Close of Business) Step** (Pipeline Step)
  - Implement the COB step interface and register in your module
  - Adds a new processing step to the nightly batch run
  - Example: `AcmeNoopBusinessStep.java`
  - Use case: run credit scoring, delinquency updates, or AI analysis nightly

- **Batch Job** (Spring Batch)
  - Create a `JobConfiguration` class + `Tasklet` implementation
  - Automatically available in the scheduler API
  - Example: `AcmeNoopJobConfiguration.java` + `AcmeNoopJobTasklet.java`
  - Use case: data export, reconciliation, report generation

- **Event Source Provider** (Event System)
  - Implement an external event source interface
  - Publishes domain events to external systems (Kafka, ActiveMQ, etc.)
  - Example: `custom/acme/event/externalevent/`
  - Use case: stream events to an analytics pipeline or AI service

- **Note Service** (Domain Service Override)
  - Override the default note read/write service with custom logic
  - Example: `custom/acme/note/service/`
  - Use case: add encryption, external storage, or AI-powered note summarization

- **Hook Processor** (Event Delivery)
  - Implement `HookProcessor` interface for custom event delivery targets
  - Built-in processors: WebHook, Twilio, Elasticsearch, MessageGateway
  - Use case: send events to Slack, Discord, PagerDuty, custom monitoring

- **API Resource** (REST Endpoint)
  - Add a Jersey `@Path`-annotated resource class to your module
  - Automatically registered in the REST API
  - Use case: expose custom business logic as REST endpoints

- **Liquibase Migration** (Database Schema)
  - Add `db/changelog/*.xml` files in your module's resources
  - Automatically applied on startup
  - Use case: add custom tables for your module's data storage

### 6.2 Creating a Custom Module

```
backend/custom/
└── {company}/
    └── {category}/
        └── {module}/
            ├── build.gradle
            ├── src/main/java/{package}/
            │   ├── {Module}AutoConfiguration.java    ← Spring Boot auto-config
            │   ├── service/                           ← Business logic
            │   ├── api/                               ← REST endpoints (optional)
            │   └── domain/                            ← Domain entities (optional)
            ├── src/main/resources/
            │   ├── META-INF/spring/
            │   │   └── org.springframework.boot.autoconfigure.AutoConfiguration.imports
            │   └── db/changelog/                      ← Liquibase migrations (optional)
            └── src/test/
                ├── java/                              ← Unit tests
                └── resources/features/                ← Cucumber BDD tests (optional)
```

**Auto-discovery:** The `settings.gradle` dynamic loader (lines 77-92) scans `backend/custom/` recursively and includes any module matching the `custom/{company}/{category}/{module}` pattern. No manual registration is needed — just create the directory structure and Gradle picks it up.

---

## 7. Messaging & Event Systems

### 7.1 Business Event Types

- **Client Events:**
  - Client Created, Client Activated, Client Closed, Client Rejected, Client Modified
  - Triggered during client lifecycle state transitions

- **Loan Events:**
  - Loan Created, Loan Approved, Loan Disbursed, Loan Closed, Loan Rejected
  - Loan Transaction (repayment, prepayment, waiver, write-off, refund)
  - Loan Charge Applied, Loan Charge Paid, Loan Charge Waived
  - Triggered during loan lifecycle and financial operations

- **Savings Events:**
  - Savings Created, Savings Approved, Savings Activated, Savings Closed
  - Savings Transaction (deposit, withdrawal, interest posting)
  - Triggered during savings lifecycle and transactions

- **Deposit Events:**
  - Fixed/Recurring Deposit Created, Approved, Activated, Closed
  - Triggered during deposit lifecycle

- **Group Events:**
  - Group Created, Group Activated, Group Closed
  - Triggered during group lifecycle

- **Share Events:**
  - Share Product Created, Updated, Approved, Activated
  - Triggered during share product management

### 7.2 Message Brokers

- **Spring Events** (DEFAULT — always active)
  - In-process event handling using Spring's `ApplicationEventPublisher`
  - No external infrastructure needed
  - Events are synchronous within the same JVM
  - Use case: internal event handling, notification triggers, audit logging

- **ActiveMQ / JMS** (AVAILABLE — requires deployment)
  - Configuration prefix: `fineract.events.external.producer.jms.*`
  - Default broker URL: `tcp://127.0.0.1:61616`
  - Supports configurable queue/topic names
  - Async send support for non-blocking event publishing
  - Producer count configuration (default: 1)
  - Thread pool executor: configurable core/max/queue sizes
  - Docker Compose: `docker-compose-postgresql-activemq.yml`
  - Use case: reliable message delivery, JMS-compatible consumers

- **Kafka** (AVAILABLE — requires deployment)
  - Configuration prefix: `fineract.events.external.producer.kafka.*`
  - Default bootstrap servers: `localhost:9092`
  - Topic auto-creation with configurable replicas and partitions
  - Producer tuning: `linger.ms=10`, `batch.size=16384`
  - Consumer group configuration for parallel processing
  - Avro schema support for type-safe serialization (`fineract-avro-schemas` module)
  - Docker Compose: `docker-compose-postgresql-kafka.yml`
  - Use case: high-throughput event streaming, event sourcing, analytics pipelines

- **AWS MSK** (AVAILABLE — managed Kafka variant)
  - Uses same Kafka configuration with IAM authentication
  - Config: `kafka-client-msk.env`
  - Docker Compose: `docker-compose-postgresql-kafka-msk.yml`
  - Use case: production Kafka on AWS without managing infrastructure

### 7.3 Remote Job Message Handler

- Configuration prefix: `fineract.remote-job-message-handler.*`
- Supports three backends: Spring Events, JMS, and Kafka
- Distributes job execution across multiple Fineract instances
- Request queue names are configurable
- Thread pool configuration for parallel job processing
- Use case: horizontal scaling of batch processing

---

## 8. Scheduled Jobs & Batch Processing

### 8.1 Job Infrastructure

- **Spring Batch** — Partitioned processing with configurable chunk sizes. Each job can process data in parallel partitions for performance.
- **Quartz Scheduler** — Cron-based job scheduling managed via REST API. Jobs can be started, stopped, paused, resumed, and reconfigured through the System → Scheduler Jobs UI.
- **Remote Job Handler** — Distributes job execution across multiple Fineract nodes via JMS or Kafka. Enables horizontal scaling of batch workloads.
- **Inline Jobs** — Synchronous job execution via `InlineJobApiResource`. Runs a job immediately and returns results in the HTTP response (no background processing).
- **COB Catch-Up** — When the system detects missed COB runs (e.g., after downtime), it automatically catches up by processing all missed business dates sequentially.

### 8.2 Configured Jobs

- **Loan COB (Close of Business)**
  - Config: `fineract.partitioned-job.partitioned-job-properties[0].job-name=LOAN_COB`
  - Chunk size: 100 loans per chunk (configurable)
  - Partition size: 100 (configurable)
  - Thread pool: core=5, max=5, queue=20
  - Retry limit: 5 attempts per failed item
  - Poll interval: 10000ms between partition checks
  - What it does: Runs nightly to calculate interest accruals, apply overdue penalties, update delinquency classification, and process aging

- **Journal Entry Aggregation**
  - Config: `fineract.job.journal-entry-aggregation.*`
  - Chunk size: 2000 entries per chunk (configurable)
  - Exclude recent N days: 1 (configurable — avoids aggregating today's entries)
  - Enabled by default
  - What it does: Consolidates multiple small journal entries into summary entries for reporting performance

- **Report Mailing**
  - Config: `ReportMailingJobConfiguration`
  - What it does: Generates scheduled reports and emails them to configured recipients
  - Requires: SMTP email service to be configured

- **Savings Interest Posting**
  - Managed via Scheduler API
  - What it does: Calculates and posts accrued interest to savings accounts on schedule

- **Savings Accrual**
  - Managed via Scheduler API
  - What it does: Calculates savings interest accruals without posting (for accounting)

- **SMS Scheduled Sending**
  - Managed via SMS scheduler
  - What it does: Sends queued SMS messages in batches to avoid rate limiting

- **Custom Jobs**
  - Created via the plugin system (see Section 6)
  - Fully configurable chunk sizes and schedules
  - Automatically appear in the Scheduler Jobs UI

---

## 9. Security & Authentication

### 9.1 Authentication Methods

- **Basic Authentication** (DEFAULT)
  - Status: Active by default (`FINERACT_SECURITY_BASICAUTH_ENABLED=true`)
  - Frontend: `AuthenticationInterceptor` injects `Authorization: Basic {base64}` header
  - Backend: Spring Security `BasicAuthenticationFilter`
  - Storage: `sessionStorage` (default) or `localStorage` (with "Remember Me")
  - How it works: Username and password are Base64-encoded and sent with every request

- **OAuth2 + PKCE** (FLAG-GATED)
  - Status: Available when `OIDC.oidcServerEnabled=true`
  - Frontend: `ZitadelTokenInterceptor` injects `Authorization: Bearer {token}` header
  - Backend: `spring-boot-starter-oauth2-resource-server` validates JWT tokens
  - Supports: authorization_code and refresh_token grant types
  - PKCE: Uses code challenge/verifier for public client security (no client secret needed)
  - Auto-refresh: Schedules token refresh 59 minutes before expiry
  - 401 handling: Automatically refreshes token and retries failed request

- **Two-Factor Authentication** (FLAG-GATED)
  - Status: Available when `FINERACT_SECURITY_2FA_ENABLED=true`
  - Frontend: Adds `Fineract-Platform-TFA-Token` header after 2FA verification
  - Backend: `TwoFactorAuthenticationFilter` validates OTP tokens
  - Flow: Login → receive 2FA challenge → enter OTP → receive 2FA token → include in subsequent requests

### 9.2 Security Features

- **SQL Injection Prevention**
  - Status: ACTIVE (built-in)
  - `SqlValidator.java` / `DefaultSqlValidator.java` — validates dynamic SQL inputs
  - `SqlInjectionPreventerService.java` — service-level SQL sanitization
  - `ColumnValidator.java` — validates column name references
  - `SQLInjectionException.java` — dedicated exception for detected injection attempts

- **CORS (Cross-Origin Resource Sharing)**
  - Status: ACTIVE
  - Management endpoints: `allowed-origins=*`, `allowed-methods=GET,POST,PUT,DELETE,OPTIONS`
  - Configurable per deployment

- **HSTS (HTTP Strict Transport Security)**
  - Status: CONFIGURABLE (`FINERACT_SECURITY_HSTS_ENABLED=false` by default)
  - When enabled, forces browsers to use HTTPS for all subsequent requests

- **Idempotency Keys**
  - Status: ACTIVE
  - Header: `Idempotency-Key` (configurable via `FINERACT_IDEMPOTENCY_KEY_HEADER_NAME`)
  - Prevents duplicate operations when clients retry failed requests

- **Client IP Tracking**
  - Status: CONFIGURABLE (`FINERACT_CLIENT_IP_TRACKING_ENABLED=false` by default)
  - Logs the originating IP address for every API request

- **Password Encoding**
  - Status: ACTIVE
  - `PlatformPasswordEncoder.java` — BCrypt-based password hashing
  - `EncryptionUtil.java` — utility for encrypting sensitive configuration values

- **Content Type Whitelisting**
  - Status: ACTIVE
  - Only allows specific MIME types for document uploads: PDF, Office documents (DOCX, XLSX, PPTX), images (JPEG, PNG, GIF)
  - Prevents upload of executable files

- **Resilience4J**
  - Status: ACTIVE
  - Library: `io.github.resilience4j:resilience4j-spring-boot3`
  - Provides: circuit breaker, retry logic, timeout handling, rate limiting
  - Protects against cascading failures when external services are unavailable

---

## 10. Monitoring & Observability

### 10.1 Metrics Stack

- **Prometheus** (v2.47.2)
  - Status: AVAILABLE (Docker Compose config ready, metrics disabled by default)
  - Config: `backend/config/docker/prometheus/etc/prometheus.yml`
  - Scrapes `fineract-server:8443` at `/actuator/prometheus` every 5 seconds
  - Self-monitoring on `localhost:9090`
  - No alert rules configured yet (opportunity to add)
  - Enable: Set `FINERACT_MANAGEMENT_PROMETHEUS_ENABLED=true`

- **Grafana** (10.2.0)
  - Status: AVAILABLE (Docker Compose config ready)
  - Config: `backend/config/docker/grafana/`
  - Pre-configured datasources: Prometheus, Loki
  - Dashboard provisioning directory: `grafana/dashboards/` (includes Loki dashboard)
  - Use case: visual dashboards for loan volume, transaction throughput, error rates

- **Loki** (2.9.2)
  - Status: AVAILABLE (Docker Compose logging driver configured)
  - Config: `backend/config/docker/compose/logging-loki.yml`
  - Multi-line timestamp parsing for log aggregation
  - Container logs pushed to `http://localhost:3100/api/prom/push`
  - Use case: centralized log search and analysis

- **Tempo** (2.2.4)
  - Status: AVAILABLE (Docker Compose config ready)
  - Config: `backend/config/docker/tempo/etc/tempo.yml`
  - Ingestion protocols: Jaeger (port 14268), OTLP gRPC (port 4317), OTLP HTTP (port 4318), Zipkin (port 9411)
  - Use case: distributed tracing for request flow analysis

### 10.2 Metrics Registries (Micrometer)

- **Prometheus Registry** — `io.micrometer:micrometer-registry-prometheus` — exports metrics in Prometheus format
- **OTLP Registry** — `io.micrometer:micrometer-registry-otlp` — exports metrics via OpenTelemetry protocol
- **CloudWatch Registry** — `io.micrometer:micrometer-registry-cloudwatch2` — exports metrics to AWS CloudWatch

### 10.3 Observability Features

- **Structured JSON Logging**
  - Property: `FINERACT_LOGGING_JSON_ENABLED` (default: `false`)
  - Libraries: `logback-json-classic` + `logback-jackson`
  - Config: `logback-spring.xml`
  - When enabled, logs output as JSON objects instead of plain text (parseable by Loki, ELK, etc.)

- **Correlation ID Tracking**
  - Property: `FINERACT_LOGGING_HTTP_CORRELATION_ID_ENABLED` (default: `false`)
  - Header: `X-Correlation-ID` (configurable name)
  - When enabled, generates or propagates a unique ID through the request chain for distributed tracing

- **SQL Statement Logging**
  - Property: `FINERACT_STATEMENT_LOGGING_ENABLED` (default: `false`)
  - When enabled, logs every SQL statement executed against the database (useful for debugging, not for production)

- **Tenant Connection Pool Metrics**
  - Status: ACTIVE (always on)
  - `TenantConnectionPoolMetricsTracker.java` — tracks per-tenant database connection pool usage
  - `TenantConnectionPoolMetricsTrackerFactory.java` — factory for creating tracker instances

- **Health Checks**
  - Status: ACTIVE (Spring Actuator)
  - Liveness probe: `/actuator/health/liveness` — is the process running?
  - Readiness probe: `/actuator/health/readiness` — is the app ready to serve traffic?
  - JMS health: `management.health.jms.enabled` (configurable)

- **Management Endpoints**
  - Default exposure: `health, info, prometheus`
  - Configurable via: `FINERACT_MANAGEMENT_ENDPOINT_WEB_EXPOSURE_INCLUDE`
  - Git info mode: `FULL` (includes commit hash, branch, build time)

### 10.4 Observability Docker Compose

Full stack available in `backend/config/docker/compose/observability.yml`:
- Loki 2.9.2 (log aggregation)
- Prometheus v2.47.2 (metrics)
- Grafana 10.2.0 (dashboards)
- Tempo 2.2.4 (distributed tracing)

All pre-wired with datasources and logging drivers. Single `docker compose -f observability.yml up` to start.

---

## 11. Deployment Targets & CI/CD

### 11.1 CI/CD Pipelines

- **build.yml** (`.github/workflows/build.yml`)
  - Trigger: Push to main branch
  - Node.js version: 22.9.0
  - Steps: Install dependencies → Run linting (ESLint, Stylelint, Prettier, HTMLHint) → Production build → Deploy to GitHub Pages (`gh-pages` branch)
  - Preserves existing artifacts on the Pages branch

- **test.yml** (`.github/workflows/test.yml`)
  - Trigger: Manual or PR
  - Uses TestRigor CLI for E2E testing
  - Secrets required: `MIFOS_TEST_SUITE_ID`, `MIFOS_AUTH_TOKEN`, `LOCALHOST_URL`

- **create-docker-hub-image.yml** (`.github/workflows/create-docker-hub-image.yml`)
  - Trigger: Push or tag
  - Builds multi-architecture images (amd64 + arm64) using Docker Buildx
  - Pushes to Docker Hub with branch-based tagging
  - Secrets required: `DOCKER_USER`, `DOCKER_PASSWORD`, `DOCKER_ORGANIZATION`

- **stale.yml** (`.github/workflows/stale.yml`)
  - Trigger: Daily cron schedule
  - Auto-closes stale PRs after 60 days of inactivity

### 11.2 Deployment Targets

- **Railway** (recommended primary)
  - Config files: `frontend/railway.toml`, `backend/railway.toml`
  - Documentation: `deploy/railway/README.md`, `deploy/STEP_BY_STEP-railway.md`
  - Services: MySQL (Railway managed) + Backend (Dockerfile) + Frontend (Dockerfile)
  - Health check: `/fineract-provider/actuator/health` with 300s timeout
  - Env templates: `deploy/railway/backend.env.example`, `deploy/railway/frontend.env.example`
  - Database init: `deploy/railway/mysql-bootstrap.sql`
  - SSL: Platform-managed TLS at edge

- **Cloudflare Pages + Oracle Cloud**
  - Frontend on Cloudflare Pages: `deploy/cloudflare-pages/README.md`, `deploy/cloudflare-pages/vars.example`
  - Backend on Oracle Cloud: `deploy/oracle-cloud/README.md`
  - Bootstrap script: `deploy/oracle-cloud/bootstrap-ubuntu.sh` (installs Docker, Java 21)
  - Backend image build: `deploy/oracle-cloud/build-backend-image.sh`
  - Startup: `deploy/oracle-cloud/up.sh`
  - Docker Compose: `deploy/oracle-cloud/docker-compose.backend.yml`
  - Cloudflare Workers: `frontend/functions/assets/env.js.ts` (runtime env injection)
  - Wrangler config: `frontend/wrangler.toml`

- **GitHub Pages** (frontend only)
  - Auto-deployed by `build.yml` workflow on push
  - Build command: `npm run build:prod` (base-href `/web-app/`)
  - Output: `dist/web-app/browser`

- **Docker Hub** (images only)
  - Multi-arch images (amd64 + arm64)
  - Auto-built by `create-docker-hub-image.yml` workflow
  - Branch-based tagging

- **Local Docker Compose**
  - Config: `deploy/docker-compose.yml` + `deploy/.env.example`
  - 10+ compose variants in `backend/`:
    - `docker-compose.yml` — Fineract + MariaDB (default)
    - `docker-compose-postgresql.yml` — Fineract + PostgreSQL
    - `docker-compose-postgresql-kafka.yml` — + Kafka
    - `docker-compose-postgresql-kafka-msk.yml` — + AWS MSK
    - `docker-compose-postgresql-activemq.yml` — + ActiveMQ
    - `docker-compose-postgresql-test-activemq.yml` — Testing variant
    - `docker-compose-development.yml` — Dev environment
    - `docker-compose-custom.yml` — Custom module builds
    - `docker-compose-community-app.yml` — Community version
    - `docker-compose-web-app.yml` — With frontend service

- **Kubernetes** (available)
  - Config: `backend/kubernetes/fineract-server-deployment.yml`
  - Basic deployment manifest — needs Helm chart or Kustomize for production

### 11.3 Infrastructure

- **Nginx** (`frontend/nginx.conf`)
  - SPA routing: `try_files $uri $uri/ /index.html`
  - No-cache for: `/assets/env.js`, `/favicon.ico`, `/apple-touch-icon.png`, `/manifest.json`, `ngsw-*.js`
  - 1-year immutable cache for hashed assets (`*.css`, `*.js`, `*.mjs`, images, fonts)
  - Service worker exclusion from caching

- **Runtime Environment Injection**
  - Docker: `envsubst` in Dockerfile CMD substitutes env vars into `env.template.js` → `env.js` at container start
  - Cloudflare: Workers function generates `env.js` dynamically at request time

- **SSL/TLS**
  - Railway/Cloudflare: Platform-managed TLS (automatic)
  - Oracle Cloud: Self-signed initially, replace with Let's Encrypt or commercial cert
  - Local: `FINERACT_SERVER_SSL_ENABLED=true` with self-signed cert on port 8443

---

## 12. Database & Multi-Tenancy

### 12.1 Supported Databases

- **MySQL** (default)
  - Docker Compose: `docker-compose.yml`
  - Config: `backend/config/docker/env/mysql.env`
  - Default tenant: `fineract_default` with timezone `Asia/Kolkata`
  - Connection pooling: Hikari (min=3, max=10)

- **MariaDB** (alternative)
  - Docker Compose base: `backend/config/docker/compose/mariadb.yml`
  - Drop-in replacement for MySQL

- **PostgreSQL** (alternative)
  - Docker Compose: `docker-compose-postgresql.yml`
  - Config: `backend/config/docker/env/postgresql.env`
  - Multi-tenant database support

### 12.2 Multi-Tenancy Architecture

- **Tenant registry database**: `fineract_tenants` — stores tenant configurations (name, database connection details, timezone)
- **Per-tenant databases**: Each tenant gets its own database (e.g., `fineract_default`, `fineract_tenant2`)
- **Per-tenant connection pooling**: Hikari pools with configurable min/max connections per tenant
  - `DataSourcePerTenantServiceFactory.java` manages per-tenant connections
- **Read-only replica support**: `fineract.tenant.read-only-*` properties for read scaling
- **Instance modes**: A single Fineract deployment can operate in different modes:
  - **Standalone**: handles both reads and writes (default)
  - **Batch Worker**: only processes batch jobs
  - **Batch Manager**: only schedules and distributes batch jobs
  - Enables horizontal scaling by deploying multiple instances with different modes

### 12.3 Database Migrations

- **Framework**: Liquibase
- **Migration files**: 200+ XML changelogs in `backend/fineract-provider/src/main/resources/db/changelog/`
- **Tenant-specific migrations**: `db/changelog/tenant/`
- **Upgrade scripts**: `0000_upgrade_to_1.5.xml`, `0000_upgrade_to_1.6.xml`
- **Module-specific changelogs**: Each backend module (savings, rates, etc.) can include its own migrations
- **Custom module migrations**: Plugins can add their own `db/changelog/` files that are automatically applied on startup

---

## 13. Export & Reporting Capabilities

### 13.1 Report System

- **Report definitions**: Created and managed via System → Reports
- **Report types**:
  - **Table reports**: SQL-based queries rendered as HTML tables
  - **Pentaho reports**: Complex formatted reports via Pentaho Reporting
  - **Chart reports**: Data visualized as charts
- **Report execution**: Dynamic parameter forms generated from report definition, results rendered in the browser
- **Report mailing**: Scheduled report generation and email delivery (requires SMTP configuration)
- **API**: `GET /reports` (CRUD), `GET /runreports/{name}` (execution with parameters)

### 13.2 Export Formats

- **Excel (ExcelJS)**
  - Library: `exceljs@4.4.0`
  - Used in: `table-and-sms.component.ts` (line 131), repayment schedule export
  - Generates `.xlsx` files with formatted worksheets

- **CSV Export**
  - Built into report execution
  - Configurable delimiter: comma, colon, semicolon, pipe, space
  - Default delimiter from `environment.defaultCharDelimiter`

- **PDF Export (jsPDF)**
  - Libraries: `jspdf@3.0.1` + `jspdf-autotable@5.0.2`
  - Generates PDF documents from report data and HTML tables
  - Auto-table formatting for tabular data

- **HTML to Canvas (Screenshots)**
  - Library: `html2canvas@1.4.1`
  - Captures DOM elements as images for sharing/printing

- **S3 Export**
  - Flag: `exportS3` toggle in report execution
  - Uploads generated reports directly to Amazon S3 bucket
  - Requires S3 external service to be configured

### 13.3 Data Visualization Libraries

- **Chart.js** (`chart.js@3.0.0-alpha`) — Canvas-based charts for dashboard widgets (client trends bar, amount disbursed pie, amount collected pie). NOTE: Running on a pre-release alpha version — upgrade to 4.5.1 is planned.
- **D3.js** (`d3@7.9.0`) — Used for complex data visualizations
- **ngx-graph** (`@swimlane/ngx-graph@10.0.0`) — Graph/network visualization component (used for GL account tree, office hierarchy)
- **CKEditor 5** (`@ckeditor/ckeditor5-angular@6.0.1`, `@ckeditor/ckeditor5-build-classic@40.2.0`) — Rich text editing for email/SMS templates

---

## 14. Internationalization & Accessibility

### 14.1 Internationalization (i18n)

- **Framework**: `@ngx-translate/core@16.0.4` with `@ngx-translate/http-loader@16.0.1`
- **Configuration**: `app.module.ts` (lines 76-96) — `TranslateModule.forRoot()` with HTTP loader
- **Translation files**: `frontend/src/assets/translations/{locale}.json`
- **Missing translation handler**: `CustomMissingTranslationHandler` (app.module.ts lines 63-67) — handles untranslated keys gracefully
- **Translation extraction**: `npm run translations:extract` using `@vendure/ngx-translate-extract@9.4.0` → outputs `src/translations/template.json`
- **Language selector**: `frontend/src/app/shared/language-selector/` — dropdown in toolbar

**Supported Languages (12):**

- cs-CS — Czech
- de-DE — German
- en-US — English (default)
- es-MX — Spanish (Mexico)
- es-CL — Spanish (Chile)
- fr-FR — French
- it-IT — Italian
- ko-KO — Korean
- lt-LT — Lithuanian
- lv-LV — Latvian
- ne-NE — Nepali
- pt-PT — Portuguese
- sw-SW — Swahili

### 14.2 Accessibility (a11y)

- **Status: MINIMAL** — significant gaps identified
- No ARIA attributes found in custom components
- No skip-to-main-content links
- No dedicated screen reader support
- No keyboard navigation enhancements beyond Angular Material defaults
- Angular Material components provide some built-in a11y (focus management, roles on buttons/inputs)
- **Recommended improvements:**
  - Add `aria-label` attributes to icon-only buttons (toolbar, sidenav)
  - Add `aria-describedby` to form fields with validation errors
  - Implement skip-to-main-content link
  - Add `role` attributes to custom layout components
  - Test with screen readers (NVDA, VoiceOver)
  - Target WCAG 2.1 Level AA compliance

---

## 15. HTTP Interceptor Chain

The frontend uses a 5-interceptor chain that processes every HTTP request/response in order:

1. **ApiPrefixInterceptor** (always runs unless `.disableApiPrefix()` called)
   - Prepends the API base URL (`{baseApiUrl}/fineract-provider/api/v1/`) to relative URLs
   - Skips external URLs (absolute URLs starting with `http://` or `https://`)

2. **AuthenticationInterceptor** OR **ZitadelTokenInterceptor** (selected at app startup based on OIDC flag)
   - Basic Auth mode: Adds `Authorization: Basic {base64}` + `Fineract-Platform-TenantId` header + optional 2FA token
   - OIDC mode: Adds `Authorization: Bearer {access_token}` + `Fineract-Platform-TenantId` header. On 401 response, auto-refreshes token and retries the request.

3. **ErrorHandlerInterceptor** (skipped if `.skipErrorHandler()` called)
   - Catches HTTP errors globally and displays snackbar notifications
   - Handles specific status codes (401 → redirect to login, 403 → access denied, etc.)

4. **CacheInterceptor** (only active when `.cache()` called on the request)
   - Caches GET responses in memory
   - Returns cached response on subsequent requests to the same URL
   - Supports force-update via `.cache(true)` to bypass cache

5. **ProgressInterceptor** (always runs)
   - Shows a loading progress bar at the top of the page when requests are in flight
   - Hides the bar when all pending requests complete

---

## 16. Awaiting Connection / Activation

These features exist in the codebase but are disabled by default or need configuration to activate.

### Config-Only Activation (no code changes needed)

- **OAuth2 / OIDC SSO** — Set `OIDC.oidcServerEnabled=true` + configure identity provider URL, client ID, redirect URI. Full OIDC flow with PKCE is already implemented.
- **Two-Factor Authentication** — Set `FINERACT_SECURITY_2FA_ENABLED=true`. Token generation and validation are fully implemented.
- **SMTP Email Service** — Navigate to System → External Services → Email, enter SMTP host, port, username, password. Email campaign engine is fully built.
- **SMS Gateway** — Navigate to System → External Services → SMS, enter provider credentials. SMS campaign system is fully built.
- **Push Notifications (FCM)** — Navigate to System → External Services → Notification, enter FCM server key. Notification triggers are wired to business events.
- **Amazon S3 Storage** — Configure S3 bucket name and AWS credentials. Switches document storage from filesystem to S3.
- **Prometheus Metrics** — Set `FINERACT_MANAGEMENT_PROMETHEUS_ENABLED=true`. Exposes `/actuator/prometheus` endpoint with JVM, HTTP, database, and custom metrics.
- **Structured JSON Logging** — Set `FINERACT_LOGGING_JSON_ENABLED=true`. Switches log output from plain text to structured JSON for log aggregation tools.
- **Correlation ID Tracking** — Set `FINERACT_LOGGING_HTTP_CORRELATION_ID_ENABLED=true`. Adds `X-Correlation-ID` header for distributed tracing.
- **HSTS Security** — Set `FINERACT_SECURITY_HSTS_ENABLED=true`. Adds HTTP Strict Transport Security headers.
- **Client IP Tracking** — Set `FINERACT_CLIENT_IP_TRACKING_ENABLED=true`. Logs originating IP for audit.
- **HTTP Response Caching** — Set `httpCacheEnabled=true` in frontend environment. Enables in-memory HTTP response caching.
- **Interbank Transfers** — Set `interbankTransfers=true` + configure vNext API URL. Shows interbank transfer option in account transfers.
- **Report Mailing** — Configure SMTP (above) + enable the report mailing scheduler job. Sends scheduled reports to email recipients.

### Infrastructure Deployment Required

- **Kafka Event Streaming** — Deploy Kafka cluster (or use AWS MSK), set `fineract.events.external.producer.kafka.*` properties. Docker Compose ready: `docker-compose-postgresql-kafka.yml`.
- **ActiveMQ Messaging** — Deploy ActiveMQ broker, set JMS properties. Docker Compose ready: `docker-compose-postgresql-activemq.yml`.
- **OTLP/Tempo Tracing** — Deploy Tempo, configure OTLP endpoint. Docker Compose ready in `observability.yml`.
- **Grafana Dashboards** — Deploy Grafana, import pre-configured datasources. Docker Compose ready in `observability.yml`.
- **CloudWatch Metrics** — Set AWS credentials + enable CloudWatch metrics export. Requires AWS account.
- **Elasticsearch Search** — Deploy Elasticsearch cluster, create a hook in System → Manage Hooks targeting the ES endpoint.
- **Mojaloop Interop** — Deploy a Mojaloop hub, configure interop endpoints. Significant infrastructure investment.
- **Kubernetes Deployment** — Apply `fineract-server-deployment.yml` + build Helm chart or Kustomize overlays for production.

### Code + Config Required

- **Credit Bureau Integration** — Backend API is fully implemented but no frontend management UI exists. Need to build Angular components for bureau configuration and report viewing.
- **Self-Registration** — `SelfRegistrationConfiguration.java` exists in backend. Need to build frontend registration form.

---

## 17. Incomplete / Stub Features

### 17.1 Stub / Not Implemented

- **Forgot Password** (`login-form.component.ts:115`)
  - Current state: Click handler logs "Forgot password clicked" to console
  - TODO comment: "Decision to be taken on providing this feature"
  - What's needed: Backend password reset endpoint (email-based OTP), frontend reset flow with email input, token validation, and new password form

- **Self-Service Portal**
  - Current state: Backend API exists at `/api/v1/self/*` (view own accounts, transactions, transfers, statements)
  - Frontend: No module, no components, no routes exist
  - What's needed: Complete Angular module with account dashboard, transaction history, statement download, transfer initiation, profile management

- **Credit Bureau Management UI**
  - Current state: Backend has full credit bureau API (`CreditBureauConfigurationApiResource`, `CreditBureauIntegrationApiResource`)
  - Frontend: No dedicated components
  - What's needed: Configuration screens for bureau mapping, report viewing within loan applications

- **Feature Flag System**
  - Current state: No A/B testing, gradual rollout, or feature flag management
  - Environment variables are the only toggle mechanism
  - What's needed: LaunchDarkly integration, or custom feature flag service with admin UI

### 17.2 Partially Implemented

- **Date/Locale Integration** (15+ components with TODOs)
  - Missing in: accounting components, product creation/edit forms, deposit operations, banking transaction forms
  - Issue: Date pickers and locale formatting not consistently applied
  - What's needed: Update each component to use the i18n date/locale settings from SettingsService

- **Datetime Picker** (`shared.module.ts:54,70-71`)
  - Current state: `NgxMatDatetimePickerModule` and `NgxMatNativeDateModule` are commented out
  - A stub component exists at `shared/datetime-picker-stub/`
  - What's needed: Re-enable or replace with Angular Material Datepicker + time input

- **SPM Scorecards**
  - Current state: Survey creation, editing, and taking surveys works
  - Missing: Scorecard definitions, lookup table management, scoring algorithm configuration
  - What's needed: Frontend components for scorecard CRUD, lookup table CRUD

- **Advanced Search**
  - Current state: Basic global search with exact/substring matching
  - Missing: Faceted search, date range filters, amount range filters, saved search queries
  - What's needed: Enhanced search service + filter UI components

- **Real-Time Notifications**
  - Current state: Polling-based (timer interval, default 60 seconds)
  - Missing: WebSocket or Server-Sent Events for instant notification delivery
  - What's needed: WebSocket endpoint on backend, Socket.io or native WS on frontend

- **Document Workflow**
  - Current state: Upload and view documents works
  - Missing: Review/approval workflow, document versioning, expiration tracking
  - What's needed: Document state machine (draft → reviewed → approved), reviewer assignment

- **Accessibility (a11y)**
  - Current state: Angular Material provides basic a11y (focus trapping, keyboard navigation on Material components)
  - Missing: ARIA labels, screen reader announcements, skip navigation, focus indicators, high contrast mode
  - What's needed: WCAG 2.1 AA audit and remediation

- **Mobile Responsiveness**
  - Current state: Material Design responsive grid handles basic responsiveness
  - Missing: Optimized mobile layouts, touch-friendly controls, mobile-specific navigation patterns
  - What's needed: Responsive breakpoints, mobile-first CSS, swipe gestures

- **Report Maker-Checker**
  - Current state: TODO comment in create report component
  - Missing: Maker-checker integration for report definition changes
  - What's needed: Wire report CRUD to the existing maker-checker framework

- **Bulk Operations**
  - Current state: Bulk loan reassignment exists, batch maker-checker approve/reject exists
  - Missing: Bulk client operations, bulk savings operations, bulk charge application
  - What's needed: BatchApiResource integration for bulk frontend operations

---

## 18. AI Integration Opportunities

### 18.1 High-Value Use Cases

- **Credit Scoring / Risk Assessment**
  - Integration point: Loan approval workflow — before or during the approval step
  - Data sources: Client history (repayment patterns, account age, transaction volume), credit bureau data, income/employment data from custom data tables
  - Implementation: Custom Fineract module at `custom/{company}/ai/credit-scoring/` that calls an AI model API during loan approval, returns risk score and recommendation
  - Complexity: MEDIUM — requires model training or API integration, approval workflow hook

- **Fraud Detection**
  - Integration point: Transaction processing hooks — triggered on every loan disbursement, savings withdrawal, or transfer
  - Data sources: Transaction patterns (time, amount, frequency), device/IP info, beneficiary patterns
  - Implementation: Kafka consumer that analyzes transaction events in real-time, flags suspicious activity via webhook back to Fineract
  - Complexity: MEDIUM — requires event streaming (Kafka) + ML model

- **Loan Default Prediction**
  - Integration point: COB (Close of Business) step — runs nightly as part of the batch process
  - Data sources: Repayment history, days past due, loan-to-value ratio, client demographic data
  - Implementation: Custom COB step that calls a prediction model and updates delinquency risk classification
  - Complexity: MEDIUM — leverages existing COB framework

- **Client Churn Prediction**
  - Integration point: Dashboard analytics — show churn risk indicators on the dashboard
  - Data sources: Account activity (last transaction date, login frequency), product usage patterns
  - Implementation: Scheduled job that scores all clients, results displayed in dashboard widgets
  - Complexity: LOW — batch scoring, no real-time requirement

- **Chatbot / Client Support**
  - Integration point: New frontend component + backend API proxy
  - Data sources: FAQ database, product catalog, client-specific account data (via authenticated API calls)
  - Implementation: Angular chat widget using Claude API (Anthropic SDK) with MCP tools for Fineract data access
  - Complexity: MEDIUM — frontend widget + secure API proxy + MCP tools

- **Document OCR / Processing**
  - Integration point: Document upload flow — after a document is uploaded, extract text and metadata
  - Data sources: Uploaded documents (loan applications, KYC documents, income statements)
  - Implementation: S3 trigger → AI document processing service → extracted data stored in custom data tables
  - Complexity: MEDIUM — requires OCR/vision API + document template mapping

- **Automated Report Summaries**
  - Integration point: Report execution output — generate natural language summary alongside the data table
  - Data sources: Report data (aggregated financial metrics, trend data)
  - Implementation: Post-processing step in report execution that sends data to an LLM for summarization
  - Complexity: LOW — simple API call after report generation

- **Smart Search / NLP**
  - Integration point: Search module enhancement — replace basic substring search with semantic search
  - Data sources: All entities (clients, loans, savings, groups, etc.), data tables, notes
  - Implementation: Embedding-based search using vector database, or LLM-powered query understanding
  - Complexity: MEDIUM — requires embedding pipeline or LLM query translation

- **Transaction Categorization**
  - Integration point: Journal entry / accounting — auto-categorize transactions that lack GL account mapping
  - Data sources: GL account chart, transaction descriptions, historical posting patterns
  - Implementation: Classification model trained on historical journal entries
  - Complexity: LOW — supervised classification on structured data

- **Repayment Schedule Optimization**
  - Integration point: Loan product configuration — suggest optimal repayment structures based on client profile
  - Data sources: Client income data, historical repayment success rates, product performance metrics
  - Implementation: Optimization model that recommends term length, installment amount, grace period
  - Complexity: HIGH — requires financial modeling + regulatory constraints

- **SMS/Email Campaign Targeting**
  - Integration point: SMS campaign module — AI-powered segment selection
  - Data sources: Client segments, account activity, product usage, communication history
  - Implementation: Propensity models for response prediction, optimal send-time prediction
  - Complexity: LOW — enhances existing campaign targeting with ML scoring

- **Anomaly Detection in Accounting**
  - Integration point: Journal entry monitoring — flag unusual posting patterns
  - Data sources: GL balances, posting patterns, historical norms
  - Implementation: Statistical anomaly detection (Z-score, isolation forest) on daily journal entry aggregates
  - Complexity: MEDIUM — requires baseline establishment and tuning

### 18.2 Implementation Approaches

- **Custom Fineract Module** — Add `custom/{company}/ai/` module with Spring Boot services that call AI APIs (Claude, OpenAI, or self-hosted models). Best for server-side scoring and batch processing.
- **Webhook + External Service** — Use the hook system to send business events to an external AI microservice. The AI service processes events and calls Fineract API back with results. Best for real-time analysis without modifying Fineract code.
- **Frontend Widget** — Add an Angular component that calls Claude API (via `@anthropic-ai/sdk`) directly for chatbot, search, or report summarization. Best for user-facing AI features.
- **Kafka Consumer** — Deploy an AI service that consumes Fineract events from Kafka for real-time stream processing. Best for fraud detection and anomaly monitoring.
- **COB Step** — Add AI analysis as a Close of Business step for nightly batch scoring. Best for risk scoring, churn prediction, and default prediction where real-time isn't needed.
- **MCP Server** — Build an MCP server that exposes Fineract data to AI agents. Best for enabling AI agents to autonomously query and act on banking data. (See next section.)

---

## 19. MCP Server Opportunities

### 19.1 Proposed MCP Servers

- **Fineract API Gateway MCP**
  - Resources exposed: All 200+ Fineract API endpoints as MCP resources
  - Tools provided: CRUD operations on all entities, batch API execution
  - Use case: General-purpose Fineract agent that can answer questions about any aspect of the system (clients, loans, savings, accounting)
  - Implementation: Wrap Fineract REST API with MCP resource/tool definitions, authenticate via Basic Auth or OAuth2 token

- **Client Intelligence MCP**
  - Resources exposed: Client profiles, account summaries, transaction histories, repayment patterns
  - Tools provided: Search clients, analyze segments, calculate risk scores, view portfolio
  - Use case: AI-powered client relationship management — answer questions like "Which clients are at risk of default?" or "Show me inactive clients in the Northern region"

- **Loan Operations MCP**
  - Resources exposed: Loan details, repayment schedules, transaction history, collateral, guarantors
  - Tools provided: Calculate repayment schedule, check eligibility, simulate restructure, view portfolio quality
  - Use case: Loan officer assistant — "What would the repayment schedule look like if we extend this loan by 6 months?" or "Calculate the overdue portfolio for Branch X"

- **Accounting MCP**
  - Resources exposed: GL accounts (chart of accounts), journal entries, trial balance, financial statements
  - Tools provided: Post journal entries, run financial reports, check account balances, generate reconciliation
  - Use case: Accounting AI assistant — "Post an interest accrual entry for all active savings accounts" or "Show me the trial balance for Q1 2026"

- **Event Stream MCP**
  - Resources exposed: Kafka/ActiveMQ event streams (client, loan, savings, transaction events)
  - Tools provided: Subscribe to events, filter by type/entity, aggregate event data, detect patterns
  - Use case: Real-time monitoring agent — "Alert me when any loan disbursement exceeds $50,000" or "How many new clients were created today?"

- **Report Engine MCP**
  - Resources exposed: Report definitions, saved reports, execution results
  - Tools provided: Execute reports with parameters, export to Excel/PDF/CSV, schedule report delivery
  - Use case: Analytics agent — "Run the PAR (Portfolio at Risk) report for all branches" or "Generate the monthly financial summary and email it to the CFO"

- **System Admin MCP**
  - Resources exposed: System config, scheduler jobs, hooks, users, roles, audit logs
  - Tools provided: Configure settings, manage jobs (start/stop/schedule), create hooks, manage users
  - Use case: DevOps/admin agent — "What jobs failed last night?" or "Create a webhook that notifies Slack when a loan is approved"

- **Document Store MCP**
  - Resources exposed: Documents, notes, custom data tables attached to entities
  - Tools provided: Upload documents, search by metadata, extract text (with OCR), manage custom fields
  - Use case: Document processing agent — "Find all KYC documents that expire in the next 30 days" or "Extract the income amount from this uploaded pay stub"

### 19.2 Quick-Start MCP Implementation

A Fineract MCP server would wrap the REST API:
- **Auth**: Basic auth or OAuth2 token passed as MCP server configuration
- **Transport**: HTTP SSE (for web-based agents) or stdio (for CLI-based agents)
- **Resources**: Map Fineract GET endpoints to MCP resources (e.g., `fineract://clients/{id}`, `fineract://loans/{id}/schedule`)
- **Tools**: Map POST/PUT/DELETE operations to MCP tools (e.g., `create_client`, `approve_loan`, `post_journal_entry`)
- **Base URL**: `${FINERACT_API_URL}/fineract-provider/api/v1/`
- **Recommended stack**: Node.js with `@anthropic-ai/sdk` or Python with `mcp` library

---

## 20. Recommended Integrations to Add

### Priority 1 — Quick Wins (config-only, zero code changes)

- **Enable Prometheus metrics** — Set `FINERACT_MANAGEMENT_PROMETHEUS_ENABLED=true`. Immediately get JVM, HTTP, and database metrics. Impact: production monitoring capability.
- **Enable structured logging** — Set `FINERACT_LOGGING_JSON_ENABLED=true`. Makes logs parseable by Loki, ELK, CloudWatch. Impact: log aggregation and search.
- **Enable correlation ID** — Set `FINERACT_LOGGING_HTTP_CORRELATION_ID_ENABLED=true`. Adds request tracing across services. Impact: debugging distributed requests.
- **Enable HSTS** — Set `FINERACT_SECURITY_HSTS_ENABLED=true`. Forces HTTPS for all browser requests. Impact: security hardening.

### Priority 2 — High-Value Features (code changes needed)

- **Build Self-Service Portal UI** — Create a new Angular module that consumes the existing `/api/v1/self/*` backend API. Enables clients to view their own accounts, transactions, and statements. Impact: client-facing banking.
- **Add WebSocket notifications** — Replace polling-based notification updates with WebSocket or Server-Sent Events. Impact: real-time UX with instant notification delivery.
- **Build Forgot Password flow** — Implement email-based password reset (OTP → verify → set new password). Impact: basic user expectation for any web application.
- **Add feature flag system** — Implement LaunchDarkly, Unleash, or custom feature flag service. Impact: gradual rollout, A/B testing, canary deployments.
- **Build Credit Bureau management UI** — Create Angular components for credit bureau configuration and report viewing. Impact: complete the credit bureau integration.
- **Fix date/locale across 15+ components** — Update each TODO to use SettingsService date/locale. Impact: i18n completeness.

### Priority 3 — AI & Automation

- **Build a Fineract MCP Server** — Expose Fineract API as MCP resources and tools. Impact: AI agent access to banking data for chatbot, analytics, automation.
- **Add Claude-powered chatbot** — Angular frontend widget + API proxy. Impact: client/staff support, FAQ automation, guided workflows.
- **Build credit scoring model** — Custom Fineract module calling AI API during loan approval. Impact: automated risk assessment, faster approvals.
- **Deploy Kafka event streaming** — Deploy Kafka (Docker Compose ready) + event consumers. Impact: event-driven architecture, real-time analytics pipeline.

### Priority 4 — Infrastructure

- **Lazy-load all feature modules** — Refactor `AppModule` imports to `loadChildren` routes. Impact: bundle size reduction from 9.52 MB to ~3-4 MB, faster initial load.
- **Deploy full observability stack** — Use existing `observability.yml` Docker Compose (Prometheus + Grafana + Loki + Tempo). Impact: production monitoring, alerting, log search, distributed tracing.
- **Add Kubernetes manifests** — Build Helm chart or Kustomize overlays from existing deployment YAML. Impact: cloud-native, auto-scaling deployment.
- **Add accessibility (WCAG 2.1 AA)** — ARIA attributes, skip navigation, keyboard support, screen reader testing. Impact: regulatory compliance and inclusivity.

---

## 21. Statistics Summary

- **Frontend modules:** 63
- **Frontend components:** 540+
- **Frontend services:** 48
- **Backend modules:** 29+ core + 8 custom examples
- **Fineract API endpoints:** 200+
- **External integrations:** 17 (8 active, 9 configurable/available)
- **Hook processors:** 4 (WebHook, Twilio, Elasticsearch, MessageGateway)
- **Feature flags:** 9 frontend + 15 backend
- **Features awaiting activation:** 24 (14 config-only, 8 infrastructure, 2 code+config)
- **Incomplete/stub features:** 14 (3 not implemented, 11 partially implemented)
- **AI opportunities identified:** 12
- **MCP server opportunities:** 8
- **Recommended integrations:** 18 across 4 priority tiers
- **Supported languages:** 12
- **Export formats:** 5 (Excel, CSV, PDF, Screenshot, S3)
- **Docker Compose variants:** 10+
- **Deployment targets:** 7
- **Database support:** 3 (MySQL, MariaDB, PostgreSQL)
- **Scheduled job types:** 7+
- **Message broker options:** 4 (Spring Events, ActiveMQ, Kafka, AWS MSK)
- **TODO/FIXME comments:** 69 files
