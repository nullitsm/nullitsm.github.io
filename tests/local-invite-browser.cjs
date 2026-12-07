const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { chromium } = require('playwright');

const origin = process.env.NULL_FRONTEND_ORIGIN || 'http://127.0.0.1:8124';
const apiOrigin = 'http://127.0.0.1:8000';
const invitePath = '/invite/accept/';
const email = 'technician@example.com';
const testPassword = 'Local-only-fixture-password';
let browser;

before(async () => {
  browser = await chromium.launch(process.env.NULL_CHROMIUM
    ? { executablePath: process.env.NULL_CHROMIUM } : {});
});
after(async () => browser?.close());

async function acceptFromForm(page) {
  await page.locator('#accept-card').waitFor({ state: 'visible' });
  await page.locator('#pw').fill(testPassword);
  await page.locator('#pw2').fill(testPassword);
  await page.locator('#accept-btn').click();
  await page.locator('#success-panel').waitFor({ state: 'visible' });
  assert.equal(new URL(page.url()).searchParams.has('token'), false);
  assert.equal(
    await page.locator('#go-cc').evaluate((el) => new URL(el.href).searchParams.get('api')),
    '1',
  );
  assert.equal(await page.locator('#pw').inputValue(), '');
}

if (process.env.NULL_INVITE_LIVE === '1') {
  test('generated dev invitation opens, accepts, and signs in with a real database', async () => {
    async function json(path, options, expected) {
      const response = await fetch(apiOrigin + path, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...options?.headers },
      });
      assert.equal(response.status, expected, path + ' returned an unexpected HTTP status');
      return response.json();
    }
    const suffix = randomUUID().slice(0, 8);
    const adminEmail = `invite-owner-${suffix}@example.com`;
    const techEmail = `invite-tech-${suffix}@example.com`;
    const registration = await json('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        org_name: 'Local invite smoke ' + suffix,
        org_email: adminEmail, admin_name: 'Local smoke owner',
        admin_email: adminEmail, password: testPassword,
      }),
    }, 201);
    const headers = { Authorization: 'Bearer ' + registration.access_token };
    const roles = await json('/api/v1/roles', { headers }, 200);
    const technician = roles.find((role) => role.name === 'Service Desk Technician');
    assert.ok(technician, 'Technician role must exist');
    const result = await json('/api/v1/organizations/' + registration.organization.id + '/invitations', {
      method: 'POST', headers,
      body: JSON.stringify({ email: techEmail, full_name: 'Local smoke technician', role_ids: [technician.id] }),
    }, 201);
    assert.equal(result.delivery.status, 'dev_recorded');
    assert.ok(result.accept_url, 'Local dev invite must return its accept URL');
    const link = new URL(result.accept_url);
    assert.equal(link.origin, origin);
    assert.equal(link.pathname, invitePath);
    const page = await browser.newPage();
    try {
      const route = await page.goto(link.href);
      assert.equal(route.status(), 200);
      await page.locator('#accept-card').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#lv-email').textContent(), techEmail);
      await acceptFromForm(page);
      await page.locator('#go-cc').click();
      await page.locator('#username').fill(techEmail);
      await page.locator('#password').fill(testPassword);
      await page.locator('#signin-btn').click();
      await page.waitForURL('**/null-itsm-requests.html?api=1');
      await page.waitForFunction((value) => document.getElementById('api-identity')?.textContent.includes(value), techEmail);
      await page.goto(link.href);
      await page.locator('#invalid-panel').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#accept-card').isVisible(), false);
    } finally {
      await page.close();
    }
  });
} else {
  test('invitation uses only the configured local API, not a URL parameter or demo session', async () => {
    const page = await browser.newPage();
    const calls = [];
    const headers = { 'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type, x-request-id, x-organization-id, authorization' };
    const token = 'synthetic-browser-invite';
    let submitted;
    try {
      await page.route('**/api/v1/**', (route) => {
        const url = new URL(route.request().url());
        const method = route.request().method();
        if (method === 'OPTIONS') return route.fulfill({ status: 204, headers });
        calls.push(url.origin);
        if (url.pathname.endsWith('/accept')) {
          submitted = route.request().postDataJSON();
          return route.fulfill({ status: 200, headers, json: { status: 'ok', organization_id: 'test-org' } });
        }
        return route.fulfill({ status: 200, headers, json: {
          status: 'pending', organization_name: 'Test Organization', full_name: 'Test Technician', email, roles: ['Technician'],
        } });
      });
      await page.goto(origin + invitePath + '?token=' + token + '&api=https%3A%2F%2Funtrusted.example');
      await acceptFromForm(page);
      assert.deepEqual(calls, [apiOrigin, apiOrigin]);
      assert.deepEqual(submitted, { token, full_name: 'Test Technician', password: testPassword });
      assert.equal(await page.evaluate(() => sessionStorage.getItem('null-itsm-session')), null);
    } finally {
      await page.close();
    }
  });

  test('an invitation that expires while the form is open clears the token and passwords', async () => {
    const page = await browser.newPage();
    const headers = { 'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type, x-request-id, x-organization-id, authorization' };
    let submitted = 0;
    try {
      await page.route('**/api/v1/auth/invitations/**', (route) => {
        const method = route.request().method();
        if (method === 'OPTIONS') return route.fulfill({status:204, headers});
        if (method === 'POST') {
          submitted += 1;
          return route.fulfill({status:400, headers, json:{detail:'Invalid or expired invitation'}});
        }
        return route.fulfill({status:200,headers,json:{
          status:'pending', organization_name:'Synthetic organization',
          full_name:'Example technician', email, roles:['Technician'],
        }});
      });
      await page.goto(origin + invitePath + '?token=fixture-pending-then-expired');
      await page.locator('#pw').fill(testPassword);
      await page.locator('#pw2').fill(testPassword);
      await page.locator('#accept-btn').click();
      await page.locator('#invalid-panel').waitFor({state:'visible'});
      assert.match(await page.locator('#invalid-text').innerText(), /new invitation/);
      assert.equal(new URL(page.url()).searchParams.has('token'), false);
      assert.equal(await page.locator('#pw').inputValue(), '');
      assert.equal(await page.locator('#pw2').inputValue(), '');
      assert.equal(await page.locator('#success-panel').isVisible(), false);
      assert.equal(await page.locator('#accept-card').isVisible(), false);
      assert.equal(await page.evaluate(() => sessionStorage.getItem('null-itsm-session')), null);
      assert.equal(submitted, 1);
    } finally {
      await page.close();
    }
  });

  for (const [label, response, expected] of [
    ['unknown or expired invite', { json: { detail: 'Invitation not found' } }, '#invalid-panel'],
    ['wrong API deployment route', { body: 'Not found' }, '#api-notice'],
  ]) {
    test('invitation explains ' + label + ' separately', async () => {
      const page = await browser.newPage();
      try {
        await page.route('**/api/v1/auth/invitations/**', (route) => route.fulfill({
          status: 404, headers: { 'access-control-allow-origin': origin, 'access-control-allow-headers': '*' }, ...response,
        }));
        await page.goto(origin + invitePath + '?token=synthetic-browser-invite');
        await page.locator(expected).waitFor({ state: 'visible' });
        assert.equal(await page.locator('#accept-card').isVisible(), false);
      } finally {
        await page.close();
      }
    });
  }
}
