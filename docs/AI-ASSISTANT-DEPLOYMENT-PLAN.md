# AI Assistant Deployment and Integration Plan

## 0. Planning Basis

This deployment plan now inherits the live-metadata planning rule:

- [LIVE-HELAPLUS-METADATA-BASELINE.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/LIVE-HELAPLUS-METADATA-BASELINE.md)
- [PLANNING-WITH-LIVE-METADATA.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/PLANNING-WITH-LIVE-METADATA.md)

Implementation guidance:

- route metadata should come from live application/module capture
- report metadata should come from live report catalogs and snapshots
- tool adapters should be derived from reachable live APIs and permissions, not assumed backend breadth

Anything not yet captured from the live tenant should be treated as proposed until verified.

## 1. Objective
Deploy an in-app AI assistant that can:
- guide users to the right modules and screens,
- answer questions about platform configuration and workflow,
- retrieve and summarize report results from natural language queries,
- assist navigation and operational support across the system.

The assistant must be tenant-aware, role-aware, auditable, and safe.

## 2. Non-Negotiable Architecture Rule
Do **not** give the model unrestricted direct access to the entire backend.
Use controlled tool adapters with permission checks for each action.

Reason:
- unrestricted access creates data leakage and privilege escalation risk,
- adapter/tool layer gives deterministic control and auditability.

## 3. Target Architecture

### 3.1 Frontend (Angular Web App)
- Add an `AssistantPanelComponent` (dockable right panel + floating trigger).
- Add route `/assistant` for full-screen mode.
- Add contextual prompt chips:
  - "Take me to..."
  - "How do I configure..."
  - "Run report..."
- Send session metadata with every query:
  - tenant, user id, roles, current route, locale.

### 3.2 AI Orchestrator Service (New Backend Service)
- Create a dedicated service (Node.js or Spring Boot) called `ai-orchestrator`.
- Expose endpoints:
  - `POST /ai/query`
  - `POST /ai/report/query`
  - `POST /ai/navigation/suggest`
  - `GET /ai/conversation/:id`
- Responsibilities:
  - intent classification,
  - tool selection,
  - permission-aware execution,
  - response synthesis,
  - audit logging.

### 3.3 Tool/Adapter Layer (Strictly Controlled)
- `NavigationTool`: maps natural language to Angular routes.
- `ModuleInfoTool`: returns module descriptions, prerequisites, and actions.
- `ReportCatalogTool`: lists reports and parameter requirements.
- `ReportRunTool`: executes allowed reports with validated parameters.
- `KnowledgeTool`: semantic retrieval over approved docs/manuals/policies.

### 3.4 Data and Retrieval
- Use PostgreSQL + `pgvector` for embeddings (or managed vector DB).
- Index only approved knowledge sources:
  - user manuals,
  - internal SOPs,
  - module documentation,
  - report metadata dictionary.
- Store citation pointers with chunk ids for every retrieved answer.

### 3.5 Model Layer
- Use a model with tool-calling/function-calling support.
- Keep model stateless; state is in conversation store + audit store.
- Add fallback strategy:
  - if tool execution fails, return actionable fallback and error code.

## 4. Security and Access Control

### 4.1 Identity and Tenant Isolation
- Forward authenticated user token to `ai-orchestrator`.
- Resolve tenant and roles server-side only.
- Enforce tenant filters in every adapter query.

### 4.2 Permission Enforcement
- Every tool call must check permission before execution.
- Deny by default.
- Return explicit denial reason:
  - `INSUFFICIENT_PERMISSION`,
  - `TENANT_SCOPE_VIOLATION`,
  - `MISSING_REQUIRED_PARAMETER`.

### 4.3 Prompt/Response Guardrails
- Redact sensitive fields in prompts and logs:
  - passwords, tokens, secret keys, PII patterns.
- Block unsafe intents:
  - raw SQL execution,
  - unrestricted data export,
  - cross-tenant lookups.

### 4.4 Audit and Compliance
- Persist:
  - user, tenant, prompt, tools invoked, report ids, timestamps, outcome.
- Add immutable audit trail for high-risk actions.

## 5. Natural Language Report Flow
1. User asks: "Show delinquency trend for last 6 months."
2. Intent engine identifies `report_query`.
3. `ReportCatalogTool` finds candidate reports.
4. Parameter extraction and validation (date ranges, office, currency, etc.).
5. Permission check for report and filters.
6. `ReportRunTool` executes report via backend API.
7. Assistant returns:
  - concise summary,
  - key metrics,
  - anomalies,
  - citation/report id,
  - optional deep link to report screen.

## 6. UX Plan in Current App

### 6.1 Placement
- Add assistant trigger in toolbar.
- Add assistant quick card on Home.
- Add contextual "Ask Assistant" button on Reports pages.

### 6.2 Interaction Modes
- Quick mode: short answer + deep link.
- Analyst mode: report summaries and comparisons.
- Guidance mode: step-by-step setup instructions by module.

### 6.3 Response Contract
- Always include:
  - `answer`,
  - `confidence`,
  - `sources/citations`,
  - `suggested_actions` (links/buttons).

## 7. Deployment Topology

### 7.1 Services
- `frontend` (existing Angular app)
- `fineract` (existing core backend)
- `ai-orchestrator` (new)
- `vector-db` (pgvector or managed)
- `redis` (optional conversation cache/rate limiting)

### 7.2 Environment Variables
- `AI_PROVIDER`
- `AI_MODEL`
- `AI_API_KEY` (vault-managed)
- `AI_MAX_TOKENS`
- `AI_RATE_LIMIT_PER_USER`
- `AI_AUDIT_ENABLED=true`
- `VECTOR_DB_URL`

### 7.3 CI/CD
- Add `ai-orchestrator` pipeline:
  - lint, unit tests, integration tests,
  - security scans,
  - deploy to staging then production via approval gate.

## 8. Rollout Phases

### Phase 0 (1-2 weeks): Foundation
- Define tool contracts and permission matrix.
- Stand up `ai-orchestrator` skeleton with auth and audit.
- Build route/module metadata index.

### Phase 1 (2-3 weeks): Navigation + Module Guidance
- Deliver navigation assistance and module Q&A.
- Enable toolbar assistant panel.

### Phase 2 (3-4 weeks): Report Q&A MVP
- Integrate report catalog + run tool.
- Return report summaries with citations.

### Phase 3 (3-4 weeks): Advanced Analytics Assistance
- Add trend comparison prompts and cross-report synthesis.
- Add saved prompt templates for operations teams.

### Phase 4 (ongoing): Hardening and Scale
- Add eval harness and hallucination monitoring.
- Add model routing/cost optimization.
- Add governance dashboard.

## 9. Quality Gates and KPIs
- Navigation accuracy >= 90% on top 50 user intents.
- Report intent resolution >= 85% without manual correction.
- Permission violation rate = 0 tolerated.
- Hallucinated factual claims < 5% in monitored sample.
- P95 assistant latency < 4 seconds for non-report queries.

## 10. Immediate Build Tasks (Actionable Next Sprint)
- Create `docs/ai-tool-contracts.md`.
- Create `backend/ai-orchestrator` service scaffold.
- Implement `NavigationTool` and `ModuleInfoTool`.
- Add assistant trigger/button to toolbar and home.
- Add telemetry + audit table migration.
- Add staging-only feature flag: `AI_ASSISTANT_ENABLED`.
