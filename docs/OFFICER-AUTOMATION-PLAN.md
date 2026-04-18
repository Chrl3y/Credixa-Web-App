# Officer Notifications and Workflow Automation Plan

## Planning Basis

This plan now follows the live-metadata rule:

- [LIVE-HELAPLUS-METADATA-BASELINE.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/LIVE-HELAPLUS-METADATA-BASELINE.md)
- [PLANNING-WITH-LIVE-METADATA.md](/c:/Users/charl/Credixa-CBS-Web-App/mcp/docs/PLANNING-WITH-LIVE-METADATA.md)

Important status note:

- the current Helaplus baseline already confirms live client, loan, office, product, and datatable concepts
- event, hook, and officer-assignment surfaces for this workflow have not yet been fully recaptured in the same way
- until that capture is done, lifecycle triggers and routing assumptions in this document should be treated as proposed, not observed

Before implementation, refresh live evidence for:

- staff and loan-officer records
- notes and assignment endpoints
- hook/event availability
- scheduler/job triggers relevant to reminders and escalations

## 1. Objective
Deliver real-time, role-aware notifications and automations so officers and agents are alerted when:
- a client assigned to them is changed,
- notes are added to their client or loan,
- approvals and rejections happen on assigned loans,
- tasks require action within SLA.

## 2. Scope
In scope:
- Client lifecycle events (`created`, `updated`, `status changed`, `note added`)
- Loan lifecycle events (`submitted`, `approved`, `rejected`, `disbursed`, `rescheduled`, `note added`)
- Assignment-based routing to officers/agents and supervisors
- Multi-channel delivery (`in-app`, `email`, `SMS`, optional `push`)
- Rules-based automation (reminders, escalations, follow-ups)

Out of scope for phase 1:
- Full BPM engine replacement
- External chatbots acting directly on core transactions

## 3. Target Architecture
### 3.1 Event Sources
- Fineract business events and hook framework
- Existing module APIs for clients, loans, notes, approvals
- Scheduler for due-date and SLA reminders

### 3.2 Automation Service
Create a backend module: `backend/custom/credixa/automation`
- `EventIngestController` receives normalized events
- `RuleEngineService` evaluates notification and workflow rules
- `RecipientResolver` maps entity -> assigned officer/agent/supervisor
- `DispatchService` sends notifications via configured channels

### 3.3 Delivery Channels
- In-app notifications (primary channel)
- Email and SMS via existing external service configuration
- Push notifications when FCM is configured

## 4. Event and Rule Model
### 4.1 Canonical Event
```json
{
  "eventType": "LOAN_APPROVED",
  "tenantId": "default",
  "entityType": "loan",
  "entityId": 12345,
  "actorUserId": 77,
  "occurredAt": "2026-03-23T11:05:00Z",
  "metadata": {
    "clientId": 9911,
    "officeId": 3,
    "loanOfficerId": 42
  }
}
```

### 4.2 Rule Definition
```json
{
  "ruleCode": "notify_officer_on_loan_approval",
  "enabled": true,
  "eventType": "LOAN_APPROVED",
  "recipientPolicy": "ASSIGNED_OFFICER_PLUS_SUPERVISOR",
  "channels": ["IN_APP", "EMAIL"],
  "priority": "HIGH",
  "throttleMinutes": 5
}
```

## 5. Data Model Additions
Add tables (tenant-scoped):
- `automation_rule`
- `notification_template`
- `notification_preference` (per user/channel/quiet hours)
- `notification_outbox` (pending, sent, failed, retries)
- `notification_delivery_log` (audit trail)
- `automation_event_log` (raw and normalized events)

## 6. Routing Logic
Recipient resolution order:
1. direct assignee (`client.staffId`, `loan.loanOfficerId`)
2. fallback branch supervisor
3. fallback office operations queue

Guardrails:
- enforce tenant isolation on every query
- enforce permission checks before exposing entity details
- avoid duplicate sends with idempotency key (`eventType + entityId + occurredAt bucket`)

## 7. Automation Use Cases
1. Client profile updated:
- Notify assigned officer immediately
- Add summary in in-app notification with deep link

2. Note added to client/loan:
- Notify assignee and team lead
- Include note author and timestamp

3. Loan approval/rejection:
- Notify assigned officer and creator
- Trigger follow-up task if not acknowledged in N minutes

4. Pending approval SLA breach:
- Escalate to supervisor after threshold
- Add daily digest entry

5. Assignment changed:
- Notify old and new assignee
- Transfer pending reminder ownership

## 8. Integration Plan
### Phase 1 (1-2 weeks): Foundations
- Create module scaffold and DB migrations
- Implement event ingestion and canonical event mapper
- Implement in-app channel and minimal templates

### Phase 2 (2-3 weeks): Assignment Notifications
- Implement recipient resolver for client and loan assignees
- Add rules for updates, notes, and approvals
- Add retry and dead-letter strategy

### Phase 3 (2 weeks): Multi-channel and Escalations
- Enable email/SMS dispatch using existing external service config
- Add SLA timers and escalation policies
- Add user preferences (mute, quiet hours, channel opt-in)

### Phase 4 (1-2 weeks): Admin UX and Observability
- Add UI under `System > Automation` for rule management
- Add delivery dashboards and failure analytics
- Add audit export and compliance reports

## 9. APIs to Add
- `POST /automation/events` (internal)
- `GET /automation/rules`
- `PUT /automation/rules/{id}`
- `GET /notifications/me`
- `POST /notifications/{id}/ack`
- `GET /notifications/metrics`

## 10. Non-Functional Requirements
- P95 event-to-notification latency < 5 seconds for in-app channel
- At-least-once delivery with idempotent consumers
- Retry with exponential backoff
- Full auditability for compliance

## 11. Implementation Order (Recommended)
1. In-app notifications for assigned officer on `client update`, `loan note`, `loan approval`
2. Supervisor escalation on unacknowledged high-priority alerts
3. Email and SMS expansion
4. Admin rules UI

## 12. Immediate Next Build Tasks
1. Create backend package scaffold and Flyway/Liquibase migration stubs.
2. Add canonical event mapper for client and loan domains.
3. Implement in-app dispatcher + notification repository.
4. Wire first 3 rules and test end-to-end on `localhost`.
