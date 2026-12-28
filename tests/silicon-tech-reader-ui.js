/* 기술 백과 책 보기: 쪽 넘김, 차례, 보기 전환, 두 쪽 배치, 접근성 */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
const URL = process.env.SL_TEST_URL || 'http://127.0.0.1:8767/silicon-library/';

(async () => {
  const browser = await chromium.launch(process.env.SL_BROWSER_EXECUTABLE ? { executablePath: process.env.SL_BROWSER_EXECUTABLE } : {});
  try {
    for (const [book, chapters] of [['hbm', 32], ['zhbm', 15]])
    for (const [width, height, spread] of [[1440, 950, true], [1280, 800, true], [390, 844, false]]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(URL + '#n-' + book);
      await page.waitForFunction(() => [...document.querySelectorAll('.tr-flow img')].every((i) => i.complete && i.naturalWidth));
      await page.waitForTimeout(200);
      const pos = () => page.locator('.tr-pos').innerText();
      assert.equal(await page.locator('.nt-ch h3').count(), chapters + 1, '모든 장과 낱말 풀이');
      assert.equal(await page.locator('.tr-book.is-spread').count(), spread ? 1 : 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, '가로 넘침 없음');
      const first = await pos();
      await page.keyboard.press('ArrowRight');
      assert.notEqual(await pos(), first, '화살표로 넘김');
      await page.getByRole('button', { name: /앞/ }).click();
      assert.equal(await pos(), first, '앞쪽 단추');
      // 끝, 쪽 번호 입력, 범위 밖 입력, 끌기, 처음
      await page.getByRole('button', { name: /끝/ }).click();
      const lastText = await pos(), pages = +lastText.match(/\/ (\d+)쪽/)[1];
      assert.equal(await page.locator('.tr-next').isDisabled(), true, '끝에서는 뒤쪽 단추가 꺼짐');
      const want = page.getByLabel('이동할 쪽 번호');
      await want.fill('21'); await want.press('Enter');
      assert.match(await pos(), /^21\D/, '쪽 번호로 이동');
      await want.fill('9999'); await page.getByRole('button', { name: '이동', exact: true }).click();
      assert.equal(await pos(), lastText, '범위를 넘으면 마지막 쪽 (' + pages + '쪽)');
      await page.getByLabel('끌어서 쪽 이동').fill('3');
      assert.match(await pos(), spread ? /^5\D/ : /^3\D/, '끌어서 이동');
      if (!spread) { await page.getByRole('button', { name: '차례', exact: true }).click(); assert.match(await pos(), /^2\D/, '차례로 이동'); }
      await page.getByRole('button', { name: /처음/ }).click();
      assert.equal(await pos(), first, '처음으로');
      const numbers = await page.locator('.tr-toc .tr-no').allInnerTexts();
      assert.equal(numbers.every((n, i) => !i || +n > +numbers[i - 1]), true, '차례 쪽 번호가 커짐: ' + numbers);
      if (spread) assert.equal(numbers.slice(0, chapters + 1).every((n) => +n % 2 === 1), true, '장은 왼쪽에서 시작: ' + numbers);
      if (spread) {
        // 모든 펼침면이 같은 기준: 왼쪽은 그림이나 표, 오른쪽은 글
        const bad = await page.evaluate(() => {
          const flow = document.querySelector('.tr-flow'), left = flow.getBoundingClientRect().left, out = [];
          const half = (parseFloat(flow.style.width) + parseFloat(flow.style.columnGap)) / 2;
          const col = (n) => Math.floor((n.getBoundingClientRect().left - left + 2) / half);
          document.querySelectorAll('.nt-part').forEach((p) => {
            const l = p.querySelector('.nt-l'), r = p.querySelector('.nt-body'), id = p.parentNode.dataset.chapter;
            if (col(l) % 2 || col(r) !== col(l) + 1) out.push(id + ' 자리 ' + col(l) + '/' + col(r));
            if (!l.querySelector('img, table')) out.push(id + ' 왼쪽에 그림이나 표 없음');
            if (r.querySelector('img, table')) out.push(id + ' 오른쪽에 그림이나 표');
            for (const n of [l, r]) if (n.getBoundingClientRect().width > half) out.push(id + ' 넘침 ' + n.className);
          });
          return out;
        });
        assert.deepEqual(bad, [], '왼쪽 그림·표, 오른쪽 글');
      }
      if (!spread) await page.keyboard.press('ArrowRight'); // 차례는 둘째 쪽
      await page.locator('.tr-toc a, .tr-toc button').nth(3).click();
      const box = await page.locator('[data-chapter]').nth(3).locator('h3').boundingBox();
      assert.ok(box.x >= 0 && box.x < width, '차례에서 4장으로 이동');
      const axe = await new AxeBuilder({ page }).include('.tr-book').analyze();
      assert.deepEqual(axe.violations.map((v) => v.id), []);
      await page.getByRole('button', { name: '이어서 보기' }).click();
      assert.equal(await page.locator('.tr-book.is-paged').count(), 0);
      await page.reload();
      assert.equal(await page.locator('.tr-book.is-paged').count(), 0, '보기 방식을 기억');
      await page.goto(URL + '#tech');
      assert.equal(await page.locator('a.next-card[href="#n-' + book + '"]').count() > 0, true, '기술 백과에 책 카드');
      assert.deepEqual(errors, []);
      await context.close();
      console.log('PASS 책 보기', book, width);
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
