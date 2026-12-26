"use strict";
const test = require("node:test");
const assert = require("node:assert");
require("../silicon-library/src/company-shelves-data.js");
globalThis.document = undefined;
require("../silicon-library/src/company-explain.js");
const E = globalThis.SiliconCompanyExplain;
const companies = globalThis.SiliconCompanyShelvesData.groups.flatMap(g => g.companies.map(c => Object.assign({group: g.id, groupLabel: g.label}, c)));

test("서재 해설이 없는 프로필 기업 수를 센다", () => {
  assert.strictEqual(E.count(), companies.filter(c => c.book == null).length);
  assert.ok(E.count() > 150);
});

test("해설은 공시 수치에서만 문장을 만든다", () => {
  const withData = companies.find(c => c.annual && c.annual.rows.find(r => r[0] === "매출액"));
  const e = E.explain(withData);
  assert.match(e.intro, new RegExp(withData.name));
  assert.ok(e.perf.length >= 1);
  assert.ok(e.questions.length >= 2);
  const none = E.explain(Object.assign({}, withData, {annual: null}));
  assert.deepStrictEqual(none.perf, ["수록된 연간 재무 수치가 없어 실적 해설을 만들지 않았습니다."]);
});

test("0원 기준 매출은 두 공시 금액으로 설명하고 성장률을 만들지 않는다", () => {
  const e = E.explain(Object.assign({}, companies[0], {
    annual: { years: [2024, 2025], rows: [["매출액", [0, 12]]] },
  }));
  assert.strictEqual(e.perf[0], "매출은 2024년 0억 원, 2025년 12억 원입니다.");
});

test("프로필 해설 전체를 열 수 있고 새로 분류한 28곳은 근거가 있다", () => {
  const explanations = companies.filter(c => c.book == null).map(E.explain);
  const reviewed = explanations.filter(e => e.fieldSource);
  assert.strictEqual(reviewed.length, 28);
  assert.ok(reviewed.every(e => e.fieldSource.startsWith("https://") && e.role));
});

test("분야 자료가 없는 기업은 공시 업종만 보여 주고 공정 역할을 만들지 않는다", () => {
  const plain = companies.filter(c => c.book == null).map(c => [c, E.explain(c)]).filter(([, e]) => e.industry);
  assert.ok(plain.length > 200);
  assert.ok(plain.every(([c, e]) => !e.role && (!c.industry || e.industry.includes(c.industry))));
  assert.ok(companies.every(c => !/&nbsp/.test(c.address || "")));
});
