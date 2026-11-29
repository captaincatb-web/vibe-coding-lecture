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
