# NULL Service design preview set (local only)

Standalone single-file pages in this folder. No build step, no CDN, no local dependencies: open any file in a browser. All records are invented demo data, labeled on every page. Actions needing a backend say so in a toast and never pretend to save. Nothing here is pushed or live.

## Pages

| File | Area | What it shows |
|---|---|---|
| null-service-home.html | Workspace overview | KPIs, my work queue with filter, module grid, change calendar, on-call now. Adapted from the existing live home source. |
| null-service-incidents.html | Incident | Queue + detail, lifecycle stepper, activity/work notes, priority calculator, playbook board, intake channels, SLA/caller context. |
| null-service-requests.html | Request and catalog | Catalog search, queue, quick approvals, fulfilment breakdown, workflow diagram, SLA visibility, scripted catalog assistant demo. |
| null-service-changes.html | Change | Queue, CAB workbench with decisions, approval policies, risk scoring, conflict check, templates. |
| null-service-sla.html | Service levels | Definitions table + create form with deadline preview, live timers with adjustable breach-warning threshold, timeline/flow, reporting. |
| null-service-major-incidents.html | Major incident | Workbench KPIs, activity, structured comms templates, responder mobilisation, post-incident report draft, declare form. |
| null-service-oncall.html | On-call | Week schedule workspace, trigger rules + create form, per-schedule notification preferences, escalation chain. |
| null-service-problems.html | Problem | Queue, state stepper, RCA/known error, remediation plan, contextual knowledge, notification rules, role dashboards. |
| null-service-employee-center.html | Employee Center | Unified portal, one search with source filters across catalog/knowledge/tasks/help, my items, favorites empty state. |
| null-service-knowledge.html | Knowledge | Article list/search, editor with live preview and word count, feedback triage, demand insights, support-practices checklist. |
| null-service-cmdb.html | CMDB | CI search/detail, health scores, data curation queue, relationship view. |
| null-service-virtual-agent.html | Virtual Agent | Conversation designer canvas, scripted auto resolution rule table with test chat, synthesized responses and agentic workflows named only, handoff queue with transcript, channels and languages design. |
| null-service-ai-assistant.html | AI Assistant | Skills registry with approval levels, assistant for ITSM and voice agents named only, scripted conversational catalog fill, rule based escalation step-up simulator. |
| null-service-assets.html | Asset Management | Estate workspace with lifecycle detail, procurement approvals and estimate, contracts and renewal states, stock counts, mobile check in/out flow, cost chart and depreciation estimate. |
| null-service-analytics.html | Platform Analytics | Performance indicators with inline SVG trend, report builder design, rule based threshold insights, process variants computed from a labeled demo event log, experience survey and funnel. |
| null-service-workflows.html | Workflow Automation | Visual builder canvas with palette and inspector, playbook board, decision table evaluator, integrations catalog (nothing connected), low-code form builder with live preview, AI governance console design. |
| null-service-mobile.html | Mobile Access | Employee and fulfiller phone frame mocks with working search, accept and approve, plus low-code mobile builder with component palette and phone preview. No native app. |

All 17 Service areas now have pages, none are placeholders. The final six (Virtual Agent, AI Assistant, Asset Management, Platform Analytics, Workflow Automation, Mobile Access) were added in the continuation cycle, and every page's module nav links all 17 areas with the current page highlighted. Workspace tabs keep the original six destinations on every page. Legacy merged-app pages and statement-of-work previews were not counted as Service coverage; patterns (queue/detail, contextual sidebar, activity timeline) were reused, content was written fresh.

## Subcapability coverage (86 total, SV-119 to SV-204)

Method, same rule as the Dec 10 gap analysis: **Covered** means the subcapability has a dedicated tab, section, table, form, or column on its own area page in this set (preview UI only, not a working backend). **Named only** means it is mentioned in page copy, an honesty note, or an empty state with no dedicated UI. **Missing** means no page exists for its area in this set. Scripted or rule-based demos count as Covered preview UI only where the page labels them as scripted/rule-based (SV-147, SV-120, SV-143, SV-171, SV-178, SV-180, SV-193, SV-194, SV-198). Configuration and governance design UI counts as Covered preview UI where it has a dedicated table or form and states plainly that nothing executes or connects (SV-176, SV-199, SV-201). Capabilities whose core is model generation, voice, or autonomous action stay Named only even with a dedicated tab, same as discovery (SV-172, SV-173, SV-177, SV-179, SV-182).

**Totals: 72 covered (preview UI), 14 named only, 0 missing, of 86.** The continuation cycle moved 27 rows from Missing to Covered and 4 rows from Missing to Named only (SV-172, SV-173, SV-177, SV-179). This is design-preview coverage. It does not change any functional status in the traceability matrix: no backend, tenant, or real data sits behind these pages.

| ID | Area | Subcapability | Status in this set | Where |
|---|---|---|---|---|
| SV-119 | Incident Management | Single-pane agent view | Covered | incidents |
| SV-120 | Incident Management | Calculated priority | Covered | incidents |
| SV-121 | Incident Management | Omni-channel intake | Covered | incidents (channel column + intake form) |
| SV-122 | Incident Management | AI-powered insight | Named only | incidents Insights tab |
| SV-123 | Incident Management | Incident management AI agent | Named only | incidents Insights tab |
| SV-124 | Incident Management | Response playbooks and visual task boards | Covered | incidents playbook board |
| SV-125 | Incident Management | AIOps integration | Named only | incidents Insights tab |
| SV-126 | Incident Management | Incident lifecycle | Covered | incidents lifecycle stepper |
| SV-127 | Major Incident Management | Major Incident Workbench | Covered | major-incidents |
| SV-128 | Major Incident Management | Structured communications | Covered | major-incidents |
| SV-129 | Major Incident Management | Mobilise responders | Covered | major-incidents |
| SV-130 | Major Incident Management | Post-incident report | Covered | major-incidents |
| SV-131 | Major Incident Management | Create from the workbench | Covered | major-incidents |
| SV-132 | On-Call Management | On-call building blocks | Covered | oncall |
| SV-133 | On-Call Management | On-call trigger rules | Covered | oncall |
| SV-134 | On-Call Management | On-call schedule workspace | Covered | oncall |
| SV-135 | On-Call Management | Notification preferences per schedule | Covered | oncall |
| SV-136 | Problem Management | Standard problem states | Covered | problems |
| SV-137 | Problem Management | Contextual knowledge | Covered | problems |
| SV-138 | Problem Management | Remediation plans | Covered | problems |
| SV-139 | Problem Management | Automated notifications | Covered | problems |
| SV-140 | Problem Management | Role-based dashboards | Covered | problems |
| SV-141 | Change Management | CAB Workbench | Covered | changes |
| SV-142 | Change Management | Change approval policies | Covered | changes |
| SV-143 | Change Management | Risk intelligence | Covered | changes |
| SV-144 | Change Management | Conflict scheduling | Covered | changes |
| SV-145 | Change Management | Universal change templates | Covered | changes |
| SV-146 | Change Management | Conversational AI change workflows | Named only | changes Conversational tab |
| SV-147 | Request Management | Chatbot-embedded portals | Covered | requests (147 scripted demo, labeled) |
| SV-148 | Request Management | Graphical workflow | Covered | requests (147 scripted demo, labeled) |
| SV-149 | Request Management | Quick approvals | Covered | requests (147 scripted demo, labeled) |
| SV-150 | Request Management | SLA visibility | Covered | requests (147 scripted demo, labeled) |
| SV-151 | Request Management | Request fulfilment breakdown | Covered | requests (147 scripted demo, labeled) |
| SV-152 | Request Management | Unified agent view | Covered | requests (147 scripted demo, labeled) |
| SV-153 | Service Level Management | Visual service timeline | Covered | sla |
| SV-154 | Service Level Management | SLA flows | Covered | sla |
| SV-155 | Service Level Management | SLA timer with breach warnings | Covered | sla |
| SV-156 | Service Level Management | SLA definition mechanics | Covered | sla |
| SV-157 | Service Level Management | Reporting | Covered | sla |
| SV-158 | Employee Center | Unified portal | Covered | employee-center |
| SV-159 | Employee Center | One search | Covered | employee-center |
| SV-160 | Employee Center | Enterprise search | Covered | employee-center |
| SV-161 | Employee Center | Task automation | Named only | employee-center honesty note |
| SV-162 | Employee Center | Access anywhere | Named only | employee-center honesty note |
| SV-163 | Employee Center | Portal packaging options | Named only | employee-center honesty note |
| SV-164 | Knowledge Center | AI-assisted authoring | Named only | knowledge editor note |
| SV-165 | Knowledge Center | Knowledge demand insights | Covered | knowledge |
| SV-166 | Knowledge Center | Advanced editor | Covered | knowledge |
| SV-167 | Knowledge Center | Feedback management | Covered | knowledge |
| SV-168 | Knowledge Center | Knowledge-centred support practices | Covered | knowledge |
| SV-169 | Knowledge Center | AI search | Named only | knowledge articles note |
| SV-170 | Virtual Agent | Conversation designer | Covered | virtual-agent designer canvas |
| SV-171 | Virtual Agent | Issue auto resolution | Covered | virtual-agent (scripted rule demo, labeled) |
| SV-172 | Virtual Agent | Synthesized responses | Named only | virtual-agent Synthesized responses tab |
| SV-173 | Virtual Agent | Agentic AI workflows | Named only | virtual-agent Agentic workflows tab |
| SV-174 | Virtual Agent | Live agent handoff | Covered | virtual-agent handoff queue |
| SV-175 | Virtual Agent | Channels and languages | Covered | virtual-agent channels and languages |
| SV-176 | AI Assistant | AI assistant skills | Covered | ai-assistant skills registry (design only) |
| SV-177 | AI Assistant | AI assistant for ITSM | Named only | ai-assistant Assistant for ITSM tab |
| SV-178 | AI Assistant | Conversational catalog request | Covered | ai-assistant (scripted keyword demo, labeled) |
| SV-179 | AI Assistant | AI voice agents | Named only | ai-assistant Voice agents tab |
| SV-180 | AI Assistant | Escalation step-up | Covered | ai-assistant (rule based simulator, labeled) |
| SV-181 | CMDB | CMDB workspace | Covered | cmdb |
| SV-182 | CMDB | Discovery integrations | Named only | cmdb Discovery tab |
| SV-183 | CMDB | Data acquisition and curation | Covered | cmdb |
| SV-184 | CMDB | Visualisation | Covered | cmdb |
| SV-185 | Asset Management | Asset estate workspace | Covered | assets estate workspace |
| SV-186 | Asset Management | Procurement | Covered | assets procurement |
| SV-187 | Asset Management | Contract management | Covered | assets contracts |
| SV-188 | Asset Management | Inventory management | Covered | assets inventory counts |
| SV-189 | Asset Management | Mobile | Covered | assets mobile handling flow |
| SV-190 | Asset Management | Cost Management | Covered | assets cost management |
| SV-191 | Platform Analytics | Performance Analytics | Covered | analytics performance indicators |
| SV-192 | Platform Analytics | Reporting | Covered | analytics reporting builder |
| SV-193 | Platform Analytics | Proactive insights | Covered | analytics (rule based threshold demo, labeled) |
| SV-194 | Platform Analytics | Process Mining | Covered | analytics (variants computed from labeled demo log) |
| SV-195 | Platform Analytics | User-experience analytics | Covered | analytics experience measures |
| SV-196 | Workflow Automation | Visual workflow builder | Covered | workflows visual builder canvas |
| SV-197 | Workflow Automation | Playbooks | Covered | workflows playbook board |
| SV-198 | Workflow Automation | Decision Intelligence | Covered | workflows (decision table demo, labeled) |
| SV-199 | Workflow Automation | Integrations | Covered | workflows integrations catalog (nothing connected) |
| SV-200 | Workflow Automation | Low-code application builder | Covered | workflows low-code form builder |
| SV-201 | Workflow Automation | AI governance console | Covered | workflows AI governance console (design only) |
| SV-202 | Mobile Access | For employees | Covered | mobile employee phone mock |
| SV-203 | Mobile Access | For fulfillers | Covered | mobile fulfiller phone mock |
| SV-204 | Mobile Access | Low-code mobile app building | Covered | mobile low-code builder mock |

## Honest limits

- No backend: state changes, approvals, notes, and form submissions affect only the open page and are lost on reload. Backend-needing actions are labeled buttons that explain themselves.
- AI-flavored subcapabilities (SV-122, SV-123, SV-125, SV-146, SV-164, SV-169, SV-172, SV-173, SV-177, SV-179) are named only. No model, voice channel, or agent is connected and no generated text, summary, or call is faked. Scripted and rule based demos (SV-147, SV-171, SV-178, SV-180, SV-193, SV-194, SV-198) are labeled on their pages and name the rule that fired.
- Discovery (SV-182) is named only: the CMDB list is hand-written demo data.
- Timers, calendars, health scores, and attainment percentages are static demo figures, except where a control recomputes locally (priority matrix, risk score, SLA warning threshold, conflict check, search/filter, editor preview).
- Mobile Access coverage (SV-202 to SV-204) is phone frame mocks and a builder preview. No native app, app store build, sign in, camera scan, or push notification exists.
- Integrations (SV-199) and assistant skills (SV-176) are configuration and governance design only. Nothing connects, executes, or stores a credential.
- Process mining (SV-194) counts variants from 12 hand-written demo cases in the page. No event log was imported and no mining engine ran.
- Charts are inline SVG or CSS bars over static demo figures. No chart library, CDN, or external asset is used anywhere in the set.

## Verification

Continuation cycle run over all 17 pages: inline-script syntax check (node --check, 17 of 17), link audit (0 broken, all 17 reachable from home, side nav links all 17 exactly once with the current page active, no disabled entries), vendor-branding scan (0 hits), standalone check (0 external references, no CDN), no em dashes, no duplicate ids, and jsdom interaction smoke tests (108 assertions: shell, nav collapse, tab switch, and backend toast on every page, plus targeted interactions on the six new pages). Headed visual review was not done in that run.
