"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const c = require("../silicon-library/src/memory-labs-core.js");
const near = (a, b, e = 0.005) => assert.ok(Math.abs(a - b) < e, a + " ≈ " + b);

test("가중치 용량과 토큰 상한", () => {
  const a = c.tokenCeiling(70, 8, 3.35), b = c.tokenCeiling(70, 4, 3.35);
  assert.equal(a.weights_gb, 70); near(a.tokens_per_s, 47.857);
  assert.equal(b.weights_gb, 35); near(b.tokens_per_s, 95.714);
});
test("KV 캐시는 배치에 비례한다", () => {
  const o = { layers: 32, heads: 8, dim: 128, tokens: 1024, batch: 1, bytes: 2 };
  assert.equal(c.kvCache(o).bytes, 134217728); assert.equal(c.kvCache(o).mib, 128);
  assert.equal(c.kvCache({ ...o, batch: 2 }).mib, 256);
});
test("층수는 용량을, I/O 수는 대역폭을 바꾼다", () => {
  const o = { dieGb: 3, io: 1024, pin: 9.6 };
  const a = c.stack({ ...o, layers: 8 }), b = c.stack({ ...o, layers: 12 });
  assert.equal(a.capacity_gb, 24); assert.equal(b.capacity_gb, 36);
  near(a.bandwidth_gbs, 1228.8, 1e-9); assert.equal(a.bandwidth_gbs, b.bandwidth_gbs);
  assert.equal(c.stack({ ...o, layers: 8, io: 2048 }).bandwidth_gbs, a.bandwidth_gbs * 2);
});
test("피치 50µm에서 10µm로 줄이면 밀도 25배", () => {
  assert.equal(c.density(50), 400); assert.equal(c.density(10), 10000); assert.equal(c.density(10) / c.density(50), 25);
});
test("W2W 기대값, 모의 결과는 정수", () => {
  near(c.expectW2W(100, 1, 0.95, 4, 1), 81.45);
  const r = c.w2w(c.lots(100, 4, 1, 0.95, 7), 1, 7);
  assert.ok(Number.isInteger(r.good) && r.good >= 0 && r.good <= 100);
});
test("모의 결과의 평균은 기대값에 가깝다", () => {
  let w = 0, d = 0, e = 0; const runs = 400;
  for (let s = 0; s < runs; s++) {
    const lot = c.lots(52, 4, 0.9, 0.9, s), x = c.d2w(lot, 0.97, s);
    w += c.w2w(lot, 0.98, s).good; d += x.good; e += c.expectD2W(x.assembled, 4, 0.97);
  }
  near(w / runs, c.expectW2W(52, 0.9, 0.9, 4, 0.98), 0.8); near(d / runs, e / runs, 0.4);
});
test("같은 불량 분포에서 W2W 0개, D2W 2개", () => {
  const lot = { logic: [true, true, true, true], dram: [[true, true, false, false], [false, false, true, true]] };
  assert.equal(c.w2w(lot, 1).good, 0); assert.equal(c.w2w(lot, 1).wasted, 8);
  const d = c.d2w(lot, 1); assert.equal(d.good, 2); assert.equal(d.assembled, 2); assert.equal(d.unusedDram, 0); assert.equal(d.unusedLogic, 2);
});
test("D2W는 양품 수를 넘겨 만들 수 없다", () => {
  assert.equal(c.buildable(90, 301, 4), 75); assert.equal(c.expectD2W(75, 4, 1), 75);
});
test("비용 비교와 양품 0개", () => {
  const o = { common: 100, layers: 2, good: 10, time: 1 };
  assert.equal(c.cost("w2w", { ...o, each: 10 }).unit, 12);
  assert.equal(c.cost("d2w", { ...o, each: 1, sort: 10, assembled: 10 }).unit, 13);
  const zero = c.cost("d2w", { ...o, each: 1, sort: 10, assembled: 0, good: 0 });
  assert.equal(zero.unit, null); assert.equal(zero.rate, null); assert.equal(zero.total, 110);
});
test("수율 0%와 100%에서도 유한한 값", () => {
  for (const y of [0, 1]) {
    const lot = c.lots(52, 16, y, y, 3), w = c.w2w(lot, y, 3), d = c.d2w(lot, y, 3);
    assert.equal(w.good, y * 52); assert.equal(d.good, y * 52);
    assert.ok(Number.isFinite(c.expectW2W(52, y, y, 16, y)));
  }
});
test("같은 시드는 같은 분포, 수율을 낮춰도 불량이 자리를 옮기지 않는다", () => {
  assert.deepEqual(c.lots(52, 4, 0.9, 0.9, 5), c.lots(52, 4, 0.9, 0.9, 5));
  assert.notDeepEqual(c.lots(52, 4, 0.9, 0.9, 5), c.lots(52, 4, 0.9, 0.9, 6));
  const hi = c.lots(52, 4, 0.9, 0.9, 5), lo = c.lots(52, 4, 0.7, 0.7, 5);
  hi.dram.forEach((w, l) => w.forEach((ok, i) => { if (!ok) assert.equal(lo.dram[l][i], false); }));
});
test("빈 입력과 범위 밖 입력은 거절하고, 주소는 기본값으로 되돌린다", () => {
  for (const bad of ["", " ", null, undefined, NaN, Infinity, -1, "abc"]) assert.throws(() => c.tokenCeiling(bad, 8, 3), RangeError);
  const spec = { bw: { min: 1, max: 30, def: 3 }, bits: { of: [16, 8, 4], def: 8 }, L: { min: 1, max: 16, int: true, def: 4 } };
  assert.deepEqual(c.read(new URLSearchParams("bw=999&bits=5&L=2.5"), spec), { bw: 3, bits: 8, L: 4 });
  assert.deepEqual(c.read(new URLSearchParams("bw=&bits=<script>&L=NaN"), spec), { bw: 3, bits: 8, L: 4 });
  assert.deepEqual(c.read(new URLSearchParams("bw=12.5&bits=4&L=16"), spec), { bw: 12.5, bits: 4, L: 16 });
});

test("메모리를 기다리는 시간 밖의 시간을 더하면 토큰 속도가 이론 상한보다 느려진다", () => {
  const only = c.tokenTime(70, 8, 3.35, 0), more = c.tokenTime(70, 8, 3.35, only.read_ms);
  assert.ok(Math.abs(only.tokens_per_s - 47.857) < 0.001 && Math.abs(only.tokens_per_s - only.ceiling) < 1e-9);
  assert.ok(Math.abs(more.tokens_per_s - only.ceiling / 2) < 1e-9);
  assert.throws(() => c.tokenTime(70, 8, 3.35, -1), RangeError);
});
