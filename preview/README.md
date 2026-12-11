# NULL home pages, split by platform — PREVIEW ONLY, not live

Branch: `dot/endpoint-service-home-split`, from main `0fbe2f78` (main advanced by one commit, "Sign-out goes to the standalone sign-in page", while this preview was being built).
Files: `preview/null-endpoint-home.html`, `preview/null-service-home.html`.
Live app files are NOT changed by this preview. Do not merge without Miah's preview approval.

## The split

NULL Endpoint and NULL Service are two completely independent software
platforms under the NULL parent brand, not two workspaces in one app.
This preview builds two dedicated home pages, one per platform, each
with its own login entry point in the design. There is no merged
Command Center home here, and no launcher, portal, new URL, or pricing
was invented.

### NULL Endpoint — `preview/null-endpoint-home.html`

- Own login: "Sign in to NULL Endpoint". Any password signs in, demo only.
- Home after login: Endpoint Console.
- Primary accent: Jade. Horizontal console nav: Home, Configurations,
  Threats and Patches, Software Deployment, Inventory, MDM, Security,
  Tools, Agent, Reports.
- Tab row (layout pattern only): Summary, Security Dashboard, Insights,
  Useful Links. "Insights" is kept as the analysis tab name, not the
  vendor's product name.
- Endpoint data only, demo data only: 2 Managed endpoints, 2 Compliant
  endpoints, macOS 26.6.2 x1, iOS 27.3 x1. Configuration Summary counts
  are 0, Recently Added/Modified Configurations is empty, Software
  Summary has no inventory and no license data, Network Patch Status
  has no patch data, Open Vulnerabilities has no vulnerability data.
  Nothing from Service appears on this page.

### NULL Service — `preview/null-service-home.html`

- Own login: "Sign in to NULL Service". Any password signs in, demo only.
- Home after login: Service Workspace.
- Primary accent: Sakura. Workspace nav: Home, Incidents, Requests,
  Problems, Changes, Service Catalog, Knowledge, CMDB, Workflows,
  Analytics.
- Tab row: Overview, Incidents, Requests, Changes, Analytics. This is
  a design choice for the Service workspace, not copied from the
  Endpoint tab row.
- Service data only, demo data only: 1 Open ticket (INC-52941, Test,
  Normal, SLA 8h 00m, Just now), 1 assigned ticket, 0 scheduled
  changes, no open requests, no changes in demo, analytics not
  available yet. Nothing from Endpoint appears on this page.

### Enterprise Suite

Suite is a bundled commercial subscription only, not a third platform.
Approved pricing is recorded in memory, not shown on these home pages.
Shared sign-on, synchronized assets, automated ticket creation, and
cross-platform remediation are optional integrations via documented
authenticated APIs, not part of these home pages.

## What was checked

- No vendor names and no copied numbers in either file (checked by
  text search for the reference vendor names and their published
  counts).
- JS in both files passes `node --check`.
- Both files serve HTTP 200 locally and contain their home titles.
- NOT checked in a live browser by the subagent that built this
  preview: login flow, tab switching, overflow on desktop and mobile,
  and theme behaviour still need a live browser check by the parent
  agent before Miah approves it.

## Repo inspection before any restructuring

The proposed split repos (null-endpoint, null-endpoint-api,
null-endpoint-platform, null-service, null-service-api,
null-service-platform, null-identity, null-integrations,
null-development) do NOT exist yet. Existing nullitsm repos found by
search are only: null-endpoint-agent (public, Go, created Dec 5,
empty), null-platform, null-itsm-api (private), and
nullitsm.github.io. No repository was deleted, renamed, or migrated
in this preview.

## Migration / plan work still needed before any repo restructuring

1. Miah's decision on entry: separate home pages per platform, separate
   apps/URLs, or a simple platform switcher. This preview shows two
   separate pages and does not choose for her.
2. An approved migration plan, with a file-by-file inventory of what
   moves from nullitsm.github.io and null-itsm-api into the new
   Endpoint and Service repos, what stays as shared brand assets, and
   how the existing backend, auth, and demo data are split without
   breaking verified functionality.
3. Separate backend/API/database plans per platform, separate
   deployment and release lifecycles, and separate test plans.
4. A decision on the existing merged Command Center: keep it as a
   legacy preview, retire it, or replace it with links to the two
   platform homes, only after the two platforms are live.
5. Live browser verification of this preview, then Miah's approval
   before anything goes live.
