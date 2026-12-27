/* 기술 백과 '차세대 기술': 아직 제품으로 나오지 않은 기술을 책 한 권 분량으로 풀어 쓴다.
   출처 번호가 있는 문장은 그 자료의 내용이고, 번호가 없는 문장은 이해를 돕는 일반 원리와 비유다. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiliconNextTech = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var VIDEO = "https://captaincatb-web.github.io/Sangsaengnews/videos.html#";
  var topics = {
    zhbm: {
      t: "zHBM",
      en: "HBM stacked on the processor",
      s: "HBM을 AI 칩 옆이 아니라 바로 위에 쌓는 3D 메모리 구조입니다. 삼성전자가 개발하고 있습니다.",
      lead: "메모리는 왜 칩의 지붕 위로 올라가려 할까",
      editedAt: "2026-12-27",
      color: "#1f4a5f",
      chapters: [
        { id: "why", t: "왜 메모리가 문제일까", v: "zhbm", fig: ["why", "AI 칩(금색)과 메모리(파란색)가 나란히 놓인 지금의 구조"], p: [
          "AI 칩은 계산을 아주 빨리 합니다. 그런데 계산에 쓸 자료는 칩 안에 다 들어가지 않아서, 옆에 있는 메모리에서 계속 가져와야 합니다. 요리사는 손이 빠른데 재료가 늦게 오는 주방을 떠올리면 됩니다.",
          "삼성전자 송재혁 CTO는 2026년 2월 세미콘 코리아에서, GPU의 성능은 크게 늘었지만 메모리가 자료를 보내는 속도가 따라가지 못해 AI 발전의 걸림돌이 된다고 말했습니다.[1]",
          "그래서 나온 것이 HBM입니다. D램을 위로 여러 장 쌓고 넓은 길을 내서, 한꺼번에 많은 자료를 보냅니다. zHBM은 여기서 한 걸음 더 나아가 메모리를 놓는 자리 자체를 바꾸려는 기술입니다."],
          q: "요리사가 더 빨라지면 음식도 더 빨리 나올까요?", a: "재료가 제때 와야 합니다. AI에서도 칩만 빨라지면 메모리를 기다리는 시간이 늘어납니다." },
        { id: "structure", t: "옆집에서 윗집으로", v: "zhbm-structure", fig: ["structure", "인터포저를 없애고 메모리를 칩 바로 위에 올린 모습"], p: [
          "지금의 HBM은 AI 칩의 옆집입니다. 두 집은 인터포저라는 얇은 실리콘 판 위에 나란히 앉아 있고, 자료는 판을 따라 옆으로 이동합니다. 이 방식을 2.5D라고 부릅니다.[2]",
          "zHBM은 윗집입니다. 판을 거치지 않고 메모리를 AI 칩 바로 위에 올립니다. 이름의 z는 위아래 방향을 뜻하는 z축에서 왔습니다.[1]",
          "윗집이 되면 오가는 길이 짧아집니다. 삼성전자는 길이 짧아지면 더 많은 자료를 더 적은 에너지로 옮길 수 있고, 복잡한 고속 회로에 덜 기대도 된다고 설명합니다.[2]"],
          q: "2.5D와 3D는 무엇이 다를까요?", a: "2.5D는 판 위에 나란히 놓고 잇는 방식이고, 3D는 칩 위에 바로 쌓는 방식입니다." },
        { id: "io", t: "속도보다 길의 개수", v: "zhbm-io", fig: ["io", "칩 바닥 전체를 문으로 쓰는 분산 I/O"], p: [
          "자료를 많이 보내는 방법은 두 가지입니다. 차를 더 빨리 달리게 하거나, 길을 더 많이 만드는 것입니다. 빨리 달리게 하면 전기를 많이 쓰고 열도 납니다.",
          "HBM은 길을 늘리는 쪽을 골랐습니다. HBM4는 메모리 한 묶음에 자료가 다니는 길이 2,048개입니다.[4] 하지만 옆에 붙인 메모리는 칩의 가장자리로만 연결되므로 길을 계속 늘리기가 어렵습니다.",
          "위에 올리면 이야기가 달라집니다. 가장자리 대신 바닥 전체를 문으로 쓸 수 있기 때문입니다. 삼성전자는 길을 수만 개까지 늘리는 것이 목표라고 밝혔습니다.[1] 이렇게 길을 넓게 나누어 놓는 방식을 분산 I/O라고 합니다. 길 하나의 속도를 크게 올리지 않고도 많은 자료를 보내려는 생각입니다.[2]"],
          q: "길이 많아지면 왜 전기를 아낄 수 있을까요?", a: "길 하나가 무리해서 빨리 달리지 않아도 되기 때문입니다. 천천히 달리는 길이 아주 많은 셈입니다." },
        { id: "bonding", t: "납땜 없이 붙이기", v: "zhbm-bonding", fig: ["bonding", "위아래 구리가 맞붙은 단면. 주황은 구리, 흰색은 절연층"], p: [
          "칩과 칩을 이을 때 지금은 작은 납땜 알갱이를 씁니다. 알갱이에는 두께가 있어 칩 사이에 틈이 생기고, 너무 가까이 놓으면 옆 알갱이와 붙어 버립니다. 길을 수만 개 내기에는 자리가 모자랍니다.",
          "하이브리드 본딩은 알갱이를 없앱니다. 두 면을 아주 평평하게 갈아 맞대면 절연층끼리 먼저 달라붙습니다. 그다음 200~300℃로 데우면 구리가 부풀어 위아래가 맞닿습니다.[5] 절연층과 구리를 함께 붙인다고 해서 하이브리드입니다.",
          "깨끗함이 가장 중요합니다. 1마이크로미터보다 작은 먼지 하나만 끼어도 그 둘레의 여러 연결이 끊길 수 있습니다.[5] 삼성전자는 이 기술을 zHBM에 써서 연결을 훨씬 촘촘하게 만들겠다고 밝혔습니다.[2]"],
          q: "이름에 왜 하이브리드가 들어갈까요?", a: "전기가 통하는 구리와 통하지 않는 절연층, 성질이 다른 두 가지를 한 번에 붙이기 때문입니다." },
        { id: "wafer", t: "웨이퍼째 쌓기", v: "zhbm-wafer", fig: ["wafer", "불량 칩(빨강)이 있어도 통째로 붙는 웨이퍼"], p: [
          "칩을 하나씩 잘라 올리면 좋은 칩만 골라 쌓을 수 있습니다. 대신 하나하나 자리를 맞추느라 시간이 걸립니다.",
          "웨이퍼째 붙이면 수백 개의 칩을 한꺼번에 맞춥니다. 가장 빠르고 연결도 가장 촘촘하게 만들 수 있습니다.[5] 삼성전자는 여러 장의 웨이퍼를 이어 붙이는 방식으로 길 수만 개를 확보하겠다고 했습니다.[1]",
          "약점도 뚜렷합니다. 불량 칩을 빼고 붙일 수가 없어서, 한쪽이 불량이면 맞은편의 좋은 칩까지 못 쓰게 됩니다. 두 웨이퍼의 칩 크기도 같아야 합니다.[5] 그래서 웨이퍼 전체의 품질이 아주 좋아야 합니다."],
          q: "빠른 방법이 언제나 더 싼 방법일까요?", a: "불량이 많으면 좋은 칩까지 함께 버려 오히려 비싸질 수 있습니다. 속도와 수율을 함께 따져야 합니다." },
        { id: "heat", t: "뜨거운 칩 위에 산다는 것", v: "zhbm-heat", fig: ["heat", "열은 맨 아래 칩에서 나오고, 냉각판은 맨 위에 있다"], p: [
          "가장 큰 숙제는 열입니다. AI 칩에서 나온 열이 위에 쌓인 메모리를 지나야 밖으로 나갈 수 있습니다.[2] 메모리가 뜨거운 칩을 덮은 이불이 되는 셈입니다.",
          "벨기에 연구소 imec은 GPU 위에 12층짜리 HBM을 올린 모습을 컴퓨터로 계산해 보았습니다. 대책이 없으면 GPU가 약 141℃까지 올랐습니다. 옆에 놓는 지금 방식은 같은 조건에서 69.1℃였습니다.[6]",
          "메모리 묶음을 합치고, 열이 지나갈 실리콘을 다듬고, 위아래 양쪽에서 식히고, GPU의 속도를 낮추자 70.8℃까지 내려갔습니다. 속도를 절반으로 낮춘 대가로 AI 학습은 28% 느려졌습니다.[6] 이 값은 연구소의 계산이며 삼성전자 제품을 잰 것이 아닙니다.",
          "삼성전자는 쌓는 높이와 구조를 다듬고 하이브리드 본딩을 써서 열이 막히는 정도를 줄이겠다고 합니다.[2]"],
          q: "그렇다면 위에 쌓는 방식은 손해일까요?", a: "꼭 그렇지는 않습니다. imec은 속도를 낮춰도 같은 면적에서 처리하는 양은 옆에 놓는 방식보다 많다고 설명했습니다." },
        { id: "roadmap", t: "zHBM까지 세 걸음", v: "zhbm-roadmap", fig: ["roadmap", "세 걸음을 차례로 올라가는 계획"], p: [
          "삼성전자는 2026년 8월 핫칩스 발표에서 순서를 밝혔습니다. 첫걸음은 AI 칩이 하던 메모리 관리 일을 메모리 맨 아래층으로 옮기는 것입니다. 칩 면적의 5~10%를 되찾는 것이 목표입니다.[3]",
          "두 번째 걸음은 메모리에 새 기능을 더하는 것입니다. 상태를 스스로 살피는 센서와 일부 계산 기능이 들어갑니다.[3]",
          "세 번째 걸음이 zHBM입니다. 인터포저를 없애고 메모리를 칩 위에 올립니다.[3] 이때는 칩과 메모리를 따로 만들어 조립하기 어렵습니다. 삼성전자는 설계 첫 단계부터 둘을 함께 개발해야 한다고 설명합니다.[2]"],
          q: "왜 처음부터 zHBM을 만들지 않을까요?", a: "일을 나누는 방법, 붙이는 방법, 식히는 방법이 모두 바뀌기 때문입니다. 앞 단계에서 하나씩 준비하는 것입니다." },
        { id: "facts", t: "확실한 것과 아직 모르는 것", p: [
          "새 기술의 숫자는 누가, 무엇과 견주어, 언제 말한 것인지 함께 읽어야 합니다. zHBM의 숫자는 모두 목표이거나 계산이며, 제품을 잰 값은 아직 없습니다."],
          table: [["내용", "종류", "읽을 때 주의할 점"],
            ["길(I/O) 수만 개[1]", "회사 목표", "정확한 개수는 밝히지 않았습니다."],
            ["대역폭 4배 이상, 전력 75% 절감[1]", "회사 목표", "2026년 2월 발표. 견주는 대상은 차세대 HBM입니다."],
            ["대역폭 2.3배 이상, D램 전력 약 70% 절감[3]", "회사 목표", "2026년 8월 발표를 정리한 기사. 견주는 세대가 기사 안에서 HBM4E와 HBM5로 엇갈립니다."],
            ["대책 없으면 약 141℃[6]", "연구소 계산", "imec의 가상 모델입니다. 삼성전자 제품이 아닙니다."],
            ["나오는 때, 값, 쓰는 고객", "확인하지 못함", "이 책의 자료에서는 찾지 못했습니다."]],
          after: ["2월과 8월의 숫자가 다른 이유는 견주는 대상과 조건이 다르기 때문일 수 있습니다. 두 값을 섞어서 하나의 성능처럼 말하면 안 됩니다."],
          q: "'전력 75% 절감'만 보고 전기 요금이 4분의 1이 된다고 말해도 될까요?", a: "안 됩니다. 메모리 쪽 전력을 특정 세대와 견준 목표이고, AI 서버 전체의 전기 사용량이 아닙니다." }
      ],
      words: [["대역폭", "1초에 보낼 수 있는 자료의 양"], ["인터포저", "칩과 메모리를 나란히 올려 잇는 얇은 실리콘 판"], ["I/O", "자료가 드나드는 길, 또는 문"], ["TSV", "실리콘을 뚫어 위아래 층을 잇는 전극"], ["하이브리드 본딩", "납땜 없이 구리와 절연층을 함께 붙이는 방법"], ["웨이퍼 본딩", "자르기 전의 웨이퍼를 통째로 붙이는 방법"], ["수율", "만든 것 가운데 쓸 수 있는 것의 비율"], ["베이스 다이", "HBM 맨 아래층에서 D램과 칩을 이어 주는 층"]],
      deep: [["심화 1강 · 대역폭과 전력", "deep-bandwidth"], ["심화 2강 · 하이브리드 본딩", "deep-bonding"], ["심화 3강 · 열저항", "deep-thermal"], ["함께 읽을 책과 논문", "study"]],
      src: [["지디넷코리아, 송재혁 삼성전자 CTO 세미콘 코리아 2026 기조연설(2026.02.11)", "https://zdnet.co.kr/view/?no=20260211122505"],
        ["삼성전자 반도체 뉴스룸(영문), Memory Innovation: Powering a New AI Infrastructure Cycle, Part 2", "https://news.samsungsemiconductor.com/global/memory-innovation-powering-a-new-ai-infrastructure-cycle-part-2/"],
        ["Wccftech, 핫칩스 2026 삼성전자 HBM 발표 정리(2026.08.23)", "https://wccftech.com/samsung-leverages-advanced-logic-processes-to-advance-hbm-works-on-3d-stacked-zhbm/"],
        ["JEDEC, HBM4 표준 발표 보도자료(2025.04.16)", "https://www.jedec.org/news/pressreleases/jedec%C2%AE-and-industry-leaders-collaborate-release-jesd270-4-hbm4-standard-advancing"],
        ["Tom's Hardware, 하이브리드 본딩 로드맵(2026)", "https://tomshardware.com/tech-industry/semiconductors/hybrid-bonding-roadmap-examined"],
        ["I-Connect007, imec의 GPU 위 HBM 열 연구(2025.12.10)", "https://iconnect007.com/article/148033/imec-advances-3d-hbmongpu-thermals-through-systemtech-cooptimization/148030/ein"]]
    }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function get(key) { return Object.prototype.hasOwnProperty.call(topics, key) ? topics[key] : null; }
  function html(key) {
    var x = get(key);
    if (!x) return "";
    function rich(s) { return esc(s).replace(/\[(\d)\]/g, function (_, n) { return '<sup class="dref"><a href="' + esc(x.src[n - 1][1]) + '" target="_blank" rel="noopener" aria-label="출처 ' + n + ': ' + esc(x.src[n - 1][0]) + '">[' + n + "]</a></sup>"; }); }
    function paras(list) { return (list || []).map(function (p) { return "<p>" + rich(p) + "</p>"; }).join(""); }
    return x.chapters.map(function (c, i) {
      var h = '<section class="tsec nt-ch" data-chapter="' + c.id + '"><h3><small>' + (i + 1) + "장</small> " + esc(c.t) + "</h3>";
      if (c.fig) h += '<figure><img src="img/' + key + "/" + c.fig[0] + '.webp" width="1000" height="800" alt="' + esc(c.fig[1]) + '"><figcaption>' + esc(c.fig[1]) + "</figcaption></figure>";
      h += '<div class="nt-q"><b>먼저 생각해 보기</b><p>' + esc(c.q) + "</p></div>";
      var ans = '<div class="nt-a"><b>생각해 본 질문의 답</b><p>' + esc(c.a) + "</p></div>";
      if (c.table) h += paras(c.p) + paras(c.after) + ans;
      h += '<div class="nt-body">' + (c.table ? "" : paras(c.p));
      if (c.table) h += '<table class="rt"><thead><tr>' + c.table[0].map(function (d) { return "<th>" + esc(d) + "</th>"; }).join("") + "</tr></thead><tbody>" + c.table.slice(1).map(function (r) { return "<tr>" + r.map(function (d) { return "<td>" + rich(d) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
      if (!c.table) h += ans;
      if (c.v) h += '<p class="nt-v"><a href="' + VIDEO + c.v + '">▶ 이 장을 40초 영상으로 보기</a></p>';
      return h + "</div></section>";
    }).join("") +
      '<section class="tsec nt-ch nt-end"><h3>낱말 풀이</h3><dl class="nt-w">' + x.words.map(function (w) { return "<div><dt>" + esc(w[0]) + "</dt><dd>" + esc(w[1]) + "</dd></div>"; }).join("") + "</dl></section>" +
      '<section class="tsec nt-src"><h3>출처와 이어 읽기</h3><ol class="dsrc">' + x.src.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + "</a></li>"; }).join("") + '</ol><p>번호가 있는 문장은 위 자료의 내용이고, 번호가 없는 문장은 이해를 돕는 일반 원리와 비유입니다. 그림은 이해를 돕는 3D 재현이며 실제 크기와 층수가 아닙니다.</p>' +
      '<h4>더 깊이</h4><ul class="nt-deep">' + x.deep.map(function (s) { return '<li><a href="' + VIDEO + s[1] + '">' + esc(s[0]) + "</a></li>"; }).join("") + "</ul>" +
      '<div class="kchips"><a class="kchip p" href="#t-hbm">범핑·TSV·HBM</a><a class="kchip p" href="#t-pkg">패키징</a><a class="kchip" href="#textbook?book=MEM">교과서 · 메모리의 구조</a></div></section>';
  }
  return { topics: topics, get: get, html: html, keys: function () { return Object.keys(topics); } };
});
