
## Local API-backed Requests preview (development only)

The ordinary GitHub Pages entry point still opens the static demonstration.
To exercise the real sign-in and Requests flow against the adjacent
[`null-itsm-api` development backend](https://github.com/nullitsm/null-itsm-api/blob/main/docs/DEV_SETUP.md):

1. Run the API in development on `127.0.0.1:8000` with its PostgreSQL
   migrations applied. Use a local account that belongs to an organization.
   To exercise both Requests actions, grant ticket read visibility and
   `tickets:create` in that local organization.
2. From this frontend checkout, run
   `python3 -m http.server 8124 --bind 127.0.0.1`.
3. Open
   `http://127.0.0.1:8124/null-itsm-sign-in.html?api=1`.
   The API option only works over HTTP on loopback; the API request origin
   is fixed to the same loopback hostname on port 8000.

The preview handles password sign-in, authenticator codes, organization
selection, and the API's forced password change. It opens an authenticated
Requests screen, lists the first 100 tickets visible to the current account,
creates tickets when allowed, opens ticket details, and saves status and
priority changes for accounts with `tickets:update`. The ticket history uses
server-filtered events and comments. Assignment is available to authorized
accounts, using the API's current eligible technician list. The preview signs out
through the API. It never accepts
the demo session or displays demo metrics as API results. The Command Center,
Service Catalog and other demo modules are not part of this integration.
Organization provisioning, password-reset delivery, and MFA enrollment are
also out of scope for this preview. Do not deploy this local mode or enter
production credentials.

`js/null-api-client.js` is vendored from
`nullitsm/null-itsm-api` at
[`2d0bff54e031ebef7d6e9320122dd52f27c76065`](https://github.com/nullitsm/null-itsm-api/blob/2d0bff54e031ebef7d6e9320122dd52f27c76065/frontend/null-api-client.js).
This copy blocks HTTP redirects and limits API requests to 15 seconds.
The access token stays in memory; a rotating refresh token and organization
ID remain in this browser tab's session storage until sign-out or tab close.
That storage choice is for this integration preview, not a production
authentication decision.

### Browser contract tests

With the static server running, install Playwright in the test environment
and install its Chromium browser, then run
`node --test tests/local-api-browser.cjs`. Set `NULL_CHROMIUM` if using a
preinstalled Chromium executable. These browser tests intercept API calls
and run deterministic fixtures; they are not a substitute for tests against
the real FastAPI/PostgreSQL stack.

### Live browser smoke test

With a disposable PostgreSQL database, the local API and the static server
running as above, set `NULL_SMOKE_EMAIL` and `NULL_SMOKE_PASSWORD` in your
shell to a test-only account with ticket read/create permissions, and run:

```sh
node tests/local-api-live-smoke.cjs real
```

This creates a test ticket and checks persistence and real logout. It makes
requests only to loopback. Optionally set `NULL_SMOKE_OTHER_EMAIL` to a
second single-organization test user with the same test password to check
that it cannot see the ticket. To exercise MFA and organization choice, set
`NULL_SMOKE_TOTP` to the current code and `NULL_SMOKE_ORG` to the test
organization's display name. Use disposable local accounts only; do not
store credentials or authenticators in this repository. Run with `demo`
instead of `real` to check the separate demo entry point without an API.

## Editorial reference design

The design review keeps the existing NULL name and working flows, and
covers Sign-In, Command Center and the operations screens. Existing project
photography is reused where the reference's originals are unavailable.
The root entry point still opens sign-in.

To run the Command Center visual/interaction smoke against a local static
server listening on port 8127:

```sh
python3 -m http.server 8127 --bind 127.0.0.1
# From a second shell at the checkout root:
node --test tests/reference-command-center.cjs
```

The demo shows actual browser-preview counts and empty states, not the sample
numbers from the artwork. Service health, historical date range, and SLA
metrics remain unconnected in the Command Center demo.

### Local organization membership management

In API-backed Requests, accounts with `users:manage` can open Organization
Users. Remove revokes access in that organization and preserves the account
and history. The organization owner and last administrator remain protected.

For the focused PostgreSQL/API browser smoke, use a disposable organization
with a test administrator and a synthetic technician whose address ends
in `@example.com`. With loopback preview running, set `NULL_E2E_EMAIL`,
`NULL_E2E_PASSWORD`, and `NULL_SMOKE_MEMBER_EMAIL` and run
`node tests/local-members-live.cjs`. This test removes the synthetic member;
never run it against a real workspace.
