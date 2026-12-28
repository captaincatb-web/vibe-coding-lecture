"use strict";
/* AI 메모리 실험 다섯 가지: 직접 열기, 조작, 공유 주소, 책과의 연결, 화면 크기와 색 모드 */
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const url = process.env.SL_TEST_URL || "http://127.0.0.1:8767/silicon-library/";
const IDS = ["ai-inference", "memory-structure", "hbm-process", "bonding-yield", "memory-map"];
const ok = (name, v) => { assert.ok(v, name); console.log("PASS " + name); };
(async () => {
  const browser = await chromium.launch(process.env.SL_BROWSER_EXECUTABLE ? { executablePath: process.env.SL_BROWSER_EXECUTABLE } : {});
  const errors = [];
  async function open(opt) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opt));
    if (process.env.SL_OFFLINE_FIXTURES === "1") await ctx.route("https://**", (r) => r.fulfill({ status: 200, contentType: "text/css", body: "" }));
    const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text()); });
    return p;
  }
  const go = async (p, q) => { await p.goto("about:blank"); await p.goto(url + "#" + q); };
  const lab = async (p, q) => { await go(p, "labs?lab=" + q); await p.locator(".ml").waitFor(); };
  const obs = (p) => p.locator(".ml-obs").innerText();
  const row = (p, name) => p.locator(".ml-diff tr", { hasText: name }).locator("td").last().innerText();
  const slide = (p, k, v) => p.locator('input[data-key="' + k + '"]').evaluate((n, x) => { n.value = String(x); n.dispatchEvent(new Event("input", { bubbles: true })); n.dispatchEvent(new Event("change", { bubbles: true })); }, v);
  const clean = (p) => p.locator("#app").evaluate((n) => !/NaN|Infinity|undefined|null/.test(n.innerText + n.innerHTML.replace(/<script[\s\S]*?<\/script>/g, "")));
  try {
    const p = await open();
    for (const id of IDS) {
      await lab(p, id);
      ok(id + " 직접 열기", (await p.locator('.lab-tabs a[aria-current="page"]').getAttribute("href")).endsWith(id) && (await p.locator(".ml-fig svg").count()) === 1 && (await clean(p)));
      await p.reload(); await p.locator(".ml").waitFor();
      ok(id + " 새로고침", (await p.locator(".ml").getAttribute("data-lab")) === id);
      const wrong = p.locator('.lab-quiz input[value="0"]'), right = p.locator('.lab-quiz input[value="1"]'), said = p.locator('[data-part="quiz"]');
      await wrong.check(); const a = await said.innerText(); await right.check(); const b = await said.innerText();
      ok(id + " 퀴즈는 보기마다 다른 해설", /다시 생각/.test(a) && /정답입니다/.test(b) && a.length > 30 && b.length > 30);
      for (let i = 0; i < 3; i++) await p.locator('[data-act="reset"]').click();
      ok(id + " 처음 값으로", (await p.evaluate(() => location.hash)) === "#labs?lab=" + id && (await clean(p)));
      await lab(p, id + "&step=999&L=abc&bw=-3&layers=1e9&a=evil&node=__proto__&route=x&from=constructor");
      ok(id + " 잘못된 주소는 기본값", (await clean(p)) && /책에서 읽기/.test(await p.locator('[data-nav="book"]').innerText()));
    }

    await lab(p, "ai-inference");
    ok("① 70B·8비트·3.35TB/s", /70GB/.test(await row(p, "가중치 용량")) && /47\.86/.test(await row(p, "이론 상한")));
    await p.locator('[data-key="bits"][data-value="4"]').click();
    ok("① 4비트 전후 비교", /35GB/.test(await row(p, "가중치 용량")) && /95\.71.*2배/.test(await row(p, "이론 상한")) && /읽을 양이 줄어/.test(await p.locator(".ml-cause").innerText()));
    const seen = new Set(); for (let i = 0; i < 7; i++) { seen.add(await obs(p)); await p.locator('[data-act="next"]').click(); }
    ok("① 여덟 단계가 끝까지 이어짐", seen.size === 7 && /서울입니다/.test(await obs(p)) && (await p.locator('[data-act="next"]').isDisabled()));
    await p.locator('[data-act="play"]').click(); ok("① 끝에서 재생하면 처음부터", /^1 \//.test(await p.locator('[data-part="step"]').innerText()));
    await p.waitForTimeout(2900); const at = await p.locator('[data-part="step"]').innerText(); await p.locator('[data-act="play"]').click(); await p.waitForTimeout(2900);
    ok("① 재생과 멈춤", /^2 \//.test(at) && (await p.locator('[data-part="step"]').innerText()) === at);
    await p.locator(".ml-eng summary").click(); await slide(p, "batch", 2);
    await p.locator('input[data-key="layers"]').fill("32"); await p.locator('select[data-key="ctx"]').selectOption("1");
    ok("① KV 캐시 256MiB", /0\.25GiB/.test(await p.locator('[data-part="extra"]').innerText()));
    await p.locator('input[data-key="layers"]').fill(""); ok("① 빈 입력을 알림", (await p.locator('input[data-key="layers"]').getAttribute("aria-invalid")) === "true" && (await clean(p)));
    const shared = await p.evaluate(() => location.href); const q = await open(); await q.goto(shared); await q.locator(".ml").waitFor();
    ok("공유 주소로 조건 복원", (await q.locator('[data-key="bits"][data-value="4"]').getAttribute("aria-pressed")) === "true" && (await q.locator('input[data-key="layers"]').inputValue()) === "32"); await q.context().close();

    await lab(p, "memory-structure");
    await p.getByRole("button", { name: "8단에서 12단으로" }).click();
    ok("④ 층을 늘리면 용량만", /36GB.*1\.5배/.test(await row(p, "용량")) && /1,228\.8GB\/s.*같음/.test(await row(p, "이론 대역폭")));
    await p.getByRole("button", { name: "통로 두 배로" }).click();
    ok("④ 통로를 늘리면 대역폭만", /같음/.test(await row(p, "용량")) && /2,457\.6GB\/s.*2배/.test(await row(p, "이론 대역폭")));
    const f1 = await p.locator(".ml-fig svg").innerHTML(); await p.locator('[data-key="path"][data-value="heat"]').click(); const f2 = await p.locator(".ml-fig svg").innerHTML(); await p.locator('[data-key="view"][data-value="top"]').click();
    ok("④ 길과 방향을 바꾸면 그림이 바뀜", f1 !== f2 && f2 !== (await p.locator(".ml-fig svg").innerHTML()) && /메모리를 지나야/.test(await obs(p)));
    await p.locator('select[data-key="real"]').selectOption("3");
    ok("④ 실제 규격", /2,995\.2/.test(await row(p, "이론 대역폭")) && /실제 규격/.test(await p.locator('[data-part="panel"]').innerText()));
    await slide(p, "layers", 8); ok("④ 직접 바꾸면 가상 조건", (await p.locator('select[data-key="real"]').inputValue()) === "");

    await lab(p, "hbm-process");
    const draw = new Set(); for (let i = 0; i < 15; i++) { await p.locator('[data-step="' + i + '"]').click(); draw.add(await p.locator(".ml-fig svg").innerHTML()); }
    ok("② 15단계 그림이 모두 다름", draw.size === 15);
    await p.locator('[data-step="12"]').click(); const cuts = [], flows = []; for (const m of ["ncf", "muf", "hcb"]) { await p.locator('[data-key="m"][data-value="' + m + '"]').click(); cuts.push(await p.locator(".ml-fig svg").innerHTML()); flows.push(await p.locator(".ml-flow").innerText()); }
    ok("② 접합 방법마다 단면과 순서가 다름", new Set(cuts).size === 3 && new Set(flows).size === 3 && !/solder/.test(cuts[2].split("arrow")[1].split('class="base"')[1].split("die")[1]));
    await p.locator('[data-flip="bad"]').click(); ok("② 불량 보기", /불량 예시 · 빈틈/.test(await obs(p)) && /bad-ring/.test(await p.locator(".ml-fig svg").innerHTML()));
    await p.locator('[data-step="0"]').click(); await p.locator('[data-key="zone"][data-value="io"]').click(); ok("② 아직 없는 부분은 언제 나오는지 안내", /12단계부터/.test(await p.locator(".ml-zone").innerText()));

    await lab(p, "bonding-yield");
    const w1 = await row(p, "W2W 양품"); await slide(p, "q", 80); await slide(p, "q", 92);
    ok("③ 수율을 되돌리면 같은 결과", (await row(p, "W2W 양품")).startsWith(w1.split(" ")[0]) && !/seed=/.test(await p.evaluate(() => location.hash)));
    await p.locator('[data-act="seed"]').click(); ok("③ 새 불량 분포", /seed=8/.test(await p.evaluate(() => location.hash)));
    await p.locator('[data-act="reset"]').click();
    await p.getByRole("button", { name: "고수율" }).click(); const hi = await obs(p); await p.getByRole("button", { name: "저수율" }).click(); const lo = await obs(p); await p.getByRole("button", { name: "접합 비용 역전" }).click(); const rev = await obs(p);
    ok("③ 조건 묶음마다 손익이 바뀜", /W2W가 낮/.test(hi) && /D2W가 낮/.test(lo) && /W2W가 낮/.test(rev));
    await slide(p, "q", 0); ok("③ 양품 0개", /계산 불가/.test(await row(p, "W2W 개당 비용")) && (await clean(p)));
    for (const k of ["p", "q", "bW", "bD"]) await slide(p, k, 100); ok("③ 모두 100%", /^52개/.test(await row(p, "W2W 양품")) && /^52개/.test(await row(p, "D2W 양품")));
    await p.locator('[data-cell="0"]').first().click(); ok("③ 칸을 눌러 따라가기", /1번 자리/.test(await p.locator('[data-part="panel"]').innerText()));
    ok("③ 피치 25배", /10,000개/.test(await p.locator(".ml-pitch").innerText()) && /25배/.test(await p.locator('[data-part="pitch"]').innerText()));

    await lab(p, "memory-map");
    const paths = new Set(); for (const r of ["load", "token", "long", "short"]) { if ((await p.locator('[data-key="route"][data-value="' + r + '"]').getAttribute("aria-pressed")) !== "true") await p.locator('[data-key="route"][data-value="' + r + '"]').click(); paths.add(await p.locator(".ml-fig svg").innerHTML()); }
    ok("⑤ 네 가지 길이 모두 다름", paths.size === 4);
    await p.locator('g[data-node="cxl"]').focus(); await p.keyboard.press("Enter");
    ok("⑤ 키보드로 고르기", /연결 규격/.test(await p.locator(".ml-node").innerText()) && (await p.evaluate(() => document.activeElement.dataset.node)) === "cxl");
    await p.locator('g[data-node="ssd"]').click(); ok("⑤ 근거가 없으면 비워 둠", /공개 자료 미확인/.test(await p.locator(".ml-node").innerText()));
    await p.locator('[data-key="tab"][data-value="type"]').click(); ok("⑤ 분류", /연결 규격[\s\S]*CXL[\s\S]*연산 방식[\s\S]*PIM/.test(await p.locator(".ml-groups").innerText()));
    await p.locator('select[data-key="y"]').selectOption("cxl"); ok("⑤ 둘을 비교", /이 구조가 필요한 이유/.test(await p.locator('[data-part="pair"]').innerText()) && /분류가 다른/.test(await p.locator('[data-part="pair"]').innerText()));

    await p.locator('[data-act="clear"]').click(); ok("⑤ 선택 해제", /하나를 고르면/.test(await p.locator(".ml-node").innerText()) && (await p.locator("g.node.sel").count()) === 0);
    await p.locator('[data-key="tab"][data-value="place"]').click(); await p.locator('[data-act="all"]').click(); ok("⑤ 전체 보기", (await p.locator("g.node.used").count()) === 0 && (await p.locator("g.node").count()) === 13);
    await p.reload(); await p.locator(".ml").waitFor(); ok("⑤ 전체 보기 상태도 주소로 복원", /하나를 고르면/.test(await p.locator(".ml-node").innerText()) && (await p.locator("g.node.used").count()) === 0);

    /* 지시문의 첫 질문, 입체 그림, 쓰지 못한 양품, 양품률, 확대 */
    for (const [id, first] of [["ai-inference", /첫 글자를 보여 주기까지/], ["bonding-yield", /왜 웨이퍼를 통째로/], ["memory-map", /자주 쓰는 데이터와 큰 데이터/]]) { await lab(p, id); ok(id + " 첫 질문", first.test(await p.locator(".ml-ask").innerText())); }
    for (const id of IDS) { await lab(p, id); await p.evaluate(() => scrollTo(0, 0)); const b = await p.locator(".ml-obs").boundingBox(); ok(id + " 첫 화면에 그림·조작·결과", b.y + 30 < 900); }
    await lab(p, "memory-structure&view=iso"); const s8 = await p.locator(".ml-fig svg").innerHTML(); await slide(p, "layers", 12);
    ok("④ 입체 그림이 층수를 따름", (await p.locator(".ml-fig svg .die").count()) > 0 && s8 !== (await p.locator(".ml-fig svg").innerHTML()));
    await lab(p, "bonding-yield&step=3"); await p.locator(".ml-eng summary").click();
    const waste = Number((await p.locator(".ml-out .ml-small").innerText()).match(/버린 칩 (\d+)/)[1]);
    ok("③ 쓰지 못한 양품 수가 그림과 같음", waste === 94 && (await p.locator(".ml-fig svg [class^=idle-]").count()) === 94 + 1 + 3);
    ok("③ 완성 양품과 양품률", /완성 양품\s+28개\s+43개/.test(await p.locator('[data-part="cost"]').innerText()) && /53\.8%\s+82\.7%/.test(await p.locator('[data-part="cost"]').innerText()));
    const m = await open({ viewport: { width: 360, height: 800 } });
    for (const id of IDS) {
      await lab(m, id); const w0 = await m.locator(".ml-fig svg").evaluate((n) => n.getBoundingClientRect().width); await m.locator('[data-zoom="1"]').click(); await m.locator('[data-zoom="1"]').click();
      const w2 = await m.locator(".ml-fig svg").evaluate((n) => n.getBoundingClientRect().width); assert.ok(w2 > w0 * 1.9 && (await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), id + " 확대");
      const small = await m.evaluate(() => { document.querySelectorAll(".ml details").forEach((d) => (d.open = true)); return [...document.querySelectorAll(".ml button, .ml select, .ml summary, .ml a, .lab-tabs a, .lab-quiz label")].map((n) => [n.innerText, n.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 23.5 || r.height < 23.5)).map(([t, r]) => t + Math.round(r.width) + "x" + Math.round(r.height)); });
      assert.deepEqual(small, [], id + " 터치 크기"); await m.locator('[data-act="reset"]').click(); assert.equal(await m.locator('[data-part="zoom"]').innerText(), "100%");
    }
    ok("휴대폰에서 확대·축소와 터치 크기", true); await m.context().close();

    /* 이동과 정리 */
    await lab(p, "ai-inference"); await p.locator('[data-act="play"]').click();
    for (let i = 0; i < 3; i++) for (const id of IDS) await p.locator('.lab-tabs a[href="#labs?lab=' + id + '"]').click();
    ok("빠르게 바꿔도 하나만 남음", (await p.locator(".ml").count()) === 1);
    const h = await p.evaluate(() => location.hash); await p.waitForTimeout(3000); ok("떠난 실험의 재생이 주소를 바꾸지 않음", (await p.evaluate(() => location.hash)) === h);
    await p.goBack(); ok("뒤로 가기", (await p.locator(".ml").getAttribute("data-lab")) === "bonding-yield"); await p.goForward(); ok("앞으로 가기", (await p.locator(".ml").getAttribute("data-lab")) === "memory-map");

    /* 목록과 검색 */
    await go(p, "tech"); await p.locator(".ml-cards").waitFor();
    ok("기술 백과에서 두 책 바로 아래에 다섯 실험", (await p.locator(".ml-cards li").count()) === 5 && (await p.evaluate(() => { const n = document.querySelectorAll(".next-card"), c = document.querySelector(".ml-cards"); return n[n.length - 1].nextElementSibling === c; })));
    await go(p, "labs"); ok("학습 랩에도 같은 목록", (await p.locator(".ml-cards li").count()) === 5 && (await p.locator("#lab-wavelength").count()) === 1);

    /* 책과 연결: 모든 링크를 따라갔다가 읽던 장으로 돌아온다 */
    const books = ["book", "scroll"].map(async (mode) => {
      const c = await open(); await c.addInitScript((m) => { try { localStorage.setItem("siliconLibrary:techReader:v1", m); } catch (e) { /* 빈 문서 */ } }, mode);
      for (const book of ["hbm", "zhbm"]) {
        await go(c, "n-" + book); await c.locator(".nt-try").first().waitFor({ state: "attached" });
        const links = await c.locator(".nt-try a").evaluateAll((n) => n.map((a) => [a.getAttribute("href"), a.closest("[data-chapter]").dataset.chapter]));
        for (const [href, ch] of links) {
          await go(c, href.slice(1)); await c.locator('[data-nav="book"]').waitFor(); assert.match(await c.locator('[data-nav="book"]').innerText(), /읽던 장으로/);
          await c.locator('[data-nav="book"]').click(); await c.locator('[data-chapter="' + ch + '"] h3').waitFor(); await c.waitForTimeout(120);
          const box = await c.evaluate((id) => { const r = document.querySelector('[data-chapter="' + id + '"] h3').getBoundingClientRect(), v = document.querySelector(".tr-view").getBoundingClientRect(); return { x: r.left >= v.left - 2 && r.right <= v.right + 2, y: r.top >= -2 && r.top < innerHeight }; }, ch);
          assert.ok(mode === "book" ? box.x : box.y, mode + " " + book + " " + ch);
        }
        ok("『" + book + "』 실험 링크 " + links.length + "개 왕복 (" + mode + ")", links.length >= 7);
      }
      await c.context().close();
    });

    /* 화면 크기, 색 모드, 움직임 줄이기 */
    const sizes = [360, 768, 1440].flatMap((width) => ["light", "dark"].map((colorScheme) => [width, colorScheme])).map(async ([width, colorScheme]) => {
      const c = await open({ viewport: { width, height: 800 }, colorScheme, reducedMotion: "reduce" });
      for (const page of [...IDS.map((i) => "labs?lab=" + i), "labs", "tech"]) {
        await go(c, page); await c.locator(".ml, .ml-cards").first().waitFor(); await c.locator(".ml details").evaluateAll((n) => n.forEach((d) => (d.open = true)));
        assert.ok(await c.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page + " 가로 넘침 " + width);
        assert.ok(await c.evaluate(() => [...document.querySelectorAll(".ml-fig svg")].every((s) => { const v = s.getBoundingClientRect(); return [...s.querySelectorAll("text")].every((t) => { const r = t.getBoundingClientRect(); return r.left >= v.left - 2 && r.right <= v.right + 2; }); })), page + " 그림 글자 잘림 " + width);
        assert.equal(await c.evaluate(() => document.getAnimations().length), 0, page + " 움직임 줄이기");
      }
      ok(width + "px " + colorScheme + " 넘침 없음, 움직임 줄이기", true); await c.context().close();
    });
    await Promise.all([...books, ...sizes]);
    assert.deepEqual(errors, []); ok("콘솔 오류 없음", true);
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
