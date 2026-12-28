'use strict';
const {chromium} = require('playwright'), assert = require('node:assert/strict');
const U = process.env.SL_TEST_URL || 'http://127.0.0.1:8767/silicon-library/';
(async () => {
  const b = await chromium.launch(); let n = 0; const errs = [];
  try {
    for (const width of [1280, 360]) {
      const p = await b.newPage({viewport: {width, height: 850}}); p.on('pageerror', e => errs.push(String(e)));
      await p.goto(U + '#tech'); await p.waitForFunction(() => window.ProcessDeep);
      for (const id of await p.evaluate(() => ProcessDeep.ids)) {
        await p.goto(U + '#t-' + id); const s = p.locator('[data-deep="' + id + '"]'); await s.waitFor();
        const old = await s.locator('.pd-out').innerText(), r = s.locator('input[type=range]').first();
        await r.focus(); await p.keyboard.press('Home');
        assert.notEqual(await s.locator('.pd-out').innerText(), old, id + ' 결과가 바뀌지 않음'); n++;
        assert.equal(await s.locator('.pd-src a[target=_blank][rel~=noopener]').count(), await s.locator('.pd-src li').count()); n++;
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' 가로 넘침'); n++;
      }
      await p.goto(U + '#g-wf'); await p.getByText('최근 확인한 자료').waitFor(); n++;
      await p.close();
    }
    assert.deepEqual(errs, []); console.log('PASS process deep: ' + (n + 1) + ' checks');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
