const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { NULL_E2E_EMAIL, NULL_E2E_OTHER_EMAIL, NULL_SMOKE_REQUESTER_EMAIL, NULL_E2E_PASSWORD, NULL_CHROMIUM } = process.env;
assert.ok(NULL_E2E_EMAIL && NULL_E2E_OTHER_EMAIL && NULL_SMOKE_REQUESTER_EMAIL && NULL_E2E_PASSWORD,
  'Use the disposable local test fixture');
const site = 'http://127.0.0.1:8124';
const api = 'http://127.0.0.1:8000/api/v1';
const visible = locator => locator.waitFor({ state: 'visible', timeout: 12000 });
async function main() {
  const browser = await chromium.launch(NULL_CHROMIUM ? { executablePath: NULL_CHROMIUM } : {});
  try {
    const signIn = async email => {
      const context = await browser.newContext();
      await context.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
      const page = await context.newPage();
      let sawQueue = false;
      page.on('request', r => { if (new URL(r.url()).pathname === '/api/v1/tickets/queue') sawQueue = true; });
      await page.goto(site + '/null-itsm-sign-in.html?api=1');
      await page.locator('#username').fill(email);
      await page.locator('#password').fill(NULL_E2E_PASSWORD);
      await page.locator('#signin-btn').click();
      await page.waitForURL(site + '/null-itsm-requests.html?api=1');
      await visible(page.locator('#api-list-panel'));
      return { page, sawQueue: () => sawQueue };
    };
    const operator = await signIn(NULL_E2E_EMAIL);
    assert.equal(operator.sawQueue(), false, 'queue must load only when opened');
    const session = await operator.page.request.post(api + '/auth/login', { data: { email: NULL_E2E_EMAIL, password: NULL_E2E_PASSWORD } });
    assert.equal(session.status(), 200);
    const headers = { Authorization: 'Bearer ' + (await session.json()).access_token };
    const policy = await operator.page.request.post(api + '/sla/policies', { headers, data: {
      name: 'Disposable queue SLA', description: '', applies_to: { categories: ['General'], priorities: [] },
      response_minutes: { medium: 60 }, resolution_minutes: { medium: 480 }, is_default: false, is_active: true,
    } });
    assert.equal(policy.status(), 201);
    const title = 'Disposable queue ticket ' + Date.now();
    await operator.page.locator('#api-request-form [name=title]').fill(title);
    const [created] = await Promise.all([
      operator.page.waitForResponse(r => r.url() === api + '/tickets' && r.request().method() === 'POST'),
      operator.page.getByRole('button', { name: 'Create request', exact: true }).click(),
    ]);
    assert.equal(created.status(), 201);
    const record = await created.json();
    assert.ok(record.first_response_due_at && record.resolution_due_at);
    const queue = operator.page.locator('#api-queue-body');
    await operator.page.getByRole('button', { name: 'Open queue', exact: true }).click();
    const row = queue.getByRole('row').filter({ hasText: title });
    await visible(row);
    assert.match(await row.innerText(), /Response due/);
    await row.getByRole('button', { name: title, exact: true }).click();
    await visible(operator.page.locator('#api-ticket-facts').getByText('First response due', { exact: true }));
    await visible(operator.page.locator('#api-ticket-facts').getByText('Resolution due', { exact: true }));
    const other = await signIn(NULL_E2E_OTHER_EMAIL);
    await other.page.getByRole('button', { name: 'Open queue', exact: true }).click();
    await visible(other.page.locator('#api-queue-body').getByText('There are no unassigned requests.'));
    assert.equal(await other.page.getByText(title, { exact: true }).count(), 0);
    const requester = await signIn(NULL_SMOKE_REQUESTER_EMAIL);
    assert.equal(await requester.page.locator('#api-queue-panel').isVisible(), false);
    assert.equal(requester.sawQueue(), false);
    await operator.page.getByRole('button', { name: 'Assign technician', exact: true }).click();
    const select = operator.page.locator('#api-ticket-technician');
    await visible(select);
    const technician = await select.locator('option').nth(1).getAttribute('value');
    assert.ok(technician);
    await select.selectOption(technician);
    await operator.page.locator('#api-ticket-assign-form [name=reason]').fill('Disposable queue triage');
    await operator.page.getByRole('button', { name: 'Save assignment', exact: true }).click();
    await visible(queue.getByText('There are no unassigned requests.'));
    await visible(operator.page.locator('#api-request-body').getByText(title, { exact: true }));
    await operator.page.reload();
    await operator.page.getByRole('button', { name: 'Open queue', exact: true }).click();
    await visible(queue.getByText('There are no unassigned requests.'));
    console.log('PASS queue access, org isolation, persisted SLA dates, and assignment removing the request from the queue.');
  } finally { await browser.close(); }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
