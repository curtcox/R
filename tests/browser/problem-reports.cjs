/* "Report a problem" as this app sets it up: what a report holds after real use, opened as its owner would. */
const { chromium, firefox, webkit } = require('playwright');
const assert = require('node:assert/strict');
const KIT = '../../vendor/fragment-kit-v0.12.1';
const base = process.env.FRAGMENT_KIT_BASE_URL || process.argv[2] || 'http://127.0.0.1:8000/', engine = process.env.BROWSER || 'chromium';
const PLANTED = ['planted_name', 'planted words typed in', 'plantedoutput', 'sk-planted1234567890abcdef', 'someone@planted.example', 'compressed=', 'doc=', '#v1.'];
const [NAME, TYPED, PRINTED, KEY, EMAIL] = PLANTED;

(async () => {
  const { fakeReportsRelay } = await import(KIT + '/testing/fixtures/fake-reports-relay.mjs');
  const browser = await { chromium, firefox, webkit }[engine].launch();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block' }), relay = await fakeReportsRelay(context);
    await context.route(/\/src\/core\/config\.js$/, async route => {
      const response = await route.fetch(), body = await response.text(), call = 'validateFeedbackConfig(input.feedback)';
      const problemReports = { ...relay.settings, deployments: [base] };
      await route.fulfill({ response, body: body.replace(call, `validateFeedbackConfig({ ...input.feedback, problemReports: ${JSON.stringify(problemReports)} })`) });
    });
    const page = await context.newPage(), status = text => page.waitForFunction(value => document.getElementById('status').textContent.startsWith(value), text, { timeout: 120000 });
    // A program that prints, reads its input and fails, all the person's own.
    await page.goto(base + '?run=0'); await page.waitForSelector('body[data-ready="true"]');
    await page.evaluate(([src, stdin]) => { document.getElementById('autorun').checked = false; ROnline.editor.setValue(src, -1); const input = document.getElementById('stdin'); input.value = stdin; input.dispatchEvent(new Event('input')); },
      [`# ${EMAIL}\ncat("${PRINTED}")\n${NAME} <- readline()\nstop(${NAME})\n`, TYPED + '\n' + KEY + '\n']);
    await page.click('#run'); await status('Error'); assert.match(await page.locator('#output').innerText(), /plantedoutput/);
    assert.equal(await page.locator('#status .fk-report-error').count(), 0, "the program's own error is not offered as a defect");
    await page.waitForFunction(() => location.hash.startsWith('#v1.'));
    // A defect the app shows, which repeats the program, its input and a key.
    await page.evaluate(([name, typed, key]) => ROnline.client.onMessage({ type: 'fatal', error: `Lost "${name}" and ${typed} with api_key=${key}` }), [NAME, TYPED, KEY]);
    await status('Lost'); await page.locator('.fk-status-summary .fk-report-error').click();
    const dialog = page.getByRole('dialog', { name: 'Report a problem' }), shown = await dialog.locator('pre').textContent();
    assert.deepEqual(relay.requests, [], 'nothing is sent before Send');
    await dialog.getByRole('button', { name: 'Send report' }).click();
    await page.getByRole('dialog', { name: 'Report sent' }).waitFor();
    assert.equal(relay.reports.length, 1); const [{ text, headers }] = relay.reports, report = JSON.parse(text);
    assert.equal(text, shown); assert.equal(headers.authorization, undefined);
    for (const planted of PLANTED) assert.ok(!text.includes(planted), `${planted} is in the report`);
    const steps = report.steps.map(step => step.what);
    for (const step of ['opened a program', 'ran the program', 'failed']) assert.ok(steps.includes(step), step);
    assert.equal(report.errors.length, 1);
    console.log(`Problem reports passed in ${engine}.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
