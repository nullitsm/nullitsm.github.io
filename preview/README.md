# NULL Service Operations Workspace rebuild — preview

Preview only, not live. Branch `dot/service-sow-rebuild`, from main
`bf613df4` (the commit that made the Endpoint and Service homes live).
Nothing in this branch changes any live file, and it does not touch
NULL Endpoint at all. Do not merge without Miah's preview approval.

## Files

- `preview/null-service-home-sow.html` (26,070 bytes) — revised Service
  home in the Operations Workspace pattern. The IMG_3817 login layout
  is unchanged from the live home; after sign-in the page has a black
  global header, workspace tabs, and a collapsible left module
  navigation. The home landing shows My Assigned Work (1), My
  Approvals (0), Announcements (none in demo), and Upcoming Tasks,
  plus the existing overview panels. Counts come from the demo record
  only.
- `preview/null-service-tickets-sow.html` (68,822 bytes) — rebuilt
  ticketing workspace in the Operations Workspace pattern. See below.
- This README.

## What was viewed, and what each reference drove

Miah's Dec 10, 19:24 EST message listed 9 interfaces and 6 official
resources. What could actually be viewed, and what it decided:

| # | Interface / resource | Viewed? | Layout decision it drove |
|---|---|---|---|
| 1 | Ticket queue, Incident Management (left nav, compact table, filters, horizontal header) | Description in Miah's message read; the screenshot image file itself returned no extractable text, so it was not viewed as an image | Compact customizable queue table with per-column filters, type tabs, and the black global header |
| 2 | Individual ticket, modern workspace (details, assignment, priority, impact, urgency, comments, work notes, activity) | Description read; image not viewable as text | Multi-panel record page with Overview / Details / Related Records tabs, action toolbar, chronological activity with comments vs internal notes |
| 3 | Incident overview (summary, impact, affected assets, root cause, resolution) | Description read; image not viewable as text | Overview tab with Summary, Impact, Cause, Resolution, plus a compose box |
| 4 | Ticket details and SLA management (right panel: SLA, caller, assets, assignment) | Description read; image not viewable as text | Contextual side panel: SLA deadlines, caller, assets, related records, recommendations |
| 5 | Classic ticket creation form (compact, form-based) | Description read; image not viewable as text | Classic compact two-column create form, type picker first, priority calculated live from impact and urgency |
| 6 | Intelligent recommendations (related incidents, suggested actions) | Description read; image not viewable as text | Recommendations panel in the contextual side panel, computed from records present only; with one demo record it honestly says no related records match |
| 7 | Service request management (own records, approval stages, fulfilment, due dates) | Description read; image not viewable as text | Requests and approvals view: per-record approval-stage stepper, due date, Approve / Deny actions |
| 8 | Employee self-service portal (Employee Center) | Official Employee Center doc read (search, open a ticket, check status, browse catalog items, open and completed tasks, favorites, notifications, get support) | Independent Employee Center view, separate from the technician console: portal hero with search, catalog cards, My requests, Get support. No queue, no internal notes, no assignment tools |
| 9 | Operations Workspace home page (assigned work, performance, announcements, upcoming tasks) | Description read; image not viewable as text | Home landing: My Assigned Work, My Approvals, Announcements, Upcoming Tasks, performance counts from records present |
| — | Service Operations Workspace landing doc | Read in full | Unified interface for incidents, changes, requests, approvals; configurable dashboards, list views, record pages |
| — | Incident Management in the workspace doc | Read in full | Overview tab fields; Details and Related Records tabs; Contextual Side Panel; Investigation tab (see "Still to do" — no live device metrics in preview); Communicate and Post Incident Report tabs are major-incident only, so they are present as honest empty states |
| — | Problem Management in the workspace doc | Read in full | Problem Overview (summary, analysis, resolution, tasks, impact, work notes), problem tasks and fix tasks (fix tasks are change requests), related records (incidents, affected items, knowledge) |
| — | Workspace training lab (filter a list, open a record, Details tab, configure page) | Read in full | Column filtering on the queue (per-column filter inputs plus the column three-dot pattern), record opens from its number, Details tab as the form view |
| — | Workspace community page | Not opened; docs and training already established the pattern, and the community page adds no layout decision | — |

No screenshot, logo, trademark, product name, text, ticket number, or
count from any reference was copied into either file. Both files were
text-searched for the vendor name and related product names: absent.
"Operations Workspace" in the NULL files is NULL's own workspace name,
not a copied product name.

## SOW element to NULL implementation

Miah's mandatory design table, and where each row lives:

| Design requirement | NULL implementation |
|---|---|
| Global header, black with original NULL branding | Black `#101010` header on both files, NULL wordmark, Sakura accent, search, New, avatar |
| Navigation, collapsible module navigation | Left navigation collapses to icons (button in the header, and on mobile it hides). Counts on Incidents / Requests / Problems / Changes come from records present |
| Workspace tabs, multiple simultaneously open tickets | Tab strip under the header. Home, All Tickets, and each opened record get their own tab; tabs can be closed, and switching back keeps the record |
| Ticket queues, compact, customizable tables | Queue with a Columns menu to show/hide columns, per-column filter inputs on Number / Title / Caller, plus search, status, priority, category, group, and sort filters |
| Ticket details, multi-panel workspace | Record tabs: Overview, Details, Related Records, Investigation, Communicate, Post Incident Report |
| Activity history, chronological comments and work notes | Overview tab timeline, newest first, with comment / internal note / system kinds, and a composer that distinguishes public replies from internal notes |
| Contextual sidebar, SLA, caller, assets, related records | Right side panel (hideable) with SLA, Caller, Assets, Related records, Recommendations, and an honest on-call note |
| Action toolbar, Save, assign, escalate, resolve, approve | Toolbar on every record: Save, Assign, Escalate, Resolve, Approve, plus a More actions menu (create problem / change / request from the record, reopen) |
| Accent color, Sakura `#DDB2BC` | Sakura throughout both files |
| Employee portal, independent self-service experience | Employee Center view, separate from the technician console, reachable from the header and the home quick actions |

## What the rebuilt ticketing workspace does

- Home: assigned work, approvals, announcements, upcoming tasks, and
  performance counts, all computed from the records in the workspace.
- List: the demo ticket INC-52941 plus any record created in the
  preview, stored in this browser only under
  `null-service-tickets-sow-v1` (a new key, separate from the earlier
  preview's key, so the two previews do not share data).
- Detail: lifecycle stepper per type, Overview (summary, impact,
  cause, resolution), Details (full form), Related Records (link a
  record, task SLAs, approvals and tasks), Investigation (affected
  service and item named on the record only; no live device metrics,
  none invented), Communicate and Post Incident Report as honest
  empty states (major incidents only, not built).
- Create: classic compact form for incident, request, problem, and
  change; priority calculated live and recomputed on submit.
- Requests: approval-stage stepper per record, due date, Approve and
  Deny. Requests and changes created in the preview start with a
  pending approval.
- Recommendations: related records from the workspace only, plus
  suggested actions (assign if unassigned, escalate or create a
  problem for high priority, link related records). No invented
  related incidents.
- Employee Center: search (tickets only; no knowledge articles exist
  in this demo, and it says so), catalog cards that open the request
  form, My requests with status, Get support.

## Verification

- JS in both files passes `node --check`.
- Both files serve HTTP 200 locally (home 26,072 bytes, tickets
  69,001 bytes over HTTP).
- HTML tag balance checked with Python's html.parser: no errors,
  nothing unclosed.
- Text search of both files: no vendor names, trademarks, or copied
  ticket numbers.
- Both files read back from branch `dot/service-sow-rebuild` after
  pushing (see the completion report for the head SHA).
- NOT verified: live browser check. That remains an open item for the
  parent agent: login lands on the home, tabs switch, the queue
  renders, a record opens in its own tab, the create form submits,
  the side panel shows and hides, and there is no overflow on desktop
  and mobile.

## Still to do (not built, not claimed)

- Major incident workbench: Communicate tab and Post Incident Report
  are honest empty states until major incident management is built.
- On-call scheduling: the side panel says no on-call schedule exists
  in demo; no on-call expert is listed, none invented.
- Investigation tab with live device metrics: needs an agent
  collector or endpoint data; the tab shows only the service and item
  named on the record.
- Virtual Agent and AI Assistant: deliberately not built; no AI
  claims are made. The recommendations panel is rules from records
  present, not AI.
- Knowledge Center: no articles exist in this demo; search says so.
- CMDB and Asset Management: not redesigned beyond the affected
  service and item on each record.
- Platform Analytics: counts from records present only; no invented
  trends.
- Mobile: responsive layout only, no mobile app claimed.
- Live backend wiring: the preview tries no live API; when the live
  backend is connected, the same pages should read and write real
  tickets instead of browser-stored demo data.

## Apply plan (after Miah approves the preview)

1. Replace the live Service home (`null-service-home.html`) with the
   revised home file, keeping a rollback copy of the current live
   file and its SHA.
2. Publish the ticketing workspace as the live Service ticketing
   page, replacing the earlier ticketing preview approach, with the
   same rollback rule.
3. Re-run the live browser check after each step.
4. Do not touch NULL Endpoint, the merged Command Center, or the
   earlier preview branches.

## What still needs Miah's decision

- Approve this rebuild, or name changes, before anything goes live.
- Entry: the home file links to the ticketing preview by relative
  link; confirm whether the ticketing workspace lives at its own URL
  or as pages in the current frontend repo until the migration plan
  exists.
- Service tab row set: the home keeps Overview / Incidents /
  Requests / Changes / Analytics; the ticketing workspace adds its
  own record tabs. Confirm both sets.
- Major incident workbench and on-call: build now, or later.
- Whether the earlier ticketing preview branch
  (`dot/service-ticketing-servicenow`) is retired in favour of this
  rebuild, or kept for comparison.
