const assert = require('node:assert/strict');
const { test } = require('node:test');
const { chromium } = require('playwright');

test('Command Center reference layout retains navigation and computes visible preview counts', async () => {
  const base = process.env.NULL_FRONTEND_ORIGIN ?? 'http://127.0.0.1:8127';
  const browser = await chromium.launch(process.env.NULL_CHROMIUM
    ? { executablePath: process.env.NULL_CHROMIUM } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 760 } });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/null-itsm-sign-in.html');
    await page.locator('#username').fill('Preview User');
    await page.locator('#password').fill('local-demo');
    await page.locator('#signin-btn').click();
    await page.waitForURL(/command-center/);
    const title = page.locator('.cc-title h1');
    await title.waitFor({ state: 'visible' });
    assert.notEqual(await title.evaluate(n => getComputedStyle(n).letterSpacing), 'normal');
    assert.equal(await page.locator('section[data-screen="home"] .kpi svg').count(), 0);
    assert.equal(await page.locator('section[data-screen="home"] .range').isDisabled(), true);
    if (process.env.NULL_VISUAL_OUT) {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: process.env.NULL_VISUAL_OUT + '/NULL-Command-Center.png', fullPage: true });
    }

    for (const [label, url] of Object.entries({
      'Request a Service': 'null-itsm-requests.html',
      'Report a Problem': 'null-itsm-problem-management.html',
      'Search Knowledge Base': 'null-itsm-knowledge-base.html',
    })) {
      await page.getByRole('link', { name: label, exact: true }).click();
      await page.waitForURL(base + '/' + url);
      await page.goto(base + '/null-itsm-command-center.html');
      await title.waitFor({ state: 'visible' });
    }

    await page.locator('section[data-screen="home"]').getByRole('button', { name: 'Create Ticket', exact: true }).click();
    await page.locator('#m-title').fill('Disposable desktop preview record');
    await page.locator('#mform [type=submit]').click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('null-itsm-tickets-v2') || '{}').tickets
      ?.some(ticket => ticket.title === 'Disposable desktop preview record'));
    await page.goto(base + '/null-itsm-command-center.html');
    await title.waitFor({ state: 'visible' });
    assert.equal(await page.locator('#kpi-open').textContent(), '1');
    assert.equal(await page.locator('#cc-category-total').textContent(), '1');
    assert.equal(await page.locator('#cc-category-sectors circle').count(), 1);
    assert.deepEqual(errors, []);

    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    phone.setDefaultTimeout(8000);
    await phone.goto(base + '/null-itsm-sign-in.html');
    await phone.locator('#username').fill('Preview User');
    await phone.locator('#password').fill('local-demo');
    await phone.locator('#signin-btn').click();
    await phone.waitForURL(/command-center/);
    await phone.locator('.cc-title h1').waitFor({ state: 'visible' });
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 390);
    if (process.env.NULL_VISUAL_OUT) {
      await phone.evaluate(() => document.fonts.ready);
      await phone.screenshot({ path: process.env.NULL_VISUAL_OUT + '/NULL-Command-Center-mobile.png', fullPage: true });
    }
  } finally {
    await browser.close();
  }
});
