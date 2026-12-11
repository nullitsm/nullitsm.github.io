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

## Apply plan (after Miah approves)

Apply module by module to the live Endpoint pages, one file at a time, re-checking the live
site after each step, keeping a rollback copy of every live file changed. Do not merge this
preview branch directly into main, and do not touch Service files.
