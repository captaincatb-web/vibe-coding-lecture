/* AI 메모리 실험의 그림. 상태를 받아 SVG 문자열만 만든다. 색은 memory-labs.css 의 클래스가 정한다. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(require("./memory-labs-core.js"), require("./memory-labs-data.js"));
  else root.SiliconMemoryLabFigures = factory(root.SiliconMemoryLabCore, root.SiliconMemoryLabData);
})(typeof globalThis !== "undefined" ? globalThis : this, function (C, D) {
  "use strict";
  var LW = 340;
  function f(n) { return Math.round(n * 10) / 10; }
  function R(x, y, w, h, c, rx) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(Math.max(0, w)) + '" height="' + f(Math.max(0, h)) + '" rx="' + (rx || 0) + '" class="' + c + '"/>'; }
  function T(x, y, s, c, a) { return '<text x="' + f(x) + '" y="' + f(y) + '" class="' + (c || "") + '"' + (a ? ' text-anchor="' + a + '"' : "") + ">" + s + "</text>"; }
  function P(d, c, extra) { return '<path d="' + d + '" class="' + c + '"' + (extra || "") + "/>"; }
  function O(x, y, r, c) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" class="' + c + '"/>'; }
  function G(x, y, s, c) { return '<g transform="translate(' + f(x) + " " + f(y) + ')"' + (c ? ' class="' + c + '"' : "") + ">" + s + "</g>"; }
  /* 끝에 화살촉이 달린 꺾은선. 점선이 진행 방향으로 흐른다 */
  function flow(points, c) {
    var n = points.length, a = points[n - 2], b = points[n - 1], t = Math.atan2(b[1] - a[1], b[0] - a[0]), k = 7;
    var tip = [b, [b[0] - k * Math.cos(t - 0.5), b[1] - k * Math.sin(t - 0.5)], [b[0] - k * Math.cos(t + 0.5), b[1] - k * Math.sin(t + 0.5)]];
    return P("M" + points.map(function (p) { return f(p[0]) + " " + f(p[1]); }).join("L"), "flow " + c) + P("M" + tip.map(function (p) { return f(p[0]) + " " + f(p[1]); }).join("L") + "Z", "tip " + c);
  }
  function wrap(w, h, body, label, group) { return '<svg viewBox="0 0 ' + w + " " + h + '" role="' + (group ? "group" : "img") + '" aria-label="' + label + '">' + body + "</svg>"; }

  /* ───── ① 추론 ───── */
  var IN = ["대한민국", "의", "수도", "는", "어디", "인가요", "?"], OUT = ["서울", "입니다", ".", "끝"];
  var INFER = [
    { t: "질문을 토큰으로 나누기", out: 0, kv: 0, act: "", s: "AI는 문장을 토큰이라는 조각으로 나누어 읽습니다. 아직 큰 계산은 시작하지 않았습니다." },
    { t: "프리필: 질문을 한꺼번에 계산", out: 0, kv: 0, act: "cw", s: "질문의 토큰 7개를 한꺼번에 계산합니다. 가중치를 한 번 읽어 여러 토큰에 함께 쓰므로 GPU가 바쁘게 일합니다." },
    { t: "KV 캐시에 적어 두기", out: 0, kv: 7, act: "k", s: "계산한 내용을 KV 캐시에 적어 둡니다. 다음 토큰을 만들 때 앞 문장을 처음부터 다시 계산하지 않으려는 것입니다." },
    { t: "첫 토큰이 나옴", out: 1, kv: 7, act: "c", s: "다음에 올 토큰의 후보마다 점수를 매겨 ‘서울’을 골랐습니다. 질문이 길수록 프리필이 오래 걸려 첫 글자가 늦게 보입니다." },
    { t: "디코드: 가중치와 KV 캐시 읽기", out: 1, kv: 7, act: "wr", s: "이제 토큰은 하나뿐인데 가중치는 처음부터 끝까지 다시 읽습니다. 계산할 양은 적고 읽을 양은 많아 GPU가 데이터를 기다립니다." },
    { t: "다음 토큰 계산, 캐시 추가", out: 2, kv: 8, act: "ck", s: "‘서울’을 계산해 다음 토큰 ‘입니다’를 만들고, 캐시에 한 칸을 더합니다." },
    { t: "한 토큰씩 되풀이", out: 3, kv: 9, act: "cwrk", s: "토큰 하나마다 ‘읽기 → 계산 → 적기’를 되풀이합니다. 그래서 이 단계의 속도는 메모리 대역폭에 크게 좌우됩니다." },
    { t: "끝 토큰이 나오면 멈춤", out: 4, kv: 10, act: "", s: "끝을 뜻하는 토큰이 나오면 멈춥니다. 답변은 ‘서울입니다.’입니다." },
  ];
  function chips(list, from, x0, y0, max, c) {
    var x = x0, y = y0, h = "";
    list.forEach(function (t, i) {
      var w = Math.max(24, t.length * 14 + 14);
      if (x + w > x0 + max) { x = x0; y += 30; }
      h += G(x, y, R(0, 0, w, 24, "chip " + c + (i >= from ? " off" : ""), 5) + T(w / 2, 17, t, i >= from ? "faint" : "", "middle"));
      x += w + 5;
    });
    return h;
  }
  function inference(s, narrow) {
    var st = INFER[s.step], a = st.act, has = function (k) { return a.indexOf(k) >= 0; }, W = narrow ? LW : 960, h = "";
    var g = narrow ? [10, 128, 320, 92] : [330, 34, 250, 206], m = narrow ? [10, 286, 320, 158] : [690, 34, 250, 206];
    h += T(10, narrow ? 14 : 34, "질문(입력 토큰)", "b") + chips(IN, 7, 10, narrow ? 22 : 46, narrow ? 320 : 280, "in");
    h += T(10, narrow ? 96 : 156, "답변(출력 토큰)", "b") + (narrow ? chips(OUT, st.out, 108, 80, 222, "out") : chips(OUT, st.out, 10, 168, 280, "out"));
    /* GPU */
    h += R(g[0], g[1], g[2], g[3], "gpu" + (has("c") ? " hot" : ""), 8) + T(g[0] + 12, g[1] + 22, "GPU · 연산", "b on-gpu") + T(g[0] + g[2] - 12, g[1] + 22, has("c") ? "계산 중" : has("w") ? "기다림" : a ? "적는 중" : "쉼", "on-gpu", "end");
    var cols = narrow ? 16 : 8, rows = narrow ? 3 : 6, cw = (g[2] - 24) / cols, ch = (g[3] - (narrow ? 36 : 44)) / rows, i;
    /* 프리필은 여러 칸이, 디코드는 적은 칸만 일한다 */
    var busy = !has("c") ? 0 : s.step <= 3 ? cols * rows : Math.round(cols * rows / 4);
    for (i = 0; i < cols * rows; i++) h += R(g[0] + 12 + (i % cols) * cw, g[1] + 32 + Math.floor(i / cols) * ch, cw - 3, ch - 3, "alu" + (i < busy ? " on" : ""), 2);
    /* HBM */
    var gb = C.weights(s.b, s.bits), stacks = gb / 36, n = Math.ceil(stacks);
    h += R(m[0], m[1], m[2], m[3], "mem", 8) + T(m[0] + 12, m[1] + 22, "HBM · 보관", "b on-mem");
    h += T(m[0] + 12, m[1] + 44, "가중치 " + fmt(gb) + "GB", "on-mem") + T(m[0] + m[2] - 12, m[1] + 44, "36GB 묶음 " + n + "개 분량", "on-mem sm", "end");
    var bw = (m[2] - 24) / 12, by = m[1] + 52;
    for (i = 0; i < 24; i++) { var x = m[0] + 12 + (i % 12) * bw, y = by + Math.floor(i / 12) * 17, fill = Math.max(0, Math.min(1, stacks - i)); h += R(x, y, bw - 3, 14, "slot", 2) + (fill ? R(x, y, (bw - 3) * fill, 14, "wt" + (has("w") ? " on" : ""), 2) : ""); }
    var ky = by + (narrow ? 52 : 64);
    h += T(m[0] + 12, ky, "KV 캐시 " + st.kv + "칸", "on-mem") + T(m[0] + m[2] - 12, ky, "토큰마다 한 칸", "on-mem sm", "end");
    for (i = 0; i < 12; i++) h += R(m[0] + 12 + i * bw, ky + 8, bw - 3, narrow ? 18 : 24, i < st.kv ? "kv" + (has("k") || has("r") ? " on" : "") : "slot", 2);
    /* 통로 */
    function lane(k, name, back, cls, at) {
      var on = has(k) || (back && has(back)), p, q;
      if (narrow) { p = [at, m[1] - 4]; q = [at, g[1] + g[3] + 4]; } else { p = [m[0] - 5, at]; q = [g[0] + g[2] + 5, at]; }
      var line = has(k) ? flow([p, q], cls) : on ? flow([q, p], cls) : P("M" + p + "L" + q, "idle");
      if (has(k) && back && has(back)) line = narrow ? flow([[at - 7, p[1]], [at - 7, q[1]]], cls) + flow([[at + 7, q[1]], [at + 7, p[1]]], cls) : flow([[p[0], at - 6], [q[0], at - 6]], cls) + flow([[q[0], at + 6], [p[0], at + 6]], cls);
      return line + (narrow ? T(at + 16, (p[1] + q[1]) / 2 + 4, name, on ? "b" : "faint") : T((p[0] + q[0]) / 2, at - 14, name, on ? "b" : "faint", "middle"));
    }
    h += lane("w", narrow ? "가중치 읽기" : "가중치 읽기", "", "d", narrow ? 40 : 102) + lane("r", has("k") && !has("r") ? "KV 적기" : has("r") && !has("k") ? "KV 읽기" : "KV 읽기·쓰기", "k", "d2", narrow ? 200 : 196);
    return wrap(W, narrow ? 450 : 252, h, "질문이 토큰으로 바뀌고 GPU와 HBM이 데이터를 주고받는 그림. 지금 단계: " + st.t);
  }
  function fmt(n) { return n >= 100 ? Math.round(n).toLocaleString("ko-KR") : String(Math.round(n * 10) / 10); }

  /* ───── ② HBM 공정: 한 칸은 340×270 ───── */
  var VX = [85, 170, 255], TOP = 92, DEEP = 206, THICK = 246, THIN = 198;
  function mark(x, y, s, below) { return O(x, y, 15, "bad-ring") + (s ? T(x > 230 ? x - 20 : x + 20, y + (below ? 22 : -14), s, "bad b", x > 230 ? "end" : "start") : ""); }
  function wafer(k, m, bad) {
    var h = "", ground = k >= 8, hcb = m === "hcb", bot = ground ? THIN : THICK, cut = k >= 10, x0 = cut ? 34 : 12, x1 = cut ? 306 : 328, i;
    if (k < 0) return R(12, TOP, 316, THICK - TOP, "si") + T(170, 176, "실리콘 웨이퍼", "", "middle");
    if (cut) h += R(0, TOP, 24, THIN - TOP, "si dim") + R(316, TOP, 24, THIN - TOP, "si dim") + P("M29 " + (TOP - 34) + "V" + (THIN + 18) + "M311 " + (TOP - 34) + "V" + (THIN + 18), "cutline");
    if (bad && k === 8) h += P("M12 " + TOP + "H328V" + (bot + 24) + "L12 " + (bot - 2) + "Z", "si"); else h += R(x0, TOP, x1 - x0, bot - TOP, "si");
    /* 소자 */
    for (i = x0 + 8; i < x1 - 12; i += 17) if (VX.every(function (v) { return Math.abs(v - i - 5) > 22; })) h += R(i, TOP, 10, 5, "dev") + R(i + 3, TOP - 4, 4, 4, "gate");
    if (k === 0 && bad) h += O(127, TOP - 5, 7, "dirt") + mark(127, TOP - 5, "이물");
    if (k >= 1) VX.forEach(function (v, j) {
      var mid = j === 1, deep = mid && bad && k === 1 ? 150 : ground ? Math.min(DEEP, bot + 3) : DEEP, w = 13;
      if (bad && k === 8 && j === 2) deep = DEEP;
      h += R(v - w, TOP - (k < 5 ? 1 : 0), w * 2, deep - TOP, k >= 4 ? "cu" : "hole");
      if (k >= 2) { var broken = mid && bad && k === 2, d = "M" + (v - w) + " " + TOP + "V" + deep + (ground ? "" : "H" + (v + w)) + (ground ? "M" + (v + w) + " " + deep : "") + (broken ? "V170M" + (v + w) + " 140V" + TOP : "V" + TOP); h += P(d, "liner"); if (broken) h += mark(v + w, 155, "막 끊김"); }
      if (k >= 3) { var gap = mid && bad && k === 3, a = w - 4; h += P("M" + (v - a) + " " + TOP + "V" + (deep - (ground ? 0 : 4)) + (ground ? "M" + (v + a) + " " + deep : "H" + (v + a)) + (gap ? "V186M" + (v + a) + " 158V" + TOP : "V" + TOP), k === 3 ? "seed" : "barrier"); if (gap) h += mark(v + a, 172, "시드 끊김"); }
      if (mid && bad && k === 1) h += mark(v, 150, "깊이 부족");
      if (mid && bad && k === 4) h += '<ellipse cx="' + v + '" cy="160" rx="5" ry="17" class="void"/>' + mark(v, 160, "보이드");
      if (mid && bad && k === 5) h += P("M" + (v - 13) + " " + (TOP - 1) + "Q" + v + " " + (TOP + 16) + " " + (v + 13) + " " + (TOP - 1) + "Z", "void") + mark(v, TOP + 2, "움푹 파임");
    });
    if (k === 2 || k === 3) { [[12, VX[0] - 13], [VX[0] + 13, VX[1] - 13], [VX[1] + 13, VX[2] - 13], [VX[2] + 13, 328]].forEach(function (r) { h += P("M" + r[0] + " " + (TOP - 6) + "H" + r[1], "liner") + (k === 3 ? P("M" + r[0] + " " + (TOP - 11) + "H" + r[1], "seed") : ""); }); }
    if (k === 4) h += R(12, TOP - 20, 316, 20, "cu") + T(322, TOP - 26, "표면에 남은 구리", "sm", "end");
    if (k >= 6) {
      h += R(x0, TOP - 26, x1 - x0, 26, "ild");
      VX.forEach(function (v, j) {
        h += R(v - 4, TOP - 14, 8, 14, "cu") + R(v - 22, TOP - 18, 44, 5, "cu") + R(v - 4, TOP - 26, 8, 9, "cu");
        if (hcb) h += R(v - 11, TOP - 26, 22, 7, "cu");
        else { var lift = bad && k === 6 && j === 1 ? 8 : 0; h += R(v - 10, TOP - 32, 20, 6, "cu") + R(v - 9, TOP - 43 + lift, 18, 11 - lift, "solder", 4); if (lift) h += mark(v, TOP - 38, "낮은 접속부"); }
      });
      if (hcb && bad && k === 6) h += P("M150 " + (TOP - 26) + "Q170 " + (TOP - 16) + " 190 " + (TOP - 26) + "Z", "void") + mark(170, TOP - 24, "평탄도 부족");
    }
    if (k >= 7 && k < 10) { h += R(12, TOP - 54, 316, hcb ? 28 : 28, "glue") + R(12, TOP - 82, 316, 28, "glass") + T(170, TOP - 64, "지지 웨이퍼", "", "middle"); if (!hcb) VX.forEach(function (v) { h += R(v - 10, TOP - 32, 20, 6, "cu") + R(v - 9, TOP - 43, 18, 11, "solder", 4); }); if (bad && k === 7) h += O(212, TOP - 42, 7, "void") + mark(212, TOP - 42, "기포", true); }
    if (k >= 9) { h += R(x0, THIN, x1 - x0, 9, "ild"); VX.forEach(function (v) { h += R(v - 11, THIN, 22, hcb ? 9 : 14, "cu"); }); if (bad && k === 9) h += O(120, THIN - 8, 3, "cu") + O(130, THIN - 16, 3, "cu") + O(212, THIN - 10, 3, "cu") + mark(125, THIN - 12, "구리 오염"); }
    if (k === 8) { h += P("M20 " + (THIN + 32) + "H320", "grind") + T(170, THIN + 52, bad ? "덜 갈린 쪽은 끝이 묻혀 있음" : "뒷면을 갈아 낸 자리", "sm", "middle"); if (bad) h += mark(VX[2], THIN + 6, ""); }
    if (cut) h += T(170, 242, bad && k === 10 ? "가장자리 깨짐" : "검사 통과: 양품", bad && k === 10 ? "bad b" : "good b", "middle") + T(12, 30, "불량", "faint sm") + T(328, 30, "양품", "faint sm", "end");
    if (cut && bad && k === 10) h += P("M306 " + THIN + "L286 " + THIN + "L306 " + (THIN - 26) + "Z", "void") + mark(300, THIN - 8, "");
    return h;
  }
  function stackCut(k, m, bad) {
    /* k: 11 적층, 12 접합, 13 검사 */
    var h = "", hcb = m === "hcb", bond = k >= 12, n = 4, dh = hcb ? 31 : 25, gap = hcb ? (bond ? 0 : 7) : 11, y = 236, i;
    h += R(40, y - 30, 260, 30, "base") + T(127, y - 11, "베이스 다이", "sm on-mem", "middle");
    VX.forEach(function (v) { h += R(v - 5, y - 30, 10, 30, "cu") + R(v - 8, y, 16, 7, "solder", 3); });
    var top = y - 30;
    for (i = 0; i < n; i++) {
      var off = bad && k === 11 && i === 2 ? 11 : 0, late = !bond && m === "ncf" && i === 3 ? 20 : 0, yb = top - gap - late, yt = yb - dh;
      if (!hcb && gap) {
        var fill = m === "ncf" ? "film" : "mold";
        if (m === "ncf" || bond) h += R(50, yb, 240, gap, fill);
        if (!late) VX.forEach(function (v) { h += R(v - 8, yb + 1, 16, gap - 2, "solder", 3); });
      }
      h += R(50 + off, yt, 240, dh, "die");
      if (hcb) h += R(50 + off, yb - 5, 240, 5, "ild") + R(50 + off, yt, 240, 5, "ild");
      VX.forEach(function (v) { h += R(v - 5 + off, yt, 10, dh, "cu") + (hcb ? R(v - 9 + off, yb - 5, 18, 5, "cu") + R(v - 9 + off, yt, 18, 5, "cu") : ""); });
      if (off) h += mark(VX[2] + 8, yb + gap / 2, "어긋남");
      if (bad && k === 12 && i === 1) h += '<ellipse cx="213" cy="' + (yb + (hcb ? 0 : gap / 2)) + '" rx="13" ry="4" class="void"/>' + mark(213, yb + gap / 2, "빈틈");
      top = yt - (late ? 0 : 0);
    }
    if (m === "muf" && bond) h = R(38, top - 8, 264, 206 - top + 8, "mold") + h;
    if (k === 13) {
      VX.forEach(function (v, j) { var no = bad && j === 1; h += P("M" + v + " 262V" + top, "probe" + (no ? " no" : "")) + T(v + 12, top - 6, no ? "✕ 끊김" : "✓", no ? "bad b" : "good b"); });
      if (bad) h += mark(VX[1], 158, "예비 통로로 교체", true);
    }
    return h + (k === 11 ? T(170, 20, { ncf: "한 장 올리고 눌러 붙이기를 되풀이", muf: "먼저 모두 쌓고 임시로 고정", hcb: "깨끗하고 평평한 면끼리 맞대기" }[m], "b", "middle") : k === 12 ? T(170, 20, { ncf: "필름이 녹아 틈을 채움", muf: "한꺼번에 가열하고 보호재로 채움", hcb: "틈 없이 구리끼리 이어짐" }[m], "b", "middle") : "");
  }
  function pack(k, m, bad) {
    if (k < 14) return "";
    var h = R(14, 224, 312, 16, "sub") + R(34, 206, 272, 14, "inter") + T(170, 258, bad ? "휘어서 가장자리가 들림" : "패키지 기판", bad ? "bad b" : "sm", "middle"), i;
    if (bad) h = P("M14 222Q170 250 326 222V238Q170 266 14 238Z", "sub") + R(34, 206, 272, 12, "inter");
    h += R(118, 158, 104, 44, "gpu", 3) + T(170, 185, "GPU", "b on-gpu", "middle");
    [[46], [234]].forEach(function (p) { var x = p[0]; h += R(x, 192, 60, 10, "base"); for (i = 0; i < 4; i++) h += R(x + 3, 192 - (i + 1) * 13, 54, 11, "die"); [12, 30, 48].forEach(function (d) { h += R(x + d - 1.5, 140, 3, 52, "cu"); }); h += T(x + 30, 130, "HBM", "b", "middle"); });
    h += flow([[76, 212], [150, 212]], "d") + flow([[264, 212], [190, 212]], "d");
    for (i = 40; i < 306; i += 14) h += O(i, 221, 2.6, "solder");
    if (bad) h += mark(40, 222, "") + mark(300, 222, "");
    return h;
  }
  function cell(k, m, bad) { return k < 11 ? wafer(k, m, bad) : k < 14 ? stackCut(k, m, bad) : pack(k, m, bad); }
  var FOCUS = { tsv: "TSV", joint: "접합부", io: "I/O" };
  /* 지금 단계의 그림에 나오는 재료만 적는다 */
  function materials(k, m) {
    if (k > 13) return "";
    var a = k < 11 ? [["si", "실리콘"], ["dev", "소자"]] : [["die", "D램 칩"], ["cu", "구리"]];
    if (k < 11) { if (k >= 2) a.push(["liner", "절연막"]); if (k >= 3) a.push(["barrier", "확산방지막"], ["cu", "구리"]); if (k >= 6) a.push(["ild", "배선층"]); if (k >= 6 && m !== "hcb") a.push(["solder", "범프"]); if (k >= 7 && k < 10) a.push(["glue", "임시 접착층"]); }
    else if (m === "hcb") a.push(["ild", "절연막"]); else { a.push(["solder", "범프"]); if (m === "ncf") a.push(["film", "접착 필름"]); else if (k > 11) a.push(["mold", "보호재"]); }
    return '<ul class="ml-legend">' + a.map(function (x) { return '<li><i class="m-' + x[0] + '"></i>' + x[1] + "</li>"; }).join("") + "</ul>";
  }
  function focus(k, m, z) {
    if (!z) return "";
    var r = null;
    if (z === "tsv" && k >= 1) r = k < 11 ? [150, TOP - 4, 40, (k >= 8 ? THIN : DEEP) - TOP + 10] : k < 14 ? [152, 40, 36, 200] : [54, 136, 44, 60];
    if (z === "joint" && k >= 6) r = k < 11 ? [142, TOP - 50, 56, 36] : k < 14 ? [60, 176, 220, 34] : [44, 196, 64, 14];
    if (z === "io" && k >= 11) r = k < 14 ? [60, 230, 200, 18] : [70, 203, 200, 18];
    return r ? R(r[0], r[1], r[2], r[3], "focus", 6) + (r[0] + r[2] > 290 ? T(r[0] + r[2], r[1] - 7, FOCUS[z], "b focus-t", "end") : T(r[0] + r[2] + 5, r[1] + 12, FOCUS[z], "b focus-t")) : "";
  }
  function processFig(s, narrow) {
    var k = s.step, now = cell(k, s.m, s.bad) + focus(k, s.m, s.zone), name = D.steps[k][0];
    var before = k === 11 ? wafer(10, s.m, false) : k === 14 ? stackCut(12, s.m, false) : cell(k - 1, s.m, false);
    var label = (k + 1) + "단계 " + name + " 단면. 앞: " + D.steps[k][2] + ". 뒤: " + D.steps[k][3] + (s.bad ? ". 불량 예시: " + D.steps[k][5] : "");
    if (narrow) return wrap(LW, 270, s.prev ? before : now, label) + materials(k, s.m);
    return wrap(720, 292, T(0, 14, "하기 전", "faint b") + G(0, 20, before) + P("M346 150l14 9l-14 9z", "arrow") + T(374, 14, "한 뒤 · " + name, "b") + G(374, 20, now), label) + materials(k, s.m);
  }

  /* ───── ③ 웨이퍼 ───── */
  function wmap(pts, n, x, y, d, cls, ok, removed, idle) {
    var c = d / (n + 1), h = O(x + d / 2, y + d / 2, d / 2, "wf"); x += c / 2; y += c / 2;
    pts.forEach(function (p, i) { var X = x + p[0] * c, Y = y + p[1] * c, g = ok[i]; h += R(X + 0.4, Y + 0.4, c - 0.8, c - 0.8, g ? (idle && idle[i] ? "idle-" + cls : cls) : removed ? "gone" : "dead") + (!g && !removed ? P("M" + f(X + 1.5) + " " + f(Y + 1.5) + "L" + f(X + c - 1.5) + " " + f(Y + c - 1.5), "x") : ""); });
    return h;
  }
  function result(pts, n, x, y, d, cells, pick, stage) {
    var c = d / (n + 1), h = O(x + d / 2, y + d / 2, d / 2, "wf"); x += c / 2; y += c / 2;
    pts.forEach(function (p, i) {
      var X = x + p[0] * c, Y = y + p[1] * c, st = cells[i].state, m = c / 2, k = c / 22;
      if (stage < 3 && st === "bond") st = "good";
      var g = R(1, 1, c - 2, c - 2, "s-" + st, 2);
      if (st === "good") g += P("M" + f(m - 4) + " " + f(m) + "l3 3.5l5.5 -7", "tick");
      if (st === "logic") g += P("M" + f(m - 4) + " " + f(m - 4) + "l8 8m0 -8l-8 8", "xx");
      if (st === "dram") g += P("M" + f(m - 4) + " " + f(m + 4) + "l8 -8", "xx");
      if (st === "bond") g += O(m, m, 4, "ring");
      h += '<g transform="translate(' + f(X) + " " + f(Y) + ')" data-cell="' + i + '" class="cell' + (i === pick ? " pick" : "") + '">' + g + "</g>";
    });
    return h;
  }
  function yieldFig(s, r, narrow) {
    var pts = r.pts, n = r.size, L = s.L, pw = narrow ? LW : 470, ph = narrow && L <= 7 ? 304 : 366;
    function side(kind) {
      var w = kind === "w2w", h = T(0, 16, w ? "W2W · 웨이퍼를 통째로" : "D2W · 양품을 골라서", "b"), early = s.stage < 2, box = early ? ph - 66 : L > 7 ? 134 : 68, per = 1, d = 0, i, y = 28;
      /* 자리에 맞는 가장 큰 웨이퍼로 늘어놓는다 */
      for (i = 1; i <= L + 1; i++) { var fit = Math.min((pw - 4) / i - 6, box / Math.ceil((L + 1) / i) - 15); if (fit > d) { d = fit; per = i; } }
      /* 붙이고 난 뒤 쓰이지 못한 양품은 테두리만 남긴다 */
      var left = r[kind].assembled * L, K = r[kind].assembled;
      function idle(k) {
        if (s.stage < 2) return null;
        if (w) return r.w2w.cells.map(function (c) { return c.state === "logic" || c.state === "dram"; });
        return (k ? r.lot.dram[k - 1] : r.lot.logic).map(function (ok) { return !ok ? false : k ? left-- <= 0 : K-- <= 0; });
      }
      for (i = 0; i <= L; i++) { var x = (i % per) * (d + 5), yy = y + Math.floor(i / per) * (d + 15); h += wmap(pts, n, x, yy, d, i ? "dram" : "logic", i ? r.lot.dram[i - 1] : r.lot.logic, !w && s.stage >= 1, idle(i)); h += T(x + d / 2, yy + d + 11, i ? "D램" + i : "로직", early && d > 70 ? "sm" : "xs", "middle"); }
      var note = s.stage === 0 ? "두 방식의 웨이퍼와 불량 위치는 같습니다" : w ? "통째로 붙이므로 불량을 뺄 수 없습니다" : "불량을 뺐습니다. 남은 D램 양품 " + r.d2w.pool + "개";
      h += T(0, early ? 28 + Math.ceil((L + 1) / per) * (d + 15) + 12 : 28 + box + 12, note, "sm");
      if (early) return h;
      var top = 28 + box + 22, big = Math.min(ph - top - 4, narrow ? 178 : 240);
      h += result(pts, n, 2, top, big, r[kind].cells, s.pick - 1, s.stage);
      var o = r[kind], tx = big + 14, lines = s.stage < 3 ? [[w ? "같은 자리끼리 붙임" : "정상 로직 위에만 쌓음", "b"], [w ? pts.length + "자리 모두 접합" : o.assembled + "묶음 구성", ""], [w ? "" : "남은 D램 " + o.unusedDram + "개", ""]] :
        [["양품 " + o.good + "개", "big b"], ["로직 불량 " + tally(o, "logic"), ""], [w ? "D램 불량 " + tally(o, "dram") : "D램이 모자람 " + tally(o, "short"), ""], ["접합 실패 " + tally(o, "bond"), ""], [w ? "함께 버린 양품 칩 " + o.wasted + "개" : "남은 D램 양품 " + o.unusedDram + "개", ""]];
      lines.forEach(function (l, j) { h += T(tx, top + 32 + j * 26, l[0], l[1]); });
      return h;
    }
    var label = "같은 불량 분포에서 W2W 양품 " + r.w2w.good + "개, D2W 양품 " + r.d2w.good + "개를 보여 주는 웨이퍼 지도";
    return narrow ? wrap(LW, ph * 2 + 10, side("w2w") + G(0, ph + 10, side("d2w")), label) : wrap(960, ph, side("w2w") + G(490, 0, side("d2w")), label);
  }
  function tally(o, k) { return o.cells.filter(function (c) { return c.state === k; }).length; }
  function pitchFig(p) {
    var h = R(0, 0, 200, 200, "ild"), n = Math.max(1, Math.round(100 / p)), g = 200 / n, i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) h += R(i * g + g * 0.25, j * g + g * 0.25, g * 0.5, g * 0.5, "cu", g > 12 ? 2 : 0);
    return '<svg viewBox="0 0 200 200" role="img" aria-label="한 변이 100마이크로미터인 면에 접속부 ' + n * n + '개">' + h + "</svg>";
  }

  /* ───── ④ 구조: 한 칸은 340×236 ───── */
  function heat(x, y, y2) { return flow([[x, y], [x, y2]], "h"); }
  function structure(kind, view, path, layers, io) {
    var h = "", i, side = view === "side", dh = Math.min(12, 112 / layers), d = path === "data", p = path === "power", t = path === "heat", lanes = Math.max(2, Math.min(16, Math.round(io / 256)));
    function stackAt(x, w, base, custom) {
      var g = R(x, base - 13, w, 13, custom ? "base custom" : "base"), top = base - 13;
      for (var j = 0; j < layers; j++) { top -= dh; g += R(x + 3, top + 0.8, w - 6, dh - 1.4, "die"); }
      for (j = 1; j < Math.round(w / 14); j++) g += R(x + j * 14 - 0.7, top, 1.6, base - top - 2, "cu");
      return { svg: g, top: top };
    }
    if (side) {
      if (kind === "ddr") {
        h += R(10, 212, 320, 12, "board") + R(30, 184, 100, 26, "gpu", 3) + T(80, 201, "CPU", "b on-gpu", "middle") + R(226, 202, 26, 10, "sock");
        h += R(236, 76, 6, 130, "board"); for (i = 0; i < 4; i++) h += R(224, 84 + i * 28, 11, 22, "die", 1) + R(243, 84 + i * 28, 11, 22, "die", 1);
        h += T(262, 100, "D램 칩") + T(262, 150, "DIMM");
        if (d) h += flow([[239, 90], [239, 219], [90, 219], [90, 210]], "d") + T(180, 200, "메인보드 배선", "sm", "middle");
        if (p) h += flow([[180, 230], [180, 215], [110, 215], [110, 208]], "p") + flow([[180, 230], [250, 230], [250, 180]], "p");
        if (t) h += heat(60, 182, 130) + heat(100, 182, 130) + heat(229, 80, 44) + heat(249, 80, 44) + T(80, 120, "각자 식힘", "sm", "middle");
      } else if (kind === "gddr") {
        h += R(10, 212, 320, 12, "board") + R(112, 178, 116, 32, "gpu", 3) + T(170, 199, "GPU", "b on-gpu", "middle");
        [[28], [68], [244], [284]].forEach(function (q) { h += R(q[0], 196, 30, 14, "die", 2); }); h += T(63, 188, "GDDR", "sm", "middle") + T(279, 188, "GDDR", "sm", "middle");
        if (d) h += flow([[43, 212], [43, 219], [130, 219], [130, 210]], "d") + flow([[83, 216], [120, 216], [120, 210]], "d") + flow([[299, 212], [299, 219], [210, 219], [210, 210]], "d") + flow([[259, 216], [220, 216], [220, 210]], "d");
        if (p) h += flow([[170, 234], [170, 212]], "p") + flow([[170, 230], [58, 230], [58, 212]], "p") + flow([[170, 230], [274, 230], [274, 212]], "p");
        if (t) h += heat(145, 176, 120) + heat(195, 176, 120) + heat(43, 176, 146) + heat(299, 176, 146) + T(170, 108, "각자 식힘", "sm", "middle");
      } else if (kind === "hbm" || kind === "custom") {
        var s = stackAt(200, 92, 190, kind === "custom");
        h += R(10, 218, 320, 12, "sub") + R(26, 192, 292, 22, "inter") + R(30, 148, 132, 42, "gpu", 3) + T(96, 173, "GPU", "b on-gpu", "middle") + s.svg;
        h += T(246, s.top - 8, kind === "custom" ? "커스텀 HBM" : "HBM", "b", "middle") + T(297, 180, kind === "custom" ? "고객" : "베이스", "sm") + (kind === "custom" ? T(297, 194, "기능", "sm") : "");
        if (!d) h += T(180, 207, "인터포저", "sm", "middle");
        if (d) { for (i = 0; i < Math.min(lanes, 8); i++) { var y = 196 + i * (15 / Math.min(lanes, 8)); h += i === 0 ? "" : P("M" + (212 + i * 3) + " 191V" + f(y) + "H" + (152 - i * 3) + "V191", "wire"); } h += flow([[246, s.top + 4], [246, 197], [120, 197], [120, 184]], "d"); }
        if (p) h += flow([[80, 234], [80, 190]], "p") + flow([[232, 234], [232, 192], [232, s.top + 6]], "p");
        if (t) h += heat(70, 146, 92) + heat(130, 146, 92) + heat(246, s.top - 22, Math.max(8, s.top - 48)) + T(100, 82, "따로 식힘", "sm", "middle");
      } else {
        var z = stackAt(74, 192, 178, false);
        h += R(10, 218, 320, 12, "sub") + R(48, 184, 244, 32, "gpu", 3) + T(58, 205, "연산 칩", "b on-gpu") + z.svg + T(170, z.top - 8, "zHBM(개념)", "b", "middle");
        var k = Math.max(8, Math.min(48, Math.round(io / 64)));
        for (i = 0; i < k; i++) h += R(78 + i * (184 / k), 177, 1.6, 8, d ? "wire-v" : "cu");
        if (d) h += flow([[130, z.top + 6], [130, 196]], "d") + flow([[170, z.top + 6], [170, 196]], "d") + flow([[210, z.top + 6], [210, 196]], "d") + T(170, z.top - 24, "면 전체로 내려감", "sm", "middle");
        if (p) h += flow([[116, 234], [116, 186], [116, z.top + 6]], "p") + flow([[230, 234], [230, 186], [230, z.top + 6]], "p") + T(170, z.top - 24, "연산 칩을 지나 공급", "sm", "middle");
        if (t) h += heat(120, 196, Math.max(8, z.top - 26)) + heat(220, 196, Math.max(8, z.top - 26)) + T(170, z.top - 24, "메모리를 지나감", "sm", "middle");
      }
    } else {
      var B = R(10, 8, 320, 220, kind === "ddr" || kind === "gddr" ? "board" : "sub", 6);
      if (kind === "ddr") {
        h += B + R(40, 70, 96, 96, "gpu", 4) + T(88, 123, "CPU", "b on-gpu", "middle"); for (i = 0; i < 4; i++) h += R(206 + i * 28, 30, 14, 176, "die", 2);
        if (d) for (i = 0; i < 4; i++) h += flow([[206 + i * 28, 90 + i * 16], [140, 90 + i * 16]], "d");
        if (p) h += flow([[88, 222], [88, 168]], "p") + flow([[88, 214], [254, 214], [254, 196]], "p"); if (t) h += [60, 116].map(function (x) { return O(x, 90, 9, "hot"); }).join("") + [213, 241, 269, 297].map(function (x) { return O(x, 50, 6, "hot"); }).join("");
      } else if (kind === "gddr") {
        h += B + R(120, 68, 100, 100, "gpu", 4) + T(170, 123, "GPU", "b on-gpu", "middle"); var q = [[34, 74], [34, 126], [270, 74], [270, 126], [130, 20], [176, 20], [130, 188], [176, 188]];
        q.forEach(function (c) { h += R(c[0], c[1], 34, 30, "die", 2); });
        if (d) h += flow([[70, 89], [118, 89]], "d") + flow([[70, 141], [118, 141]], "d") + flow([[268, 89], [222, 89]], "d") + flow([[268, 141], [222, 141]], "d") + flow([[147, 52], [147, 66]], "d") + flow([[193, 52], [193, 66]], "d") + flow([[147, 186], [147, 170]], "d") + flow([[193, 186], [193, 170]], "d");
        if (p) h += flow([[90, 220], [90, 160], [118, 160]], "p") + flow([[90, 220], [51, 220], [51, 158]], "p"); if (t) h += O(145, 92, 9, "hot") + O(195, 146, 9, "hot") + q.map(function (c) { return O(c[0] + 17, c[1] + 15, 6, "hot"); }).join("");
      } else if (kind === "zhbm") {
        h += B + R(70, 24, 200, 188, "gpu", 4) + R(86, 38, 168, 150, "die see", 3) + T(170, 205, "연산 칩(아래)", "sm on-gpu", "middle");
        var c = Math.max(4, Math.min(16, Math.round(Math.sqrt(io / 16)))), w = 160 / c, hh = 142 / c;
        for (i = 0; i < c * c; i++) h += O(90 + (i % c + 0.5) * w, 42 + (Math.floor(i / c) + 0.5) * hh, Math.min(4, w / 4), d ? "dot on" : "dot");
        h += T(170, 20, d ? "마주 보는 면 전체가 통로" : "메모리(위)", "sm b", "middle"); if (p) h += flow([[30, 200], [30, 120], [84, 120]], "p") + flow([[310, 200], [310, 120], [256, 120]], "p"); if (t) h += O(130, 90, 13, "hot") + O(206, 140, 13, "hot");
      } else {
        h += B + R(22, 20, 296, 196, "inter", 4) + R(116, 40, 108, 156, "gpu", 4) + T(170, 123, "GPU", "b on-gpu", "middle"); var u = [[40, 48], [40, 126], [252, 48], [252, 126]];
        u.forEach(function (v) { h += R(v[0], v[1], 48, 62, kind === "custom" ? "die customline" : "die", 2) + T(v[0] + 24, v[1] + 35, "HBM", "sm on-mem", "middle"); });
        if (d) { u.forEach(function (v) { for (i = 0; i < Math.min(lanes, 14); i++) { var y = v[1] + 4 + i * (54 / Math.min(lanes, 14)); h += v[0] < 100 ? P("M88 " + f(y) + "H116", "wire") : P("M224 " + f(y) + "H252", "wire"); } h += v[0] < 100 ? flow([[90, v[1] + 31], [114, v[1] + 31]], "d") : flow([[250, v[1] + 31], [226, v[1] + 31]], "d"); }); h += T(170, 34, "데이터 배선은 GPU 가장자리를 지남", "sm b", "middle"); }
        if (p) h += flow([[170, 224], [170, 190]], "p") + flow([[64, 224], [64, 180]], "p") + flow([[276, 224], [276, 180]], "p"); if (t) h += O(145, 80, 11, "hot") + O(195, 160, 11, "hot") + u.map(function (v) { return O(v[0] + 24, v[1] + 50, 6, "hot"); }).join("");
      }
    }
    return h;
  }
  /* 비스듬히 내려다본 모양. 바닥은 100×100, 뒤쪽부터 그린다 */
  function iso(kind, path, layers, io) {
    var h = "", OX = 170, OY = 56, S = 1.6, d = path === "data", p = path === "power", t = path === "heat", lh = Math.min(2.3, 24 / layers);
    function q(x, y, z) { return [OX + (x - y) * 0.866 * S, OY + (x + y) * 0.5 * S - z * S]; }
    function face(list, c) { return P("M" + list.map(function (v) { var a = q(v[0], v[1], v[2]); return f(a[0]) + " " + f(a[1]); }).join("L") + "Z", c); }
    function box(x, y, z, w, dd, hh, c) {
      var X = x + w, Y = y + dd, Z = z + hh, top = [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], l = [[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], r = [[X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z]];
      return face(top, c + " edge") + face(l, c) + face(l, "shade1") + face(r, c) + face(r, "shade2");
    }
    function stack(x, y, z, w, dd, custom) {
      var g = box(x, y, z, w, dd, 4, custom ? "base custom" : "base"), Z = z + 4;
      for (var i = 0; i < layers; i++) { g += box(x + 1, y + 1, Z + 0.6, w - 2, dd - 2, lh - 0.6, "die"); Z += lh; }
      return [g, Z];
    }
    function line(points, c) { return flow(points.map(function (v) { return q(v[0], v[1], v[2]); }), c); }
    function name(x, y, z, s, c) { var a = q(x, y, z); return T(a[0], a[1] + 4, s, c, "middle"); }
    if (kind === "ddr") {
      h += box(0, 0, 0, 100, 100, 3, "board") + box(12, 34, 3, 32, 36, 6, "gpu") + name(28, 52, 9, "CPU", "b on-gpu");
      for (var i = 0; i < 4; i++) { var x = 60 + i * 10; h += box(x, 10, 3, 1.6, 80, 26, "board"); for (var j = 0; j < 4; j++) h += box(x + 1.6, 14 + j * 19, 8, 1.6, 14, 16, "die"); }
      if (d) h += line([[60, 94, 4], [28, 94, 4], [28, 71, 4]], "d"); if (p) h += line([[28, 100, -14], [28, 100, 3], [28, 71, 3]], "p") + line([[70, 100, -14], [70, 100, 3], [70, 91, 6]], "p"); if (t) h += line([[28, 42, 12], [28, 42, 40]], "h") + line([[75, 50, 32], [75, 50, 58]], "h");
    } else if (kind === "gddr") {
      h += box(0, 0, 0, 100, 100, 3, "board"); var m = [[34, 8, 1], [54, 8, 1], [8, 34], [8, 54], [78, 34], [78, 54], [34, 80, 1], [54, 80, 1]];
      m.slice(0, 4).forEach(function (c) { h += box(c[0], c[1], 3, 14, 12, 3, "die"); }); h += box(34, 34, 3, 32, 32, 6, "gpu") + name(50, 50, 9, "GPU", "b on-gpu"); m.slice(4).forEach(function (c) { h += box(c[0], c[1], 3, 14, 12, 3, "die"); });
      if (d) h += line([[41, 79, 4], [41, 67, 5]], "d") + line([[61, 79, 4], [61, 67, 5]], "d") + line([[77, 40, 4], [67, 40, 5]], "d") + line([[77, 60, 4], [67, 60, 5]], "d"); if (p) h += line([[50, 100, -14], [50, 100, 3], [50, 67, 4]], "p") + line([[100, 60, -14], [100, 60, 3], [93, 60, 5]], "p"); if (t) h += line([[50, 42, 12], [50, 42, 42]], "h") + line([[41, 86, 8], [41, 86, 26]], "h") + line([[85, 60, 8], [85, 60, 26]], "h");
    } else if (kind === "zhbm") {
      h += box(0, 0, 0, 100, 100, 3, "sub") + box(12, 12, 3, 76, 76, 8, "gpu"); var z = stack(18, 18, 13, 64, 64, false), n = Math.max(6, Math.min(20, Math.round(io / 256)));
      h += face([[18, 82, 13], [82, 82, 13], [82, 82, 11], [18, 82, 11]], "gap") + face([[82, 18, 13], [82, 82, 13], [82, 82, 11], [82, 18, 11]], "gap");
      for (var k = 0; k < n; k++) { var u = 20 + (k + 0.5) * 60 / n, a = q(u, 82, 13), b = q(u, 82, 11), c = q(82, u, 13), e = q(82, u, 11); h += P("M" + f(a[0]) + " " + f(a[1]) + "L" + f(b[0]) + " " + f(b[1]) + "M" + f(c[0]) + " " + f(c[1]) + "L" + f(e[0]) + " " + f(e[1]), "wire"); }
      h += z[0] + name(50, 50, z[1], "zHBM", "b on-mem");
      if (d) h += [34, 50, 66].map(function (v) { return line([[v, 82, z[1] - 2], [v, 82, 8]], "d"); }).join(""); if (p) h += line([[30, 88, -16], [30, 88, 4], [30, 82, z[1] - 2]], "p") + line([[70, 88, -16], [70, 88, 4], [70, 82, z[1] - 2]], "p"); if (t) h += line([[32, 86, 7], [32, 86, z[1] + 24]], "h") + line([[86, 32, 7], [86, 32, z[1] + 24]], "h");
    } else {
      h += box(0, 0, 0, 100, 100, 3, "sub") + box(5, 5, 3, 90, 90, 3, "inter"); var cu = kind === "custom", s1 = stack(9, 14, 6, 17, 30, cu), s2 = stack(9, 56, 6, 17, 30, cu), s3 = stack(74, 14, 6, 17, 30, cu), s4 = stack(74, 56, 6, 17, 30, cu);
      h += s1[0] + s2[0] + box(33, 18, 6, 34, 64, 6, "gpu") + name(42, 60, 12, "GPU", "b on-gpu") + s3[0] + s4[0] + name(17, 71, s2[1], "HBM", "xs on-mem");
      if (d) h += line([[17, 90, s2[1] - 3], [17, 90, 6], [45, 90, 6], [45, 83, 8]], "d") + line([[82, 90, s4[1] - 3], [82, 90, 6], [57, 90, 6], [57, 83, 8]], "d"); if (p) h += line([[17, 100, -14], [17, 100, 3], [17, 87, 12]], "p") + line([[50, 100, -14], [50, 100, 3], [50, 83, 9]], "p"); if (t) h += line([[50, 34, 15], [50, 34, 52]], "h") + line([[17, 71, s2[1] + 6], [17, 71, s2[1] + 28]], "h") + line([[82, 71, s4[1] + 4], [82, 71, s4[1] + 26]], "h");
    }
    return h;
  }
  function structureFig(s, narrow) {
    function one(k) { return T(4, 14, D.kinds[k].t, "b") + T(336, 14, D.kinds[k].scope, "faint sm", "end") + G(0, 22, s.view === "iso" ? iso(k, s.path, s.layers, s.io) : structure(k, s.view, s.path, s.layers, s.io)); }
    var label = D.kinds[s.a].t + "와 " + D.kinds[s.c].t + "의 " + ({ side: "단면", top: "윗면", iso: "입체" })[s.view] + " 비교";
    return narrow ? wrap(LW, 530, one(s.a) + G(0, 270, one(s.c)), label) : wrap(720, 260, one(s.a) + G(380, 0, one(s.c)) + P("M360 6V254", "idle"), label);
  }

  /* ───── ⑤ 지도 ───── */
  var AT = {
    w: { size: [960, 424], box: [122, 50], zones: [[8, 8, 440, 408, "서버 보드"], [470, 8, 482, 408, "AI 가속기"]], at: { ssd: [84, 206], cxl: [84, 340], socamm2: [240, 340], cpu: [240, 206], ddr: [240, 80], npu: [378, 80], gddr: [540, 372], gpu: [600, 206], sram: [600, 288], zhbm: [600, 80], hbm: [820, 206], hbf: [820, 340], pim: [820, 80] }, frame: [526, 170, 148, 154] },
    n: { size: [340, 560], box: [98, 46], zones: [[2, 2, 336, 250, "서버 보드"], [2, 262, 336, 294, "AI 가속기"]], at: { ssd: [58, 130], cxl: [58, 210], socamm2: [282, 210], cpu: [170, 130], ddr: [170, 56], npu: [282, 56], gddr: [58, 524], gpu: [150, 392], sram: [150, 464], zhbm: [56, 316], hbm: [284, 392], hbf: [284, 488], pim: [284, 316] }, frame: [92, 360, 116, 136] },
  };
  var SHORT = { cxl: ["CXL", "연결 규격"], pim: ["PIM", "연산 방식"], zhbm: ["3D 적층 D램", "zHBM 등 · 개발 중"], hbf: ["HBF", "NAND · 규격 공개"], ssd: ["SSD", "NAND"], sram: ["SRAM", "칩 안 캐시"], hbm: ["HBM", "DRAM"], gddr: ["GDDR", "DRAM · 다른 카드"], ddr: ["DDR", "DRAM"], socamm2: ["SOCAMM2", "DRAM 모듈"], cpu: ["CPU", "연산"], gpu: ["GPU", "연산"], npu: ["NPU", "연산"] };
    function mapFig(s, narrow) {
    var A = narrow ? AT.n : AT.w, h = "", b = A.box, path = s.route ? D.routes[s.route].path : [], used = {}, badges = "";
    path.forEach(function (e) { used[e[0]] = used[e[1]] = 1; });
    A.zones.forEach(function (z) { h += R(z[0], z[1], z[2], z[3], "zone", 10) + T(z[0] + 12, z[1] + 20, z[4], "b faint"); });
    h += R(A.frame[0], A.frame[1], A.frame[2], A.frame[3], "frame", 8);
    /* PIM 은 여러 D램 안에 들어갈 수 있는 방식이라 HBM 과 점선으로만 잇는다 */
    h += P("M" + A.at.pim[0] + " " + (A.at.pim[1] + b[1] / 2) + "V" + (A.at.hbm[1] - b[1] / 2), "idle") + P("M" + A.at.zhbm[0] + " " + (A.at.zhbm[1] + b[1] / 2) + (narrow ? "V" + A.at.gpu[1] + "H" + (A.at.gpu[0] - b[0] / 2) : "V" + (A.at.gpu[1] - b[1] / 2)), "idle");
    path.forEach(function (e, i) {
      var p = A.at[e[0]], q = A.at[e[1]], dx = q[0] - p[0], dy = q[1] - p[1], flat = Math.abs(dx) > Math.abs(dy), back = path.some(function (o) { return o[0] === e[1] && o[1] === e[0]; }), k = back ? (dx + dy > 0 ? -9 : 9) : 0;
      var from = flat ? [p[0] + Math.sign(dx) * b[0] / 2, p[1] + k] : [p[0] + k, p[1] + Math.sign(dy) * b[1] / 2], to = flat ? [q[0] - Math.sign(dx) * (b[0] / 2 + 2), q[1] + k] : [q[0] + k, q[1] - Math.sign(dy) * (b[1] / 2 + 2)];
      var mid = flat ? [(from[0] + to[0]) / 2, 0] : null, line = flat ? (Math.abs(from[1] - to[1]) < 1 ? [from, to] : [from, [mid[0], from[1]], [mid[0], to[1]], to]) : Math.abs(from[0] - to[0]) < 1 ? [from, to] : [from, [from[0], (from[1] + to[1]) / 2], [to[0], (from[1] + to[1]) / 2], to];
      h += flow(line, "d"); var c = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      badges += G(c[0], c[1] + (back && flat ? (k < 0 ? -10 : 10) : 0), O(0, 0, 9, "no") + T(0, 4.5, String(i + 1), "no-t", "middle"));
    });
    Object.keys(A.at).forEach(function (k) {
      var p = A.at[k], cls = D.nodes[k].kind.indexOf("연산 주체") >= 0 ? "gpu" : k === "cxl" || k === "pim" ? "way" : D.nodes[k].kind === "NAND" ? "nand" : D.nodes[k].kind === "SRAM" ? "sram" : "mem";
      h += '<g transform="translate(' + (p[0] - b[0] / 2) + " " + (p[1] - b[1] / 2) + ')" class="node' + (used[k] ? " used" : "") + (D.nodes[k].dev ? " lab" : "") + (s.node === k ? " sel" : "") + '" role="button" tabindex="0" data-node="' + k + '" aria-pressed="' + (s.node === k) + '" aria-label="' + D.nodes[k].t + ', ' + D.nodes[k].stage + '">' + R(0, 0, b[0], b[1], cls, 6) + T(b[0] / 2, b[1] / 2 - 3, SHORT[k][0], "b on-" + cls, "middle") + T(b[0] / 2, b[1] / 2 + 14, SHORT[k][1], (narrow ? "xs" : "sm") + " on-" + cls, "middle") + "</g>";
    });
    h += badges;
    return wrap(A.size[0], A.size[1], h, "AI 메모리가 놓이는 자리" + (s.route ? ". 경로: " + D.routes[s.route].t : ""), true);
  }

  function thumb(id) {
    if (id === "ai-inference") return inference({ step: 6, b: 70, bits: 8 }, false);
    if (id === "hbm-process") return wrap(LW, 270, stackCut(12, "ncf", false), "");
    if (id === "memory-structure") return structureFig({ a: "hbm", c: "zhbm", view: "side", path: "data", layers: 8, io: 1024 }, false);
    if (id === "memory-map") return mapFig({ route: "token", node: "" }, false).replace(/ role="button" tabindex="0"/g, "").replace(/ aria-pressed="[a-z]*"/g, "");
    var pts = C.sites(8), lot = C.lots(pts.length, 4, 0.92, 0.88, 11);
    return wrap(390, 190, result(pts, 8, 6, 6, 176, C.w2w(lot, 1, 11).cells, -1, 3) + result(pts, 8, 206, 6, 176, C.d2w(lot, 1, 11).cells, -1, 3), "");
  }
  return { INFER: INFER, inference: inference, process: processFig, yield: yieldFig, pitch: pitchFig, structure: structureFig, map: mapFig, short: SHORT, thumb: thumb, fmt: fmt };
});
