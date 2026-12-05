const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = 'http://127.0.0.1:8124';
const password = process.env.NULL_E2E_PASSWORD;
const staffEmail = process.env.NULL_E2E_EMAIL;
const requesterEmail = process.env.NULL_SMOKE_REQUESTER_EMAIL;
assert.ok(password && staffEmail && requesterEmail, 'Use disposable local staff and requester accounts');

async function run() {
  const executablePath = process.env.NULL_CHROMIUM;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const waitVisible = locator => locator.waitFor({ state: 'visible', timeout: 12000 });
  try {
    const signIn = async email => {
      const context = await browser.newContext();
      await context.route('**/*', (route) => ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
        ? route.continue() : route.abort());
      const page = await context.newPage();
      await page.goto(base + '/null-itsm-sign-in.html?api=1');
      await waitVisible(page.locator('#signin-btn'));
      await page.locator('#username').fill(email);
      await page.locator('#password').fill(password);
      await page.locator('#signin-btn').click();
      await page.waitForURL(base + '/null-itsm-requests.html?api=1', { timeout: 12000 });
      return page;
    };
    const open = async (page, title, id) => {
      const historyPath = '/api/v1/tickets/' + id + '/timeline';
      const [history] = await Promise.all([
        page.waitForResponse(r => new URL(r.url()).pathname === historyPath && r.request().method() === 'GET'),
        page.locator('#api-request-body').getByRole('button', { name: title, exact: true }).click(),
      ]);
      assert.equal(history.status(), 200);
      return (await history.json()).entries;
    };
    const post = async (page, id, message, internal) => {
      const form = page.locator('#api-ticket-comment-form');
      await waitVisible(form);
      if (internal) await form.getByLabel('Visibility').selectOption('internal');
      await form.getByLabel('Message').fill(message);
      const [saved] = await Promise.all([
        page.waitForResponse(r => new URL(r.url()).pathname === '/api/v1/tickets/' + id + '/comments'
          && r.request().method() === 'POST'),
        form.getByRole('button', { name: internal ? 'Post staff note' : 'Post reply', exact: true }).click(),
      ]);
      assert.equal(saved.status(), 201);
      const reply = await saved.json();
      assert.equal(reply.is_internal, internal);
      await waitVisible(page.locator('#api-ticket-activity-list').getByText(message, { exact: true }));
      return reply.id;
    };
    const requester = await signIn(requesterEmail);
    const title = 'Disposable browser privacy check ' + Date.now();
    await requester.locator('#api-request-form [name=title]').fill(title);
    const [created] = await Promise.all([
      requester.waitForResponse(r => r.url().endsWith('/api/v1/tickets') && r.request().method() === 'POST'),
      requester.getByRole('button', { name: 'Create request', exact: true }).click(),
    ]);
    assert.equal(created.status(), 201);
    const { id } = await created.json();
    const staff = await signIn(staffEmail);
    await open(staff, title, id);
    const staffReplyId = await post(staff, id, 'Public staff reply', false);
    const noteId = await post(staff, id, 'Private staff note', true);
    const requesterHistory = await open(requester, title, id);
    assert.equal(requesterHistory.filter(e => e.kind === 'comment').length, 1);
    assert.equal(requesterHistory.find(e => e.kind === 'comment').id, staffReplyId);
    assert.ok(!requesterHistory.some(e => e.id === noteId || e.summary?.is_internal || e.summary?.comment_id === noteId));
    await waitVisible(requester.locator('#api-ticket-activity-list').getByText('Public staff reply', { exact: true }));
    assert.equal(await requester.getByText('Private staff note', { exact: true }).count(), 0);
    assert.equal(await requester.locator('#api-ticket-comment-visibility').isVisible(), false);
    const requesterReply = await post(requester, id, 'Public requester reply', false);

    await staff.reload();
    const history = await open(staff, title, id);
    assert.deepEqual(new Set(history.filter(e => e.kind === 'comment').map(e => e.id)),
      new Set([staffReplyId, noteId, requesterReply]));
    assert.equal(history.filter(e => e.event_type === 'commented').length, 3);
    await waitVisible(staff.locator('#api-ticket-activity-list .staff-note').getByText('Private staff note', { exact: true }));
    console.log('PASS real staff/requester views: two public replies, a staff-only note, and no duplicate or private requester entries');
  } finally {
    await browser.close();
  }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
