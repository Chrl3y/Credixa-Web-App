# AI Integration Plan for CREDIXA Home and Reports

## Planning Basis

This plan now inherits the live-metadata planning rule:

- [LIVE-HELAPLUS-METADATA-BASELINE.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/LIVE-HELAPLUS-METADATA-BASELINE.md)
- [PLANNING-WITH-LIVE-METADATA.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/PLANNING-WITH-LIVE-METADATA.md)

Use this rule when designing:

- module-navigation metadata
- report metadata
- route-aware assistant prompts
- role-aware help flows

Important scope note:

- this document remains a product and interaction plan
- specific module, route, and report fields should be refreshed from live system metadata before implementation, not assumed from historical docs alone

## Objectives
- Add a guided assistant on Home that helps users navigate modules and complete tasks faster.
- Enable natural-language report support so teams can ask questions about report outputs.
- Keep responses secure, role-aware, and auditable.

## Phase 1: Home Assistant and Navigation Help
- Embed an AI assistant widget on the Home screen with starter prompts.
- Connect to module metadata (route, label, permissions, required prerequisites).
- Support prompts like:
  - "Where do I configure loan charges?"
  - "Take me to user roles and permissions."
- Response format:
  - Short answer
  - Direct in-app deep link
  - Optional step-by-step checklist

## Phase 2: Knowledge Layer and Retrieval
- Build a retrieval index for:
  - Product and organization configuration guides
  - System module descriptions
  - Common troubleshooting playbooks
- Add source-grounded answers so every response references a known document or endpoint.
- Cache retrieval results with TTL to reduce latency.

## Phase 3: Report-Aware Assistant
- Add a report context pipeline:
  - Report catalog metadata (name, category, parameters)
  - User-selected report output snapshots
  - Optional SQL/report template documentation
- Support prompts like:
  - "Summarize top delinquency drivers from this report."
  - "Which branches have the highest PAR today?"
- Add guardrails:
  - No cross-tenant data leakage
  - No report execution beyond user permissions

## Phase 4: Governance and Reliability
- Role-based prompt policies:
  - Admin prompts can include setup and diagnostics
  - Non-admin prompts limited to approved data and views
- Full audit logging:
  - Prompt, response, user, tenant, timestamp, model, sources used
- Human fallback:
  - Escalation button to route unanswered queries to support

## Technical Architecture (Suggested)
- Frontend:
  - Home assistant panel component
  - Prompt composer + conversation timeline
  - Deep-link action buttons into modules
- Backend:
  - `POST /ai/assistant/query`
  - Retrieval service with tenant isolation
  - Adapter for report metadata and report snapshots
- Security:
  - Reuse existing auth tokens
  - Enforce permission checks on every context fetch
  - Mask sensitive fields in prompts and model responses

## Delivery Milestones
- Milestone 1 (2-3 weeks): Home assistant with module-navigation prompts.
- Milestone 2 (2-4 weeks): Retrieval integration with curated documentation.
- Milestone 3 (3-5 weeks): Report Q&A with role-aware safeguards.
- Milestone 4 (ongoing): Monitoring, eval suite, and prompt quality tuning.

## Success Metrics
- Reduced time-to-task completion for common admin workflows.
- Higher successful first-attempt navigation to correct module screens.
- Reduced support tickets for "where do I find/configure X?"
- Measured report-Q&A accuracy with source attribution and reviewer scoring.
