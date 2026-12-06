const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { NULL_E2E_EMAIL: adminEmail, NULL_E2E_PASSWORD: password, NULL_CHROMIUM } = process.env;
assert.ok(adminEmail?.endsWith('@example.com') && password, 'Disposable local accounts only');
const site = 'http://127.0.0.1:8124';
const api = 'http://127.0.0.1:8000/api/v1';
const signIn = site + '/null-itsm-sign-in.html?api=1';
const requests = site + '/null-itsm-requests.html?api=1';
const dashboard = site + '/null-itsm-command-center.html?api=1';
const techEmail = 'workflow-technician@example.com';
const techName = 'Synthetic Workflow Technician';
const title = 'Disposable technician onboarding ticket';

async function run() {
  const browser = await chromium.launch(NULL_CHROMIUM ? { executablePath: NULL_CHROMIUM } : {});
  const errors = [];
  try {
    async function newPage() {
      const ctx = await browser.newContext();
      await ctx.route('**/*', route => ['http://127.0.0.1:8000', site].includes(new URL(route.request().url()).origin)
        ? route.continue() : route.abort());
      const page = await ctx.newPage();
      page.setDefaultTimeout(12000);
      page.on('pageerror', e => errors.push(e.message));
      return page;
    }
    async function loginPage(page, email) {
      await page.waitForURL(signIn);
      await page.locator('#username').fill(email);
      await page.locator('#password').fill(password);
      await page.locator('#signin-btn').click();
      await page.waitForURL(requests);
      await page.locator('#api-list-panel').waitFor();
    }
    async function loginApi(page, email) {
      const result = await page.request.post(api + '/auth/login', { data: { email, password } });
      assert.equal(result.status(), 200);
      const auth = await result.json();
      assert.equal(auth.status, 'ok');
      return { Authorization: 'Bearer ' + auth.access_token };
    }

    const admin = await newPage();
    const tech = await newPage();
    await admin.goto(signIn);
    await loginPage(admin, adminEmail);
    const headers = await loginApi(admin, adminEmail);
    const me = await admin.request.get(api + '/auth/me', { headers });
    assert.equal(me.status(), 200);
    const { organization_id: org } = await me.json();
    const roles = await admin.request.get(api + '/roles', { headers });
    assert.equal(roles.status(), 200);
    const role = (await roles.json()).find(r => r.name === 'Service Desk Technician');
    assert.ok(role, 'fixture must use the actual technician role');
    const invite = await admin.request.post(api + '/organizations/' + org + '/invitations', {
      headers, data: { email: techEmail, full_name: techName, role_ids: [role.id] },
    });
    assert.equal(invite.status(), 201);
    const link = new URL((await invite.json()).accept_url);
    assert.ok(link.origin === site && link.pathname === '/invite/accept/' && link.searchParams.has('token'),
      'Expected a canonical disposable loopback link');
    // Do not include invitation URLs or credentials in assertion output.
    await tech.goto(link.href).catch(() => { throw new Error('Generated local invite page could not be opened'); });
    await tech.locator('#accept-card').waitFor();
    assert.equal(await tech.locator('#lv-email').textContent(), techEmail);
    await tech.locator('#pw').fill(password);
    await tech.locator('#pw2').fill(password);
    await tech.locator('#accept-btn').click();
    await tech.locator('#success-panel').waitFor();
    assert.equal(new URL(tech.url()).searchParams.has('token'), false);
    await tech.locator('#skip-mfa').click();
    await loginPage(tech, techEmail);
    const techHeaders = await loginApi(tech, techEmail);
    const techMe = await tech.request.get(api + '/auth/me', { headers: techHeaders });
    assert.equal(techMe.status(), 200);
    const { user_id: techId, organization_id: techOrg } = await techMe.json();
    assert.equal(techOrg, org);
    console.log('PASS generated invitation, browser acceptance and technician sign-in');

    await admin.locator('#api-request-form [name=title]').fill(title);
    const [created] = await Promise.all([
      admin.waitForResponse(r => r.url() === api + '/tickets' && r.request().method() === 'POST'),
      admin.getByRole('button', { name: 'Create request', exact: true }).click(),
    ]);
    assert.equal(created.status(), 201);
    const { id: ticket } = await created.json();
    await admin.getByRole('button', { name: 'Open queue', exact: true }).click();
    const queue = admin.locator('#api-queue-body');
    const row = queue.getByRole('row').filter({ hasText: title });
    await row.getByRole('button', { name: title, exact: true }).click();
    await admin.getByRole('button', { name: 'Assign technician', exact: true }).click();
    await admin.locator('#api-ticket-technician').selectOption(techId);
    await admin.locator('#api-ticket-assign-form [name=reason]').fill('Disposable onboarding triage');
    const [assignment] = await Promise.all([
      admin.waitForResponse(r => r.url() === api + '/tickets/' + ticket + '/assign' && r.request().method() === 'POST'),
      admin.getByRole('button', { name: 'Save assignment', exact: true }).click(),
    ]);
    assert.equal(assignment.status(), 200);
    await row.waitFor({ state: 'hidden' });
    await tech.locator('[data-api-home]').click();
    await tech.waitForURL(dashboard);
    await tech.locator('#assigned-body').getByText(title, { exact: true }).waitFor();
    await tech.reload();
    await tech.locator('#assigned-body').getByText(title, { exact: true }).waitFor();
    console.log('PASS assignment leaves the queue and persists on the technician dashboard');

    await admin.getByRole('link', { name: 'Organization Users', exact: true }).click();
    const member = admin.getByRole('row').filter({ hasText: techEmail });
    await member.getByRole('button', { name: 'Remove ' + techName, exact: true }).click();
    const [removal] = await Promise.all([
      admin.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/members/' + techId + '/remove')),
      admin.getByRole('dialog').getByRole('button', { name: 'Remove access', exact: true }).click(),
    ]);
    assert.equal(removal.status(), 200);
    assert.equal((await removal.json()).membership_status, 'deactivated');
    await member.getByText('Already removed', { exact: true }).waitFor();
    await admin.reload();
    await member.getByText('Already removed', { exact: true }).waitFor();
    for (const path of ['/dashboards/me', '/tickets/' + ticket]) {
      const denied = await tech.request.get(api + path, { headers: techHeaders });
      assert.ok([401, 403].includes(denied.status()), 'Removed session must not retain access to ' + path);
    }
    await tech.reload();
    await tech.waitForURL(signIn);
    assert.equal(await tech.getByText(title, { exact: true }).count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS removal persists; previously signed-in technician loses access in API and browser');
  } finally {
    await browser.close();
  }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
