"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const url = process.env.SL_TEST_URL || "http://127.0.0.1:8767/silicon-library/";
let passed = 0;
function ok(name, condition) {
  assert.ok(condition, name);
  console.log("PASS " + name);
  passed++;
}
(async () => {
  const browser = await chromium.launch(
    process.env.SL_BROWSER_EXECUTABLE
      ? { executablePath: process.env.SL_BROWSER_EXECUTABLE }
      : {},
  );
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: "reduce",
    });
    if (process.env.SL_OFFLINE_FIXTURES === "1")
      await context.route("https://fonts.googleapis.com/**", (route) =>
        route.fulfill({ status: 200, contentType: "text/css", body: "" }),
      );
    // 공용 메뉴는 실제 주소에서만 #주소로 바뀌므로 로컬 검사에서는 이 사이트의 메뉴를 쓴다
    await context.route("**/shared-nav.js", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
    const page = await context.newPage(),
      errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto(url);
    await page.locator(".library-hero").waitFor();
    const books = await page.locator(".spine").evaluateAll((nodes) =>
      nodes.map((node) => ({
        id: node.dataset.i,
        name: node.getAttribute("aria-label").split(",")[0],
      })),
    );
    ok(
      "all 46 book routes remain available",
      books.length === 46 && new Set(books.map((b) => b.id)).size === 46,
    );
    ok(
      "book motifs are decorative and every cover retains a name and subject",
      await page
        .locator(".spine")
        .evaluateAll((nodes) =>
          nodes.every(
            (node) =>
              node.querySelector(".t")?.textContent.trim() &&
              node.querySelector(".i")?.textContent.trim() &&
              node.querySelector("svg")?.getAttribute("aria-hidden") === "true",
          ),
        ),
    );
    const featured = await page
      .locator(".featured-volume")
      .evaluateAll((nodes) =>
        nodes.map((node) => ({
          href: node.getAttribute("href"),
          name: node.querySelector(".featured-name").textContent,
        })),
      );
    ok(
      "featured volumes point to three existing books",
      featured.length === 3 &&
        featured.every((f) =>
          books.some((b) => f.href === "#b" + b.id && f.name === b.name),
        ),
    );
    for (const feature of featured) {
      await page
        .locator('.featured-volume[href="' + feature.href + '"]')
        .click();
      await page.locator(".cover h1").waitFor();
      ok(
        "featured book opens: " + feature.name,
        (await page.locator(".cover h1").innerText()) === feature.name,
      );
      await page
        .getByRole("button", { name: "← 책장으로", exact: true })
        .click();
      await page.locator(".library-hero").waitFor();
    }
    await page.locator('[data-shelf-jump="catalog"]').focus();
    await page.keyboard.press("Enter");
    ok(
      "keyboard catalog shortcut moves focus without changing the route",
      await page.evaluate(
        () =>
          document.activeElement.id === "library-catalog-title" &&
          !location.hash,
      ),
    );
    await page.locator('[data-shelf-jump="eq"]').click();
    ok(
      "equipment shortcut focuses its shelf heading",
      await page.evaluate(
        () =>
          document.activeElement.closest(".shelf")?.id === "library-shelf-eq" &&
          !location.hash,
      ),
    );
    await page.locator("#q").fill("에이텍솔루션");
    ok(
      "search retains canonical company counting and hides empty groups",
      /회사 1권/.test(await page.locator("#hits").innerText()) &&
        (await page.locator(".spine-slot:not([hidden])").count()) ===
          (await page.locator(".spine:not([hidden])").count()) &&
        (await page
          .locator(".grp:not([hidden]), .shelf:not([hidden])")
          .evaluateAll((nodes) =>
            nodes.every((node) => node.querySelector(".spine:not([hidden])")),
          )),
    );
    await page.locator("#q").fill("__no_such_book__");
    ok(
      "empty results expose no empty shelves and disable unavailable shortcuts",
      /회사 0권/.test(await page.locator("#hits").innerText()) &&
        (await page.locator(".shelf:not([hidden])").count()) === 0 &&
        (await page.locator(".library-shelf-links button:disabled").count()) ===
          3,
    );
    await page.locator("#q").fill("");
    ok(
      "clearing search restores all covers and shelf shortcuts",
      (await page.locator(".spine:not([hidden])").count()) === 46 &&
        (await page.locator(".library-shelf-links button:disabled").count()) ===
          0,
    );
    await page.locator("#fc").selectOption("F");
    ok(
      "empty favorite shelves explain how to save a book",
      /아직 즐겨찾은 책이 없습니다/.test(
        await page.locator("#hits").innerText(),
      ) && (await page.locator(".spine:not([hidden])").count()) === 0,
    );
    await page.evaluate(() =>
      localStorage.setItem(
        "semiPartners:fav:v1",
        JSON.stringify(["솔브레인", "TSE"]),
      ),
    );
    await page.reload();
    await page.locator("#fc").selectOption("F");
    ok(
      "favorite filtering and saved stars still work",
      (await page.locator(".spine:not([hidden])").count()) === 2 &&
        (await page.locator(".spine:not([hidden]) .star").count()) === 2,
    );
    const chosen = page.locator(".spine:not([hidden])").first();
    const chosenName = (await chosen.getAttribute("aria-label")).split(",")[0];
    await chosen.focus();
    await page.keyboard.press("Enter");
    await page.locator(".cover h1").waitFor();
    ok(
      "keyboard activation of a cover opens the correct book",
      (await page.locator(".cover h1").innerText()) === chosenName,
    );
    await page.getByRole("button", { name: "← 책장으로", exact: true }).click();
    await page.locator("#q").waitFor();
    ok(
      "returning from a book keeps the active favorite filter and restores focus",
      (await page.locator("#fc").inputValue()) === "F" &&
        (await page.locator(".spine:not([hidden])").count()) === 2 &&
        (await page
          .locator(".spine:not([hidden])")
          .evaluateAll((nodes) =>
            nodes.some((n) => n === document.activeElement),
          )),
    );
    await page.locator("#q").fill("TSE");
    await page.locator(".spine:not([hidden])").click();
    await page.locator(".cover h1").waitFor();
    await page.getByRole("button", { name: "← 책장으로", exact: true }).click();
    await page.locator("#q").waitFor();
    ok(
      "combined query and filter survive reading a book",
      (await page.locator("#q").inputValue()) === "TSE" &&
        (await page.locator("#fc").inputValue()) === "F" &&
        (await page.locator(".spine:not([hidden])").count()) === 1,
    );
    await page.reload();
    await page.locator("#q").waitFor();
    ok(
      "shelf search state also survives a page reload in this tab",
      (await page.locator("#q").inputValue()) === "TSE" &&
        (await page.locator("#fc").inputValue()) === "F" &&
        (await page.locator(".spine:not([hidden])").count()) === 1,
    );
    await page.locator(".spine:not([hidden])").click();
    await page.locator(".cover h1").waitFor();
    await page.locator("#fav").click();
    await page.getByRole("button", { name: "← 책장으로", exact: true }).click();
    await page.locator("#q").waitFor();
    ok(
      "removing a favorite never restores focus to a now-hidden book",
      (await page.locator(".spine:not([hidden])").count()) === 0 &&
        (await page
          .locator("#q")
          .evaluate((n) => n === document.activeElement)),
    );
    await page.locator("#shelf-reset").click();
    ok(
      "one reset restores all book spines and focuses search",
      (await page.locator(".spine:not([hidden])").count()) === 46 &&
        (await page
          .locator("#q")
          .evaluate((n) => n === document.activeElement)),
    );
    await page.evaluate(() =>
      Object.defineProperty(sessionStorage, "setItem", {
        value: () => {
          throw new Error("storage unavailable");
        },
      }),
    );
    await page.locator("#q").fill("TSE");
    const searchMatches = await page
      .locator(".spine:not([hidden])")
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.i));
    await page
      .getByRole("button", {
        name: "TSE, Board/소켓 등, 자료 확인",
        exact: true,
      })
      .click();
    await page.locator(".cover h1").waitFor();
    await page.getByRole("button", { name: "← 책장으로", exact: true }).click();
    await page.locator("#q").waitFor();
    ok(
      "book search remains usable when session storage is unavailable",
      (await page.locator("#q").inputValue()) === "TSE" &&
        JSON.stringify(
          await page
            .locator(".spine:not([hidden])")
            .evaluateAll((nodes) => nodes.map((node) => node.dataset.i)),
        ) === JSON.stringify(searchMatches),
    );
    await page.locator("#shelf-reset").click();
    await page.goto(url);
    await page.locator(".spine").first().waitFor();
    const listMode = page.getByRole("button", { name: "목록 보기", exact: true });
    await listMode.click();
    const profileBooks = page.locator("#profile-explain-shelf .pe-book");
    ok(
      "the list view includes profile books with horizontal titles",
      (await profileBooks.count()) > 150 &&
        (await profileBooks.first().locator(".t").evaluate((node) =>
          getComputedStyle(node).writingMode === "horizontal-tb")),
    );
    await page.locator("#q").fill("zz-no-profile-expected");
    ok("profile books follow catalog search", (await profileBooks.filter({ visible: true }).count()) === 0);
    await page.locator("#shelf-reset").click();
    const profileShelves = page.locator("#profile-explain-shelf .pe-shelf");
    const visibleShelf = profileShelves.filter({ visible: true });
    ok(
      "catalog reset returns to one profile category in list view",
      (await visibleShelf.count()) === 1 &&
        (await visibleShelf.locator(".pe-book").filter({ visible: true }).count()) === (await profileBooks.filter({ visible: true }).count()),
    );
    let tabbed = 0;
    for (const tab of await page.locator("[data-pe-tab]").all()) {
      await tab.click();
      const fold = visibleShelf.locator(".pe-more:not([open]) > summary");
      if (await fold.count()) await fold.click();
      tabbed += await profileBooks.filter({ visible: true }).count();
      ok(
        "profile category tab opens only its own shelf",
        (await tab.getAttribute("aria-pressed")) === "true" &&
          (await visibleShelf.getAttribute("id")) === (await tab.getAttribute("aria-controls")),
      );
    }
    ok("profile category tabs cover every profile book", tabbed === (await profileBooks.count()));
    await page.locator("#q").fill("원");
    ok("catalog search covers every profile category", (await visibleShelf.count()) > 1);
    await page.locator("#shelf-reset").click();
    await page.reload();
    await listMode.waitFor();
    const folds = page.locator("#profile-explain-shelf .pe-more[open]");
    const openBefore = await folds.count();
    await page.locator("#q").fill("케이케이테크");
    ok("search unfolds companies known only by their filed industry",
      (await profileBooks.filter({ visible: true }).allInnerTexts()).some((text) => text.includes("케이케이테크")));
    await page.locator("#shelf-reset").click();
    ok("clearing the search folds them again", (await folds.count()) === openBefore);
    await page.locator("#q").fill("TSE");
    const bookRow = page.getByRole("button", {
      name: "TSE, Board/소켓 등, 자료 확인",
      exact: true,
    });
    await bookRow.click();
    await page.locator(".cover h1").waitFor();
    await page.getByRole("button", { name: "← 책장으로", exact: true }).click();
    await listMode.waitFor();
    ok(
      "list view, query, and book focus survive a return from reading",
      (await listMode.getAttribute("aria-pressed")) === "true" &&
        (await page.locator("#q").inputValue()) === "TSE" &&
        (await bookRow.evaluate((node) => node === document.activeElement)) &&
        (await bookRow.locator(".shelf-list-title").isVisible()),
    );
    await page.reload();
    await listMode.waitFor();
    ok(
      "list view survives a page reload in this tab",
      (await listMode.getAttribute("aria-pressed")) === "true" &&
        (await bookRow.locator(".shelf-list-title").isVisible()),
    );
    await page.getByRole("button", { name: "책등 보기", exact: true }).click();
    await page.locator("#shelf-reset").click();
    ok(
      "reduced-motion preference removes cover transitions",
      await page
        .locator(".spine")
        .first()
        .evaluate((node) => getComputedStyle(node).transitionDuration === "0s"),
    );
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      ok(
        "homepage has no horizontal overflow at " + width,
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      const clipped = await page.locator(".spine").evaluateAll((nodes) =>
        nodes
          .filter((node) => {
            const book = node.getBoundingClientRect(),
              footer = node
                .querySelector(".volume-bottom")
                .getBoundingClientRect();
            return (
              footer.bottom > book.bottom + 1 || footer.right > book.right + 1
            );
          })
          .map((node) => node.getAttribute("aria-label")),
      );
      ok(
        "cover status stays inside each book at " + width,
        clipped.length === 0,
      );
      ok(
        "upright book spines keep complete names above their shelf ornaments at " +
          width,
        await page.locator(".spine").evaluateAll((nodes) =>
          nodes.every((node) => {
            const title = node.querySelector(".t"),
              range = document.createRange();
            range.selectNodeContents(title);
            return (
              getComputedStyle(title).writingMode === "vertical-rl" &&
              node.offsetHeight > node.offsetWidth * 3 &&
              range.getBoundingClientRect().bottom <=
                node.querySelector(".spine-labels").getBoundingClientRect()
                  .bottom +
                  1
            );
          }),
        ),
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const header = page.locator(".site-head");
    const navigation = header.getByRole("navigation", { name: "주 메뉴" });
    const side = page.locator("#library-nav");
    await page.goto(url + "#b0");
    await page.locator(".cover h1").waitFor();
    const menuButton = header.getByRole("button", { name: "메뉴", exact: true });
    ok("the site menu is folded on a phone", !(await header.locator(".gnb").isVisible()));
    await menuButton.click();
    ok(
      "the menu button opens the site menu",
      (await navigation.isVisible()) && (await menuButton.getAttribute("aria-expanded")) === "true",
    );
    const siteHome = header.getByRole("link", { name: "소부장 정보 홈", exact: true });
    ok(
      "a company book shows the same site header as the other pages",
      (await siteHome.isVisible()) &&
        (await siteHome.getAttribute("href")) === "https://captaincatb-web.github.io/Sangsaengnews/" &&
        (await navigation.locator(".site-section-active > summary").innerText()).startsWith("책장"),
    );
    ok(
      "the library side menu marks the bookcase while a book is open",
      (await side.getByRole("link", { name: "책장", exact: true }).getAttribute("aria-current")) === "location",
    );
    const learning = navigation.locator("summary").first();
    await learning.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    ok(
      "Escape closes a header submenu and returns focus on a book page",
      !(await learning.evaluate((node) => node.parentElement.open)) &&
        (await learning.evaluate((node) => node === document.activeElement)) &&
        (await page.evaluate(() => location.hash)) === "#b0",
    );
    await page.keyboard.press("Escape");
    ok(
      "a second Escape folds the site menu and returns focus to its button",
      !(await header.locator(".gnb").isVisible()) &&
        (await menuButton.evaluate((node) => node === document.activeElement)),
    );
    await page.goto(url + "#map");
    await page.waitForFunction(() => document.title.startsWith("공정 지도"));
    await page.locator(".site-section-active").waitFor({ state: "attached" });
    ok(
      "the process map is marked under 반도체 자료",
      (await header.locator(".site-section-active > summary").textContent()).startsWith("반도체 자료") &&
        (await page.title()).startsWith("공정 지도"),
    );
    await page.goto(url + "#b0");
    await side.getByRole("link", { name: "교과서", exact: true }).click();
    await page.locator("#textbook-root").waitFor();
    ok(
      "following a side menu link focuses the new content",
      (await page.locator("#app").evaluate((node) => node === document.activeElement)) &&
        (await side.getByRole("link", { name: "교과서", exact: true }).getAttribute("aria-current")) === "page",
    );
    ok("no homepage runtime errors", errors.length === 0);
    console.log(passed + "/" + passed + " shelf UI checks passed");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
