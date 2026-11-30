"use strict";
const assert = require("node:assert/strict");
const {readFile} = require("node:fs/promises");
const {chromium} = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;

const url = process.env.SL_TEST_URL || "http://127.0.0.1:8767/silicon-library/";
(async () => {
  const browser = await chromium.launch(process.env.SL_BROWSER_EXECUTABLE
    ? {executablePath: process.env.SL_BROWSER_EXECUTABLE} : {});
  try {
    for (const width of [320, 390, 1280]) {
      const context = await browser.newContext({viewport: {width, height: 900},
        colorScheme: width === 390 ? "dark" : "light", reducedMotion: "reduce"});
      if (process.env.SL_OFFLINE_FIXTURES === "1") {
        await context.route("https://fonts.googleapis.com/**", route => route.fulfill({contentType:"text/css",body:""}));
      }
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(url);
      assert.match(await page.locator(".library-masthead .sub-t").innerText(), /반도체 기업과 공정/);
      assert.equal(await page.locator(".pe-sum-card").count() > 0, true);

      for (const group of ["g1","g2","g3","g4","g5","g6"]) {
        await page.goto(url + "#profiles");
        await page.locator(".profile-index-tabs").waitFor();
        await page.locator('.profile-index-tabs [data-profile-group="' + group + '"]').click();
        await page.locator('.profile-index-tabs [aria-current=page][data-profile-group="' + group + '"]').waitFor();
        const active = page.locator(".profile-index-tabs [aria-current=page]");
        assert.equal(await active.getAttribute("data-profile-group"), group);
        const card = page.locator(".profile-book-card").first();
        const name = await card.locator("strong").innerText();
        await card.click();
        assert.equal(await page.locator(".profile-reader h2").innerText(), name);
        assert.match(await page.getByRole("link",{name:"DART 기업 공시"}).getAttribute("href"), /textCrpCik=\d{8}$/);
        await page.goto(url);
      }

      await page.goto(url);
      await page.getByRole("link",{name:"기업 서가 둘러보기"}).click();
      const catalogAxe = await new AxeBuilder({page}).include("#profile-shelves-root").analyze();
      assert.deepEqual(catalogAxe.violations.map(item => item.id), []);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const first = await page.locator(".profile-book-card").count();
      await page.getByRole("button",{name:/기업 \d+곳 더 보기/}).click();
      const expanded = await page.locator(".profile-book-card").count();
      assert.ok(expanded > first);
      const card = page.locator(".profile-book-card").last();
      const opened = await card.getAttribute("data-corp");
      await card.click();
      await page.locator(".profile-reader").waitFor();
      await page.goBack();
      await page.waitForFunction(corp => document.activeElement?.dataset.corp === corp, opened);
      assert.equal(await page.locator(".profile-book-card").count(), expanded);

      await page.locator(".profile-index-tabs [data-profile-group=g1]").click();
      await page.locator(".profile-index-tabs [data-profile-group=g1][aria-current=page]").waitFor();
      const search = page.getByRole("searchbox",{name:"기업 찾기"});
      await search.fill("042700");
      assert.equal(await page.locator(".profile-book-card").count(), 0);
      assert.match(await page.locator(".profile-index-tabs [data-profile-group=g4]").innerText(), /1곳/);
      await page.getByRole("link",{name:"전체 그룹에서 다시 검색"}).click();
      await page.locator(".profile-book-card").first().waitFor();
      assert.equal(await page.locator(".profile-book-card").count(), 1);
      await page.reload();
      assert.equal(await search.inputValue(), "042700");
      await page.getByRole("link",{name:/한미반도체/}).click();
      assert.equal(await page.locator(".profile-reader h2").innerText(), "한미반도체");
      assert.match(await page.locator(".profile-book-section table").innerText(), /매출액/);
      assert.match(await page.getByRole("link",{name:"소부장 분석 상세 프로필"}).getAttribute("href"), /profile\.html#00161383$/);
      const detailAxe = await new AxeBuilder({page}).include("#profile-shelves-root").analyze();
      assert.deepEqual(detailAxe.violations.map(item => item.id), []);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.getByRole("link",{name:"기업 목록으로"}).click();
      assert.equal(await search.inputValue(), "042700");
      assert.ok((await page.locator(".profile-index-tabs [aria-current=page]").innerText()).startsWith("전체"));
      await page.getByRole("button",{name:"검색어 지우기"}).click();
      assert.equal(await search.inputValue(), "");
      assert.equal(await search.evaluate(input => input === document.activeElement), true);
      await page.goto(url + "#profiles?corp=01957282");
      assert.match(await page.locator(".profile-reader").innerText(), /수록된 연간 재무 수치가 없습니다/);
      await page.goto(url + "#profiles?corp=00000000");
      assert.match(await page.locator(".profile-notice").innerText(), /찾지 못했습니다/);

      await page.goto(url + "#profiles");
      await page.getByRole("button",{name:"비교 선택",exact:true}).click();
      await search.fill("042700");
      await page.getByRole("checkbox",{name:"한미반도체 비교 선택"}).check();
      await search.fill("240810");
      await page.getByRole("checkbox",{name:"원익IPS 비교 선택"}).check();
      await search.fill("140860");
      await page.getByRole("checkbox",{name:"파크시스템스 비교 선택"}).check();
      await page.reload();
      await search.fill("011930");
      assert.equal(await page.getByRole("checkbox",{name:"신성이엔지 비교 선택"}).isDisabled(), true);
      await page.getByRole("link",{name:"재무 비교하기"}).click();
      const compareTable = page.locator(".profile-compare-results table");
      await compareTable.waitFor();
      assert.match(await compareTable.locator("caption").innerText(), /2025\.12 결산/);
      for (const name of ["한미반도체","원익IPS","파크시스템스"]) {
        assert.equal(await compareTable.getByRole("link",{name}).isVisible(), true);
      }
      const metric = page.getByLabel("지표", {exact:true});
      await metric.selectOption("영업이익률");
      await page.reload();
      assert.equal(await metric.inputValue(), "영업이익률");
      const chart = page.locator(".profile-trend-plot");
      assert.ok(await chart.evaluate(node => node.getContext("2d").getImageData(0, 0, node.width, node.height).data.some(channel => channel !== 0)));
      await page.getByText("기간별 수치 보기", {exact:true}).click();
      const trendValues = page.locator(".profile-trend-values table");
      assert.equal(await trendValues.getByRole("row", {name:/^2025\.12/}).locator("td").count(), 3);
      assert.match(await trendValues.locator("caption").innerText(), /영업이익률 · %/);
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button",{name:"전체 기간 CSV"}).click(),
      ]);
      assert.equal(download.suggestedFilename(), "silicon-library-financial-comparison.csv");
      const csv = await readFile(await download.path(), "utf8");
      assert.match(csv, /^\uFEFF"기업명"/);
      assert.match(csv, /"한미반도체","042700","00161383","2025-12"/);
      assert.match(csv, /"2023-12"/);
      assert.match(csv, /https:\/\/dart\.fss\.or\.kr\//);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const compareAxe = await new AxeBuilder({page}).include("#profile-shelves-root").analyze();
      assert.deepEqual(compareAxe.violations.map(item => item.id), []);
      await page.goto(url + "#profiles?compare=00218052%2C01135941");
      await page.getByLabel("결산 시점", {exact:true}).selectOption("2026-03");
      await page.reload();
      await compareTable.waitFor();
      assert.match(await compareTable.locator("caption").innerText(), /2026\.03 결산/);
      assert.match(await page.locator(".profile-compare-results .profile-notice").innerText(), /2곳 중 1곳/);
      assert.equal(await compareTable.getByRole("row",{name:/^매출액/}).locator("td").last().innerText(), "—");
      await page.getByText("기간별 수치 보기", {exact:true}).click();
      assert.equal(await page.locator(".profile-trend-values table").getByRole("row",{name:/^2026\.03/}).locator("td").last().innerText(), "—");
      assert.equal(await page.getByRole("link",{name:"감사보고서 원문"}).count(), 1);
      await page.goto(url + "#profiles?corp=00161383");
      await page.getByRole("link",{name:"비교할 기업 더 고르기"}).click();
      await page.locator(".profile-index-tabs [aria-current=page]").waitFor();
      assert.ok((await page.locator(".profile-index-tabs [aria-current=page]").innerText()).startsWith("전체"));
      await search.fill("240810");
      assert.equal(await page.getByRole("checkbox",{name:"원익IPS 비교 선택"}).isChecked(), true);
      assert.deepEqual(errors, []);
      console.log(width + "px 기업 서가·검색·재무·출처·접근성 검사 통과");
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
