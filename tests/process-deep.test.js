"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const d = require("../silicon-library/src/process-deep.js"), F = d.formulas;
const near = (a, b, r = .02) => assert.ok(Math.abs(a - b) <= Math.abs(b) * r, a + " ≈ " + b);
const all = id => [d.topics[id].lead, d.topics[id].vars, d.topics[id].why, d.topics[id].limit, ...d.topics[id].find].join(" ");

test("공정 13개에 식·계산·근거·한계·출처가 모두 있다", () => {
  assert.equal(d.ids.length, 13);
  for (const id of d.ids) {
    const t = d.topics[id];
    for (const k of ["ask", "lead", "eq", "vars", "limit", "why"]) assert.ok(t[k], id + "." + k);
    assert.ok(t.find.length >= 2 && t.refs.length >= 2, id);
    const used = new Set([...all(id).matchAll(/\[(\d)\]/g)].map(m => +m[1]));
    assert.deepEqual([...used].sort(), t.refs.map((_, i) => i + 1), id + " 출처 번호");
    t.find.forEach(s => assert.match(s, /\[\d\]/, id + " 출처 없는 문장: " + s));
    t.refs.forEach(r => assert.match(r[1], /^https?:\/\//));
  }
});
test("슬라이더의 양 끝과 모든 선택에서 값과 그래프가 유한하다", () => {
  for (const id of d.ids) {
    const t = d.topics[id];
    let sets = [{}];
    t.inputs.forEach(q => { const vs = q.opts ? q.opts.map(o => o[0]) : [q.min, q.val, q.max]; sets = sets.flatMap(s => vs.map(v => ({...s, [q.id]: v}))); });
    for (const s of sets) {
      const r = JSON.stringify(t.calc(s)); assert.doesNotMatch(r, /NaN|Infinity|undefined|범위 밖/, id + JSON.stringify(s) + r);
      const c = t.chart(s); c.s.forEach(([, f]) => [c.x[0], (c.x[0] + c.x[1]) / 2, c.x[1]].forEach(x => assert.ok(Number.isFinite(f(x)), id)));
    }
    assert.doesNotMatch(d.render(id), /NaN|undefined/);
  }
});
test("논문의 값과 식이 맞는다", () => {
  near(F.aldFactor(43), 3000);                        // Gordon 2003: 종횡비 43, 3 L → 9×10³ L
  near(F.photons(1, 193) / F.photons(1, 13.5), 14.3); // Fukuda 2020: 약 1/14
  near(F.cuRise(2, 200), 4.3);                        // Ong 2022
  near(F.boronD(950), 4.2e-15);
  near(Math.atan(1 / 53) * 180 / Math.PI, 1.08);      // Huang 2019: 약 1°
  const [A, B] = [.165, .0117], x = F.oxide("dry", 1000, 1) / 1000; near(x * x + A * x, B * 1.37, 1e-9);
  near(F.nf3(100, 1, .95).cf4, 100 * .038 * (1 - .95 * .89), 1e-9);
});
test("관계의 방향이 맞는다", () => {
  near(F.collapse(100, 10, 15, 72, 0) / F.collapse(50, 10, 15, 72, 0), 1 / 16, 1e-9);
  near(F.warp(100, .75, 1.5, 12, 150) / F.warp(50, .75, 1.5, 12, 150), 4, 1e-9);
  near(F.diffLen(1000, 1, 100) / F.diffLen(1000, 1, 1), 10, 1e-9);
  near(F.escape(.8, .99, 1), 1 - Math.pow(.8, .01), 1e-9);
  assert.ok(F.yieldNB(1, 1, .5) > F.yieldNB(1, 1, 100));
});
