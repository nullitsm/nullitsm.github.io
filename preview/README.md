# NULL Endpoint module previews - ManageEngine-pattern rebuild

Preview only, not live, nothing merged. Branch: `dot/endpoint-me-rebuild`, from main `bf613df4`.
Live Endpoint home stays untouched at `null-endpoint-home.html`. No Service files were touched.

## Palette and navigation

Black #080808, Pearl #F3EFE3, Jade #A0BA9F, Gold #CEB04E, Vermilion #AA393D.
Login follows IMG_3817, home follows IMG_3818 (already live). Global navigation is a horizontal
black bar: Home, Configurations, Threats and Patches, Software Deployment, Inventory, MDM,
Security, Tools, Agent, Reports. Each module page adds a context-specific left navigation and
horizontal tabs. Tables are sortable by column header and filterable. Deployment workflows are
step-by-step with an approval step. All copy is NULL branding only.

## Demo data

Only the 2 demo endpoints: macOS 26.6.2 x1, iOS 27.3 x1, both Compliant. Everything else is an
honest empty state. No devices, patches, vulnerabilities, packages, configurations, licenses,
alerts, or keys were invented. No Service data appears on any page.

## Files - 16 interfaces mapped

| # | Interface from Miah's Dec 10, 19:29 EST message | NULL file | Status |
|---|--------------------------------------------------|-----------|--------|
| 1 | Home dashboard: config status, OS distribution, software inventory, system health, patch compliance, managed device statistics | `preview/null-endpoint-home-me.html` | Built |
| 2 | Threats and Patches, Missing patches: patch identifiers, severity, affected applications, approval status, missing systems, deployment actions, filtering | `preview/null-endpoint-threats-patches.html` | Built |
| 3 | Vulnerability management dashboard: exposure, zero-day, severity distribution, remediation | `preview/null-endpoint-vulnerabilities.html` | Built |
| 4 | Vulnerability investigation: exploit status, patch availability, CVSS, affected devices, plus CISA KEV and EPSS | `preview/null-endpoint-vulnerabilities.html` (Investigate, KEV and EPSS tabs) | Built |
| 5 | Software deployment: templates, package creation, install/uninstall, scheduling, repositories | `preview/null-endpoint-software-deployment.html` | Built |
| 6 | Configuration management: registry, custom scripts, firewall, drive mapping, USB restrictions, security baselines | `preview/null-endpoint-configurations.html` | Built |
| 7 | Hardware and software inventory: device records, hardware specs, installed applications, licenses, OS, ownership | `preview/null-endpoint-inventory.html` | Built |
| 8 | Remote access and troubleshooting: remote desktop, diagnostics, system tools, connection history, session management | `preview/null-endpoint-remote.html` | Built |
| 9 | Application control: allowlisting, blocklisting, groups, execution policies, privilege management | `preview/null-endpoint-application-control.html` | Built |
| 10 | Endpoint privilege management: local admin accounts, elevation, exceptions, least-privilege | `preview/null-endpoint-privilege.html` | Built |
| 11 | Device control: removable storage, trusted devices, blocked peripherals, policies, temporary access | `preview/null-endpoint-device-control.html` | Built |
| 12 | Endpoint DLP: sensitive file transfers, removable storage permissions, encryption, file activity | `preview/null-endpoint-dlp.html` | Built |
| 13 | BitLocker management: encryption status, policies, recovery keys | `preview/null-endpoint-bitlocker.html` | Built |
| 14 | MDM: mobile enrollment, profiles, app management, compliance, remote actions | `preview/null-endpoint-mdm.html` | Built |
| 15 | OS imaging and deployment: image repositories, templates, driver management, monitoring | `preview/null-endpoint-os-deployment.html` | Built |
| 16 | EDR: alerts, behavioral detections, incident timelines, process relationships, response actions | `preview/null-endpoint-edr.html` | Built |

## References - what was viewed, what was not

Viewed as text via the official docs (layout and workflow only, nothing copied):
console docs (top tabs, left pane, content pane), missing patches help (patch/computer/detail
views, filters, install flow), vulnerability management page (risk prioritization, zero-day,
compliance), software deployment page (templates, repository, scheduling, pre/post activities),
configuration management page (user/computer configurations, profiles, script repository),
hardware inventory page (by OS/manufacturer/memory/age/type), remote desktop page (web control,
recording, system tools, announcements), BitLocker page (centralized policy, key management,
monitoring).

Not viewed directly: the 16 images.openai.com static screenshot URLs in Miah's message.
A text fetch cannot render an image, so those screenshots were NOT inspected pixel by pixel.
They are treated as unverified for the permanent reference library, exactly as Miah warned:
the directly sourced vendor screenshots are the verified sources, and the remaining image
references may show different product releases. Verify them before adding them to the
permanent development reference library.

Not viewed directly either: the per-module docs for application control, endpoint privilege
management, device control, DLP, MDM, OS deployment, and EDR exclusions. Those pages were
built from the module descriptions in Miah's message and the console docs structure, not from
their individual doc pages. Read those doc pages before building the live versions.

## Verification

- JS in every file passes `node --check` (extracted script blocks).
- Every file serves HTTP 200 locally.
- Text search finds no vendor names, trademarks, or copied numbers in the preview files.
- Files read back from the branch after pushing.

Not verified: live browser check (login flow, tab switching, table sorting and filtering,
wizard steps, desktop and mobile overflow). That is an open item for the parent agent.


## Expanded modules (Dec 10, 19:32 EST)

| Module | NULL file | Status |
|--------|-----------|--------|
| Browser Security: browser policies, extensions, restrictions, inventory | `preview/null-endpoint-browser-security.html` | Built |
| DEX: device health, performance monitoring, proactive remediation | `preview/null-endpoint-dex.html` | Built |
| ZTNA: device posture, access policies, protected resources | `preview/null-endpoint-ztna.html` | Built |
| Administration: users, roles, scopes, integrations, licensing, platform settings | `preview/null-endpoint-admin.html` | Built |
| Automated patch deployment policies: deployment policies, maintenance windows, reboot behavior, test groups, approval workflows | `preview/null-endpoint-deployment-policies.html` | Built |
| Agent management: agent installation, communication status, remote offices, upgrades, troubleshooting; Managing Mac Computers | `preview/null-endpoint-agent.html` | Built |
| Individual device record: inventory, security, configuration, deployment history | `preview/null-endpoint-device-record.html` | Built |
| Role-Based Administration: technician roles, device scopes, access restrictions, delegated administration | `preview/null-endpoint-role-admin.html` | Built |
| Enterprise reporting, Scheduled Reports: predefined reports, custom queries, scheduled delivery, export | `preview/null-endpoint-reports.html` | Built |

## Global navigation (Dec 10, 19:32 EST)

NULL ENDPOINT, Home, Configurations, Threats and Patches, Software Deployment, Inventory, MDM,
Admin, Tools, Agent, Browsers, Application Control, Endpoint DLP, BitLocker, EDR, ZTNA, Reports.
Secondary tabs on Home: Summary, Security Dashboard, Analytics, Useful Links. Every module page
in this set uses this navigation.

## Reference library corrections (Dec 10, 19:32 EST)

These corrections are recorded here and must be applied before any of these references goes
into a permanent reference library. Nothing below was added to a permanent library in this run.

- Vulnerability investigation: the linked reference is a CIS compliance page, not a dedicated
  CVE investigation interface. REPLACE it with a dedicated vulnerability investigation
  interface showing CVSS, exploit status, patch availability, affected devices, KEV, and EPSS.
- EDR: the linked reference covers malware exclusions, not an incident investigation workspace.
  REPLACE it with an EDR incident investigation workspace showing alerts, timelines, process
  relationships, and response actions.
- MDM: the linked reference is a third-party listing. REPLACE it with official administrative
  console screenshots for MDM.
- Device control: obtain actual policy and exception-management screens. The current preview
  was built from the module description only.
- OS deployment: include image creation and deployment interfaces, not just image replication.
  The current preview covers the repository, templates, and deployment monitoring structure.
- Standardize references around a consistent product release where possible. Capture individual
  record views, creation forms, settings, approvals, and execution results for each module.
- All 16 images.openai.com screenshot URLs from the Dec 10, 19:29 EST message remain
  UNVERIFIED: a text fetch cannot render an image, and one direct fetch attempt returned no
  extractable content. Do not add them to a permanent reference library until they are viewed
  and checked against a consistent release.
- Per-module docs for application control, endpoint privilege management, device control, DLP,
  MDM, OS deployment, and EDR exclusions were not read directly in this run. Those pages were
  built from the module descriptions and the console docs structure. Read those doc pages
  before building the live versions.

## Backend functionality requirement (Dec 10, 19:32 EST)

No button, filter, form, policy, or administrative action in this preview is wired to a
backend, and none is claimed to be functional. Every control in these files is honestly
labeled preview-only in its action message (for example: "Demo only: no deployment was
started. Nothing was changed on any device."). Before any control goes live it must be
functional, permission-controlled, and tested against a real backend. Required backend
contracts for the four named actions:

- Scan for patches: the agent executes an authorized scan and returns results. The preview
  "Run Patch Scan" control does not scan anything.
- Deploy software: an authenticated deployment job that verifies installation per device.
  The preview deployment wizards do not deploy anything.
- Block USB storage: apply a device control policy and record enforcement per device.
  The preview policy form does not apply or enforce anything.
- Remote connection: an authorized, encrypted, audited session, with user permission first.
  The preview Connect controls do not open any session.

The same rule applies to every other action in the set: patch approval, configuration
deployment, application control rules, DLP policies, BitLocker policies, ZTNA policies,
role and scope changes, agent upgrades, OS deployment, EDR response actions, report
runs, and scheduled reports. All are preview-only until wired, permission-checked, and
tested.

## Priority override

A PRIORITY OVERRIDE directive covering the expanded modules, the new navigation, and these
reference corrections was sent separately to the NULL development chat to append to the
hourly NULL development task. This preview set is the first build under that expanded
direction. The scheduled task and repository documentation update itself is handled in
that chat, not in this preview branch.

## Apply plan (after Miah approves)

Apply module by module to the live Endpoint pages, one file at a time, re-checking the live
site after each step, keeping a rollback copy of every live file changed. Do not merge this
preview branch directly into main, and do not touch Service files.

## Home page revision (Dec 10, 19:39 review)

`preview/null-endpoint-home-me.html` was revised against Miah's review of the first version, which scored branding 85%, navigation 70%, ManageEngine layout alignment 50%, dashboard completeness 45%, functional interactivity 25%, and backend integration in the supplied file 0%. The revision keeps the branding, navigation labels, and honest empty-state messaging, and changes the layout and functional architecture:

- Layout: the 220px Home sidebar is removed, the 1280px maximum content width is removed, the page is full browser width, the large Endpoint Console heading and marketing subtitle are removed, the global header and horizontal navigation are one compact integrated header, panels are white with subtle gray borders, 0 to 3px radius, 8 to 12px padding and spacing, page background is a very light neutral. Pearl is kept for brand identity and selected surfaces, not the whole console. Account controls are a profile dropdown, not a full name and sign-out button.
- Dashboard order on the Summary tab: banners, Configuration Summary (left, compact column chart instead of horizontal progress bars), Recently Added / Modified Configurations (right, detailed Configuration, Status, Modified table plus View all configurations), Endpoints by Operating System (left, compact column chart), Software Summary (right, moved into the main Summary view), System Health (left, Healthy, Vulnerable, Critical, Unknown), Network Patch Status (right, Critical, Important, Moderate, Failed deployments, Awaiting patch scan results, Last synchronized timestamp).
- Header controls, all wired in the page JS: global search filters dashboard records, notification center opens a panel with real demo state, organization selector, device group filtering, administrative scopes, refresh button, dashboard customization (show or hide panels, kept for the tab in session storage), help menu, application launcher, agent communication status, profile settings. Controls that cannot be wired to a real backend in preview say so honestly.
- Data integrity: unavailable data is never shown as zero findings or verified compliance. Managed endpoints 2, demo only until verified; compliant endpoints Unknown; missing patches Awaiting scan; open vulnerabilities Not assessed; patch compliance Not available; software inventory Awaiting inventory; system health Unknown. Enrollment does not mean secure or compliant.
- Functional fixes: duplicate sidebar removed and its broken data-side-panel JS removed, Summary tab initializes on load with inactive panels hidden, counters and charts drill down to module preview files, refresh controls and sync timestamps implemented, loading, unavailable, empty and error states implemented, unused wizard scripts removed, the registered trademark symbol removed (NULL is not a registered trademark), no em dashes, no vendor names.
- Backend: the file contains an API client that fetches Endpoint records through authenticated APIs when `window.NULL_ENDPOINT_API_BASE` is configured, with tenant header and bearer token from the session. Sign-in tries the API and falls back to an honestly labeled demo sign-in when the API is not reachable; identity comes from the session, never a hardcoded user; sign-out ends the session and returns to the login. The live Endpoint API is not hosted yet, so the file shows a loading state, then an unavailable/demo state with the sync timestamp saying so. Nothing here claims live backend integration.
- The IMG_3817 login layout is restored in this file: dark top band, grey middle band, headline with device diagram left, dark sign-in card right. The first version of this file had no login view at all.
- Verification for this revision: JS passes `node --check`, file serves HTTP 200 locally, HTML tag balance checked, text search finds no vendor names, no registered trademark symbol, no em dashes, no hardcoded user. Live browser check is still open for the parent agent.

## Home page polish (Dec 10, 19:46 second review)

Miah said the 7306c8de revision was significantly better and approved the general dashboard structure, but would not approve the finished home page yet. This polish keeps that structure and panel arrangement, no redesign.

- Header: rectangular Search, Notifications, Help, Apps and account buttons replaced with professional icon buttons and dropdown menus. Header controls do not wrap (nowrap, horizontal scroll). Organization, device group, scope, refresh and customization moved into a dedicated dashboard toolbar below the primary navigation. Global navigation is sticky.
- Dashboard: Configuration Summary now has chart axes, gridlines and interactive status categories (click a column for its count). Operating System chart uses narrower columns, OS icons and clickable device counts. System Health is a donut chart with a status legend, including Unknown (2) and Offline (0). Network Patch Status is graphical: a compliance bar plus severity distribution rows. Panel headings are consistent 13-14px semibold, links are subtle text links with chevrons, KPI cards use consistent value sizes.
- Content: repetitive explanatory paragraphs reduced to concise operational empty states: "Awaiting software inventory", "Assessment pending", "Awaiting patch scan", "Not assessed", "No configuration records". Details are in tooltips or information panels only. One global connectivity notice remains (the status bar). The lengthy footer describing the color palette, architectural independence and design references was removed.
- Functionality: login, session termination, navigation, search, filters, dropdowns, refresh, customization and drill-downs verified in the page JS (all 37 getElementById references resolve). The API client is attempted first, then shows loading and an honest unavailable/demo state when no API is reachable. No endpoint telemetry or assessment results are fabricated. Backend integration is still not live: the live Endpoint API is not hosted yet.
- Verification: JS passes node --check, file serves HTTP 200 locally (53,011 bytes), HTML tag balance checked, text search finds no vendor names, no registered trademark symbol, no em dashes, no lengthy palette/architecture footer. Live browser check and screenshots are still open for the parent agent.

## Vulnerability Management deep revision (Dec 10, 20:02 deep review)

Miah reviewed screenshots and the actual HTML source of `preview/null-endpoint-vulnerabilities.html`, did not execute it in a browser, and did not approve the previous version for production implementation: it felt like placeholders, not an enterprise workstation. This revision rebuilds that file against her review. Preview only, nothing live, nothing merged.

- Global interface: the same compact global header, navigation, account controls and responsive behavior as the polished Endpoint home page (commit fc435e79): icon buttons and dropdowns, no wrapping, sticky navigation, responsive overflow menu, unified account menu, compact organization dropdown. Contextual sidebar navigation is retained. Repetitive threat intelligence tables, audit tables, explanatory paragraphs and technical branding footers were removed entirely. Threat intelligence integrations and audit history live in dedicated workspaces.
- Sidebar: Vulnerability Management: Dashboard, All Vulnerabilities, Affected Systems, Security Misconfigurations, High-Risk Software, Remediation, Compliance and Baselines, Exceptions. Threat Intelligence: Known Exploited, Zero-Day Threats, Security Advisories, Intelligence Feeds. Administration: Assessment Policies, Scan History, Reports, Audit History.
- Workspaces: all 16 areas are complete functional workspaces in the page, with operational charts, assessment coverage, vulnerability aging, risk prioritization, SLA tracking, drill-downs, advanced filtering, saved views, pagination, column customization and bulk actions.
- Dashboard: severity (Critical/High/Medium/Low), exposure trend (New/Resolved/Reopened), assessment coverage (Assessed/Unassessed/Stale/Failed), exploitation intelligence (KEV/EPSS/documented exploitation), vulnerability aging (0-7/8-30/31-60/61-90/90+ days), most vulnerable systems ranked by contextual risk, most vulnerable applications, remediation progress (Assigned/Pending/Failed/Verified), patch availability (Available/Unavailable/Mitigation-only), SLA performance (Within SLA/Approaching deadline/Overdue), recent discoveries, security misconfigurations. Every chart and metric drills down into its corresponding records.
- All Vulnerabilities: tabs All, Known Exploited, Zero-Day, With Patch, Without Patch; search across CVEs, products and devices; Severity, Vendor, OS, Device group and Status filters; Remediate, Assign and Export actions. Columns: CVE ID, Product, Severity, CVSS, EPSS, KEV, Devices, Patch, Status, plus selectable First detected, Last detected, Vulnerability age, Installed version, Fixed version, Asset criticality, Remediation owner, SLA deadline, Detection confidence, Exception status. Pagination, saved filters, bulk selection, sorting, column customization and permission-controlled exports.
- CVE investigation: the fourteen placeholder panels beneath the vulnerability table are replaced by a dedicated CVE investigation record, tabs Overview, Affected Devices, Remediation, Evidence, Activity, References. It preserves CVSS, EPSS, KEV, affected versions, business impact, ownership, SLA, exception and verification information. Selecting a CVE opens this record, not a generic notes field.
- Remediation: complete operational workspace, not a button and two empty panels: finding validation, ownership, patch selection, deployment risk review, approvals, test groups, maintenance windows, reboot controls, deployment failure handling, supported rollback procedures, compensating controls and post-remediation verification. A successful patch installation does NOT automatically mean the vulnerability is resolved; verification is a separate step.
- Compliance and Baselines: benchmark selection, custom policies, configuration audits, failed controls, evidence, remediation, compliance reporting. Exceptions and Risk Acceptance: false positives, accepted risks, compensating controls, approval workflows, expiration dates, periodic reviews. Exceptions change workflow status while preserving the original finding and evidence; they never silently remove vulnerabilities from assessment history.
- Backend and security corrections: (a) refresh now calls `GET /v1/vulnerabilities` (and `/v1/threat-intel/status`) instead of `/v1/patches/missing`; (b) API responses bind to vulnerability records, dashboard metrics and feed statuses; (c) no hardcoded endpoint records in production mode; (d) authentication, RBAC and tenant isolation are enforced server-side in the design, and access is DENIED by default when authenticated role information is missing, never defaulted to Endpoint Administrator; (e) investigation notes, remediation records and audit logs use persistent backend storage in the design, with a clearly labeled browser-store fallback in preview only, and no localStorage use for notes or audit (sessionStorage at most for the session); (f) remediation and exception creation and approval workflows have real creation handlers, not permanently disabled buttons; (g) organization switching (tenant switching), server-side session revocation on sign-out, and comprehensive search across CVEs, products, devices and notes; (h) CSV exports sanitize formula injection (prefix =, +, -, @, tab, carriage return); (i) the column chooser helper is initialized on this page; (j) unavailable, unassessed, stale, failed and verified results are distinguished; (k) zero-day classification is corrected (actively exploited before a fix was released) and CISA KEV deadlines are distinguished from internal remediation SLAs.
- Data modes: (1) Genuine empty state, the default, with honest "Not assessed / Awaiting scan" states and no assessment results. (2) Synthetic test fixtures, clearly labeled "SYNTHETIC TEST DATA, NOT REAL TELEMETRY" on every panel, with 6 labeled test CVEs, 3 test devices and remediation records so tables, charts, drill-downs and workflows can be exercised. Synthetic findings are never represented as actual endpoint telemetry.
- CVE to patch integration: the investigation Remediation tab links to the Threats and Patches module (`null-endpoint-threats-patches.html`) for the patch deployment workflow; no Threats and Patches file was changed.
- Local integration test path (no production AWS hosting required): serve this directory locally and set `sessionStorage['null-endpoint-api-base']` to a local Endpoint API base URL (for example `http://127.0.0.1:8000`) plus `sessionStorage['null-endpoint-session']` with a signed-in user and role. The page then calls `GET /v1/vulnerabilities` and `GET /v1/threat-intel/status`, binds the responses to the table, dashboard and feed statuses, and reports API availability in the status bar. Without an API base it shows the honest unavailable state. The same flow was exercised in automated tests with a stubbed API (see verification below). The production API still needs hosting, TLS and the domain decision; that is a blocker for live use, not for local frontend, API, database and agent integration testing.
- Verification for this revision: single inlined script passes `node --check`; file serves HTTP 200 locally as a lone single file (100,841 bytes, sibling CSS request returns 404 as expected); HTML tag balance checked; text search finds no vendor names, no registered trademark symbol, no em dashes, no localStorage use, no `/v1/patches/missing` calls. Functional smoke tests in jsdom: 24 of 25 checks passed in the no-API flow and 8 of 8 passed with a stubbed API (refresh calls `/v1/vulnerabilities`, binds records to the table, dashboard and feed statuses, denies access with no role, synthetic mode paginates 5 then 1 rows, column chooser works, investigation opens with tabs, notes save in memory, remediation and exception creation work, audit log records, sign-out clears the session). The one failing check was the test's own wrong expectation: it expected a fetch call with no API base configured, while the page correctly makes no network call until an API base is set. Live browser check and screenshots are still open for the parent agent.
