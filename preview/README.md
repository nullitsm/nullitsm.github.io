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
| 2 | Threats and Patches: missing, installed, applicable, approved, declined, supported, superseded, failed patches, central patch repository, reliability score design, user-centric policies, third-party patching (preview UI only, see depth cycle 3) | `preview/null-endpoint-threats-patches.html` | Built |
| 3 | Vulnerability management: exposure, zero-day mitigation workflow, high-risk and end-of-life audit, security hardening, CIS auditing, system quarantine and NAC (preview UI only, see depth cycle 3) | `preview/null-endpoint-vulnerabilities.html` | Built |
| 4 | Vulnerability investigation: exploit status, patch availability, CVSS, affected devices, plus CISA KEV and EPSS | `preview/null-endpoint-vulnerabilities.html` (Investigate, KEV and EPSS tabs) | Built |
| 5 | Software deployment: template catalog, package creation, install/uninstall, scheduling, repositories, self-service portal, mobile app distribution (preview UI only, see depth cycle 3) | `preview/null-endpoint-software-deployment.html` | Built |
| 6 | Configuration management: registry, custom scripts, firewall, drive mapping, USB restrictions, security baselines, kiosk management, user vs computer scope, scheduling and automation (preview UI only, see depth cycle 3) | `preview/null-endpoint-configurations.html` | Built |
| 7 | Hardware and software inventory: device records, hardware specs, installed applications, licence compliance, warranty, software metering, prohibited software, certificates, power management, asset discovery (preview UI only, see depth cycle 3) | `preview/null-endpoint-inventory.html` | Built |
| 8 | Remote access and troubleshooting: remote desktop, session protections, chat and announcements, mobile troubleshooting, admin mobile app design, system tools, connection history (preview UI only, see depth cycle 3) | `preview/null-endpoint-remote.html` | Built |
| 9 | Application control: allowlisting, blocklisting, groups, execution policies, privilege management, discovery and categorisation, Strict Mode, child-process control, just-in-time access, conditional access (preview UI only, see depth cycle 1) | `preview/null-endpoint-application-control.html` | Built |
| 10 | Endpoint privilege management: local admin accounts, elevation, exceptions, least-privilege | `preview/null-endpoint-privilege.html` | Built |
| 11 | Device control: removable storage, device classes, trusted devices, blocked peripherals, policies, temporary access (preview UI only, see depth cycle 2) | `preview/null-endpoint-device-control.html` | Built |
| 12 | Endpoint DLP: discovery and classification, DLP policies, file activity, shadowing and file tracing, BYOD containerization, quarantine and recovery (preview UI only, see depth cycle 2) | `preview/null-endpoint-dlp.html` | Built |
| 13 | BitLocker management: encryption status and coverage, policies, recovery keys, key rotation and recovery (preview UI only, see depth cycle 2) | `preview/null-endpoint-bitlocker.html` | Built |
| 14 | MDM: lifecycle stages, enrollment workflow, profiles, app management, content, geofencing, conditional access and email, security, kiosk and shared, rugged, remote actions (preview UI only, see depth cycle 2) | `preview/null-endpoint-mdm.html` | Built |
| 15 | OS imaging and deployment: image repositories, online and offline imaging, zero-touch deployment, hardware independence, user profile migration, post-deployment activities, templates, monitoring (preview UI only, see depth cycle 3) | `preview/null-endpoint-os-deployment.html` | Built |
| 16 | EDR: alerts, behavioral detections, incident timelines, process relationships, response actions, engine status and design, telemetry schema and explorer, 30-day retention and threat hunting, insights, threat intel, playbooks, ransomware recovery, patch-driven remediation (preview UI only, see depth cycle 1) | `preview/null-endpoint-edr.html` | Built |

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
| Browser Security: browser policies, extensions, restrictions, inventory, web and download filters, lockdown and isolation, traffic routing, runtime rules, customisation, compliance view (preview UI only, see depth cycle 1) | `preview/null-endpoint-browser-security.html` | Built |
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

## Agent enrollment and inventory (Dec 10, agent and inventory priority)

Miah named agent enrollment and inventory the next priority after Threats and Patches and Vulnerability Management, before remaining advanced security features. This work rebuilds `preview/null-endpoint-agent.html` and `preview/null-endpoint-inventory.html` and revises `preview/null-endpoint-device-record.html` to the Vulnerability Management deep revision standard (commit 8815608e). Preview only, nothing live, nothing merged.

- Global interface: the same compact global header, navigation, account controls and responsive behavior as the polished Endpoint home page (commit fc435e79) and the Vulnerability Management revision: icon buttons and dropdowns, no wrapping, sticky navigation, responsive overflow menu (More), unified account menu, compact organization dropdown. Contextual sidebar navigation is retained. Repetitive explanatory paragraphs, audit tables and technical branding footers were removed entirely. Audit history lives in its own dedicated workspace on each page.
- Agent Management workspaces: Dashboard, Enrollment Tokens, Installers, All Agents, Communicating, Not Communicating, Out of Date, Remote Offices, Upgrades, Troubleshooting, Kill Switch and Unenrollment, Audit History.
- Enrollment tokens: single-use and expiring (15 minutes, 1 hour, 24 hours), created per OS and scope, shown once at creation with a copy button and an "I have saved it" dismiss, never displayed again, revocable while active. In preview with no API the token is generated in memory for the tab only and is labeled a preview token that cannot enroll a real device.
- Installers: Windows, macOS and Linux cards carry the real agent enroll and run commands from the Go agent repository (`null-agent-linux-amd64 enroll --server https://null.example.com --token <enrollment-token>`, darwin amd64/arm64 and Windows amd64 binaries, config and credential locations per OS). iOS and Android enroll through MDM, not through the Go agent; the page says so and links to the MDM workspace. No installer package is published for download yet; the download buttons request it from the API when connected and say so honestly when it is not. No systemd, launchd or Windows Service unit exists yet; the page says the agent runs in the foreground today.
- Agent health: communication status, last check-in, agent version, last inventory and upgrade status per device, with filtered views for Communicating, Not Communicating and Out of Date. The iPhone is MDM-enrolled and runs no agent binary; its version shows as Not applicable, not a Go agent version.
- Remote offices: table plus creation form (name, location, distribution point, deployment window). Upgrades: version table, update check, staged upgrade form (test group first), upgrade history. Troubleshooting: per-device diagnostics (last heartbeat, last inventory, config location, diagnosis) plus a common-issues table taken from the agent repository (exit code 3 means revoked, token reuse/expiry, plain HTTP refused except loopback, bare patch_id deployments, power actions needing `--allow-power-actions`). Kill switch: per-device unenroll with confirmation, and an organization kill switch that revokes every device token in the tenant, gated on typing the organization name exactly and on the Endpoint Administrator role.
- Inventory workspaces: Dashboard, Computers, Software Inventory, Licenses, Asset Ownership, Device Records, Scan History, Reports, Audit History.
- Computers: the 2 demo devices with OS, type, agent, last check-in, last inventory, compliance and owner, with search, OS/type/compliance filters, sorting, pagination and permission-controlled CSV export. Software Inventory: product, version, vendor, devices, install date, prohibited flag. Licenses: product, license type, total seats, installed, coverage, expiry. Asset Ownership: owner, department, location, purchase date, warranty, plus an owner assignment form recorded in the audit history.
- Device Records: a dedicated record view inside Inventory with tabs Overview, Hardware, Software, Licenses, Ownership, Security, Deployment History, opened by selecting a table row or by deep link (`null-endpoint-inventory.html#device-EP-002`). The standalone `preview/null-endpoint-device-record.html` was revised to the same standard and carries the same data and honest states; it is linked from the in-page record and accepts the same `#device-<id>` deep link.
- Data integrity correction: the previous previews claimed both demo endpoints Compliant. That was wrong, and it is corrected here. Enrollment does not mean assessed. In the genuine state both endpoints are Unassessed, with hardware, software, licenses and ownership unknown, not zero. Compliance shows as Assessed only in synthetic mode, where the fixtures carry assessment results.
- Data modes: (1) Genuine empty state, the default, with honest "Not reported / Not available / Unassessed / Awaiting inventory" states and no invented records. (2) Synthetic test fixtures, clearly labeled "SYNTHETIC TEST DATA, NOT REAL TELEMETRY" on every panel, using the same test device identities as the Vulnerability Management fixtures (TEST-MAC-01, TEST-IPHONE-01, TEST-WIN-01) with agent versions, check-in times, hardware specs, installed software, licenses, owners, tokens, one remote office and one upgrade, so tables, filters, drill-downs and workflows can be exercised. Synthetic records are never represented as actual endpoint telemetry.
- Backend and security corrections, matching the Vulnerability Management standard: (a) refresh calls `GET /v1/agents` (agent page) and `GET /v1/endpoints` (inventory page), and the device record calls `GET /v1/endpoints/{device_id}`; (b) API responses bind to agent, inventory and license records and dashboard metrics; (c) no hardcoded user; identity comes from the authenticated session only; (d) access is DENIED by default when authenticated role information is missing, never defaulted to Endpoint Administrator; (e) tokens, owner assignments, upgrades, unenrollment and audit events use persistent backend storage in the design, with a clearly labeled in-memory fallback in preview only, and no localStorage use anywhere (sessionStorage at most for the session); (f) enrollment token creation, office creation, staged upgrades, unenrollment and kill switch have real creation handlers with confirmation and audit, not permanently disabled buttons; (g) organization switching (tenant switching), server-side session revocation on sign-out, and comprehensive search across devices, software, licenses, owners, tokens and offices; (h) CSV exports sanitize formula injection (prefix =, +, -, @, tab, carriage return); (i) unavailable, unassessed, stale, failed and verified results are distinguished.
- Backend contracts: the agent-side endpoints follow the real Go agent contract (`nullitsm/null-endpoint-agent`, API_CONTRACT section 9 in the backend repository): `POST /api/v1/agents/enroll` with a one-time token, device token in `credentials.json` (0600), heartbeat every 30 minutes, inventory on enroll/on start/at most hourly with exactly six sections (collected_at, os, hardware, network, software, services), job polling with an allowlisted job list, update check with SHA-256 and Ed25519 signature verification. The admin endpoints in the in-page contract tables (`GET /v1/agents`, `POST /v1/agents/enrollment-tokens`, `DELETE /v1/agents/{device_id}`, `GET /v1/endpoints`, `GET /v1/endpoints/{device_id}`, `GET /v1/endpoints/{device_id}/software`, `GET /v1/licenses`) are proposed and are not yet in the published backend contract; they are labeled as such on the page and must be confirmed against `null-itsm-api` before building. The agent repository itself is real and implemented: 52 tests against a local mock HTTP server, cross-compile builds verified, no live-backend end-to-end run yet, macOS/Windows paths implemented but untested on real hosts, no installer or service unit yet. Nothing in these previews claims the agent is installed, running, or reporting on a real device.
- Local integration test path (no production AWS hosting required): serve this directory locally and set `sessionStorage['null-endpoint-api-base']` to a local Endpoint API base URL (for example `http://127.0.0.1:8000`) plus `sessionStorage['null-endpoint-session']` with a signed-in user and role. Each page then calls its admin list endpoint, binds the response to the tables and dashboard, and reports API availability in the status bar. Without an API base it shows the honest unavailable state. The production API still needs hosting, TLS and the domain decision; that is a blocker for live use, not for local frontend, API, database and agent integration testing.
- Verification for this work: each single inlined script passes `node --check`; all three files serve HTTP 200 locally as lone single files (agent 77,656 bytes, inventory 66,440 bytes, device record 33,966 bytes, sibling CSS request returns 404 as expected); HTML tag balance checked; CSS class coverage checked (every class used is defined in the inlined CSS); all `getElementById` references resolve; text search finds no vendor names, no registered trademark symbol, no em dashes, no localStorage use, no hardcoded user. Functional smoke tests in jsdom: agent page 24 of 25 checks passed in the first run (the one failure was the test's own wrong expectation about the status bar text; the page correctly shows "No API base configured. The Endpoint API is not hosted yet."), inventory page 19 of 19, device record page 10 of 10, plus a deep-link check that `#device-EP-002` opens the iPhone record in both Inventory and the device record page. One real bug was found by the tests and fixed before pushing: `setMode` cleared the selected device, which dropped deep links; the selection is now preserved when the device exists in the new mode. Live browser check and screenshots are still open for the parent agent.

## NGAV page and navigation wiring (Dec 11, 2026, local copy)

Built locally in a copy of this preview set. Nothing pushed or merged in this cycle.

- New page `preview/null-endpoint-ngav.html`: Next-Generation Antivirus with seven tabs (Overview, Detection Layers, MITRE Forensics, Remediation, File Recovery, Coexistence, Credential Protection) covering multi-layered detection, MITRE TTP forensics, contextual remediation, one-click file recovery, coexistence with existing protection, and credential protection. Single-file, inlined CSS matching the EDR page, Jade accent, sortable tables, working in-page search and select filters with row counts, demo policy forms that save nothing.
- Honest states: no NGAV engine or API is connected, so protected endpoints read 0 of 2 demo, detections, snapshots, credential events, and the remediation queue are empty, coexistence for both demo endpoints is Unknown / Not set / Never checked, and restore stays disabled with no recovery point. Catalog rows (detection layers, technique mapping, remediation actions, credential controls) are labeled demo defaults or reference data, not telemetry. Technique names and IDs follow the public MITRE ATT&CK catalog.
- Navigation: every page now carries the same 24-link global set in one order (Home, Configurations, Threats and Patches, Vulnerabilities, Deployment Policies, Software Deployment, OS Deployment, Inventory, DEX, MDM, Admin, Role Admin, Tools, Agent, Browsers, Application Control, Privilege, Device Control, Endpoint DLP, BitLocker, EDR, NGAV, ZTNA, Reports). Pages with the More overflow row keep their 10-link primary row and carry the other 14 in More. Device Record stays a drill-down (no global link) and is linked statically from the Inventory sidebar plus the existing in-page record link. Contextual Related links were added from Application Control to Privilege and NGAV, DLP to Device Control and BitLocker, Software Deployment to OS Deployment and Deployment Policies, and Admin to Role-Based Administration.


## Endpoint depth cycle 1 (Dec 11, 2026, local copy)

Preview UI deepening for the three thinnest security areas, built locally in a copy of
this preview set. Nothing pushed or merged in this cycle. Functional status is
unchanged: every sub-capability below is still missing in the traceability matrix
(EP-011 to EP-019, EP-034 to EP-048). This cycle adds preview surface only, with
demo-labeled rows, honest empty states, and backend actions labeled unavailable.

- EDR (`preview/null-endpoint-edr.html`, 12 tabs): Alerts, Engine, Telemetry,
  Threat Hunting, Insights, Threat Intel, Playbooks, Recovery, Patch Remediation,
  Incident Timeline, Exclusions, Respond. Engine tab states plainly that no native
  engine is built and shows the component design plus a demo detection-rule catalog.
  Telemetry shows the planned event schema and an honestly empty explorer (no events
  collected). Threat Hunting shows the 30-day retention design and a query builder
  that composes query text locally; running a hunt is unavailable. Insights keeps
  AI-assisted insights named only with no generated output, and labels the
  correlation design as deterministic rules, not AI. Threat Intel lists no connected
  feed, accepts demo feed rows that are never fetched, and indicator lookup reports
  unavailable with no verdict. Playbooks are checkable demo definitions; running one
  is unavailable. Recovery shows no recovery points and restore stays disabled.
  Patch Remediation is an empty queue linking the Vulnerabilities and Threats and
  Patches pages.
- Browser Security (`preview/null-endpoint-browser-security.html`, 10 tabs):
  Policies, Web and Download Filters, Lockdown and Isolation, Traffic Routing,
  Runtime Rules, Customisation, Compliance, Extensions, Restrictions, Browser
  Inventory. Existing restrictions and extensions tabs are kept. Filter, routing,
  and runtime tables carry labeled demo defaults with working search and select
  filters and add-row demo forms; address testing reports unavailable with no
  verdict. Lockdown is a design form; isolation is stated not built with an empty
  session table. Customisation previews name, start page, and accent locally.
  Compliance reads Not reported on every check because no browser reports state.
- Application Control (`preview/null-endpoint-application-control.html`, 8 tabs):
  Rules, Discovery, Strict Mode, Child Process, Just-in-Time Access, Conditional
  Access, Application Groups, Create Rule. Existing allow/block rules, groups, and
  the Privilege Management link are kept. Discovery rows are labeled demo examples,
  not scanned software, with category filtering. Strict Mode explains Off, Audit,
  and Strict locally and enforces nothing. Child-process and conditional access
  tables carry labeled demo defaults with add-row demo forms. Just-in-time requests
  can be submitted and approved or denied in the page only; no access is granted.
- All three pages keep the single-file standalone format, inlined CSS, Jade accent,
  black navigation, and the shared tab, filter, sort, and toast behavior. Sidebar
  and tab selection stay in sync and the first tab is shown on load.

## Endpoint depth cycle 2 (Dec 11, 2026, local copy)

Preview UI deepening for MDM, Zero Trust Access, Data Security, and DEX, built
locally in a copy of the depth cycle 1 preview set (PR 20 state, 25 pages).
Nothing pushed or merged in this cycle. Functional status is unchanged: every
sub-capability below is still missing in the traceability matrix (EP-049 to
EP-062, EP-078 to EP-083, EP-091 to EP-100). This cycle adds preview surface
only, with demo-labeled rows, honest empty states, and backend actions labeled
unavailable. Coverage counts below are preview UI only, using the gap report
rule: a dedicated tab, section, table, or form on the area page.

- MDM (`preview/null-endpoint-mdm.html`, 12 tabs, preview UI 3 of 10 to 10 of
  10): Lifecycle, Enrollment (4-step demo wizard), Devices, Profiles, Apps,
  Content, Geofencing (live local preview text, no location collected),
  Conditional Access and Email, Security (individual checks read Not reported),
  Kiosk and Shared, Rugged, Remote Actions. The one enrolled demo iPhone stays
  the only device; profiles, apps, content, and fences are demo defaults with
  working search, select filters, and add-row demo forms.
- ZTNA (`preview/null-endpoint-ztna.html`, 7 tabs, preview UI 2 of 7 thin to 7
  of 7): Context-Aware Access with a deterministic rule-based allow or deny
  preview (identity, device, network), Agentless Access tiers, App-Based
  Control, Continuous Verification triggers, Secure Tunnelling design, Access
  Auditing with an honestly empty decision log, and Enforcement at Launch with
  deny by default. No decision is enforced and no tunnel exists.
- Data Security (preview UI 3 of 7 to 7 of 7 across three pages): DLP
  (`preview/null-endpoint-dlp.html`, 7 tabs) adds Discovery and Classification
  with a rule-based label tester that runs on typed sample text in the page
  only, Shadowing and File Tracing, BYOD Containerization, and Quarantine and
  Recovery, keeping Policies, File Activity, and Incidents honestly empty.
  Device Control (`preview/null-endpoint-device-control.html`, 5 tabs) adds
  Device Classes and Temporary Access requests. Encryption
  (`preview/null-endpoint-bitlocker.html`, 5 tabs) adds Encryption Coverage
  (both demo endpoints Not reported, never shown as encrypted) and Key
  Rotation and Recovery workflow; status and keys stay empty with 0 Windows
  devices in demo.
- DEX (`preview/null-endpoint-dex.html`, 6 tabs, preview UI 2 of 6 to 6 of 6):
  Performance Telemetry (every metric Not reported, thresholds are demo
  defaults), Insights and Root Cause (deterministic rules labeled not AI, with
  a symptom picker), Automated Remediation workflows, Scoring and
  Benchmarking (honest empty state, no invented score), Action Library with
  risk and rollback, and Endpoint Recognition for the 2 demo endpoints.
- All six pages keep the single-file standalone format, inlined CSS, Jade
  accent, black navigation, and shared tab, filter, sort, add-row, wizard, and
  toast behavior. Sidebar and tab selection stay in sync and the first tab is
  shown on load. Verified locally: node-check clean on all 25 pages, 688
  internal links with 0 broken and all 25 pages reachable, no vendor names or
  em dashes on the six changed pages, and jsdom smoke tests of the new
  interactions (tabs, sidebar sync, search and select filters, add-row forms,
  enrollment wizard, geofence preview, ZTNA evaluator, DLP classifier, DEX
  root-cause picker) passing 139 of 139. No live browser check yet.

## Endpoint depth cycle 3 (Dec 11, 2026, local copy)

Preview UI deepening for the remaining no-trace and named-only areas, built
locally in a copy of the depth cycle 2 preview set. Nothing pushed or merged
in this cycle. Functional status is unchanged in the traceability matrix:
EP-001 to EP-010, EP-020 to EP-027, EP-063 to EP-077, EP-084 to EP-090, and
EP-101 to EP-118 keep their partial or missing status. This cycle adds
preview surface only, with demo-labeled rows, honest empty or Not reported
states, and backend actions labeled unavailable. Coverage counts are preview
UI only, using the gap report rule: a dedicated tab, section, table, or form
on the area page. Targeted total: 36 of 58 sub-capabilities with preview UI
before, 58 of 58 after.

- Patch Management (preview UI 7 of 10 to 10 of 10):
  `preview/null-endpoint-threats-patches.html` adds Patch Repository (sources,
  sync state Not synchronized, verification), Reliability Score (inputs and a
  rule-based band preview, no score shown in demo), User-Centric Policies
  (deferral, restart choice, prompt schedule, deadline), and Third-Party
  Patching (category catalog and approval rules), and deepens Declined
  Patches with decline scope and review rules. The filter select blur fix is
  preserved.
- Vulnerability Management (preview UI 7 of 8 to 8 of 8):
  `preview/null-endpoint-vulnerabilities.html` adds Security Hardening (every
  check Not reported), CIS Compliance Auditing (no audit results, no
  compliance claimed), and System Quarantine and NAC (triggers, release
  rules, rule-based decision preview, nothing quarantined), and deepens
  Zero-Day Threats with a mitigation workflow and High-Risk Software with an
  end-of-life audit. The demo sign-in role default fix is preserved.
- Asset Management (preview UI 5 of 9 to 9 of 9):
  `preview/null-endpoint-inventory.html` adds Software Metering (usage Not
  reported), Prohibited Software rules, Certificates, Power Management, and
  Asset Discovery, and deepens Licenses with licence compliance checks and
  Ownership with warranty management (Not recorded for both demo endpoints).
- Application Distribution (preview UI 4 of 6 to 6 of 6):
  `preview/null-endpoint-software-deployment.html` deepens Templates with a
  template catalog and adds Self-Service Portal and Mobile App Distribution.
- Remote Access (preview UI 3 of 7 to 7 of 7):
  `preview/null-endpoint-remote.html` adds Session Protections, Chat and
  Announcements, Mobile Troubleshooting, and Admin Mobile App design.
- OS Deployment (preview UI 2 of 6 to 6 of 6):
  `preview/null-endpoint-os-deployment.html` adds Online and Offline Imaging,
  Zero-Touch Deployment, Hardware Independence, User Profile Migration, and
  Post-Deployment Activities.
- Configuration Management (preview UI 3 of 6 to 6 of 6):
  `preview/null-endpoint-configurations.html` adds Kiosk Management, User vs
  Computer scope with a precedence rule preview, and Scheduling and
  Automation.
- Reporting and Auditing (preview UI 5 of 6 to 6 of 6):
  `preview/null-endpoint-reports.html` adds Security Reports and Compliance
  Report Templates (no compliance claimed) and deepens Custom Queries with a
  query builder that composes query text locally and runs nowhere.
- All eight pages keep the single-file standalone format, inlined CSS, Jade
  accent, black navigation, and working tabs, sidebar sync, search and select
  filters, sortable tables, add-row demo forms, rule-based evaluators labeled
  not enforced, and toasts. Verified locally: node-check clean on all 25
  pages (29 scripts), 693 internal links with 0 broken and all 25 pages
  reachable, no vendor names or em dashes on the eight changed pages, and
  headless Chromium smoke tests of the new interactions passing 114 of 114.
  No live or headed browser check yet.
