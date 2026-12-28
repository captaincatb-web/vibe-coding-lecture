/* AI 메모리 실험의 화면과 조작. 계산은 memory-labs-core.js, 그림은 memory-labs-figures.js, 문장은 memory-labs-data.js 가 맡는다. */
(function () {
  "use strict";
  var C = window.SiliconMemoryLabCore, D = window.SiliconMemoryLabData, F = window.SiliconMemoryLabFigures, stop = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n1(v) { return Number(v).toLocaleString("ko-KR", { maximumFractionDigits: 1 }); }
  function n2(v) { return Number(v).toLocaleString("ko-KR", { maximumFractionDigits: 2 }); }
  function kind(k) { return '<span class="ml-kind">' + k + "</span>"; }

  /* ── 조작 부품 ── */
  function range(id, label, s, unit, step) { return '<label class="ml-range"><span>' + label + '</span><output data-out="' + id + '"></output><input type="range" data-key="' + id + '" min="' + s.min + '" max="' + s.max + '" step="' + (step || 1) + '" data-unit="' + (unit || "") + '"></label>'; }
  function field(id, label, s, step) { return '<label class="ml-field"><span>' + label + '</span><input type="number" inputmode="decimal" data-key="' + id + '" min="' + s.min + '" max="' + s.max + '" step="' + (step || 1) + '"></label>'; }
  function choice(id, label, list) { return '<div class="ml-choice" role="group" aria-label="' + label + '"><span>' + label + "</span>" + list.map(function (o) { return '<button type="button" data-key="' + id + '" data-value="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function select(id, label, list) { return '<label class="ml-field"><span>' + label + '</span><select data-key="' + id + '">' + list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + "</option>"; }).join("") + "</select></label>"; }
  function presets(list) { return '<div class="ml-presets" role="group" aria-label="조건 묶음"><span>해 볼 조건</span>' + list.map(function (p, i) { return '<button type="button" data-preset="' + i + '">' + p[0] + "</button>"; }).join("") + "</div>"; }
  function bar(label, value, max, text, was, cls) { return '<div class="ml-bar"><span>' + label + '</span><i><b class="' + (cls || "") + '" style="width:' + Math.min(100, value / max * 100).toFixed(1) + '%"></b>' + (was === undefined || was === null ? "" : '<em style="left:' + Math.min(100, was / max * 100).toFixed(1) + '%"></em>') + "</i><strong>" + text + "</strong></div>"; }

  var LAB = {};

  /* ───── ① ───── */
  LAB["ai-inference"] = {
    steps: F.INFER.length, tick: 2600,
    spec: { step: { min: 0, max: 7, int: true, def: 0 }, b: { of: [8, 70, 405], def: 70 }, bits: { of: [16, 8, 4], def: 8 }, bw: { min: 1, max: 30, def: 3.35 }, other: { min: 0, max: 50, def: 10 },
      layers: { min: 1, max: 200, int: true, def: 80 }, heads: { min: 1, max: 128, int: true, def: 8 }, dim: { min: 1, max: 1024, int: true, def: 128 }, bytes: { of: [2, 1, 0.5], def: 2 }, batch: { min: 1, max: 128, int: true, def: 1 }, ctx: { of: [1, 2, 4, 8, 16, 32, 64, 128], def: 8 } },
    name: function (s) { return F.INFER[s.step].t; },
    fig: F.inference, obs: function (s) { return F.INFER[s.step].s; },
    caption: "토큰을 나눈 위치와 답변은 이해를 돕기 위한 예시입니다. 글자 수와 토큰 수는 같지 않으며, 나누는 방법은 모델마다 다릅니다.",
    presets: [["기준: 70B, 8비트", { b: 70, bits: 8, bw: 3.35, other: 10 }], ["4비트로 줄이기", { bits: 4 }], ["대역폭 두 배", function (s) { return { bw: Math.min(30, s.bw * 2) }; }], ["큰 모델 405B", { b: 405 }]],
    controls: function (sp) { return choice("b", "모델 크기", [[8, "8B"], [70, "70B"], [405, "405B"]]) + choice("bits", "정밀도", [[16, "16비트"], [8, "8비트"], [4, "4비트"]]) + range("bw", "메모리 대역폭", sp.bw, "TB/s", 0.05) + range("other", "연산·통신 등 그 밖의 시간(예시)", sp.other, "ms", 1); },
    calc: function (s) { var t = C.tokenTime(s.b, s.bits, s.bw, s.other); t.kv = C.kvCache({ layers: s.layers, heads: s.heads, dim: s.dim, tokens: s.ctx * 1024, batch: s.batch, bytes: s.bytes }); return t; },
    metrics: function (s, r) { return [["가중치 용량", r.weights_gb, "GB"], ["이론 상한", r.ceiling, "토큰/초"], ["그 밖의 시간까지 더하면", r.tokens_per_s, "토큰/초"]]; },
    panel: function (s, r) {
      var max = Math.max(r.total_ms, 60);
      return "<h4>토큰 하나를 만드는 시간</h4>" + '<div class="ml-split" role="img" aria-label="가중치 읽기 ' + n1(r.read_ms) + "밀리초, 그 밖의 시간 " + n1(s.other) + '밀리초"><b class="c-data" style="width:' + r.read_ms / max * 100 + '%"></b><b class="c-gpu" style="width:' + s.other / max * 100 + '%"></b></div><p class="ml-key"><span class="k c-data"></span>가중치 읽기 ' + n1(r.read_ms) + 'ms <span class="k c-gpu"></span>그 밖의 시간 ' + n1(s.other) + "ms</p>" +
        "<p>" + kind("직접 계산") + s.b + "B × " + s.bits + "비트 ÷ 8 = " + n1(r.weights_gb) + "GB, " + n2(s.bw) + " × 1,000 ÷ " + n1(r.weights_gb) + " = 초당 " + n2(r.ceiling) + "개</p>";
    },
    cause: { b: "모델이 크면 토큰마다 읽을 가중치가 그만큼 늘어납니다.", bits: "숫자 하나를 적은 비트로 적으면 읽을 양이 줄어듭니다. 답변 품질은 따로 확인해야 합니다.", bw: "읽는 시간만 줄고 그 밖의 시간은 그대로여서, 실제 속도는 대역폭만큼 늘지 않습니다.", other: "이론 상한은 그대로이고 나머지 시간만 바뀝니다." },
    engineer: function (sp, ref) {
      return "<p>이론 상한은 묶음 처리 수 1, 토큰마다 가중치를 한 번 모두 읽는 순차 생성을 가정한 값입니다. 캐시 접근, 통신, 연산의 효율은 뺐습니다. 매개변수마다 정해진 비트만 쓴다고 보았으며, 양자화에 따라오는 추가 정보는 넣지 않았습니다. 여러 가중치 중 일부만 쓰는 MoE 모델에는 그대로 쓸 수 없습니다.</p>" +
        "<p>프리필은 토큰이 많아 대개 연산 성능이 좌우합니다. 디코드의 어텐션은 메모리 대역폭이 좌우합니다. 여러 요청을 묶으면 가중치를 한 번 읽어 나누어 쓰므로 가중치 부담은 줄지만, 요청마다 KV 캐시는 따로 필요합니다." + ref("jax") + "</p>" +
        "<h4>KV 캐시 용량 계산</h4><p>" + kind("이해를 돕는 예시") + "아래 구조는 계산을 위한 가정입니다. 특정 모델의 사양으로 읽지 마세요.</p><div class=\"ml-fields\">" + field("layers", "층 수", sp.layers) + field("heads", "KV 헤드 수", sp.heads) + field("dim", "헤드 차원", sp.dim) + select("bytes", "캐시 정밀도", [[2, "2바이트(16비트)"], [1, "1바이트(8비트)"], [0.5, "0.5바이트(4비트)"]]) + select("ctx", "문맥 길이", [1, 2, 4, 8, 16, 32, 64, 128].map(function (k) { return [k, k + "K 토큰"]; })) + "</div>" + range("batch", "함께 처리하는 요청 수", sp.batch, "개", 1) + '<div data-part="extra"></div>';
    },
    extra: function (s, r) {
      var kv = r.kv.gb, w = r.weights_gb, max = Math.max(kv, w);
      return bar("가중치", w, max, n1(w) + "GB", null, "c-mem") + bar("KV 캐시", kv, max, n1(kv) + "GB", null, "c-data") + "<p>2 × " + s.layers + "층 × " + s.heads + "헤드 × " + s.dim + "차원 × " + n1(s.ctx * 1024) + "토큰 × " + s.batch + "개 × " + s.bytes + "바이트 = " + n2(r.kv.gib) + "GiB</p><p>" + (kv > w ? "캐시가 가중치보다 커졌습니다. 이제는 용량과 캐시 읽기가 먼저 부담이 됩니다." : "요청 수와 문맥 길이를 늘리면 캐시도 같은 비율로 커집니다.") + "</p>";
    },
  };

  /* ───── ④ ───── */
  var K = Object.keys(D.kinds).map(function (k) { return [k, D.kinds[k].t]; });
  LAB["memory-structure"] = {
    spec: { a: { of: Object.keys(D.kinds), def: "hbm" }, c: { of: Object.keys(D.kinds), def: "zhbm" }, view: { of: ["side", "top", "iso"], def: "side" }, path: { of: ["data", "power", "heat"], def: "data" }, real: { of: ["", "0", "1", "2", "3"], def: "" }, layers: { min: 4, max: 16, int: true, def: 8 }, io: { min: 512, max: 8192, int: true, def: 1024 }, pin: { min: 1, max: 16, def: 9.6 }, die: { min: 1, max: 4, def: 3 } },
    fig: F.structure,
    main: function () { return choice("path", "지나는 길", [["data", "데이터"], ["power", "전력"], ["heat", "열"]]) + choice("view", "보는 방향", [["side", "단면"], ["top", "윗면"], ["iso", "입체"]]); },
    obs: function (s) {
      var pair = [s.a, s.c].map(function (k) { return D.kinds[k]; }), txt = { data: function (k) { return k.t + ": " + k.link + "으로 이어집니다."; }, power: function (k) { return k.t + ": " + (k === D.kinds.zhbm ? "전력이 연산 칩을 지나 메모리까지 올라가야 합니다." : k.scope === "보드 범위" ? "보드에서 칩마다 따로 받습니다." : "기판에서 GPU와 메모리가 따로 받습니다."); }, heat: function (k) { return k.t + ": " + k.heat + "."; } }[s.path];
      return pair[0] === pair[1] ? txt(pair[0]) : txt(pair[0]) + " " + txt(pair[1]);
    },
    caption: "축척이 서로 다릅니다. 두께와 간격을 과장했고, 통로의 수는 비율만 나타냅니다.",
    presets: [["8단 HBM", { real: "", layers: 8, io: 1024 }], ["8단에서 12단으로", { real: "", layers: 12 }], ["통로 두 배로", function (s) { return { real: "", io: Math.min(8192, s.io * 2) }; }]],
    lead: "<p>현재 HBM도 내부 D램은 수직으로 쌓습니다. zHBM이 바꾸려는 것은 쌓은 메모리를 놓는 자리와 연산 칩에 잇는 방법입니다.</p>",
    controls: function (sp) { return '<div class="ml-fields">' + select("a", "왼쪽", K) + select("c", "오른쪽", K) + select("real", "값의 기준", [["", "가상 조건(직접 바꾸기)"]].concat(D.preset.map(function (p, i) { return [i, "실제 규격: " + p.t]; }))) + "</div>" + range("layers", "쌓은 층수", sp.layers, "단") + range("io", "데이터 통로(I/O) 수", sp.io, "개", 512) + range("pin", "통로 하나의 속도", sp.pin, "Gb/s", 0.1) + range("die", "D램 한 장의 용량", sp.die, "GB", 0.5); },
    fix: function (s, key) { if (key === "real" && s.real !== "") { var p = D.preset[s.real]; s.layers = p.layers; s.io = p.io; s.pin = p.pin; s.die = p.dieGb; } else if (["layers", "io", "pin", "die"].indexOf(key) >= 0) s.real = ""; else if (s.real !== "") { var q = D.preset[s.real]; s.layers = q.layers; s.io = q.io; s.pin = q.pin; s.die = q.dieGb; } },
    calc: function (s) { return C.stack({ dieGb: s.die, layers: s.layers, io: s.io, pin: s.pin }); },
    metrics: function (s, r) { return [["용량", r.capacity_gb, "GB"], ["이론 대역폭", r.bandwidth_gbs, "GB/s"]]; },
    panel: function (s, r, was) {
      var p = s.real === "" ? null : D.preset[s.real], src = p && D.src[p.src];
      return "<h4>HBM형 적층 한 묶음</h4>" + bar("용량", r.capacity_gb, 64, n1(r.capacity_gb) + "GB", was && was[0], "c-mem") + bar("대역폭", r.bandwidth_gbs, Math.max(4096, r.bandwidth_gbs), n1(r.bandwidth_gbs) + "GB/s", was && was[1], "c-data") +
        "<p>" + kind("직접 계산") + s.layers + "단 × " + n1(s.die) + "GB = " + n1(r.capacity_gb) + "GB, " + n1(s.io) + " × " + n1(s.pin) + " ÷ 8 = " + n1(r.bandwidth_gbs) + "GB/s</p>" +
        (p ? "<p>" + kind("실제 규격") + p.note + ' <a href="' + src[2] + '" target="_blank" rel="noopener">자료</a></p>' : "<p>" + kind("이해를 돕는 예시") + "직접 바꾼 가상 조건입니다. 실제로 이 조합의 제품이 있다는 뜻이 아닙니다.</p>");
    },
    cause: { layers: "층을 늘리면 용량이 늘어납니다. I/O 수와 속도가 같으면 대역폭은 그대로입니다.", io: "통로가 늘어나면 한 번에 오가는 데이터가 늘어납니다. 용량은 그대로입니다.", pin: "통로 하나가 빨라지면 대역폭이 늘지만 전력과 신호 오류의 부담도 커집니다.", die: "한 장에 더 많이 담으면 층을 늘리지 않아도 용량이 늘어납니다.", real: "선택한 규격의 값으로 바꾸었습니다." },
    after: function (s) {
      var a = D.kinds[s.a], b = D.kinds[s.c], rows = [["놓인 곳", "place"], ["연결", "link"], ["데이터 통로", "io"], ["열", "heat"], ["쓰는 곳", "use"], ["지금 단계", "stage"], ["알아 둘 점", "note"]];
      return '<h3>두 구조 비교</h3><table class="ml-table"><thead><tr><th scope="col">항목</th><th scope="col">' + a.t + '</th><th scope="col">' + b.t + "</th></tr></thead><tbody>" + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + "</th><td>" + a[r[1]] + "</td><td>" + b[r[1]] + "</td></tr>"; }).join("") + "</tbody></table><p>종류가 다른 메모리는 서로를 차례로 대체하는 관계가 아닙니다. 쓰는 곳과 가격, 용량이 달라 함께 쓰입니다.</p>";
    },
    engineer: function (sp, ref) { return "<p>대역폭(GB/s) = 데이터 I/O 수 × 핀당 속도(Gb/s) ÷ 8입니다. HBM4 표준은 I/O를 2,048개로 늘리고 핀당 8Gb/s로 정했습니다." + ref("jedec4") + " 삼성전자는 HBM4의 기본 속도를 11.7Gb/s로 발표했습니다." + ref("ss4") + " 마이크론의 HBM3E는 8단과 12단 모두 I/O가 1,024개이고 대역폭은 1.2TB/s를 넘습니다." + ref("mu3e") + "</p><p>옆에 놓는 구조에서는 데이터 배선이 GPU의 가장자리를 지나 인터포저 위를 옆으로 갑니다. 그래서 나란히 놓을 수 있는 배선의 수가 가장자리의 길이와 배선 간격에 묶입니다. 범프가 가장자리에만 있다는 뜻은 아닙니다. 전력과 접지 등을 잇는 범프는 칩 아래 면 전체에 있습니다. zHBM은 마주 보는 면에 통로를 나누어 놓아 이 제약을 덜려는 구조입니다.</p><p>" + kind("기업 목표") + "삼성전자는 zHBM에서 연결을 면 전체에 나누는 분산형 입출력과 구리 직접 접합을 제시했습니다. 위로 열을 빼는 구조에서는 연산 칩의 열이 메모리를 지나야 하므로 층의 높이를 함께 최적화해야 한다고 설명합니다." + ref("zhbm2") + " 개수와 속도는 공개하지 않아 이 실험에서 zHBM의 대역폭을 계산하지 않습니다.</p><p>" + kind("연구 시뮬레이션") + "위로 쌓는 구조를 모의 계산한 논문은 같은 크기의 칩에서 옆에 놓을 때보다 대역폭이 커질 수 있다고 보았지만, 전압 강하가 한계를 정한다고 지적했습니다." + ref("shore") + " 모의 계산의 조건은 실제 제품과 다릅니다.</p>"; },
  };

  /* ───── ② ───── */
  LAB["hbm-process"] = {
    steps: 15, tick: 2800,
    spec: { step: { min: 0, max: 14, int: true, def: 0 }, m: { of: ["ncf", "muf", "hcb"], def: "ncf" }, bad: { of: ["", "1"], def: "" }, zone: { of: ["", "tsv", "joint", "io"], def: "" }, prev: { of: ["", "1"], def: "" } },
    name: function (s) { return D.steps[s.step][0]; }, fig: F.process, ticks: true,
    main: function () { return choice("m", "접합 방법", [["ncf", "TC-NCF"], ["muf", "MR-MUF"], ["hcb", "하이브리드 구리 접합"]]) + '<div class="ml-choice"><button type="button" data-flip="bad">불량 보기</button><button type="button" data-flip="prev" class="ml-narrow">하기 전 보기</button></div>'; },
    obs: function (s) {
      var x = D.steps[s.step];
      if (s.bad) return "불량 예시 · " + x[5] + ": " + x[6];
      if (s.m === "hcb" && (s.step === 6 || s.step === 9)) return x[1] + " 하이브리드 접합에서는 범프를 만들지 않고, 평평한 절연막에 구리 패드를 묻어 둡니다.";
      if (s.step === 11 || s.step === 12) return D.bond[s.m].t + ": " + D.bond[s.m].s;
      return x[1];
    },
    caption: "위가 소자가 있는 앞면입니다. 두께와 폭의 비율은 실제와 다르며, 막은 두껍게 그렸습니다. 여러 공정 방법 가운데 비아 미들 방식의 대표 흐름입니다.",
    panel0: function (s) {
      var x = D.steps[s.step], b = D.bond[s.m], z = { tsv: [1, "TSV: 앞면과 뒷면을 잇는 구리 기둥입니다. 신호와 전력이 지나갑니다."], joint: [6, "접합부: 위층과 아래층의 전극이 만나는 자리입니다. 방법에 따라 범프를 쓰거나 구리끼리 바로 붙입니다."], io: [11, "I/O: 묶음의 맨 아래에서 바깥과 데이터를 주고받는 통로입니다. 층마다 바깥으로 나가지 않고 베이스 다이로 모입니다."] }[s.zone];
      return '<div class="ml-zone">' + choice("zone", "가리켜 보기", [["tsv", "TSV"], ["joint", "접합부"], ["io", "I/O"]]) + (z ? "<p>" + (s.step < z[0] ? "이 단계에는 아직 없습니다. " + (z[0] + 1) + "단계부터 볼 수 있습니다. " : "") + z[1] + "</p>" : "") + "</div>" +
        '<dl class="ml-dl"><div><dt>목적</dt><dd>' + x[1] + "</dd></div><div><dt>하기 전</dt><dd>" + x[2] + "</dd></div><div><dt>한 뒤</dt><dd>" + x[3] + "</dd></div><div><dt>살펴볼 것</dt><dd>" + x[4] + "</dd></div><div><dt>불량 예시</dt><dd><b>" + x[5] + "</b> · " + x[6] + "</dd></div><div><dt>다음 공정</dt><dd>" + x[7] + '</dd></div></dl><p><a href="#t-' + x[8] + '">관련 공정을 백과에서 읽기</a></p>' +
        '<h3>' + b.t + '의 접합 순서</h3><ol class="ml-flow">' + b.flow.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ol><p>" + b.good + " " + b.hard + "</p>";
    },
    engineer: function (sp, ref) { return "<p>비아 미들은 소자를 만든 뒤, 금속 배선을 만들기 전에 TSV를 뚫는 방식입니다. 웨이퍼 앞면에 범프를 만들고, 지지 웨이퍼를 붙여 뒷면을 간 다음, 뒷면에도 범프를 만들어 적층합니다." + ref("skwlp") + " SK하이닉스의 첫 HBM을 분해한 자료에서도 산화막, 탄탈럼 계열의 확산방지막, 구리 시드, 도금 구리의 순서가 확인됩니다." + ref("eetsv") + " 산화막은 전기를 막고, 탄탈럼은 구리가 퍼지는 것을 막습니다." + ref("skmetal") + "</p><p>TC-NCF는 필름을 깔고 층마다 누르며, MR-MUF는 쌓은 뒤 한꺼번에 가열하고 액상 보호재로 채웁니다." + ref("hc3") + " 하이브리드 접합은 절연막을 먼저 붙이고 가열해 구리를 잇습니다. 그래서 앞면 배선을 마친 뒤 구리와 절연막을 매우 평평하게 다듬는 준비 공정이 따로 필요합니다." + ref("sehb") + ref("sahb") + "</p><p>적층은 다이를 웨이퍼 위에 올리거나 웨이퍼끼리 붙이는 방법으로도 합니다. 검사, 절단, 몰딩, 지지체 분리의 순서는 회사와 제품에 따라 달라집니다.</p>"; },
  };

  /* ───── ③ ───── */
  var pts = C.sites(8);
  LAB["bonding-yield"] = {
    steps: 4, tick: 2600,
    spec: { step: { min: 0, max: 3, int: true, def: 0 }, L: { min: 1, max: 16, int: true, def: 4 }, p: { min: 0, max: 100, def: 95 }, q: { min: 0, max: 100, def: 92 }, bW: { min: 0, max: 100, def: 99 }, bD: { min: 0, max: 100, def: 98 }, seed: { min: 1, max: 999999, int: true, def: 7 }, pick: { min: 1, max: pts.length, int: true, def: 10 },
      common: { min: 0, max: 100000, def: 1000 }, batch: { min: 0, max: 10000, def: 60 }, sort: { min: 0, max: 100000, def: 150 }, each: { min: 0, max: 1000, def: 2 }, tW: { min: 0, max: 1000, def: 10 }, tD: { min: 0, max: 1000, def: 1 }, um: { min: 5, max: 50, int: true, def: 10 } },
    name: function (s) { return ["불량 위치 보기", "양품 선별", "정렬과 접합", "완성품 검사"][s.step]; },
    fig: function (s, narrow, r) { return F.yield(Object.assign({}, s, { stage: s.step }), r, narrow); },
    obs: function (s, r) {
      return ["칸 하나가 칩 하나입니다. 두 방식에 똑같은 웨이퍼를 넣었습니다.", "D2W는 불량 칩을 빼고 양품만 남깁니다. W2W는 웨이퍼째 붙이므로 고를 수 없습니다.", "W2W는 같은 자리끼리만 짝이 됩니다. D2W는 양품을 정상 로직 위로 옮겨 쌓습니다.",
        "양품은 W2W " + r.w2w.good + "개, D2W " + r.d2w.good + "개입니다. " + (r.cw.unit === null && r.cd.unit === null ? "양품이 없어 비용을 비교할 수 없습니다." : r.cw.unit === null ? "W2W는 양품이 없어 개당 비용을 계산할 수 없습니다." : r.cd.unit === null ? "D2W는 양품이 없어 개당 비용을 계산할 수 없습니다." : r.cw.unit < r.cd.unit ? "이 조건에서 개당 비용은 W2W가 낮습니다." : r.cw.unit > r.cd.unit ? "이 조건에서 개당 비용은 D2W가 낮습니다." : "개당 비용은 같습니다.")][s.step];
    },
    caption: "불량 위치는 무작위로 만든 가상의 분포입니다. 실제 웨이퍼에서는 불량이 가장자리에 몰리기도 합니다.",
    presets: [["저수율", { step: 3, p: 85, q: 75, each: 2 }], ["고수율", { step: 3, p: 99, q: 99, each: 2 }], ["양품 다이 부족", { step: 3, p: 98, q: 55, each: 2 }], ["접합 비용 역전", { step: 3, p: 97, q: 97, each: 6 }]],
    controls: function (sp) { return range("L", "쌓는 D램 수", sp.L, "장") + range("p", "로직 수율", sp.p, "%") + range("q", "D램 수율", sp.q, "%") + range("bW", "W2W 접합 성공률(한 층)", sp.bW, "%", 0.5) + range("bD", "D2W 접합 성공률(한 층)", sp.bD, "%", 0.5) + '<p class="ml-seed"><button type="button" data-act="seed">새 불량 분포</button> <span>지금 분포 번호 <b data-out="seed"></b>. 수율을 바꿔도 이 번호는 그대로입니다.</span></p>'; },
    calc: function (s) {
      var lot = C.lots(pts.length, s.L, s.p / 100, s.q / 100, s.seed), w = C.w2w(lot, s.bW / 100, s.seed), d = C.d2w(lot, s.bD / 100, s.seed);
      return { pts: pts, size: 8, lot: lot, w2w: w, d2w: d, ew: C.expectW2W(pts.length, s.p / 100, s.q / 100, s.L, s.bW / 100), ed: C.expectD2W(d.assembled, s.L, s.bD / 100),
        cw: C.cost("w2w", { common: s.common, layers: s.L, each: s.batch, good: w.good, time: s.tW }), cd: C.cost("d2w", { common: s.common, sort: s.sort, layers: s.L, assembled: d.assembled, each: s.each, good: d.good, time: s.tD }) };
    },
    metrics: function (s, r) { return [["W2W 양품", r.w2w.good, "개"], ["D2W 양품", r.d2w.good, "개"], ["W2W 개당 비용", r.cw.unit, ""], ["D2W 개당 비용", r.cd.unit, ""]]; },
    panel: function (s, r) {
      var i = s.pick - 1, st = { good: "정상 완성품", logic: "로직이 불량", dram: "D램 가운데 불량이 있음", bond: "접합 실패", short: "쌓을 D램 양품이 모자람" }, col = [r.lot.logic[i]].concat(r.lot.dram.map(function (w) { return w[i]; }));
      return '<h4>칩 하나 따라가기</h4><p>그림의 칸을 누르거나 아래 막대로 위치를 고르세요.</p><div class="ml-col" aria-hidden="true">' + col.map(function (ok, k) { return '<span class="' + (ok ? k ? "c-mem" : "c-gpu" : "dead") + '">' + (k ? "D" + k : "로직") + (ok ? "" : " ✕") + "</span>"; }).join("") + "</div><p>" + s.pick + "번 자리: W2W는 <b>" + st[r.w2w.cells[i].state] + "</b>, D2W는 <b>" + st[r.d2w.cells[i].state] + '</b>입니다.</p><ul class="ml-legend"><li><i class="s-good">✓</i>정상</li><li><i class="s-logic">✕</i>로직 불량</li><li><i class="s-dram">／</i>D램 불량</li><li><i class="s-bond">○</i>접합 실패</li><li><i class="s-short"></i>D램 부족</li><li><i class="s-idle"></i>쓰지 못한 양품</li></ul><p class="ml-small">쓰지 못한 양품: W2W는 같은 자리의 다른 칩이 불량이라 함께 버린 칩 ' + r.w2w.wasted + '개, D2W는 짝이 모자라 남은 칩 ' + (r.d2w.unusedDram + r.d2w.unusedLogic) + '개입니다.</p>';
    },
    panelKeep: function (sp) { return range("pick", "살펴볼 위치", sp.pick, "번"); },
    cause: { L: "층이 늘면 W2W에서는 모든 층이 정상인 자리가 줄고, D2W에서는 필요한 양품 다이가 늘어납니다.", p: "로직이 불량인 자리는 두 방식 모두 완성할 수 없습니다.", q: "W2W는 D램 수율이 층수만큼 거듭 곱해져 빠르게 줄어듭니다.", bW: "한 층이라도 접합에 실패하면 묶음 전체를 쓰지 못합니다.", bD: "한 층이라도 접합에 실패하면 묶음 전체를 쓰지 못합니다.", seed: "불량의 위치가 바뀌었습니다. 수율은 같습니다.", common: "두 방식에 똑같이 드는 비용입니다.", batch: "W2W는 층마다 한 번씩만 붙입니다.", sort: "D2W에만 드는 검사와 절단 비용입니다.", each: "D2W는 다이마다 따로 붙이므로 이 비용이 묶음 수와 층수만큼 곱해집니다.", tW: "시간만 바뀌며 양품 수는 같습니다.", tD: "시간만 바뀌며 양품 수는 같습니다." },
    afterKeep: function (sp) { return '<h3>피치를 줄이면 통로가 얼마나 늘어날까</h3><p>피치는 이웃한 접속부 중심 사이의 거리입니다. 수율 계산과는 따로 봅니다.</p>' + range("um", "피치", sp.um, "µm") + '<div data-part="pitch"></div>'; },
    pitch: function (s) { var a = C.density(50), b = C.density(s.um); return '<div class="ml-pitch"><figure>' + F.pitch(50) + "<figcaption>50µm · 1mm²에 " + n1(a) + "개</figcaption></figure><figure>" + F.pitch(s.um) + "<figcaption>" + s.um + "µm · 1mm²에 " + n1(b) + "개</figcaption></figure></div><p>" + kind("직접 계산") + "피치를 " + n1(50 / s.um) + "분의 1로 줄이면 같은 면적의 접속부는 " + n1(b / a) + "배가 됩니다. 그림은 한 변 100µm인 면이며, 개수는 간격을 정사각형으로 채웠다고 가정했습니다.</p>"; },
    engineer: function (sp, ref) {
      return "<p>자리 수를 N, 로직 수율을 p, D램 수율을 q, 층수를 L, 한 층의 접합 성공률을 b라고 하면 W2W의 기대 양품은 N × p × q<sup>L</sup> × b<sup>L</sup>입니다. 불량이 서로 독립이라고 보았습니다. D2W는 먼저 K = min(정상 로직, ⌊정상 D램 ÷ L⌋)을 구하고 K × b<sup>L</sup>를 기대합니다. 정상 로직보다 많이 만들 수는 없습니다.</p>" + '<div data-part="extra"></div>' +
        "<h4>비용과 시간(가상 단위)</h4><p>" + kind("이해를 돕는 예시") + "원이나 초가 아닌 비교용 숫자입니다. 접합은 하나씩 차례로 하고, 접합만의 시간을 셉니다.</p><div class=\"ml-fields\">" + field("common", "웨이퍼 공통 비용", sp.common) + field("batch", "W2W 한 층 접합 비용", sp.batch) + field("sort", "D2W 검사·절단 비용", sp.sort) + field("each", "D2W 다이 하나 접합 비용", sp.each, 0.5) + field("tW", "W2W 한 층 접합 시간", sp.tW) + field("tD", "D2W 다이 하나 접합 시간", sp.tD, 0.5) + '</div><div data-part="cost"></div>' +
        "<p>" + kind("연구 결과") + "imec은 다이를 웨이퍼에 붙이는 방식으로 2µm 피치를 시연했고, 웨이퍼끼리 붙이는 방식에서는 400nm 피치를 발표했습니다. 간격이 좁을수록 정렬이 어려워집니다." + ref("imec") + " 삼성전자는 zHBM에 웨이퍼를 통째로 붙이는 WoW와 구리 직접 접합을 결합하는 방향을 제시했습니다." + ref("zhbm2") + "</p>";
    },
    extra: function (s, r) { return "<p>" + kind("직접 계산") + "W2W 기대값 " + pts.length + " × " + n2(s.p / 100) + " × " + n2(s.q / 100) + "<sup>" + s.L + "</sup> × " + n2(s.bW / 100) + "<sup>" + s.L + "</sup> = <b>" + n1(r.ew) + "개</b>, 이번 결과 " + r.w2w.good + "개</p><p>" + kind("직접 계산") + "D2W 구성 가능 min(" + r.d2w.logicGood + ", ⌊" + r.d2w.pool + " ÷ " + s.L + "⌋) = " + r.d2w.assembled + "묶음, 기대값 <b>" + n1(r.ed) + "개</b>, 이번 결과 " + r.d2w.good + "개</p>"; },
    cost: function (s, r) {
      function u(v) { return v === null ? "계산 불가" : n1(v); }
      return '<table class="ml-table"><thead><tr><th scope="col">항목</th><th scope="col">W2W</th><th scope="col">D2W</th></tr></thead><tbody>' + [["완성 양품", r.w2w.good + "개", r.d2w.good + "개"], ["투입한 로직 자리 대비 양품률", n1(r.w2w.good / pts.length * 100) + "%", n1(r.d2w.good / pts.length * 100) + "%"], ["접합 횟수", n1(r.cw.ops), n1(r.cd.ops)], ["총비용", n1(r.cw.total), n1(r.cd.total)], ["양품 하나의 비용", u(r.cw.unit), u(r.cd.unit)], ["접합 시간", n1(r.cw.time), n1(r.cd.time)], ["시간 1단위에 나오는 양품", r.cw.rate === null ? "계산 불가" : n2(r.cw.rate), r.cd.rate === null ? "계산 불가" : n2(r.cd.rate)]].map(function (x) { return '<tr><th scope="row">' + x[0] + "</th><td>" + x[1] + "</td><td>" + x[2] + "</td></tr>"; }).join("") + "</tbody></table>";
    },
  };

  /* ───── ⑤ ───── */
  var NK = Object.keys(D.nodes).map(function (k) { return [k, D.nodes[k].t]; });
  LAB["memory-map"] = {
    spec: { tab: { of: ["place", "type"], def: "place" }, route: { of: ["", "load", "token", "long", "short"], def: "token" }, node: { of: [""].concat(Object.keys(D.nodes)), def: "hbm" }, look: { of: ["", "map", "list"], def: "" }, x: { of: Object.keys(D.nodes), def: "hbm" }, y: { of: Object.keys(D.nodes), def: "ddr" } },
    main: function () { return choice("tab", "보는 방법", [["place", "물리적 위치"], ["type", "기능과 기술 분류"]]) + choice("route", "데이터가 가는 길", Object.keys(D.routes).map(function (k) { return [k, D.routes[k].t]; })) + '<div class="ml-choice"><button type="button" data-act="all">전체 보기</button><button type="button" data-act="clear">선택 해제</button></div>'; },
    fig: function (s, narrow) {
      if (s.tab === "type") return '<div class="ml-groups">' + D.groups.map(function (g) { return "<section><h3>" + g[0] + "</h3><p>" + g[1] + "</p>" + g[2].map(nodeButton(s)).join("") + "</section>"; }).join("") + "</div>";
      var list = s.look === "list" && narrow;
      if (!list) return F.map(s, narrow);
      var R = s.route && D.routes[s.route];
      return (R ? '<ol class="ml-path">' + R.path.map(function (e) { return "<li>" + F.short[e[0]][0] + '<span class="visually-hidden">에서</span> <span aria-hidden="true">→</span> ' + F.short[e[1]][0] + "</li>"; }).join("") + "</ol>" : "") + '<div class="ml-groups is-list">' + [["연산 칩 안", ["gpu", "sram", "npu"]], ["AI 가속기 패키지와 카드", ["hbm", "zhbm", "hbf", "gddr"]], ["서버 보드", ["cpu", "ddr", "socamm2", "cxl", "ssd"]], ["여러 메모리에 넣을 수 있는 방식", ["pim"]]].map(function (g) { return "<section><h3>" + g[0] + "</h3>" + g[1].map(nodeButton(s)).join("") + "</section>"; }).join("") + "</div>";
    },
    obs: function (s) { return s.tab === "type" ? "CXL은 연결 규격이고 PIM은 연산 방식입니다. SRAM, DRAM, NAND 같은 저장 원리와는 다른 기준입니다." : s.route ? D.routes[s.route].t + ": " + D.routes[s.route].s : "길을 하나 고르면 데이터가 지나는 순서를 보여 줍니다."; },
    caption: "테두리가 점선이면 아직 양산하기 전인 기술입니다. 초록 테두리는 데이터가 지나는 곳입니다. 한 서버에 모두 들어 있다는 뜻은 아닙니다.",
    look: true,
    panel0: function (s) {
      if (!s.node) return '<section class="ml-node" aria-live="polite"><p>그림이나 목록에서 하나를 고르면 놓이는 곳과 하는 일을 보여 줍니다.</p></section>';
      var n = D.nodes[s.node], b = n.book.split(".");
      return '<section class="ml-node" aria-live="polite"><h3>' + n.t + ' <small>' + n.kind + " · " + n.stage + "</small></h3><p>" + n.how + '</p><dl class="ml-dl"><div><dt>놓이는 곳</dt><dd>' + n.place + "</dd></div><div><dt>AI에서 하는 일</dt><dd>" + n.role + "</dd></div><div><dt>속도와 용량</dt><dd>" + (n.data || "공개 자료 미확인") + "</dd></div><div><dt>한계</dt><dd>" + n.limit + "</dd></div></dl>" + (n.src.length ? '<p class="ml-small">근거: ' + n.src.map(function (k) { return '<a href="' + D.src[k][2] + '" target="_blank" rel="noopener">' + D.src[k][0] + "</a> (" + D.src[k][1] + ")"; }).join(", ") + "</p>" : '<p class="ml-small">일반 원리만 적었습니다. 수치는 넣지 않았습니다.</p>') +
        '<p><a href="#n-' + b[0] + "/" + b[1] + '">책에서 읽기</a>' + n.links.filter(function (l) { return l !== "memory-map"; }).map(function (l) { return ' · <a href="#labs?lab=' + l + '">실험: ' + D.get(l).t + "</a>"; }).join("") + "</p></section>";
    },
    afterKeep: function () { return '<h3>둘을 골라 비교하기</h3><div class="ml-fields">' + select("x", "왼쪽", NK) + select("y", "오른쪽", NK) + '</div><div data-part="pair"></div>'; },
    pair: function (s) {
      var a = D.nodes[s.x], b = D.nodes[s.y];
      return '<table class="ml-table"><thead><tr><th scope="col">항목</th><th scope="col">' + a.t + '</th><th scope="col">' + b.t + "</th></tr></thead><tbody>" + [["분류", "kind"], ["놓이는 곳", "place"], ["하는 일", "role"], ["속도와 용량", "data"], ["지금 단계", "stage"], ["이 구조가 필요한 이유", "why"], ["남는 과제", "left"]].map(function (r) { return '<tr><th scope="row">' + r[0] + "</th><td>" + (a[r[1]] || "공개 자료 미확인") + "</td><td>" + (b[r[1]] || "공개 자료 미확인") + "</td></tr>"; }).join("") + "</tbody></table>" + (a.kind.split(" ")[0] !== b.kind.split(" ")[0] ? "<p>분류가 다른 둘입니다. 어느 쪽이 더 좋은지보다 맡은 일이 어떻게 다른지 보세요.</p>" : "<p>수치는 재는 조건이 서로 다릅니다. 숫자만 나란히 놓고 순위를 정하지 마세요.</p>");
    },
    engineer: function (sp, ref) { return "<p>연산기와의 거리만으로 지연시간이 정해지지는 않습니다. 인텔 제온 맥스에서 잰 결과 대기 상태의 지연시간은 DDR5가 HBM보다 짧았고, 대역폭은 HBM이 컸습니다." + ref("xeon") + " 그래서 이 지도는 속도의 순위가 아니라 놓이는 자리와 맡은 일을 보여 줍니다.</p><p>HBF의 첫 규격은 용량 최대 512GB, 대역폭 약 0.4~3.0TB/s입니다." + ref("hbf") + " 샌디스크의 견본은 2027년이 목표입니다." + ref("hbfs") + " PIM은 삼성전자가 저전력 D램 기반 실물 칩으로 측정한 결과를 발표했습니다." + ref("pim") + "</p><p>대화가 길어질 때 KV 캐시를 어디에 둘지는 서비스를 만드는 쪽이 정합니다. 서버 메모리로 옮기기, 오래된 캐시 버리기, 다시 계산하기 가운데 하나를 고르거나 섞어 씁니다.</p>"; },
  };
  function nodeButton(s) { var used = {}; if (s.route && s.tab === "place") D.routes[s.route].path.forEach(function (e) { used[e[0]] = used[e[1]] = 1; }); return function (k) { var n = D.nodes[k]; return '<button type="button" class="ml-n' + (n.dev ? " lab" : "") + (used[k] ? " used" : "") + '" data-key="node" data-value="' + k + '"><b>' + n.t + "</b><small>" + n.stage + "</small></button>"; }; }

  /* ── 목록 카드: 기술 백과와 학습 랩이 함께 쓴다 ── */
  function cards() {
    return '<section class="ml-cards" aria-labelledby="ml-cards-t"><h2 class="sec-t" id="ml-cards-t">AI 메모리로 배우는 다섯 가지 실험</h2><p class="cap">조건을 바꾸면 그림과 계산이 함께 달라집니다. 1번부터 차례로 해 보면 이어집니다.</p><ol>' + D.labs.map(function (l) {
      return '<li><a href="#labs?lab=' + l.id + '"><span class="ml-thumb" aria-hidden="true">' + F.thumb(l.id) + "</span><b>" + l.t + "</b><span>" + l.ask + "</span><em>실험 시작 →</em></a></li>";
    }).join("") + "</ol></section>";
  }
  function search(v) { return D.labs.filter(function (l) { return (l.t + " " + l.ask + " " + l.open + " " + l.words).toLowerCase().indexOf(v) >= 0; }); }
  function bookTitle(from) { var p = from.split("."), x = window.SiliconNextTech && window.SiliconNextTech.get(p[0]), i = x ? x.chapters.findIndex(function (c) { return c.id === p[1]; }) : -1; return i < 0 ? "" : "『" + x.t.split(":")[0] + "』 " + (i + 1) + "장 " + x.chapters[i].t; }

  function leave() { if (stop) { stop(); stop = null; } }
  function mount(host, id, params, api) {
    leave();
    var L = LAB[id], M = D.get(id), S = L.spec, base = {}, s, before = null, touched = null, dirty = null, zoom = 0, timer = 0, media = window.matchMedia("(max-width: 700px)"), from = D.chapter(id, params.get("from")), used = M.src.slice();
    Object.keys(S).forEach(function (k) { base[k] = S[k].def; });
    s = C.read(params, S);
    if (L.fix) L.fix(s, "");
    function ref(k) { return '<sup class="dref"><a href="' + D.src[k][2] + '" target="_blank" rel="noopener" aria-label="출처 ' + (used.indexOf(k) + 1) + ": " + esc(D.src[k][0]) + '">[' + (used.indexOf(k) + 1) + "]</a></sup>"; }
    var order = D.ids.indexOf(id), next = D.labs[order + 1], book = (from || M.home).split("."), art = document.createElement("article");
    art.className = "ml"; art.dataset.lab = id;
    art.innerHTML = '<header class="ml-head"><p class="ml-no">AI 메모리 실험 ' + (order + 1) + " / " + D.labs.length + '</p><h2 tabindex="-1">' + M.t + '</h2><p class="ml-ask">' + M.open + "</p></header>" +
      '<figure class="ml-fig"><div data-part="fig"></div><figcaption>' + kind("설명용 개념도") + L.caption + '</figcaption><div class="ml-zoom" role="group" aria-label="그림 크기"><button type="button" data-zoom="-1" aria-label="그림 작게">−</button><output data-part="zoom">100%</output><button type="button" data-zoom="1" aria-label="그림 크게">＋</button></div></figure>' +
      '<div class="ml-main">' + (L.steps ? '<div class="ml-step" role="group" aria-label="단계 이동"><button type="button" data-act="prev">‹ 이전</button><button type="button" data-act="play" aria-pressed="false">▶ 이어 보기</button><button type="button" data-act="next">다음 ›</button><button type="button" data-act="first">처음부터</button><strong data-part="step"></strong></div>' : "") + (L.ticks ? '<ol class="ml-ticks" aria-label="공정 단계">' + D.steps.map(function (x, i) { return '<li><button type="button" data-step="' + i + '" aria-label="' + (i + 1) + "단계 " + x[0] + '">' + (i + 1) + "</button></li>"; }).join("") + "</ol>" : "") + (L.main ? L.main() : "") + (L.look ? '<div class="ml-choice ml-narrow" role="group" aria-label="지도 모양"><button type="button" data-look="map">그림</button><button type="button" data-look="list">목록</button></div>' : "") + '<p class="ml-obs" id="lab-result" role="status" data-part="obs"></p></div>' +
      (L.panel0 ? '<div class="ml-info" data-part="panel0"></div>' : "") +
      (L.controls ? '<section class="ml-try"><h3>조건을 바꿔 보기</h3>' + (L.lead || "") + presets(L.presets) + '<div class="ml-two"><div class="ml-controls">' + L.controls(S) + '</div><div class="ml-out"><div data-part="diff"></div><div data-part="panel"></div>' + (L.panelKeep ? L.panelKeep(S) : "") + "</div></div></section>" : "") +
      (L.after ? '<section class="ml-after" data-part="after"></section>' : "") + (L.afterKeep ? '<section class="ml-after">' + L.afterKeep(S) + "</section>" : "") +
      '<p class="ml-reset"><button type="button" data-act="reset">모두 처음 값으로</button> <span class="study-status" role="status" id="study-save-status"></span></p>' +
      '<details class="ml-eng"><summary>엔지니어 해설</summary><div>' + L.engineer(S, ref) + "</div></details>" +
      '<p class="ml-goal"><b>스스로 답해 보기</b> ' + M.ask + '</p><fieldset class="lab-quiz"><legend>' + M.quiz.question + "</legend>" + M.quiz.options.map(function (o, i) { return '<label><input type="radio" name="lab-quiz" value="' + i + '"> ' + o + "</label>"; }).join("") + '<p role="status" data-part="quiz"></p></fieldset>' +
      '<details class="ml-src"><summary>근거 자료 ' + used.length + "건</summary><ol>" + used.map(function (k) { var r = D.src[k]; return '<li><a href="' + r[2] + '" target="_blank" rel="noopener">' + esc(r[0]) + "</a> <small>" + r[1] + " · " + r[3] + "</small></li>"; }).join("") + "</ol><p>제품과 규격의 수치는 각 자료가 나온 때의 내용입니다. 이 화면은 자동으로 갱신되지 않습니다.</p></details>" +
      '<nav class="ml-nav" aria-label="이어서 볼 곳"><a data-nav="book" href="#n-' + book[0] + "/" + book[1] + '"><small>' + (from ? "읽던 장으로" : "책에서 읽기") + "</small>" + esc(bookTitle(from || M.home)) + "</a>" + (next ? '<a data-nav="next" href="#labs?lab=' + next.id + '"><small>다음 실험</small>' + next.t + "</a>" : '<a data-nav="next" href="#tech"><small>다섯 가지 실험을 마쳤습니다</small>기술 백과로 돌아가기</a>') + "</nav>";
    /* 첫 조작 바로 아래에서 결과를 볼 수 있게 한다 */
    var first = art.querySelector(".ml-main"); first.insertBefore(first.querySelector(".ml-obs"), first.children[1]);
    host.append(art);
    var part = function (k) { return art.querySelector('[data-part="' + k + '"]'); }, status = art.querySelector("#study-save-status"), res;
    function put(k, html) { var n = part(k); if (n && n.innerHTML !== html) { var a = document.activeElement, sel = n.contains(a) ? a.dataset.node ? '[data-node="' + a.dataset.node + '"]' : a.dataset.key && a.dataset.value !== undefined ? '[data-key="' + a.dataset.key + '"][data-value="' + a.dataset.value + '"]' : "" : ""; n.innerHTML = html; if (sel && n.querySelector(sel)) n.querySelector(sel).focus({ preventScroll: true }); } }
    function hash() { var p = new URLSearchParams(); p.set("lab", id); Object.keys(S).forEach(function (k) { if (s[k] !== base[k]) p.set(k, String(s[k])); }); if (from) p.set("from", from); return "#labs?" + p.toString(); }
    function save() { var h = hash(); history.replaceState(null, "", h); api.save(api.study.resume(api.read(), id, h), status); }
    function snap() { return L.metrics ? L.metrics(s, L.calc(s)) : null; }
    function diff() {
      if (!L.metrics) return;
      var now = L.metrics(s, res), rows = now.map(function (m, i) { var o = before && before[i][1], v = m[1] === null ? "계산 불가" : n2(m[1]) + m[2]; return '<tr><th scope="row">' + m[0] + "</th><td>" + (before ? o === null ? "계산 불가" : n2(o) + m[2] : "–") + "</td><td><b>" + v + "</b>" + (before && o && m[1] !== null && Math.abs(m[1] / o - 1) > 0.0005 ? " <small>" + n2(m[1] / o) + "배</small>" : before && o === m[1] ? " <small>같음</small>" : "") + "</td></tr>"; }).join("");
      put("diff", '<table class="ml-table ml-diff"><thead><tr><th scope="col">결과</th><th scope="col">바꾸기 전</th><th scope="col">지금</th></tr></thead><tbody>' + rows + "</tbody></table>" + '<p class="ml-cause">' + (before && L.cause[touched] ? L.cause[touched] : "조건을 하나 바꾸면 전과 후를 비교해 보여 줍니다.") + "</p>");
    }
    function scale() {
      var z = [100, 150, 200, 300][zoom], n = part("fig"), svg = n.querySelector("svg"), row = art.querySelector(".ml-zoom");
      row.hidden = !svg; part("zoom").textContent = z + "%"; n.classList.toggle("zoomed", !!svg && zoom > 0); n.style.setProperty("--z", z / 100);
      if (svg && zoom) { n.tabIndex = 0; n.setAttribute("role", "region"); n.setAttribute("aria-label", "확대한 그림. 밀어서 볼 수 있습니다."); } else { n.removeAttribute("tabindex"); n.removeAttribute("role"); n.removeAttribute("aria-label"); }
      row.children[0].disabled = zoom === 0; row.children[2].disabled = zoom === 3;
    }
    function draw() {
      res = L.calc ? L.calc(s) : null;
      put("fig", L.fig(s, media.matches, res)); put("obs", esc(L.obs(s, res))); scale();
      if (L.steps) { part("step").textContent = (s.step + 1) + " / " + L.steps + " " + L.name(s); art.querySelector('[data-act="prev"]').disabled = s.step === 0; art.querySelector('[data-act="next"]').disabled = s.step === L.steps - 1; }
      if (L.panel0) put("panel0", L.panel0(s)); diff();
      if (L.panel) put("panel", L.panel(s, res, before && before.map(function (m) { return m[1]; })));
      if (L.after) put("after", L.after(s));
      ["extra", "cost", "pitch", "pair"].forEach(function (k) { if (L[k]) put(k, L[k](s, res)); });
      art.querySelectorAll("button[data-key]").forEach(function (b) { b.setAttribute("aria-pressed", String(String(s[b.dataset.key]) === b.dataset.value)); });
      art.querySelectorAll("button[data-step]").forEach(function (b) { var i = Number(b.dataset.step); b.classList.toggle("done", i < s.step); if (i === s.step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      art.querySelectorAll("button[data-flip]").forEach(function (b) { b.setAttribute("aria-pressed", String(!!s[b.dataset.flip])); });
      art.querySelectorAll("button[data-look]").forEach(function (b) { b.setAttribute("aria-pressed", String((s.look || "map") === b.dataset.look)); });
      art.querySelectorAll("input[data-key], select[data-key]").forEach(function (n) { if (n !== document.activeElement || n.type !== "number") n.value = String(s[n.dataset.key]); });
      art.querySelectorAll("output[data-out], b[data-out]").forEach(function (n) { var i = art.querySelector('input[data-key="' + n.dataset.out + '"]'); n.textContent = n2(s[n.dataset.out]) + (i && i.dataset.unit ? i.dataset.unit : ""); });
    }
    /* 끌어서 바꾸는 동안에는 처음 값과 비교한다 */
    function hold(key) { if (dirty !== key) { before = snap(); dirty = key; } touched = key; }
    function set(key, value) { if (key === "step" || key === "pick" || key === "um" || !L.cause) s[key] = value; else { hold(key); s[key] = value; } if (L.fix) L.fix(s, key); draw(); save(); }
    function parse(key, raw) { var p = new URLSearchParams(); p.set(key, raw); var spec = {}; spec[key] = S[key]; var v = C.read(p, spec)[key]; return String(v) === String(raw) || Number(raw) === v ? v : null; }
    function pause() { clearTimeout(timer); timer = 0; var b = art.querySelector('[data-act="play"]'); if (b) { b.setAttribute("aria-pressed", "false"); b.textContent = "▶ 이어 보기"; } }
    function play() {
      pause(); if (s.step >= L.steps - 1) set("step", 0);
      var b = art.querySelector('[data-act="play"]'); b.setAttribute("aria-pressed", "true"); b.textContent = "❚❚ 멈춤";
      (function tick() { timer = setTimeout(function () { if (!art.isConnected) return leave(); set("step", s.step + 1); if (s.step < L.steps - 1) tick(); else pause(); }, L.tick); })();
    }
    art.addEventListener("click", function (e) {
      var cellNode = e.target.closest("[data-cell]"), node = e.target.closest("g[data-node]"), b = e.target.closest("button");
      if (cellNode) return set("pick", Number(cellNode.dataset.cell) + 1);
      if (node) return set("node", node.dataset.node);
      if (!b) return;
      if (b.dataset.zoom) { zoom = Math.max(0, Math.min(3, zoom + Number(b.dataset.zoom))); return scale(); }
      if (b.dataset.act !== "play") pause();
      if (b.dataset.key) { var v = parse(b.dataset.key, b.dataset.value); if (v === null) return; dirty = null; if ((b.dataset.key === "route" || b.dataset.key === "zone") && s[b.dataset.key] === v) v = ""; return set(b.dataset.key, v); }
      if (b.dataset.step) return set("step", Number(b.dataset.step));
      if (b.dataset.flip) return set(b.dataset.flip, s[b.dataset.flip] ? "" : "1");
      if (b.dataset.look) return set("look", b.dataset.look);
      if (b.dataset.preset) { var p = L.presets[b.dataset.preset][1]; before = snap(); dirty = null; p = typeof p === "function" ? p(s) : p; touched = Object.keys(p).filter(function (k) { return p[k] !== s[k] && L.cause[k]; })[0] || null; Object.assign(s, p); draw(); return save(); }
      var act = b.dataset.act;
      if (act === "prev") set("step", Math.max(0, s.step - 1)); else if (act === "next") set("step", Math.min(L.steps - 1, s.step + 1)); else if (act === "first") set("step", 0);
      else if (act === "play") { if (timer) pause(); else play(); }
      else if (act === "all" || act === "clear") { s.node = ""; if (act === "all") s.route = ""; draw(); save(); }
      else if (act === "seed") { dirty = null; set("seed", s.seed % 999999 + 1); }
      else if (act === "reset") { s = Object.assign({}, base); before = touched = dirty = null; zoom = 0; draw(); save(); }
    });
    art.addEventListener("keydown", function (e) { var g = e.target.closest && e.target.closest("g[data-node]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); set("node", g.dataset.node); } });
    art.addEventListener("input", function (e) {
      var k = e.target.dataset.key; if (!k || e.target.tagName === "BUTTON") return;
      var v = parse(k, e.target.value), bad = v === null; if (e.target.type === "number") e.target.setAttribute("aria-invalid", String(bad));
      if (!bad) { pause(); set(k, v); }
    });
    art.addEventListener("change", function (e) {
      if (e.target.name === "lab-quiz") {
        var i = Number(e.target.value), h = hash(); quiz(i, api.save(api.study.resume(api.study.answer(api.read(), id, i), id, h), status)); return;
      }
      dirty = null; if (e.target.dataset.key) { e.target.value = String(s[e.target.dataset.key]); e.target.removeAttribute("aria-invalid"); }
    });
    function quiz(i, saved) { part("quiz").textContent = (i === M.quiz.answer ? "정답입니다. " : "다시 생각해 보세요. ") + M.quiz.why[i] + (saved ? "" : " 이번 답은 저장되지 않았습니다."); }
    var old = api.read().answers[id];
    if (old !== undefined && M.quiz.options[old]) { art.querySelectorAll('[name="lab-quiz"]')[old].checked = true; quiz(old, true); }
    media.addEventListener("change", draw);
    function hidden() { if (document.hidden) pause(); }
    document.addEventListener("visibilitychange", hidden); window.addEventListener("hashchange", leave);
    stop = function () { clearTimeout(timer); timer = 0; media.removeEventListener("change", draw); document.removeEventListener("visibilitychange", hidden); window.removeEventListener("hashchange", leave); };
    draw();
    if (api.focus) art.querySelector("h2").focus();
  }
  window.SiliconMemoryLabs = { has: function (id) { return D.ids.indexOf(id) >= 0; }, labs: D.labs, get: D.get, mount: mount, cards: cards, search: search };
})();
