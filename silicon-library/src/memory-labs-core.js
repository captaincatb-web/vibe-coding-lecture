/* AI 메모리 실험 다섯 가지의 순수 계산. 화면과 문장은 다루지 않으며, 반올림하지 않은 값을 돌려준다. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiliconMemoryLabCore = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function num(value, min, max, name) {
    if ((typeof value !== "number" && typeof value !== "string") || String(value).trim() === "")
      throw new RangeError(name + " 값을 확인하세요.");
    var n = Number(value);
    if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(name + " 입력 범위를 벗어났습니다.");
    return n;
  }
  function int(value, min, max, name) {
    var n = num(value, min, max, name);
    if (!Number.isInteger(n)) throw new RangeError(name + "은(는) 정수입니다.");
    return n;
  }

  /* ① 가중치 용량과 순차 생성의 이론 상한. 1 TB = 1,000 GB */
  function weights(billions, bits) {
    return (num(billions, 0.1, 10000, "매개변수 수") * num(bits, 1, 32, "정밀도")) / 8;
  }
  function tokenCeiling(billions, bits, tbPerSecond) {
    var gb = weights(billions, bits);
    return { weights_gb: gb, tokens_per_s: (num(tbPerSecond, 0.001, 1000, "대역폭") * 1000) / gb };
  }
  /* 가중치 읽기와 그 밖의 시간을 차례로 한다고 본 단순 합. 실제로는 일부가 겹쳐 진행된다 */
  function tokenTime(billions, bits, tbPerSecond, otherMs) {
    var c = tokenCeiling(billions, bits, tbPerSecond), read = 1000 / c.tokens_per_s, total = read + num(otherMs, 0, 1e6, "그 밖의 시간");
    return { weights_gb: c.weights_gb, ceiling: c.tokens_per_s, read_ms: read, total_ms: total, tokens_per_s: 1000 / total };
  }
  function kvCache(o) {
    var bytes = 2 * int(o.layers, 1, 1000, "층 수") * int(o.heads, 1, 1024, "KV 헤드 수") * int(o.dim, 1, 8192, "헤드 차원") *
      int(o.tokens, 1, 10000000, "토큰 수") * int(o.batch, 1, 100000, "배치 크기") * num(o.bytes, 0.5, 8, "원소당 바이트");
    return { bytes: bytes, mib: bytes / 1048576, gib: bytes / 1073741824, gb: bytes / 1e9 };
  }

  /* ③ 같은 좌표의 웨이퍼 격자. 원 안에 들어오는 칸만 유효 위치로 센다 */
  function sites(size) {
    var d = int(size, 2, 20, "격자 크기"), r = d / 2, out = [];
    for (var y = 0; y < d; y++) for (var x = 0; x < d; x++) if (Math.hypot(x + 0.5 - r, y + 0.5 - r) <= r - 0.08) out.push([x, y]);
    return out;
  }
  /* mulberry32: 같은 시드는 언제나 같은 분포를 만든다 */
  function random(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* 다이마다 고정된 난수를 먼저 뽑는다. 수율만 바꾸면 불량 위치가 늘거나 줄 뿐 자리를 옮기지 않는다 */
  function lots(n, layers, p, q, seed) {
    n = int(n, 1, 400, "유효 위치 수"); layers = int(layers, 1, 16, "적층 수");
    p = num(p, 0, 1, "로직 수율"); q = num(q, 0, 1, "DRAM 수율");
    var next = random(int(seed, 0, 4294967295, "시드")), logic = [], dram = [], i, l;
    for (i = 0; i < n; i++) logic.push(next() < p);
    for (l = 0; l < layers; l++) { dram.push([]); for (i = 0; i < n; i++) dram[l].push(next() < q); }
    return { logic: logic, dram: dram };
  }
  function rolls(count, layers, seed) {
    var next = random((seed ^ 0x9e3779b9) >>> 0), out = [];
    for (var i = 0; i < count; i++) { out.push([]); for (var l = 0; l < layers; l++) out[i].push(next()); }
    return out;
  }
  function bonded(row, rate) { return row.every(function (v) { return v < rate; }); }
  /* 같은 좌표끼리 결합. state: good | logic(로직 불량) | dram(DRAM 불량) | bond(접합 실패) */
  function w2w(lot, rate, seed) {
    rate = num(rate, 0, 1, "접합 성공률");
    var L = lot.dram.length, dice = rolls(lot.logic.length, L, seed || 0), wasted = 0;
    var cells = lot.logic.map(function (ok, i) {
      var goodDram = lot.dram.filter(function (w) { return w[i]; }).length, all = ok && goodDram === L;
      if (!all) wasted += goodDram + (ok ? 1 : 0);
      return { state: !ok ? "logic" : goodDram < L ? "dram" : bonded(dice[i], rate) ? "good" : "bond" };
    });
    return { cells: cells, good: count(cells, "good"), assembled: cells.length, wasted: wasted };
  }
  /* 불량을 모두 골라내고 남은 양품만 정상 로직 위에 쌓는다. state: good | bond | logic | short(다이 부족) */
  function d2w(lot, rate, seed) {
    rate = num(rate, 0, 1, "접합 성공률");
    var L = lot.dram.length, pool = 0, logicGood = lot.logic.filter(Boolean).length, dice = rolls(lot.logic.length, L, (seed || 0) + 1), k = 0;
    lot.dram.forEach(function (w) { pool += w.filter(Boolean).length; });
    var K = buildable(logicGood, pool, L);
    var cells = lot.logic.map(function (ok) {
      if (!ok) return { state: "logic" };
      if (k >= K) return { state: "short" };
      return { state: bonded(dice[k++], rate) ? "good" : "bond" };
    });
    return { cells: cells, good: count(cells, "good"), assembled: K, pool: pool, logicGood: logicGood, unusedDram: pool - K * L, unusedLogic: logicGood - K };
  }
  function count(cells, state) { return cells.filter(function (c) { return c.state === state; }).length; }
  function buildable(logicGood, dramGood, layers) {
    return Math.min(int(logicGood, 0, 1e6, "정상 로직 수"), Math.floor(int(dramGood, 0, 1e8, "정상 DRAM 수") / int(layers, 1, 16, "적층 수")));
  }
  function expectW2W(n, p, q, layers, rate) {
    return n * num(p, 0, 1, "로직 수율") * Math.pow(num(q, 0, 1, "DRAM 수율"), layers) * Math.pow(num(rate, 0, 1, "접합 성공률"), layers);
  }
  function expectD2W(k, layers, rate) { return k * Math.pow(num(rate, 0, 1, "접합 성공률"), layers); }
  /* 공통 비용 + W2W: 일괄 접합 L회 / D2W: 선별비 + 개별 접합 K×L회. 시간은 접합만 센 직렬 작업 */
  function cost(kind, o) {
    var common = num(o.common, 0, 1e9, "공통 비용"), each = num(o.each, 0, 1e9, "접합 비용"), t = num(o.time, 0, 1e9, "접합 시간");
    var L = int(o.layers, 1, 16, "적층 수"), ops = kind === "w2w" ? L : int(o.assembled, 0, 1e6, "구성 가능 수") * L;
    var sort = kind === "w2w" ? 0 : num(o.sort, 0, 1e9, "검사·절단 비용"), total = common + sort + ops * each, time = ops * t, good = num(o.good, 0, 1e6, "양품 수");
    return { total: total, ops: ops, time: time, unit: good > 0 ? total / good : null, rate: good > 0 && time > 0 ? good / time : null };
  }
  function density(pitch) { var p = num(pitch, 0.1, 1000, "피치"); return Math.pow(1000 / p, 2); }

  /* ④ 적층 용량과 이론 대역폭 */
  function stack(o) {
    return {
      capacity_gb: num(o.dieGb, 0.1, 100, "다이당 용량") * int(o.layers, 1, 64, "적층 수"),
      bandwidth_gbs: (int(o.io, 1, 1000000, "데이터 I/O 수") * num(o.pin, 0.1, 200, "핀당 속도")) / 8,
    };
  }

  /* 주소 매개변수: 허용 목록과 범위를 벗어나면 기본값 */
  function read(params, spec) {
    var out = {};
    Object.keys(spec).forEach(function (k) {
      var s = spec[k], raw = params.get(k), n;
      out[k] = s.def;
      if (raw === null || raw.length > 40) return;
      if (s.of) { var hit = s.of.filter(function (v) { return String(v) === raw; })[0]; if (hit !== undefined) out[k] = hit; return; }
      n = raw.trim() === "" ? NaN : Number(raw);
      if (Number.isFinite(n) && n >= s.min && n <= s.max && (!s.int || Number.isInteger(n))) out[k] = n;
    });
    return out;
  }
  return { num: num, weights: weights, tokenCeiling: tokenCeiling, tokenTime: tokenTime, kvCache: kvCache, sites: sites, lots: lots, w2w: w2w, d2w: d2w, buildable: buildable,
    expectW2W: expectW2W, expectD2W: expectD2W, cost: cost, density: density, stack: stack, read: read };
});
