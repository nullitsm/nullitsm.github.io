# NULL Service ticketing workspace — PREVIEW ONLY, not live

Branch: `dot/service-ticketing-servicenow`, from main `0fbe2f78`.
Files: `preview/null-service-tickets.html` (single self-contained file).
Live app files are NOT changed by this preview. Do not merge without
Miah's preview approval.

## What this is

A unified Service ticketing workspace for NULL Service only, following
the ServiceNow ITSM pattern in NULL's own words and design. It does not
duplicate the home-page preview on branch
`dot/endpoint-service-home-split` (two dedicated platform homes); it is
the ticketing system inside the Service platform.

Service primary reference: ServiceNow ITSM, Enterprise IT Service
Management, 16 core feature areas. Functional reference:
`ServiceNow_Features.html` (in `~/workspace/user/files/`). Visual
reference: the ServiceNow administrative console, layout pattern only.
Brand accent: Sakura #DDB2BC. No reference text, images, trademarks,
ticket numbers or counts were copied. No Endpoint features, navigation
or data appear here.

## What the workspace does

- Service workspace nav: Home, Incidents, Requests, Problems, Changes,
  Service Catalog, Knowledge, CMDB, Workflows, Analytics. The last five
  open an honest scope panel: they are not redesigned in this preview.
- Type tabs with counts: All records, Incidents, Requests, Problems,
  Changes.
- Summary strip: Open records, Unassigned, High / Critical, SLA at
  risk, Resolved / Closed, all computed from the records present.
- Filters: search, status, priority, category, assignment group, sort
  (newest, oldest, highest priority, SLA soonest).
- Ticket list columns: Number, Title, Caller / Requester, Category,
  Priority, State, Assignment group, Assigned to, SLA, Updated.
- Ticket detail: state lifecycle stepper per type, fields, description,
  resolution, SLA panel (due date, timer, breached), assignment panel
  (group, assignee, reassign, escalate), activity timeline (internal
  notes vs public replies vs system events, newest first), related
  records (link incident / problem / change / request), approvals and
  tasks (honest empty state until one exists).
- Create ticket: type picker first, then a type-specific form.
  - Incident: caller, category, subcategory, impact, urgency,
    affected service, configuration item, SLA hours. Priority is
    calculated from impact and urgency and shown live.
  - Request: catalog item, requested for, needed by, SLA hours.
  - Problem: suspected root cause, workaround, known-error flag.
  - Change: change type (Standard / Normal / Emergency), risk,
    planned window, SLA hours, approval note.
- Actions that work in the preview: create, reassign, escalate
  (priority steps up one level), resolve with resolution notes, add
  internal notes and public replies, link related records. All are
  recorded in the activity timeline.

## Data

Demo only. The seed is the one demo ticket already in NULL Service:
INC-52941, Test, Normal, SLA 8h, Open, IT Support, Unassigned.
No other demo records were invented: requests, problems and changes
start empty until one is created here or arrives from the live API.
Records created in the preview are stored in this browser only, under
the preview-only key `null-service-tickets-preview-v1`, separate from
the existing live pages' storage, and are never sent anywhere.

When the live NULL backend is reachable and a session exists, the page
tries the real API through `window.NULLTickets` first
(`listTickets`, with the same mapping the live pages use) and says
honestly in the banner whether it is showing live or demo data. The
preview file is standalone, so in practice the demo path is used.

## Reference mapping: ticketing area -> reference -> NULL implementation

| Ticketing area | Reference (ServiceNow Features file, section) | NULL implementation in this preview | Live backend API |
|---|---|---|---|
| Incident Management | Incident Management: single-pane agent view, calculated priority from impact and urgency, omni-channel intake, response playbooks, task boards | Unified list + detail, priority matrix in JS and shown live on create, intake form with impact/urgency/category/CI, lifecycle New > In Progress > On Hold > Resolved > Closed | `POST /api/v1/tickets/intake`, `GET/PATCH /api/v1/tickets`, `GET /api/v1/tickets/queue`, `POST /api/v1/tickets/{id}/escalate` |
| Major Incident Management | Major Incident Management: dedicated workbench, child incidents, affected services, stakeholder communication, post-incident report | Not built in this preview. An incident can link related incidents as related records; a dedicated major-incident workbench is still to do | `GET /api/v1/problems/incidents`, major incident endpoints in `problems.py` |
| On-Call Management | On-Call Management: schedules, shifts, rosters, rotations, escalation policies | Not built. Escalation in this preview is the priority step-up on a ticket; on-call schedules are still to do | No on-call API used here |
| Problem Management | Problem Management: six states New, Assess, Root Cause Analysis, Fix in Progress, Resolved, Closed; known errors, workarounds, remediation plans | Problem type with exactly those six lifecycle states, root-cause and workaround fields, known-error flag, link to related incidents | `GET/POST/PATCH /api/v1/problems`, `GET/POST /api/v1/problems/known-errors` |
| Change Management | Change Management: Standard / Normal / Emergency, CAB workbench, risk, approvals, conflict scheduling, templates | Change type with those three types, risk, planned window, approval note; CAB workbench and conflict detection are still to do | `GET/POST /api/v1/changes`, approve / reject / execute / rollback, approvals and tasks |
| Request Management and Service Catalog | Request Management and Service Catalog: unified centre, catalog items, one-click approvals, fulfilment workflows, SLA visibility | Request type with catalog item picker, requested-for and needed-by fields, lifecycle Open > In Progress > Pending Approval > Fulfilled > Closed; approvals are still to do as a separate step | `GET/POST/PATCH /api/v1/requests`, approve / fulfil / cancel |
| Service Level Management | Service Level Management: SLA definitions, start/pause/stop, timers, breach warnings | SLA panel on every record: hours, due date, running timer, breached / due-soon states; definitions and calendars are backend-owned | `GET /api/v1/sla/tickets/{id}`, recompute; due dates stamped at creation |
| Employee Center | Employee Center: one front door, unified search, request tracking, approvals | The request flow and requester-visible public replies are the employee-facing side here; a full employee portal is not built in this preview | `GET/POST /api/v1/portal/tickets` |
| Knowledge Center | Knowledge Center: single source for knowledge, feedback, reuse | Not built as a module here. Knowledge is referenced only as a related record on a ticket; article authoring and search are still to do | `GET /api/v1/knowledge` (live pages) |
| Virtual Agent / AI Assistant | Virtual Agent, Now Assist: conversational intake, summaries, drafted replies | Deliberately not built. No AI claims are made in this preview; notes and resolutions are written by the technician | No AI endpoints used |
| CMDB | CMDB: single system of record, incidents see affected CIs, changes calculate risk from CI relationships | Affected service and configuration item are recorded on incidents and changes; the CMDB itself is not redesigned here | `GET /api/v1/cmdb` (live pages), asset links on tickets |
| Asset Management | Asset Management: lifecycle, stockrooms, contracts | Not in this ticketing preview; assets appear only as a linked configuration item on a ticket | Asset endpoints in the live API |
| Platform Analytics | Platform Analytics: KPI dashboards, trends, SLA performance | Summary strip and counts are derived live from the records present; with only the demo record there is no trend to chart, and none is invented | `GET /api/v1/dashboards/me`, reports |
| Workflow Automation | Workflow Automation: flows, playbooks, triggers, execution logs | The flows used here are the ticket lifecycle, assignment and approval steps on each record; no workflow designer is built | Automation rules evaluated by the ticket routers |
| Mobile Access | Now Mobile / Mobile Agent: employee requests, technician triage on the go | The workspace is responsive (table scrolls, grids collapse under 900px); no native mobile app is claimed | Same ticket APIs |

## The 16 Service areas, and what is in scope here

In scope for this ticketing preview: Incident, Problem, Change,
Request/Catalog (create and fulfilment flow), SLA, and the ticket
parts of Employee Center, CMDB, Analytics and Workflow Automation.
Out of scope, named honestly above: Major Incident workbench,
On-Call, Knowledge module, Virtual Agent / AI Assistant, Asset
module, full Platform Analytics, workflow designer, mobile app.
Nothing in the out-of-scope list is claimed as done.

## What was deliberately NOT copied

- No ServiceNow text, screenshots, trademarks, or product names in
  the UI or in this file beyond naming the reference.
- No ServiceNow ticket numbers, counts, or customer statistics.
- No Endpoint Central features, navigation, or data. Endpoint is a
  separate platform (accent Jade #A0BA9F); Service uses Sakura
  #DDB2BC and its own login, dashboard and admin experience.
- No invented tickets, trends, or SLA performance. Empty states say
  so plainly.

## What was checked

- JS extracted from the preview file passes `node --check`.
- The file serves HTTP 200 locally and contains the workspace title,
  the demo ticket number, and the Sakura accent.
- Text search finds no reference vendor names or copied counts in
  the preview file.
- NOT checked in a live browser by the subagent that built this
  preview: list rendering, detail opening, create flow, tab and
  filter behaviour, overflow on desktop and mobile, and the live-API
  banner still need a live browser check by the parent agent before
  Miah approves it.

## Apply plan for the existing live pages

The existing live pages (`null-itsm-tickets.html`,
`null-itsm-ticket-detail.html`, `null-itsm-ticket-queue.html`,
`null-itsm-requests.html`, `null-itsm-problem-management.html`,
`null-itsm-changes.html`, plus `js/null-tickets.js`) already wire to
the real backend when it is available and already implement most of
the behaviours above across six separate pages. This preview does
not replace them. After Miah approves the preview, apply it to those
pages in this order, keeping the backend client untouched:
1. Service workspace nav and Sakura accent on the six pages, with
   the shared type tabs.
2. The type-specific create forms on the tickets page, reusing the
   existing intake API (`/api/v1/tickets/intake`).
3. The detail page's lifecycle stepper, SLA panel and related-records
   section, reusing the existing timeline, comments, links and
   assignment endpoints.
4. The requests / problems / changes pages' empty states and filters,
   to match the unified list.
5. Re-run the live browser check and the backend ticket test suite
   after each step; do not merge a step that breaks an existing flow.

## Still needs Miah's decision

1. Approve or change this preview (layout, type forms, lifecycle
   states) before anything is applied to the live pages.
2. Major Incident workbench and On-Call: build them as Service
   modules, or leave them for a later increment.
3. The existing merged Command Center: keep it as a legacy preview,
   retire it, or replace it with links to the two platform homes,
   only after the two platforms are live (same open question as the
   home-page preview).
4. Whether the Service workspace should live at its own URL/app, or
   stay as pages inside the current frontend repo until the approved
   repo migration plan exists. No repo was deleted, renamed or
   migrated in this preview.
