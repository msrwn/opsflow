# docs/PRD.md
# OpsFlow Intake Dashboard — Product Requirements

## 1) Summary
OpsFlow is a lightweight internal tool for capturing operational requests and triaging them quickly via a shared dashboard. It’s designed for rapid UI/UX iteration

## 2) Goals
- Provide an end-to-end workflow: **create → triage → update → resolve**
- Make triage actions **fast and low-friction** (inline updates, minimal clicks)
- Ensure the system is deployable internally with **one command** (Docker Compose)
- Keep scope small while demonstrating professional practices: validation, error handling, basic tests, clear docs

## 3) Non-Goals (explicitly out of scope)
- Authentication/authorization
- Multi-tenant setup
- File uploads
- Notifications (email/Slack)
- Advanced analytics or reporting
- Complex workflow automation

## 4) Users & Use Cases
### Personas
- **Requester (Ops/PM/Support):** submits requests and tracks progress
- **Triage Owner (Lead/Coordinator):** prioritizes and updates status quickly
- **Contributor (Engineer):** marks progress, updates status, resolves items
- **Viewer (Manager):** scans what’s blocked/urgent (read-only usage)

### Primary Use Cases
1. Submit a new request quickly with required details.
2. View all requests in a central dashboard.
3. Update status/priority inline to unblock execution.
4. Search and filter to find items fast.
5. Export a filtered view for sharing (CSV).
6. Identify overdue urgent items via simple SLA highlighting.

## 5) Core Workflow
1. Requester submits a request via Intake Form.
2. Request appears on Dashboard immediately.
3. Triage Owner updates status/priority inline.
4. Contributor updates status (In Progress / Blocked / Done).
5. Viewer exports or scans overdue items.

## 6) Data Definitions
### Request Fields
- **Title** (required): 3–120 chars
- **Type** (required): Bug | Ops | Engineering | Access | Other
- **Priority** (required): Low | Medium | High | Urgent
- **Status** (system default): Open | In Progress | Blocked | Done
- **Requested By** (required): 2–60 chars
- **Description** (optional): max 2000 chars
- **Created At** (system)
- **Updated At** (system)

## 7) Functional Requirements (MVP)

### F1 — Create Request (Intake Form)
**UI Requirements**
- Form fields: Title, Type, Priority, Requested By, Description
- Buttons: Submit, Clear

**Validation**
- Title required, length 3–120
- Requested By required, length 2–60
- Description optional, max 2000
- Type/Priority must be valid enum values

**Behavior**
- Inline field errors on blur/submit
- Submit disabled while invalid or submitting
- Success: toast “Request created”, form clears, navigate to Dashboard or refresh list
- Failure: toast “Create failed”, display field errors if provided

**Acceptance Criteria**
- Created request persists and remains after refresh
- API rejects invalid inputs with 400 + structured error payload

---

### F2 — Dashboard List View
**UI Requirements**
- Table columns:
  - Title
  - Type
  - Priority (badge)
  - Status (badge)
  - Requested By
  - Created At
  - Actions (Edit, Delete) + inline status/priority controls
- Default sort: newest first
- Show count: “Showing X of Y”

**States**
- Loading skeleton rows
- Empty state: “No requests yet” + CTA “Create request”
- No-results state: “No matching requests” + CTA “Clear filters”
- Error state: “Failed to load” + Retry

**Acceptance Criteria**
- List renders smoothly with up to ~200 items locally
- All states are clear and actionable

---

### F3 — Inline Triage (Status + Priority)
**UI Requirements**
- Status dropdown per row: Open / In Progress / Blocked / Done
- Priority dropdown per row: Low / Medium / High / Urgent
- Row-level “Saving…” indicator while updating

**Behavior**
- Optimistic update (UI updates immediately)
- On error: revert and show toast

**Acceptance Criteria**
- Updates persist after refresh
- API validates enums and rejects invalid updates

---

### F4 — Edit Request (Minimal)
**UI Requirements**
- Modal or side drawer
- Editable fields: Title, Type, Priority, Status, Requested By, Description
- Buttons: Save, Cancel

**Acceptance Criteria**
- Save persists; Cancel does not change data
- PATCH errors are shown with toast + field errors if provided

---

### F5 — Delete Request
**UI Requirements**
- Delete action requires confirm dialog: “This cannot be undone.”

**Acceptance Criteria**
- Confirm removes record and list updates immediately
- Deleting missing ID returns 404 and UI shows error toast

---

### F6 — Filters + Search
**UI Requirements**
- Filter by Status (All + 4 statuses)
- Filter by Priority (All + 4 priorities)
- Search box: matches Title + Requested By (Description optional)

**Behavior**
- Updates list without full reload
- “Clear filters” resets controls

**Acceptance Criteria**
- Filtering/search works correctly and is consistent with API query params

## 8) Two Enhancements (include exactly 2)
### X1 — CSV Export (filtered view)
- Button “Export CSV”
- Exports the currently filtered and searched result set
- Filename: `opsflow_requests_YYYY-MM-DD.csv`

**Acceptance Criteria**
- CSV contains headers and visible columns
- Respects filters/search

### X2 — Overdue Highlighting (simple SLA)
Rules:
- Urgent + not Done + createdAt older than 24h ⇒ Overdue badge + row highlight
- High + Blocked + updatedAt older than 48h ⇒ Stale Blocked badge + row highlight

**Acceptance Criteria**
- Badges appear consistently and recalc on refresh

## 9) Quality Requirements
- Clear error handling (API errors surface in UI)
- Consistent success/error toasts
- No hardcoded environment URLs in production Docker mode
- Manual test checklist included in README

## 10) Demo Script (90 seconds)
1. Create a request (show validation)
2. See it appear in dashboard
3. Filter and search
4. Update status inline to Blocked → Done
5. Export CSV and/or show Overdue highlight

