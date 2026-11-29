"use strict";
const assert = require("node:assert/strict");
const {chromium} = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;

const url = process.env.SL_TEST_URL || "http://127.0.0.1:8767/silicon-library/";
(async () => {
  const browser = await chromium.launch(process.env.SL_BROWSER_EXECUTABLE
    ? {executablePath: process.env.SL_BROWSER_EXECUTABLE} : {});
  try {
    for (const width of [390, 1280]) {
      const context = await browser.newContext({viewport: {width, height: 900},
        colorScheme: width === 390 ? "dark" : "light", reducedMotion: "reduce"});
      if (process.env.SL_OFFLINE_FIXTURES === "1") {
        await context.route("https://fonts.googleapis.com/**", route => route.fulfill({contentType:"text/css",body:""}));
      }
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(url);
      assert.equal(await page.locator(".profile-group-card").count(), 6);

      for (const group of ["g1","g2","g3","g4","g5","g6"]) {
        await page.locator('.profile-group-card[data-profile-group="' + group + '"]').click();
        const active = page.locator(".profile-index-tabs [aria-current=page]");
        assert.equal(await active.getAttribute("data-profile-group"), group);
        const card = page.locator(".profile-book-card").first();
        const name = await card.locator("strong").innerText();
        await card.click();
        assert.equal(await page.locator(".profile-reader h2").innerText(), name);
        assert.match(await page.getByRole("link",{name:"DART 기업 공시"}).getAttribute("href"), /textCrpCik=\d{8}$/);
        await page.goto(url);
      }

      await page.getByRole("link",{name:"기업 서가 둘러보기"}).click();
      const catalogAxe = await new AxeBuilder({page}).include("#profile-shelves-root").analyze();
      assert.deepEqual(catalogAxe.violations.map(item => item.id), []);
      const first = await page.locator(".profile-book-card").count();
      await page.getByRole("button",{name:"기업 더 보기"}).click();
      assert.ok(await page.locator(".profile-book-card").count() > first);
      await page.getByRole("searchbox",{name:"기업 찾기"}).fill("042700");
      assert.equal(await page.locator(".profile-book-card").count(), 1);
      await page.reload();
      assert.equal(await page.getByRole("searchbox",{name:"기업 찾기"}).inputValue(), "042700");
      await page.getByRole("link",{name:/한미반도체/}).click();
      assert.equal(await page.locator(".profile-reader h2").innerText(), "한미반도체");
      assert.match(await page.locator(".profile-book-section table").innerText(), /매출액/);
      assert.match(await page.getByRole("link",{name:"소부장 분석 상세 프로필"}).getAttribute("href"), /profile\.html#00161383$/);
      const detailAxe = await new AxeBuilder({page}).include("#profile-shelves-root").analyze();
      assert.deepEqual(detailAxe.violations.map(item => item.id), []);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.getByRole("link",{name:"기업 목록으로"}).click();
      assert.equal(await page.getByRole("searchbox",{name:"기업 찾기"}).inputValue(), "042700");
      assert.ok((await page.locator(".profile-index-tabs [aria-current=page]").innerText()).startsWith("전체"));
      await page.goto(url + "#profiles?corp=01957282");
      assert.match(await page.locator(".profile-reader").innerText(), /수록된 연간 재무 수치가 없습니다/);
      await page.goto(url + "#profiles?corp=00000000");
      assert.match(await page.locator(".profile-notice").innerText(), /찾지 못했습니다/);
      assert.deepEqual(errors, []);
      console.log(width + "px 기업 서가·검색·재무·출처·접근성 검사 통과");
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
