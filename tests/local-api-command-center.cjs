const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { NULL_E2E_EMAIL, NULL_E2E_OTHER_EMAIL, NULL_SMOKE_REQUESTER_EMAIL, NULL_E2E_PASSWORD, NULL_CHROMIUM } = process.env;
assert.ok(NULL_E2E_EMAIL && NULL_E2E_OTHER_EMAIL && NULL_SMOKE_REQUESTER_EMAIL && NULL_E2E_PASSWORD,
  'Use the disposable local test fixture');
const site = 'http://127.0.0.1:8124';
const api = 'http://127.0.0.1:8000/api/v1';
const signInUrl = site + '/null-itsm-sign-in.html?api=1';
const requestsUrl = site + '/null-itsm-requests.html?api=1';
const dashboardUrl = site + '/null-itsm-command-center.html?api=1';
const visible = locator => locator.waitFor({ state: 'visible', timeout: 12000 });
const loaded = page => visible(page.getByText('Organization data loaded. Metrics reflect what your account can access.', { exact: true }));

async function main() {
  const browser = await chromium.launch(NULL_CHROMIUM ? { executablePath: NULL_CHROMIUM } : {});
  try {
    async function newPage(options) {
      const context = await browser.newContext(options);
      await context.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      return { page, errors };
    }
    async function signIn(email, options) {
      const result = await newPage(options);
      const { page } = result;
      await page.goto(signInUrl);
      await page.locator('#username').fill(email);
      await page.locator('#password').fill(NULL_E2E_PASSWORD);
      await page.locator('#signin-btn').click();
      await page.waitForURL(requestsUrl);
      await visible(page.locator('#api-list-panel'));
      return result;
    }
    const guest = await newPage();
    await guest.page.goto(dashboardUrl);
    await guest.page.waitForURL(signInUrl);
    const operator = await signIn(NULL_E2E_EMAIL);
    const session = await operator.page.request.post(api + '/auth/login', {
      data: { email: NULL_E2E_EMAIL, password: NULL_E2E_PASSWORD },
    });
    assert.equal(session.status(), 200);
    const headers = { Authorization: 'Bearer ' + (await session.json()).access_token };
    const me = await operator.page.request.get(api + '/auth/me', { headers });
    assert.equal(me.status(), 200);
    const { user_id: userId } = await me.json();
    const title = 'Disposable dashboard assignment <b>literal</b>';
    async function create(title, priority) {
      const result = await operator.page.request.post(api + '/tickets', {
        headers, data: { title, description: 'Disposable dashboard fixture', category: 'General', priority },
      });
      assert.equal(result.status(), 201);
      return result.json();
    }
    const assigned = await create(title, 'high');
    await create('Disposable dashboard unassigned', 'medium');
    const assign = await operator.page.request.post(api + '/tickets/' + assigned.id + '/assign', {
      headers, data: { user_id: userId, reason: 'Disposable test assignment' },
    });
    assert.equal(assign.status(), 200, await assign.text());
    await operator.page.locator('[data-api-home]').click();
    await operator.page.waitForURL(dashboardUrl);
    await loaded(operator.page);
    assert.equal(await operator.page.locator('#kpi-open').textContent(), '2');
    assert.equal(await operator.page.locator('#kpi-resolved').textContent(), '0');
    assert.equal(await operator.page.locator('#assigned-count').textContent(), '1');
    await visible(operator.page.locator('#assigned-body').getByText(title, { exact: true }));
    assert.match(await operator.page.locator('#cc-category-legend').innerText(), /High\s+1/);
    await visible(operator.page.getByText('1 unassigned · 0 with a recorded SLA breach', { exact: true }));
    assert.equal(await operator.page.getByRole('button', { name: 'Propose a Change' }).count(), 0);
    await operator.page.getByRole('link', { name: 'Open Requests' }).click();
    await operator.page.waitForURL(requestsUrl);
    await visible(operator.page.locator('#api-list-panel'));

    const other = await signIn(NULL_E2E_OTHER_EMAIL);
    await other.page.locator('[data-api-home]').click();
    await loaded(other.page);
    assert.equal(await other.page.locator('#kpi-open').textContent(), '0');
    assert.equal(await other.page.locator('#assigned-count').textContent(), '0');
    assert.equal(await other.page.getByText(title, { exact: true }).count(), 0);

    const requester = await signIn(NULL_SMOKE_REQUESTER_EMAIL, { viewport: { width: 390, height: 844 } });
    await requester.page.goto(dashboardUrl);
    await loaded(requester.page);
    await visible(requester.page.getByText('Queue totals are not available for this view.', { exact: true }));
    assert.equal(await requester.page.getByText('Organization open tickets', { exact: true }).count(), 0);
    assert.equal(await requester.page.getByText(title, { exact: true }).count(), 0);
    assert.ok(await requester.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const menu = requester.page.getByRole('button', { name: 'Toggle navigation' });
    await menu.click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await requester.page.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');

    await other.page.route('**/api/v1/dashboards/me', route => route.fulfill({
      json: { organization_id: 'incorrect-context', user_id: userId, widgets: [{ key: 'org_overview', data: { open: 987 } }] },
    }));
    await other.page.reload();
    await visible(other.page.getByText('Could not load organization data. Reload to try again.', { exact: true }));
    assert.equal(await other.page.locator('#kpi-open').textContent(), '—');

    await requester.page.locator('#userChip').click();
    await requester.page.getByRole('button', { name: 'Sign out' }).click();
    await requester.page.waitForURL(signInUrl);
    await requester.page.goto(dashboardUrl);
    await requester.page.waitForURL(signInUrl);

    const demo = await newPage();
    const demoCalls = [];
    demo.page.on('request', request => { if (request.url().startsWith(api)) demoCalls.push(request.url()); });
    await demo.page.addInitScript(() => sessionStorage.setItem('null-itsm-session', JSON.stringify({ user: 'Demo fixture' })));
    await demo.page.goto(dashboardUrl.replace('?api=1', ''));
    await visible(demo.page.getByRole('heading', { name: 'Ticket Volume', exact: true }));
    await visible(demo.page.getByRole('button', { name: 'Propose a Change' }));
    assert.equal(demoCalls.length, 0);

    for (const item of [guest, operator, other, requester, demo]) assert.deepEqual(item.errors, []);
    console.log('PASS browser: scoped live counts/rows, two organizations, requester permissions, mobile navigation, invalid response context, logout, and isolated static demo.');
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
