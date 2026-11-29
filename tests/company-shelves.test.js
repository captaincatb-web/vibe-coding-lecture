"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {loadData} = require("../scripts/load-silicon-library");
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
      const {years, rows} = company.annual;
      assert.ok(years.length && years.every(Number.isInteger));
      assert.ok(rows.length && rows.every(([, cells]) =>
        cells.length === years.length && cells.every(value => value === null || Number.isFinite(value))));
      assert.ok(years.every((_, index) => rows.some(([, cells]) => cells[index] !== null)));
    }
    if (company.book != null) assert.ok(B[company.book] && !B[company.book].ref);
  }
  const tse = companies.find(company => company.name === "티에스이");
  assert.equal(B[tse.book].n, "TSE");
});
