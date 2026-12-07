"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {loadData} = require("../scripts/load-silicon-library");
const compare = require("../silicon-library/src/company-compare-core");
require("../silicon-library/src/company-shelves-data");

const snapshot = globalThis.SiliconCompanyShelvesData;
const {B} = loadData();

test("the six profile groups match the published roster without duplicate corporate IDs", () => {
  assert.match(snapshot.source.commit, /^[0-9a-f]{40}$/);
  assert.match(snapshot.source.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(snapshot.groups.map(group => group.id), ["g1","g2","g3","g4","g5","g6"]);
  assert.deepEqual(snapshot.groups.slice(3).map(group => group.label), ["4그룹 · 장비","5그룹 · 부품","6그룹 · 원자재"]);
  const companies = snapshot.groups.flatMap(group => group.companies);
  assert.equal(new Set(companies.map(company => company.corp)).size, companies.length);
  assert.ok(companies.length >= 223);
  for (const company of companies) {
    assert.match(company.corp, /^\d{8}$/);
    assert.ok(company.name.length);
    if (company.ticker) assert.match(company.ticker, /^[0-9A-Z]{6}$/);
    if (company.website) {
      const url = new URL(company.website);
      assert.ok(["https:","http:"].includes(url.protocol) && !url.username && !url.password);
    }
    const filings = company.filings || [];
    assert.equal(new Set(filings.map(item => item[1])).size, filings.length);
    assert.ok(filings.length <= 3);
    for (const [filing, title, date] of filings) {
      assert.match(filing, /^\d{14}$/);
      assert.match(date, /^\d{8}$/);
      assert.ok(title.length);
    }
    assert.deepEqual(filings.map(item => item[2]), filings.map(item => item[2]).sort().reverse());
    if (company.annual) {
      const {years, rows, periods, reports} = company.annual;
      assert.ok(years.length && years.every(Number.isInteger));
      assert.ok(rows.length && rows.every(([, cells]) =>
        cells.length === years.length && cells.every(value => value === null || Number.isFinite(value))));
      assert.ok(years.every((_, index) => rows.some(([, cells]) => cells[index] !== null)));
      if (periods) {
        const known = periods.filter(Boolean);
        assert.equal(periods.length, years.length);
        assert.equal(new Set(known).size, known.length);
        assert.ok(periods.every(value => value === null || /^\d{4}-(0[1-9]|1[0-2])$/.test(value)));
      }
      if (reports) assert.ok(reports.length === periods.length && reports.every((value, index) => value === null ||
        (/^\d{14}$/.test(value) && value.slice(0, 6) >= periods[index]?.replace("-", ""))));
    }
    if (company.book != null) assert.ok(B[company.book] && !B[company.book].ref);
  }
  const tse = companies.find(company => company.name === "티에스이");
  assert.equal(B[tse.book].n, "TSE");
});

test("comparison aligns exact closing periods, keeps missing values empty, and preserves zero", () => {
  const items = snapshot.groups.flatMap(group => group.companies);
  const catalog = new Map(items.map(company => [company.corp, company]));
  const march = catalog.get("00218052");
  const wonik = catalog.get("01135941");
  const hanmi = catalog.get("00161383");
  assert.ok(march.annual.periods.includes("2026-03"));
  assert.ok(wonik.annual.periods.includes("2025-12"));
  assert.equal(items.find(company => company.name === "버슘머트리얼즈한양기공").annual.periods.at(-1), "2025-12");
  assert.deepEqual(compare.selection([march.corp, "garbage", march.corp, wonik.corp, hanmi.corp, "01957282"], catalog),
    [march.corp, wonik.corp, hanmi.corp]);
  const model = compare.summary([wonik, hanmi, march]);
  assert.equal(model.period, "2025-12");
  assert.equal(model.coverage, 2);
  assert.equal(model.columns[2].values.size, 0);
  const other = compare.summary([wonik, march], "2026-03");
  assert.equal(other.columns[0].reason, "해당 결산 자료 없음");
  assert.match(other.columns[1].receipt, /^\d{14}$/);
  const partial = compare.summary([wonik, catalog.get("01957282")]);
  assert.equal(partial.columns[1].reason, "연간 재무 미수록");
  const entry = {annual: {periods: ["2025-12"], rows: [["매출액", [100]], ["영업이익", [0]]]}};
  assert.equal(compare.summary([entry]).columns[0].values.get("영업이익률"), 0);
});

test("the trend and CSV use exact closing dates, protect text cells, and retain numeric zero", () => {
  const companies = [
    {name: ' =HYPERLINK("외부")', corp: "12345678", ticker: "012345", annual: {
      periods: ["2023-12", "2025-12"],
      rows: [["매출액", [110, 100]], ["영업이익", [-20, 0]]],
    }},
    {name: "테스트", corp: "00000001", annual: {
      periods: [null, "2025-03"],
      rows: [["매출액", [70, 80]]],
    }},
  ];
  const trend = compare.timeline(companies);
  assert.deepEqual(trend.map(row => row.period), ["2023-12", "2025-03", "2025-12"]);
  assert.equal(trend[1].columns[0].values.size, 0);
  assert.equal(trend[2].columns[0].values.get("영업이익률"), 0);
  assert.equal(trend[2].columns[1].reason, "해당 결산 자료 없음");
  const csv = compare.csv(trend, ({company}) => "https://example.test/" + company.corp, "2026-11-28");
  assert.ok(csv.startsWith("\uFEFF"));
  assert.equal(csv.trimEnd().split("\r\n").length, 7);
  assert.match(csv, /"' =HYPERLINK\(""외부""\)","012345","12345678"/);
  assert.match(csv, /"2023-12","개별·별도",110,-20,-18\.2/);
  assert.match(csv, /"2025-12","개별·별도",100,0,0/);
  assert.match(csv, /"2025-12","",,,,,,,,"해당 결산 자료 없음","https:\/\/example\.test\/00000001","2026-11-28"/);
});
