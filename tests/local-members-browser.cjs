const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const origin = process.env.NULL_FRONTEND_ORIGIN || 'http://127.0.0.1:8124';
const pagePath = '/null-itsm-organization-users.html';
const org = '563deacc-4bcc-4ca7-8aa4-f6bc4028d46d';
const identity = 'member-manager';
const people = [
  { user_id: 'org-owner', email: 'owner@example.test', full_name: 'Protected Owner', status: 'active', is_owner: true },
  { user_id: 'tech-target', email: 'tech@example.test', full_name: 'Example Technician', status: 'active', is_owner: false },
  { user_id: 'old-member', email: 'old@example.test', full_name: 'Former Technician', status: 'deactivated', is_owner: false },
  { user_id: identity, email: 'admin@example.test', full_name: 'Acting Manager', status: 'active', is_owner: false },
];
const access = ['header', Buffer.from(JSON.stringify({ org })).toString('base64url'), 'fixture'].join('.');
let browser;

before(async () => {
  browser = await chromium.launch(process.env.NULL_CHROMIUM ? { executablePath: process.env.NULL_CHROMIUM } : {});
});
after(async () => browser?.close());

async function simulatedSession({ permission = true, refuseLastAdmin = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(4500);
  const calls = [];
  const problems = [];
  const members = structuredClone(people);
  const memberPath = '/api/v1/organizations/' + org + '/members';
  const headers = {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'authorization,content-type,x-organization-id,x-request-id',
  };
  page.on('pageerror', (error) => problems.push(error.message));
  await page.addInitScript((tenant) => { sessionStorage.setItem('null-itsm-refresh-token', 'test-refresh'); sessionStorage.setItem('null-itsm-org-id', tenant); }, org);
  await page.route('**/*', async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.origin === origin) return route.continue();
    if (!['127.0.0.1', 'localhost'].includes(u.hostname) || u.port !== '8000' || !u.pathname.startsWith('/api/v1/')) {
      return route.abort();
    }
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const data = req.postDataJSON();
    const send = (status, json) => route.fulfill({ status, json, headers });
    calls.push([req.method(), u.pathname, data]);
    try {
      if (u.pathname === '/api/v1/auth/refresh') {
        assert.equal(data.refresh_token, 'test-refresh');
        return send(200, { access_token: access, refresh_token: 'test-refresh' });
      }
      assert.equal(req.headers().authorization, 'Bearer ' + access);
      assert.equal(req.headers()['x-organization-id'], org);
      if (u.pathname === '/api/v1/auth/me') return send(200, {
        user_id: identity, organization_id: org, email: 'admin@example.test',
        permissions: permission ? ['users:manage'] : ['tickets:read'],
      });
      if (u.pathname === memberPath && req.method() === 'GET') {
        assert.equal(permission, true);
        return send(200, members);
      }
      if (u.pathname === '/api/v1/users' && req.method() === 'GET') return send(200, [
        { id: 'tech-target', roles: ['Technician'] },
        { id: identity, roles: ['Organization Administrator'] },
      ]);
      if (u.pathname === memberPath + '/' + identity + '/remove' && refuseLastAdmin) {
        return send(400, { detail: 'Cannot remove the last Organization Administrator' });
      }
      if (u.pathname === memberPath + '/tech-target/remove' && req.method() === 'POST') {
        assert.deepEqual(data, { reason: 'Offboarding confirmed' });
        const member = members.find((p) => p.user_id === 'tech-target');
        member.status = 'deactivated';
        return send(200, { user_id: member.user_id, membership_status: member.status,
          tickets_created: [{ ticket_id: 'sample-recovery', number: 'INC-000123', asset_tag: 'Test-asset' }] });
      }
      throw new Error('Unexpected API request ' + u.pathname);
    } catch (error) {
      problems.push(error.message);
      return send(500, { detail: 'Fixture assertion failed' });
    }
  });

  await page.goto(origin + pagePath + '?api=1');
  return { page, calls, problems };
}

test('authorized member removal is organization-scoped, confirmed, and rendered from the server', async () => {
  const { page, calls, problems } = await simulatedSession();
  try {
    const tech = page.getByRole('row', { name: /Example Technician/ });
    await tech.waitFor();
    assert.match(await tech.innerText(), /Technician.*Active/s);
    assert.match(await page.getByRole('row', { name: /Protected Owner/ }).innerText(), /Owner protected/);
    assert.match(await page.getByRole('row', { name: /Former Technician/ }).innerText(), /Already removed/);
    assert.equal(await page.getByRole('button', { name: 'Remove Protected Owner' }).count(), 0);
    await page.getByRole('button', { name: 'Remove Example Technician' }).click();
    await page.getByRole('dialog').waitFor();
    assert.equal(calls.filter(([method, url]) => method === 'POST' && url.endsWith('/remove')).length, 0);
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal(calls.filter(([method, url]) => method === 'POST' && url.endsWith('/remove')).length, 0);

    await page.getByRole('button', { name: 'Remove Example Technician' }).click();
    await page.getByLabel('Reason (optional)').fill('Offboarding confirmed');
    await page.getByRole('button', { name: 'Remove access' }).click();
    await page.getByText('Example Technician was removed from this organization. Recovery tickets created: 1.').waitFor();
    assert.match(await tech.innerText(), /Removed.*Already removed/s);
    assert.equal(calls.filter(([method, url]) => method === 'POST' && url.endsWith('/remove')).length, 1);
    await page.reload();
    await page.getByRole('row', { name: /Example Technician/ }).getByText('Already removed').waitFor();
    assert.deepEqual(problems, []);
  } finally { await page.close(); }
});

test('last-administrator refusal shows the server guardrail without removing or changing the member', async () => {
  const { page, calls, problems } = await simulatedSession({ refuseLastAdmin: true });
  try {
    await page.getByRole('button', { name: 'Remove Acting Manager' }).click();
    await page.getByText(/This is your account and you will be signed out/).waitFor();
    await page.getByRole('button', { name: 'Remove access' }).click();
    await page.getByRole('alert').getByText('Cannot remove the last Organization Administrator').waitFor();
    assert.equal(calls.filter(([method, url]) => method === 'POST' && url.endsWith('/remove')).length, 1);
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert.match(await page.getByRole('row', { name: /Acting Manager/ }).innerText(), /Active/);
    assert.deepEqual(problems, []);
  } finally { await page.close(); }
});

test('a user without users:manage never loads or mutates the organization roster', async () => {
  const { page, calls, problems } = await simulatedSession({ permission: false });
  try {
    await page.getByText('You do not have permission to manage organization memberships.').waitFor();
    assert.equal(await page.getByRole('button', { name: /^Remove/ }).count(), 0);
    assert.equal(calls.some(([, path]) => /\/members(?:\/|$)/.test(path)), false);
    assert.deepEqual(problems, []);
  } finally { await page.close(); }
});

test('unsigned API mode rejects a demo session and redirects to API sign-in', async () => {
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => sessionStorage.setItem('null-itsm-session', '{"user":"Example Demo"}'));
    await page.goto(origin + pagePath + '?api=1');
    await page.waitForURL('**/null-itsm-sign-in.html?api=1');
  } finally { await page.close(); }
});
