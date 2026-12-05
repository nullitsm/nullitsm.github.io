const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:8124';
const signIn = base + '/null-itsm-sign-in.html';
const requests = base + '/null-itsm-requests.html?api=1';
const executablePath = process.env.NULL_CHROMIUM;
const mode = process.argv[2] || 'demo';
const errors = [];
const requireVisible = (locator) => locator.waitFor({ state: 'visible', timeout: 10000 });

async function main() {
  const b = await chromium.launch(executablePath ? {executablePath} : {});
  async function isolatedContext() {
    const context = await b.newContext();
    await context.route('**/*', r => {
      const u = new URL(r.request().url());
      return ['127.0.0.1','localhost'].includes(u.hostname) ? r.continue() : r.abort();
    });
    return context;
  }
  try {
    const context = await isolatedContext();
    const p = await context.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(signIn + '?api=1');
    await requireVisible(p.locator('#username'));
    assert.equal(await p.locator('html').getAttribute('data-local-api'), 'enabled');
    await p.goto(requests);
    await p.waitForURL(signIn + '?api=1');
    console.log('PASS unauthenticated API Requests redirects to API sign-in');
    if (mode === 'demo') {
      await p.goto(signIn);
      assert.equal(await p.locator('html').getAttribute('data-local-api'), null);
      assert.equal(await p.locator('#username').getAttribute('type'), 'text');
      await p.locator('#username').fill('Demo Reviewer');
      await p.locator('#password').fill('demo-only');
      await p.locator('#signin-btn').click();
      await p.waitForURL(/null-itsm-command-center/);
      assert.ok(await p.evaluate(() => Boolean(sessionStorage.getItem('null-itsm-session'))));
      assert.equal(await p.evaluate(() => sessionStorage.getItem('null-itsm-refresh-token')), null);
      console.log('PASS existing demo sign-in still opens the Command Center without API tokens');
    } else {
      const email = process.env.NULL_SMOKE_EMAIL;
      const password = process.env.NULL_SMOKE_PASSWORD;
      assert.ok(email && password, 'Synthetic fixture environment required');
      await p.locator('#username').fill(email);
      await p.locator('#password').fill('intentionally-invalid');
      await p.locator('#signin-btn').click();
      await requireVisible(p.getByText('Invalid email or password.', {exact:true}));
      assert.equal(await p.evaluate(() => sessionStorage.getItem('null-itsm-session')), null);
      console.log('PASS invalid credential rejected without a demo session');
      await p.locator('#password').fill(password);
      await p.locator('#signin-btn').click();
      if (process.env.NULL_SMOKE_TOTP) {
        await requireVisible(p.locator('#mfa-code'));
        await p.locator('#mfa-code').fill(process.env.NULL_SMOKE_TOTP);
        await p.locator('#signin-btn').click();
        console.log('PASS browser used MFA challenge');
      }
      if (process.env.NULL_SMOKE_ORG) {
        await requireVisible(p.locator('#organization'));
        await p.locator('#organization').selectOption({label:process.env.NULL_SMOKE_ORG});
        await p.locator('#signin-btn').click();
        console.log('PASS browser selected an organization');
      }
      await p.waitForURL(requests);
      await requireVisible(p.locator('#api-request-form'));
      const title = 'Local verification ' + Date.now();
      await p.locator('#api-request-form [name="title"]').fill(title);
      await p.locator('#api-request-form [name="description"]').fill('Disposable local browser verification');
      const [created] = await Promise.all([
        p.waitForResponse(r => /\/api\/v1\/tickets$/.test(r.url()) && r.request().method() === 'POST'),
        p.locator('#api-request-form [type="submit"]').click(),
      ]);
      assert.equal(created.status(), 201);
      const id = (await created.json()).id;
      await requireVisible(p.locator('#api-request-body').getByText(title, {exact:true}));
      await p.reload();
      const ticketButton = p.locator('#api-request-body').getByRole('button', { name: title, exact: true });
      await requireVisible(ticketButton);
      const path = '/api/v1/tickets/' + id;
      const [details] = await Promise.all([
        p.waitForResponse(r => new URL(r.url()).pathname === path && r.request().method() === 'GET'),
        ticketButton.click(),
      ]);
      assert.equal(details.status(), 200);
      await requireVisible(p.locator('#api-ticket-description').getByText('Disposable local browser verification', {exact:true}));
      await p.getByRole('button', { name: 'Assign technician', exact: true }).click();
      const technician = p.locator('#api-ticket-technician');
      await requireVisible(technician);
      const eligibleId = await technician.locator('option').nth(1).getAttribute('value');
      assert.ok(eligibleId, 'Expected an eligible test account');
      await technician.selectOption(eligibleId);
      await p.locator('#api-ticket-assign-form [name="reason"]').fill('Local smoke triage');
      const [assigned] = await Promise.all([
        p.waitForResponse(r => new URL(r.url()).pathname === path + '/assign' && r.request().method() === 'POST'),
        p.getByRole('button', { name: 'Save assignment' }).click(),
      ]);
      assert.equal(assigned.status(), 200);
      assert.equal((await assigned.json()).assignee_id, eligibleId);
      await requireVisible(p.locator('#api-ticket-activity-list').getByText('Technician assigned', {exact:true}));
      await requireVisible(p.locator('#api-ticket-activity-list').getByText('Local smoke triage', {exact:true}));
      console.log('PASS real browser assigns an eligible technician and reads the recorded ticket event');
      await p.locator('#api-ticket-edit [name="status"]').selectOption('resolved');
      await p.locator('#api-ticket-edit [name="priority"]').selectOption('high');
      const [updated] = await Promise.all([
        p.waitForResponse(r => new URL(r.url()).pathname === path && r.request().method() === 'PATCH'),
        p.locator('#api-ticket-edit [type="submit"]').click(),
      ]);
      assert.equal(updated.status(), 200);
      const result = await updated.json();
      assert.equal(result.status, 'resolved');
      assert.equal(result.priority, 'high');
      await requireVisible(p.locator('#api-ticket-save-status').getByText('Request updated.', {exact:true}));
      await p.reload();
      await requireVisible(ticketButton);
      await ticketButton.click();
      await requireVisible(p.locator('#api-ticket-facts').getByText('Resolved', {exact:true}));
      await requireVisible(p.locator('#api-ticket-facts').getByText('High', {exact:true}));
      await requireVisible(p.locator('#api-ticket-facts').getByText('Assigned to technician', {exact:true}));
      await requireVisible(p.locator('#api-ticket-activity-list').getByText('Technician assigned', {exact:true}));
      console.log('PASS real browser opens ticket details and retains authorized status/priority after reload');
      if (!process.env.NULL_SMOKE_TOTP && !process.env.NULL_SMOKE_ORG) {
        const other = await isolatedContext();
        try {
          const page = await other.newPage();
          await page.goto(signIn + '?api=1');
          await page.locator('#username').fill(email);
          await page.locator('#password').fill(password);
          await page.locator('#signin-btn').click();
          await page.waitForURL(requests);
          await requireVisible(page.locator('#api-request-body').getByText(title, {exact:true}));
          console.log('PASS independent browser session reads persisted ticket through API');
        } finally { await other.close() }
      }
      const otherEmail = process.env.NULL_SMOKE_OTHER_EMAIL || process.env.NULL_E2E_OTHER_EMAIL;
      if (otherEmail) {
        const separateOrg = await isolatedContext();
        try {
          const q = await separateOrg.newPage();
          await q.goto(signIn + '?api=1');
          await q.locator('#username').fill(otherEmail);
          await q.locator('#password').fill(password);
          await q.locator('#signin-btn').click();
          await q.waitForURL(requests);
          await requireVisible(q.locator('#api-request-body tr').first());
          assert.equal(await q.locator('#api-request-body').getByText(title, {exact:true}).count(), 0);
          console.log('PASS another organization does not see the created ticket in Requests');
        } finally { await separateOrg.close() }
      }
      const oldRefresh = await p.evaluate(() => sessionStorage.getItem('null-itsm-refresh-token'));
      assert.ok(oldRefresh, 'Expected a refresh token while signed in');
      const [logout] = await Promise.all([
        p.waitForResponse(r => /\/api\/v1\/auth\/logout$/.test(r.url()) && r.request().method() === 'POST'),
        p.locator('#api-sign-out').click(),
      ]);
      assert.ok(logout.ok(), 'Backend logout did not return success');
      await p.waitForURL(signIn + '?api=1');
      await p.goto(requests);
      await p.waitForURL(signIn + '?api=1');
      assert.equal(await p.evaluate(() => sessionStorage.getItem('null-itsm-refresh-token')), null);
      const refreshStatus = await p.evaluate(async token => {
        const response = await fetch('http://127.0.0.1:8000/api/v1/auth/refresh', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({refresh_token: token}),
        });
        return response.status;
      }, oldRefresh);
      assert.equal(refreshStatus, 401);
      console.log('PASS logout revoked refresh token and blocked direct Requests navigation');
    }
    assert.deepEqual(errors, []);
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
