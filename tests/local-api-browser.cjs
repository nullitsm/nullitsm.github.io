const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const origin = process.env.NULL_FRONTEND_ORIGIN || 'http://127.0.0.1:8124';
const signIn = origin + '/null-itsm-sign-in.html';
const requests = origin + '/null-itsm-requests.html';
const email = 'tech@example.test';
const org = '563deacc-4bcc-4ca7-8aa4-f6bc4028d46d';
const otherOrg = 'e4dcef09-1067-4f5d-8efb-163b1a91d257';
let browser;

before(async () => {
  browser = await chromium.launch(process.env.NULL_CHROMIUM
    ? { executablePath: process.env.NULL_CHROMIUM }
    : {});
});
after(async () => browser?.close());

const visible = (page, selector) => page.locator(selector).waitFor({ state: 'visible' });
const content = (page, selector, phrase) => page.waitForFunction(
  ([sel, expected]) => document.querySelector(sel)?.textContent?.includes(expected),
  [selector, phrase],
);
const clickSignIn = async (page, password) => {
  await visible(page, '#signin-btn');
  await page.locator('#username').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#signin-btn').click();
};

test('API sign-in, MFA and org selection; tenant-scoped list/create/refresh/logout', async () => {
  const page = await browser.newPage();
  const calls = [];
  const issues = [];
  page.on('pageerror', (error) => issues.push(error.message));
  let activeRefresh = 'fixture-refresh-0';
  let activeAccess;
  let count = 0;
  let allowEdit = true;
  const rows = [];
  const entries = [];
  const technicianId = '49b04522-5d3e-44a0-a014-fbd0786ed897';
  const access = () => ['header', Buffer.from(JSON.stringify({ org })).toString('base64url'), 'fixture'].join('.');
  const pair = () => {
    activeAccess = access();
    activeRefresh = 'fixture-refresh-' + count++;
    return { access_token: activeAccess, refresh_token: activeRefresh };
  };
  const headers = {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type, x-organization-id, x-request-id',
  };

  try {
    await page.route('**/api/v1/**', async (route) => {
      const request = route.request();
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      const path = new URL(request.url()).pathname;
      const reqHeaders = request.headers();
      const data = request.postDataJSON();
      const send = (status, json) => route.fulfill({ status, json, headers });
      calls.push(path);
      try {
        switch (path) {
          case '/api/v1/auth/login':
            assert.equal(data.email, email);
            if (data.password !== 'test-password-not-real') return send(401, { detail: 'Invalid' });
            return send(200, { status: 'mfa_required', mfa_token: 'test-challenge' });
          case '/api/v1/auth/mfa/challenge':
            assert.deepEqual(data, { mfa_token: 'test-challenge', code: '123456' });
            return send(200, {
              status: 'org_required', org_select_token: 'test-select',
              organizations: [{ id: otherOrg, name: 'Other' }, { id: org, name: 'Example' }],
            });
          case '/api/v1/auth/select-organization':
            assert.equal(reqHeaders.authorization, 'Bearer test-select');
            assert.deepEqual(data, { organization_id: org });
            return send(200, pair());
          case '/api/v1/auth/refresh':
            assert.equal(data.refresh_token, activeRefresh, 'refresh is rotated');
            return send(200, pair());
          case '/api/v1/auth/me':
          case '/api/v1/tickets':
          case '/api/v1/auth/logout':
          case '/api/v1/tickets/fixture-ticket':
          case '/api/v1/tickets/eligible-technicians':
          case '/api/v1/tickets/fixture-ticket/assign':
          case '/api/v1/tickets/fixture-ticket/timeline':
          case '/api/v1/tickets/fixture-ticket/comments':
            assert.equal(reqHeaders.authorization, 'Bearer ' + activeAccess);
            assert.equal(reqHeaders['x-organization-id'], org);
            if (path.endsWith('/me')) return send(200, {
              user_id: 'fixture', organization_id: org, organization_slug: 'example',
              email, permissions: ['tickets:read', 'tickets:create', 'tickets:comment', ...(allowEdit ? ['tickets:update', 'tickets:assign'] : [])],
            });
            if (path.endsWith('/logout')) {
              assert.equal(data.refresh_token, activeRefresh);
              activeRefresh = null;
              return send(200, { status: 'ok' });
            }
            if (path.endsWith('/eligible-technicians')) {
              assert.equal(new URL(request.url()).searchParams.get('ticket_id'), rows[0].id);
              return send(200, [{ user_id: technicianId, full_name: 'Eligible Technician' }]);
            }
            if (path.endsWith('/assign')) {
              assert.equal(request.method(), 'POST');
              assert.deepEqual(data, { user_id: technicianId, reason: 'Tier 2 triage' });
              rows[0].assignee_id = technicianId;
              rows[0].assignment_state = 'technician_assigned';
              entries.push({ kind: 'event', event_type: 'assigned', summary: { reason: data.reason }, created_at: '2026-12-05T01:04:00Z' });
              return send(200, rows[0]);
            }
            if (path.endsWith('/timeline')) return send(200, {
              ticket_id: rows[0].id,
              entries: entries.filter(e => allowEdit || e.summary.is_internal !== true),
            });
            if (path.endsWith('/comments')) {
              assert.equal(request.method(), 'POST');
              assert.equal(typeof data.is_internal, 'boolean');
              assert.ok(allowEdit || !data.is_internal);
              const saved = { ...data, ticket_id: rows[0].id, id: 'reply-' + entries.length };
              entries.push({ kind: 'comment', event_type: 'commented', summary: data, created_at: '2026-12-05T01:08:00Z' });
              return send(201, saved);
            }
            if (path.endsWith('/fixture-ticket')) {
              if (request.method() === 'GET') return send(200, rows[0]);
              if (data.priority === 'critical') return send(403, { detail: 'Denied' });
              assert.equal(request.method(), 'PATCH');
              assert.deepEqual(data, { status: 'resolved', priority: 'low' });
              Object.assign(rows[0], data);
              entries.push({ kind: 'event', event_type: 'resolved', summary: {}, created_at: '2026-12-05T01:02:00Z' });
              return send(200, rows[0]);
            }
            if (request.method() === 'GET') return send(200, rows);
            if (data.title === 'Denied') return send(403, { detail: 'Denied' });
            assert.equal(data.title, '<b>Test ticket</b>');
            assert.equal(data.priority, 'high');
            rows.push({ ...data, id: 'fixture-ticket', number: 'INC-000001', status: 'open', assignment_state: 'unassigned', created_at: '2026-12-05T01:00:00Z' });
            entries.push({ kind: 'event', event_type: 'created', summary: {}, created_at: '2026-12-05T01:00:00Z' });
            return send(201, rows[0]);
          default:
            throw new Error('Unexpected browser API path ' + path);
        }
      } catch (error) {
        issues.push(error.message);
        return send(500, { detail: 'Browser fixture assertion failed' });
      }
    });
    // Even an existing demo flag must not authenticate the API page.
    await page.addInitScript(() => sessionStorage.setItem('null-itsm-session', '{"user":"Demo-only"}'));
    await page.goto(signIn + '?api=1');
    await clickSignIn(page, 'wrong');
    await content(page, '#form-error', 'Invalid email or password.');
    await clickSignIn(page, 'test-password-not-real');
    await visible(page, '#mfa-code');
    await page.locator('#mfa-code').fill('123456');
    await page.locator('#signin-btn').click();
    await visible(page, '#organization');
    await page.locator('#organization').selectOption(org);
    await page.locator('#signin-btn').click();
    await page.waitForURL(requests + '?api=1');
    await content(page, '#api-identity', email);
    await content(page, '#api-request-body', 'No tickets are visible');
    assert.equal(await page.locator('#my-requests').isVisible(), false);
    assert.equal(await page.locator('#sidebar a[href="null-itsm-command-center.html"]').isVisible(), false);
    assert.equal(await page.locator('#userChip').isVisible(), false);
    const form = page.locator('#api-request-form');
    await form.locator('[name="title"]').fill('Denied');
    await form.locator('button').click();
    await content(page, '#api-create-status', 'does not have access');
    await form.locator('[name="title"]').fill('<b>Test ticket</b>');
    await form.locator('[name="priority"]').selectOption('high');
    await form.locator('[name="description"]').fill('<em>Detailed note</em>');
    await form.locator('button').click();
    await content(page, '#api-create-status', 'Created request INC-000001');
    await content(page, '#api-request-body', '<b>Test ticket</b>');
    assert.equal(await page.locator('#api-request-body b').count(), 0, 'ticket text is not parsed as HTML');
    const ticketButton = page.locator('#api-request-body').getByRole('button', { name: '<b>Test ticket</b>' });
    await ticketButton.click();
    await content(page, '#api-ticket-description', '<em>Detailed note</em>');
    assert.equal(await page.locator('#api-ticket-description em').count(), 0);
    const edit = page.locator('#api-ticket-edit');
    await edit.locator('[name="status"]').selectOption('resolved');
    await edit.locator('[name="priority"]').selectOption('low');
    await edit.getByRole('button', { name: 'Save changes' }).click();
    await content(page, '#api-ticket-save-status', 'Request updated.');
    await content(page, '#api-request-body', 'resolved');
    await content(page, '#api-ticket-activity-list', 'Resolved');
    await page.getByRole('button', { name: 'Assign technician', exact: true }).click();
    const assign = page.locator('#api-ticket-assign-form');
    await assign.locator('[name="technician"]').selectOption(technicianId);
    await assign.locator('[name="reason"]').fill('Tier 2 triage');
    await assign.getByRole('button', { name: 'Save assignment' }).click();
    await content(page, '#api-ticket-assignment-status', 'Assigned to Eligible Technician');
    await content(page, '#api-ticket-activity-list li:first-child', 'Technician assigned');
    await content(page, '#api-ticket-activity-list li:first-child', 'Tier 2 triage');
    const composer = page.locator('#api-ticket-comment-form');
    await composer.locator('textarea').fill('Reply from staff');
    await composer.getByRole('button', { name: 'Post reply', exact: true }).click();
    await content(page, '#api-ticket-comment-status', 'Reply posted.');
    await content(page, '#api-ticket-activity-list', 'Reply from staff');
    await composer.getByLabel('Visibility').selectOption('internal');
    await content(page, '#api-ticket-comment-help', 'The requester cannot see');
    await composer.locator('textarea').fill('<em>Staff text, not markup</em>');
    await composer.getByRole('button', { name: 'Post staff note', exact: true }).click();
    await content(page, '#api-ticket-comment-status', 'Staff-only note posted.');
    await content(page, '#api-ticket-activity-list .staff-note', '<em>Staff text, not markup</em>');
    assert.equal(await page.locator('#api-ticket-activity-list .staff-note em').count(), 0);

    await edit.locator('[name="priority"]').selectOption('critical');
    await edit.getByRole('button', { name: 'Save changes' }).click();
    await content(page, '#api-status', 'could not be updated');
    assert.equal(await page.locator('#api-ticket-detail').isVisible(), false);
    assert.equal(await page.locator('#api-ticket-description').textContent(), '');
    allowEdit = false;

    assert.equal(await page.evaluate((accessToken) => Object.values(sessionStorage).includes(accessToken), activeAccess), false);
    await page.reload();
    await content(page, '#api-request-body', 'INC-000001');
    await ticketButton.click();
    await content(page, '#api-ticket-facts', 'Resolved');
    assert.equal(await edit.isVisible(), false, 'viewer cannot edit a readable ticket');
    assert.equal(await page.locator('#api-ticket-show-assignment').isVisible(), false, 'viewer cannot assign a readable ticket');
    await content(page, '#api-ticket-activity-list', 'Technician assigned');
    await content(page, '#api-ticket-activity-list', 'Reply from staff');
    assert.equal(await page.locator('#api-ticket-activity-list .staff-note').count(), 0);
    assert.equal(await composer.getByLabel('Visibility').isVisible(), false);
    await composer.locator('textarea').fill('Reply from requester');
    await composer.getByRole('button', { name: 'Post reply', exact: true }).click();
    await content(page, '#api-ticket-activity-list', 'Reply from requester');
    await page.getByRole('button', { name: 'Close details' }).click();
    assert.equal(await ticketButton.evaluate(el => el === document.activeElement), true);
    await page.locator('#api-sign-out').click();
    await page.waitForURL(signIn + '?api=1');
    assert.equal(activeRefresh, null);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('null-itsm-refresh-token')), null);
    await page.goto(requests + '?api=1');
    await page.waitForURL(signIn + '?api=1');
    assert.deepEqual(issues, []);
    assert.ok(calls.filter((entry) => entry.endsWith('/refresh')).length >= 2);
  } finally {
    await page.close();
  }
});

test('API outage displays an error without creating a demo session', async () => {
  const page = await browser.newPage();
  try {
    await page.route('**/api/v1/**', (route) => route.abort());
    await page.goto(signIn + '?api=1');
    await clickSignIn(page, 'test-password-not-real');
    await content(page, '#form-error', 'Could not reach the local API');
    assert.equal(page.url(), signIn + '?api=1');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('null-itsm-session')), null);
  } finally {
    await page.close();
  }
});

test('default static demo sign-in retains its own session and destination', async () => {
  const page = await browser.newPage();
  let apiCalls = 0;
  try {
    await page.route('**/api/v1/**', (route) => { apiCalls++; return route.abort(); });
    await page.goto(signIn);
    await visible(page, '.demo-note');
    await clickSignIn(page, 'test-password-not-real');
    await page.waitForURL('**/null-itsm-command-center.html');
    assert.equal(apiCalls, 0);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('null-itsm-refresh-token')), null);
  } finally {
    await page.close();
  }
});

test('forced password change requires a fresh sign-in and does not mint a demo session', async () => {
  const page = await browser.newPage();
  const headers = {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type, x-organization-id, x-request-id',
  };
  let changePayload;
  try {
    await page.route('**/api/v1/**', (route) => {
      const request = route.request();
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (request.url().endsWith('/auth/login')) return route.fulfill({
        headers, status: 200, json: { status: 'password_change_required', password_change_token: 'fixture-change' },
      });
      changePayload = request.postDataJSON();
      return route.fulfill({ headers, status: 200, json: { status: 'ok' } });
    });
    await page.goto(signIn + '?api=1');
    await clickSignIn(page, 'temporary-password-for-test');
    await visible(page, '#new-password');
    await page.locator('#new-password').fill('replacement-password-for-test');
    await page.locator('#signin-btn').click();
    await content(page, '#api-signin-note', 'Password changed. Sign in again');
    assert.deepEqual(changePayload, { password_change_token: 'fixture-change', new_password: 'replacement-password-for-test' });
    await visible(page, '#password');
    assert.equal(page.url(), signIn + '?api=1');
    assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  } finally {
    await page.close();
  }
});
