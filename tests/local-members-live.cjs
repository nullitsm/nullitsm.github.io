const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const staff = process.env.NULL_E2E_EMAIL;
const password = process.env.NULL_E2E_PASSWORD;
const testMember = process.env.NULL_SMOKE_MEMBER_EMAIL;
assert.ok(staff && password && testMember?.endsWith('@example.com'), 'Disposable local accounts only');
const origin = 'http://127.0.0.1:8124';
const members = origin + '/null-itsm-organization-users.html?api=1';

async function run() {
  const executablePath = process.env.NULL_CHROMIUM;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    const context = await browser.newContext();
    await context.route('**/*', route => ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
      ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await page.goto(origin + '/null-itsm-sign-in.html?api=1');
    await page.locator('#username').fill(staff);
    await page.locator('#password').fill(password);
    await page.locator('#signin-btn').click();
    await page.getByRole('link', { name: 'Organization Users', exact: true }).click();
    await page.waitForURL(members);
    const row = page.getByRole('row').filter({ hasText: testMember });
    await row.getByText('Service Desk Technician', { exact: true }).waitFor();
    await row.getByRole('button', { name: /Remove Synthetic Technician/ }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await row.getByRole('button', { name: /Remove Synthetic Technician/ }).click();
    const [response] = await Promise.all([
      page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/remove')),
      dialog.getByRole('button', { name: 'Remove access', exact: true }).click(),
    ]);
    assert.equal(response.status(), 200);
    assert.equal((await response.json()).membership_status, 'deactivated');
    await row.getByText('Already removed', { exact: true }).waitFor();
    await page.reload();
    await row.getByText('Already removed', { exact: true }).waitFor();
    assert.equal(await row.getByRole('button', { name: /Remove Synthetic Technician/ }).count(), 0);
    console.log('PASS real synthetic member removal confirms, deactivates, and persists on reload');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
