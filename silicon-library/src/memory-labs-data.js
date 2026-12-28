/* AI 메모리 실험 다섯 가지의 문장, 출처, 책 연결. 목록·검색·학습 기록이 모두 이 자료를 쓴다. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiliconMemoryLabData = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var SRC = {
    jax: ["구글 딥마인드 연구진, 트랜스포머 추론 해설(영문)", "2025.02", "https://jax-ml.github.io/scaling-book/inference/", "해설"],
    skwlp: ["SK하이닉스 뉴스룸, 반도체 후공정 8편 웨이퍼 레벨 패키지", "2023.05.29", "https://news.skhynix.co.kr/seominsuk-column-wafer-level-package-2/", "기업 해설"],
    skmetal: ["SK하이닉스 뉴스룸, 전공정 6편 금속 배선(영문)", "2023.03.14", "https://news.skhynix.com/en/semiconductor-front-end-process-episode-6/", "기업 해설"],
    eetsv: ["EE타임스, SK하이닉스 HBM 분해 분석(영문)", "2015.07.27", "https://www.eetimes.com/hats-off-to-hynix-inside-1st-high-bandwidth-memory/3/", "분해 분석"],
    hc3: ["SK하이닉스 이재식, 핫칩스 2026 HBM 패키징 강의(영문 PDF)", "2026.08", "https://hc2026.hotchips.org/assets/program/tutorials/HC2026.SK%20hynix.Jaesik_FINAL1.pdf", "학회 발표"],
    sehb: ["세미컨덕터 엔지니어링, 하이브리드 본딩 준비(영문)", "2023.10.23", "https://semiengineering.com/gearing-up-for-hybrid-bonding/", "기술 기사"],
    sahb: ["세미애널리시스, 하이브리드 본딩 공정 흐름(영문)", "2024.02.09", "https://newsletter.semianalysis.com/p/hybrid-bonding-process-flow-advanced", "기술 분석"],
    imec: ["imec, 다이와 웨이퍼 하이브리드 본딩 2µm 피치(영문)", "2024.05.29", "https://www.imec-int.com/en/press/imec-demonstrates-die-wafer-hybrid-bonding-cu-interconnect-pad-pitch-2mm", "연구 결과"],
    zhbm2: ["삼성전자 반도체, zHBM 기술 블로그 2편", "2026.10.27", "https://semiconductor.samsung.com/kr/news-events/tech-blog/part-2-zhbm-next-generation-memory-for-the-data-movement-era/", "기업 목표"],
    ss4: ["삼성전자 뉴스룸, HBM4 양산 출하(영문)", "2026.02.12", "https://news.samsung.com/global/samsung-ships-industry-first-commercial-hbm4-with-ultimate-performance-for-ai-computing", "기업 발표"],
    jedec4: ["JEDEC, HBM4 표준 발표(영문)", "2025.04.16", "https://www.jedec.org/news/pressreleases/jedec%C2%AE-and-industry-leaders-collaborate-release-jesd270-4-hbm4-standard-advancing", "표준"],
    mu3e: ["마이크론, HBM3E 제품 소개(영문)", "2026.12 확인", "https://www.micron.com/products/memory/hbm/hbm3e", "제품 자료"],
    hbf: ["SK하이닉스 뉴스룸, HBF 첫 표준 규격 공개(영문)", "2026.08.04", "https://news.skhynix.com/en/hbf-at-fms-2026/", "규격 발표"],
    hbfs: ["트렌드포스 뉴스, HBF 견본 일정(영문)", "2026.08.28", "https://www.trendforce.com/news/2026/08/28/news-hbf-promises-massive-capacity-but-could-reportedly-cost-more-than-hbm-with-bandwidth-at-just-60-of-hbm/", "보도"],
    cxl: ["삼성전자, CMM-D 활용 백서(영문 PDF)", "2026.03", "https://download.semiconductor.samsung.com/resources/white-paper/Samsung_CMM-D_Utilization_in_IMDB_Applications.pdf", "기업 실측"],
    cxls: ["코리아헤럴드, CXL 준비 현황(영문)", "2026.07.20", "https://www.koreaherald.com/article/10813898", "보도"],
    soc: ["SK하이닉스 뉴스룸, 192GB SOCAMM2 양산(영문)", "2026.04.20", "https://news.skhynix.com/en/mass-production-socamm2-192gb/", "기업 발표"],
    pim: ["삼성전자, 핫칩스 2026 LPDDR5X-PIM 발표(영문 PDF)", "2026.08", "https://hc2026.hotchips.org/assets/program/conference/day2/HC2026.Samsung.KaramHwang.v06%28final_legal%20disclaimer%29.pdf", "학회 발표"],
    xeon: ["아르곤 연구소 등, HBM과 DDR5 측정 논문(영문)", "2025.04", "https://arxiv.org/html/2504.03632", "실측 논문"],
    shore: ["푸단대 등, D램을 세워 올린 프로세서 논문(영문)", "2026.11", "https://arxiv.org/abs/2611.35524", "연구 시뮬레이션"],
    sk3d: ["디지털데일리, SK하이닉스 안현 사장 SEDEX 2026 기조연설", "2026.10.14", "https://www.ddaily.co.kr/page/view/2026101412315549251", "강연 보도"],
  };
  /* 추천 순서대로 둔다 */
  var LABS = [
    { id: "ai-inference", s: "답변 생성", t: "AI는 어떻게 답변을 만드는가", ask: "왜 연산이 빠른 GPU도 데이터를 기다릴까요?", open: "AI가 첫 글자를 보여 주기까지와 그다음 글자를 이어 쓸 때는 무슨 일이 다를까요?", words: "토큰 프리필 디코드 KV 캐시 가중치 양자화 추론 Prefill Decode", home: "hbm.token",
      links: { "hbm.token": "토큰이 만들어지는 과정을 단계별로 보기", "zhbm.why": "AI가 답변하는 동안 메모리가 하는 일 보기" }, src: ["jax"],
      quiz: { question: "대역폭을 두 배로 늘리면 실제 답변도 항상 두 배 빨라질까요?", options: ["항상 두 배 빨라진다", "가중치 읽기 시간만 줄고 나머지는 그대로 남는다", "전혀 빨라지지 않는다"], answer: 1,
        why: ["메모리를 읽는 시간만 절반이 됩니다. 연산, 캐시 접근, 칩 사이의 통신에 드는 시간은 그대로여서 전체가 두 배 빨라진다고 할 수 없습니다.", "두 배가 되는 것은 가중치 읽기만 따진 이론 상한입니다. 다른 일이 시간을 차지하면 실제 증가 폭은 그보다 작습니다.", "가중치를 읽느라 기다리던 경우라면 빨라집니다. 다만 늘어난 만큼 그대로 빨라지지는 않습니다."] } },
    { id: "memory-structure", s: "구조 변화", t: "일반 DRAM에서 zHBM까지 한눈에 보는 구조 변화", ask: "쌓는 층수와 데이터 통로 수는 어떻게 다를까요?", open: "메모리는 어디에 놓이고, 데이터는 어느 길로 오갈까요?", words: "DDR GDDR HBM 커스텀 HBM zHBM 단면도 상면도 I/O 대역폭 용량 분산 I/O 적층", home: "hbm.why",
      links: { "hbm.why": "DDR·GDDR·HBM의 단면을 나란히 놓고 보기", "hbm.stack": "층수와 통로 수를 따로 바꿔 보기", "hbm.speed": "계산한 값이 구조에서 어떻게 달라지는지 보기", "hbm.next": "HBM과 zHBM을 같은 방향에서 비교하기", "zhbm.start": "데이터·전력·열이 지나는 길을 직접 켜 보기", "zhbm.io": "가장자리를 지나는 배선과 마주 보는 면 비교하기" }, src: ["jedec4", "ss4", "mu3e", "zhbm2", "shore"],
      quiz: { question: "HBM을 8단에서 12단으로 바꾸면 대역폭도 반드시 50% 커질까요?", options: ["반드시 50% 커진다", "I/O 수와 핀당 속도가 같으면 그대로다", "층이 늘어 오히려 반드시 줄어든다"], answer: 1,
        why: ["50% 늘어나는 것은 용량입니다. 대역폭은 바깥으로 나가는 통로의 수와 속도로 정해집니다.", "대역폭 = 데이터 I/O 수 × 핀당 속도 ÷ 8입니다. 식에 층수가 들어 있지 않습니다.", "층수만으로 대역폭이 줄지는 않습니다. 다만 층이 늘면 열과 신호 설계가 어려워집니다."] } },
    { id: "hbm-process", s: "HBM 공정", t: "HBM이 만들어지는 전체 과정", ask: "D램 여러 장의 전극을 어떻게 이어 붙일까요?", open: "웨이퍼 한 장이 어떻게 여러 층의 HBM이 될까요?", words: "TSV 비아 미들 절연막 배리어 시드 구리 도금 CMP 연삭 TC-NCF MR-MUF 하이브리드 본딩 보이드 휨", home: "hbm.making",
      links: { "hbm.making": "구멍을 뚫고 구리를 채우는 단면 따라가기", "hbm.bonding": "접합 방법을 바꿔 단면 비교하기", "hbm.hybrid": "하이브리드 접합의 순서를 단면으로 보기", "zhbm.bonding": "범프가 있는 접합과 없는 접합을 바꿔 보기" }, src: ["skwlp", "skmetal", "eetsv", "hc3", "sehb", "sahb"],
      quiz: { question: "웨이퍼 뒷면을 얇게 갈면 왜 구리 전극의 끝이 보일까요?", options: ["갈 때 생긴 열로 구리가 자라나기 때문", "구멍을 끝까지 뚫지 않고, 막힌 채로 구리를 채웠기 때문", "뒷면에 구리를 새로 붙이기 때문"], answer: 1,
        why: ["구리가 자라는 것이 아닙니다. 이미 실리콘 속에 들어 있던 구리의 끝이 드러납니다.", "TSV는 웨이퍼 중간까지만 뚫고 채웁니다. 뒷면의 실리콘을 그 깊이까지 갈아 내면 막혀 있던 끝이 나타납니다.", "뒷면의 접속부는 전극이 드러난 다음에 만듭니다."] } },
    { id: "bonding-yield", s: "W2W·D2W", t: "W2W vs D2W 시뮬레이터", ask: "양품을 골라 쌓는 방식과 통째로 붙이는 방식의 손익은 언제 바뀔까요?", open: "불량 칩을 골라낼 수 있는데 왜 웨이퍼를 통째로 붙일까요?", words: "웨이퍼 투 웨이퍼 다이 투 웨이퍼 W2W D2W 수율 양품 KGD 피치 하이브리드 본딩 비용", home: "hbm.test",
      links: { "hbm.test": "같은 수율에서 양품을 골라 쌓아 보기", "zhbm.wafer": "불량이 겹치는 모습을 웨이퍼 위에서 보기", "zhbm.d2w": "수율과 비용을 바꿔 손익이 뒤집히는 지점 찾기" }, src: ["imec", "zhbm2", "skwlp"],
      quiz: { question: "두 방식에 같은 웨이퍼를 투입해도 양품 수가 달라지는 이유는 무엇일까요?", options: ["D2W가 더 좋은 웨이퍼를 쓰기 때문", "W2W는 같은 자리끼리만 붙이고, D2W는 양품을 골라 다시 짝지을 수 있기 때문", "W2W는 접합에 항상 실패하기 때문"], answer: 1,
        why: ["투입한 웨이퍼와 불량 위치는 두 방식이 똑같습니다. 다른 것은 짝을 짓는 방법입니다.", "W2W에서는 한 층만 불량이어도 같은 자리의 양품을 쓰지 못합니다. D2W는 양품을 모아 정상 로직 위에 쌓습니다.", "접합 성공률은 두 방식 모두 바꿀 수 있는 조건입니다. 접합이 100% 성공해도 양품 수는 달라질 수 있습니다."] } },
    { id: "memory-map", s: "메모리 지도", t: "AI 메모리 전체 생태계 지도", ask: "내 질문과 모델 데이터는 어디에 저장되고 어디로 이동할까요?", open: "AI는 자주 쓰는 데이터와 큰 데이터를 어디에 둘까요?", words: "SRAM 캐시 DDR GDDR HBM SOCAMM2 CXL PIM HBF SSD NAND 메모리 계층", home: "hbm.tiers",
      links: { "hbm.family": "이름이 비슷한 메모리의 자리를 지도에서 찾기", "hbm.tiers": "모자란 용량을 어디서 채우는지 경로로 보기", "hbm.near": "PIM이 지도에서 어떤 분류인지 보기", "zhbm.two": "두 회사의 기술이 놓이는 자리 비교하기", "zhbm.rivals": "다른 메모리와 두 개씩 골라 비교하기" }, src: ["hbf", "hbfs", "cxl", "cxls", "soc", "pim", "xeon", "jedec4", "zhbm2", "sk3d", "jax"],
      quiz: { question: "CXL과 HBM을 같은 종류의 메모리 제품으로 비교해도 될까요?", options: ["둘 다 메모리이므로 속도만 비교하면 된다", "CXL은 연결 규격이고 HBM은 메모리 제품이라 먼저 구분해야 한다", "CXL은 HBM의 다음 세대다"], answer: 1,
        why: ["CXL은 메모리의 종류가 아닙니다. CXL로 연결한 장치에는 보통 D램이 들어 있습니다.", "CXL은 메모리와 장치를 잇는 약속입니다. 비교하려면 ‘CXL로 연결한 D램 모듈’처럼 실제 장치를 정해야 합니다.", "두 기술은 쓰는 자리가 다르며 세대 관계가 아닙니다."] } },
  ];
  /* ② 공정 단계: [이름, 목적, 전, 후, 관리 항목, 불량 이름, 불량 설명, 다음 공정에 주는 영향, 백과, 출처] */
  var STEPS = [
    ["소자 형성", "데이터를 저장하고 읽는 회로를 만듭니다.", "아무것도 없는 실리콘", "표면 가까이에 트랜지스터와 저장 소자가 생김", "선폭, 이온 농도, 결함 수", "이물", "먼지가 앉은 자리의 소자가 동작하지 않습니다.", "소자가 끝난 뒤, 금속 배선을 만들기 전에 TSV를 뚫습니다. 이 순서를 비아 미들이라고 합니다.", "photo", ["skwlp"]],
    ["TSV 식각", "실리콘에 깊고 좁은 구멍을 뚫습니다.", "소자만 있는 웨이퍼", "아래가 막힌 깊은 구멍이 생김", "깊이, 벽의 기울기와 거칠기", "깊이 부족", "덜 뚫린 구멍은 나중에 뒷면을 갈아도 끝이 드러나지 않습니다.", "벽이 거칠면 다음에 입힐 막이 고르게 덮이지 않습니다.", "etch", ["skwlp"]],
    ["절연막", "구리와 실리콘 사이로 전기가 새지 않게 막습니다.", "실리콘이 드러난 구멍", "벽과 바닥에 절연막이 덮임", "막의 두께와 덮인 정도", "절연막 끊김", "막이 얇거나 끊긴 곳으로 전류가 샙니다.", "절연막은 전기를 막는 역할을 하고, 구리의 확산은 다음 막이 막습니다.", "dep", ["skwlp", "eetsv"]],
    ["확산방지막과 시드층", "구리가 퍼지는 것을 막고, 도금할 밑바탕을 만듭니다.", "절연막만 덮인 구멍", "확산방지막 위에 얇은 구리 시드층이 생김", "바닥까지 이어지는지, 두께", "시드 끊김", "시드가 끊기면 그 자리에는 전류가 흐르지 않아 구리가 자라지 않습니다.", "시드층은 전해 도금에서 전기가 흐르는 길입니다.", "dep", ["skmetal", "eetsv"]],
    ["구리 도금", "구멍을 구리로 채웁니다.", "속이 빈 구멍", "구리가 구멍을 채우고 표면까지 덮음", "바닥부터 채우는 속도, 첨가제", "보이드", "입구가 먼저 막히면 속에 빈 공간이 남습니다. 저항이 커지거나 끊어질 수 있습니다.", "표면에 남은 구리는 다음 단계에서 걷어 냅니다.", "dep", ["skwlp", "eetsv"]],
    ["CMP", "표면에 남은 구리를 갈아 내 평평하게 만듭니다.", "표면 전체를 덮은 구리", "구멍 속 구리만 남은 평평한 표면", "평탄도, 남은 구리", "디싱", "구리가 주변보다 더 깎여 접시처럼 움푹 들어갑니다.", "표면이 평평해야 위에 배선을 정확히 만들 수 있습니다.", "cmp", ["skwlp"]],
    ["전면 배선과 접속부", "소자와 TSV를 배선으로 잇고 바깥으로 나갈 접속부를 만듭니다.", "평평한 표면", "배선층과 접속부가 생김", "배선 정렬, 접속부의 높이", "접속부 높이 차이", "낮은 접속부는 위층과 닿지 않습니다.", "접속부가 어떤 모양인지는 나중에 쓸 접합 방법에 따라 달라집니다.", "pkg", ["skwlp"]],
    ["임시 접합", "얇아질 웨이퍼를 받쳐 줄 지지 웨이퍼를 붙입니다.", "두꺼운 웨이퍼 한 장", "앞면에 지지 웨이퍼가 붙음", "접착층의 두께, 기포, 정렬", "기포", "기포가 있는 자리는 갈 때 눌려 두께가 달라집니다.", "실제로는 웨이퍼를 뒤집어 작업합니다. 그림은 비교하기 쉽게 같은 방향으로 그렸습니다.", "pkg", ["skwlp"]],
    ["후면 연삭과 TSV 노출", "뒷면을 갈아 얇게 만들고 구리의 끝을 드러냅니다.", "구리가 실리콘 속에 묻혀 있음", "뒷면에 구리의 끝이 나타남", "남은 두께, 가장자리 깨짐", "두께 차이", "한쪽만 덜 갈리면 구리의 끝이 드러나지 않습니다.", "얇은 웨이퍼는 쉽게 휘므로 지지 웨이퍼를 붙인 채 다음 공정으로 갑니다.", "cmp", ["skwlp"]],
    ["후면 절연과 접속부", "뒷면을 절연하고 드러난 구리에 접속부를 만듭니다.", "구리의 끝만 보이는 뒷면", "앞뒤 모두 연결할 수 있는 칩", "정렬, 금속 오염", "금속 오염", "갈 때 나온 구리가 남으면 실리콘 속으로 퍼질 수 있습니다.", "앞면과 뒷면에 모두 접속부가 있어야 위아래로 쌓을 수 있습니다.", "dep", ["skwlp"]],
    ["지지체 분리, 검사, 절단", "지지 웨이퍼를 떼고, 칩을 검사해 하나씩 자릅니다.", "지지체에 붙은 얇은 웨이퍼", "양품과 불량으로 나뉜 개별 칩", "잔여물, 가장자리 깨짐, 검사 조건", "칩핑", "자를 때 생긴 작은 깨짐이 나중에 균열로 자랄 수 있습니다.", "불량 칩은 여기서 빠집니다. 검사 시점과 횟수는 회사마다 다릅니다.", "test", ["skwlp"]],
    ["양품 적층", "검사를 통과한 칩을 베이스 다이 위에 쌓습니다.", "따로 있는 칩", "베이스 다이 위에 여러 장이 놓임", "층마다의 정렬, 칩의 휨", "정렬 오차", "위아래 접속부가 어긋나면 닿는 면적이 줄거나 끊어집니다.", "이 단계부터 접합 방법에 따라 순서가 달라집니다.", "hbm", ["skwlp", "hc3"]],
    ["접합과 보호", "층과 층을 전기로 잇고 틈을 보호합니다.", "놓이기만 한 칩", "층이 이어지고 보호된 묶음", "온도, 압력, 빈틈", "빈틈", "빈틈이 남으면 열이 빠지기 어렵고 접합부가 약해집니다.", "층 사이가 좁고 열이 잘 통할수록 더 높이 쌓기 쉽습니다.", "hbm", ["hc3", "skwlp"]],
    ["스택 검사", "완성한 묶음이 규격대로 동작하는지 확인합니다.", "검사 전의 묶음", "검사를 통과한 HBM", "속도, 온도, 예비 통로로 수리", "통로 불량", "끊어진 통로는 예비 통로로 바꿔 살릴 수 있는 경우가 있습니다.", "여기까지가 HBM입니다. 아직 GPU와 이어지지 않았습니다.", "test", ["skwlp"]],
    ["GPU와 패키지 통합", "HBM과 GPU를 인터포저 위에 나란히 놓고 잇습니다.", "따로 있는 HBM과 GPU", "하나의 AI 가속기 패키지", "휨, 높이 맞춤, 접합부", "휨", "재료마다 늘어나는 정도가 달라 기판이 휘면 접합부가 떨어질 수 있습니다.", "이제 데이터가 인터포저의 배선을 지나 GPU로 갑니다.", "pkg", ["skwlp"]],
  ];
  var BOND = {
    ncf: { t: "TC-NCF", s: "필름을 깔고 한 장씩 열과 압력으로 붙입니다.", flow: ["칩에 접착 필름 붙이기", "한 장 올리고 눌러서 접합", "층마다 되풀이", "전체를 몰딩"], good: "누르면서 붙여 얇은 칩의 휨을 다스리기 좋습니다.", hard: "한 장씩 붙여 시간이 걸립니다.", src: ["hc3"] },
    muf: { t: "MR-MUF", s: "모두 쌓은 뒤 한꺼번에 가열하고 액상 보호재를 채웁니다.", flow: ["칩을 차례로 임시 고정", "한꺼번에 가열해 납땜", "액상 보호재로 틈 채우기", "굳히기"], good: "한 번에 붙여 빠르고 열이 잘 빠집니다.", hard: "칩의 휨을 누르며 좁은 틈을 빈 곳 없이 채워야 합니다.", src: ["hc3"] },
    hcb: { t: "하이브리드 구리 접합", s: "범프 없이 절연막과 구리를 함께 붙입니다.", flow: ["접합면을 평탄하게 준비", "플라스마로 활성화하고 세정", "맞대어 절연막끼리 먼저 접합", "가열해 구리끼리 연결"], good: "범프가 없어 틈이 사라지고 연결 간격을 좁힐 수 있습니다.", hard: "먼지 하나로도 빈틈이 생겨 매우 깨끗하고 평평해야 합니다.", src: ["sehb", "sahb"] },
  };
  /* ④ 구조 */
  var KINDS = {
    ddr: { t: "DDR DIMM", scope: "보드 범위", place: "CPU 옆 소켓에 꽂는 모듈", link: "메인보드의 배선", io: "모듈 하나에 데이터 64개(대표적인 구성)", heat: "모듈마다 공기로 식힘", use: "서버와 PC의 기본 메모리", stage: "널리 사용", note: "교체하고 늘리기 쉽지만 거리가 멀고 통로가 좁습니다." },
    gddr: { t: "GDDR", scope: "보드 범위", place: "GPU 둘레의 개별 칩", link: "메인보드의 짧은 배선", io: "칩 하나에 데이터 32개", heat: "칩마다 방열판으로 식힘", use: "그래픽카드와 일부 추론용 카드", stage: "널리 사용", note: "통로 하나의 속도를 높여 대역폭을 얻습니다." },
    hbm: { t: "HBM", scope: "패키지 확대", place: "GPU 옆, 같은 패키지 안", link: "인터포저의 촘촘한 수평 배선", io: "한 묶음에 1,024개(HBM3E), 2,048개(HBM4)", heat: "GPU와 메모리가 각자 위로 식힘", use: "AI 가속기", stage: "양산", note: "내부 D램은 수직으로 쌓지만, GPU와는 옆으로 이어집니다." },
    custom: { t: "커스텀 HBM", scope: "패키지 확대", place: "GPU 옆, 같은 패키지 안", link: "인터포저의 촘촘한 수평 배선", io: "고객의 설계에 따라 다름", heat: "베이스 다이의 일이 늘면 그만큼 열도 늘어남", use: "고객의 AI 칩에 맞춘 HBM", stage: "개발·공급 준비", note: "맨 아래 베이스 다이에 메모리 제어 같은 기능을 넣는 사례입니다. 배치는 HBM과 같습니다." },
    zhbm: { t: "zHBM", scope: "패키지 확대", place: "연산 칩 바로 위", link: "마주 보는 면의 짧은 수직 연결", io: "면 전체에 나누어 배치(분산 I/O). 개수는 미공개", heat: "연산 칩의 열이 메모리를 지나야 함", use: "차세대 AI 가속기(목표)", stage: "개발 중(기업 목표)", note: "통로를 놓을 면이 넓어지는 대신 열을 내보내는 부담이 커집니다." },
  };
  var PRESET = [
    { t: "HBM3E 8단", layers: 8, dieGb: 3, io: 1024, pin: 9.2, note: "마이크론은 24GB, 9.2Gb/s 초과, 1.2TB/s 초과로 발표했습니다.", src: "mu3e" },
    { t: "HBM3E 12단", layers: 12, dieGb: 3, io: 1024, pin: 9.2, note: "마이크론은 36GB, 9.2Gb/s 초과, 1.2TB/s 초과로 발표했습니다. 8단과 I/O 수가 같습니다.", src: "mu3e" },
    { t: "HBM4 표준 속도", layers: 12, dieGb: 3, io: 2048, pin: 8, note: "JEDEC 표준은 I/O 2,048개, 8Gb/s입니다. 12단과 다이당 3GB는 삼성전자의 36GB 제품을 기준으로 했습니다.", src: "jedec4" },
    { t: "HBM4 삼성전자 12단", layers: 12, dieGb: 3, io: 2048, pin: 11.7, note: "삼성전자가 발표한 기본 속도는 11.7Gb/s입니다. 최대 13Gb/s에서 3.3TB/s라고 밝혔습니다.", src: "ss4" },
  ];
  /* ⑤ 지도. 확인한 수치만 적고, 없으면 비워 둔다 */
  var NODES = {
    gpu: { t: "GPU", kind: "연산 주체", how: "계산 회로가 아주 많은 칩입니다. 저장이 아니라 계산을 맡습니다.", place: "가속기 패키지의 가운데", role: "많은 곱셈과 덧셈을 동시에 처리", limit: "데이터가 늦게 오면 계산 회로가 쉽니다.", stage: "널리 사용", why: "AI 계산을 나누어 동시에 처리하기 위해", left: "계산보다 데이터 공급이 늦어지는 문제", links: ["ai-inference"], book: "hbm.token", src: ["jax"] },
    cpu: { t: "CPU", kind: "연산 주체", how: "순서가 복잡한 일과 전체 진행을 맡는 칩입니다.", place: "서버 보드", role: "운영체제 실행, 데이터 준비, GPU에 일 나누기", limit: "AI 계산을 동시에 처리하는 양은 GPU보다 적습니다.", stage: "널리 사용", why: "서버 전체의 일을 조율하기 위해", left: "GPU로 데이터를 옮기는 시간", links: ["memory-map"], book: "hbm.tiers", src: [] },
    npu: { t: "NPU", kind: "연산 주체", how: "AI 계산에 맞춰 구조를 단순하게 만든 칩입니다.", place: "서버 카드, 휴대전화 등", role: "정해진 AI 계산을 적은 전력으로 처리", limit: "맞춰 둔 계산이 아니면 효율이 떨어질 수 있습니다.", stage: "널리 사용", why: "AI 계산의 전력을 줄이기 위해", left: "바뀌는 모델에 맞추는 유연성", links: ["ai-inference"], book: "zhbm.two", src: [] },
    sram: { t: "SRAM 캐시", kind: "SRAM", how: "트랜지스터 여러 개로 한 비트를 붙잡아 둡니다. 다시 채울 필요가 없습니다.", place: "연산기 바로 옆, 칩 안", role: "지금 계산할 데이터를 잠시 보관", data: "가장 가깝고 빠르지만 용량이 작습니다. 칩마다 달라 하나의 수치로 비교하지 않습니다.", limit: "한 비트가 차지하는 면적이 커서 크게 만들기 어렵습니다.", stage: "널리 사용", why: "계산기가 기다리지 않게 하려고", left: "모델 전체를 담을 수 없는 용량", links: ["ai-inference"], book: "zhbm.two", src: ["sk3d"] },
    hbm: { t: "HBM", kind: "DRAM", how: "D램을 쌓고 TSV로 이은 묶음입니다.", place: "연산 칩 옆, 같은 패키지", role: "가중치와 KV 캐시 보관", data: "HBM4 표준은 한 묶음에 2TB/s, 최대 64GB입니다(JEDEC, 2025.04).", limit: "가격이 비싸고 패키지에 놓을 자리가 한정됩니다.", stage: "양산", why: "큰 데이터를 GPU에 끊임없이 보내기 위해", left: "용량, 열, 가격", links: ["memory-structure", "hbm-process"], book: "hbm.structure", src: ["jedec4"] },
    zhbm: { dev: true, t: "zHBM · 3D 적층 D램", kind: "DRAM", how: "D램을 연산 칩 위에 바로 쌓습니다. 삼성전자는 zHBM, SK하이닉스는 3D 적층 D램이라고 부릅니다.", place: "연산 칩 위(제안된 구조)", role: "더 가까운 곳에서 넓은 통로로 데이터 공급", data: "공개 자료 미확인. 두 회사가 밝힌 값은 목표이며 비교 기준이 서로 다릅니다.", limit: "연산 칩의 열이 메모리를 지나야 합니다.", stage: "연구·개발", why: "수평 배선의 자리 한계를 벗어나기 위해", left: "열, 전력 공급, 수율", links: ["memory-structure", "bonding-yield"], book: "zhbm.start", src: ["zhbm2", "sk3d"] },
    gddr: { t: "GDDR", kind: "DRAM", how: "통로 하나의 속도를 높인 개별 D램 칩입니다.", place: "GPU 둘레의 기판", role: "그래픽과 일부 추론 카드의 주 메모리", data: "칩 하나의 데이터 I/O는 32개입니다(GDDR6 기준, SK하이닉스 2026.08).", limit: "칩을 늘릴수록 기판 배선과 전력이 부담됩니다.", stage: "널리 사용", why: "복잡한 패키지 없이 대역폭을 얻기 위해", left: "HBM보다 좁은 통로", links: ["memory-structure"], book: "hbm.versus", src: ["hc3"] },
    ddr: { t: "DDR", kind: "DRAM", how: "전하를 채워 저장하는 D램을 모듈에 여러 개 붙였습니다.", place: "서버 보드의 소켓", role: "CPU의 작업 공간, 당장 쓰지 않는 데이터의 대기 장소", data: "인텔 제온 맥스 실측: 대기 상태 지연시간은 DDR5 112.9ns, HBM 134.9ns로 DDR이 짧았고, 대역폭은 HBM이 컸습니다(2025.04).", limit: "GPU에서 멀어 바로 쓰기에는 느립니다.", stage: "널리 사용", why: "넉넉한 용량을 싸게 쓰기 위해", left: "GPU까지 옮기는 시간", links: ["memory-structure"], book: "hbm.versus", src: ["xeon"] },
    socamm2: { t: "SOCAMM2", kind: "모듈 규격 (DRAM)", how: "휴대전화용 저전력 D램을 서버에 끼울 수 있게 만든 모듈의 규격입니다. 새로운 저장 원리가 아닙니다.", place: "서버 보드, CPU 가까이", role: "전력을 줄인 서버 메모리", data: "SK하이닉스가 192GB 모듈을 양산합니다(2026.04).", limit: "지원하는 서버가 정해져 있습니다.", stage: "양산", why: "서버 메모리의 전력을 줄이면서 교체도 할 수 있도록", left: "지원 시스템 확대", links: ["memory-map"], book: "hbm.tiers", src: ["soc"] },
    cxl: { dev: true, t: "CXL 메모리 확장", kind: "연결 규격", how: "CXL은 메모리가 아니라 장치를 잇는 약속입니다. 이 규격으로 연결한 장치에 D램이 들어 있습니다.", place: "서버의 확장 단자", role: "서버의 메모리 용량 늘리기", data: "삼성전자 실측: 기본 메모리 144ns, CXL 메모리 254ns(2026.03, 같은 백서의 조건).", limit: "거리가 멀어 응답이 늦습니다.", stage: "양산 준비, 견본(2026.07 보도)", why: "소켓 수를 넘어 용량을 늘리기 위해", left: "늦은 응답을 감안한 데이터 배치", links: ["memory-map"], book: "hbm.tiers", src: ["cxl", "cxls"] },
    pim: { dev: true, t: "PIM", kind: "연산 방식", how: "메모리 안이나 가까이에 작은 계산 회로를 넣는 방식입니다. 메모리의 종류 이름이 아닙니다.", place: "여러 D램 제품 안에 넣을 수 있음", role: "데이터를 옮기지 않고 단순한 계산 처리", data: "삼성전자 발표: 80억 매개변수 모델에서 초당 27.0개 → 81.3개 토큰(LPDDR5X-PIM, 2026.08, 회사 측정).", limit: "반복되는 단순 계산에서만 효과가 큽니다.", stage: "실물 칩 검증", why: "데이터를 옮기는 전력을 줄이기 위해", left: "소프트웨어 지원", links: ["ai-inference"], book: "hbm.near", src: ["pim"] },
    hbf: { dev: true, t: "HBF", kind: "NAND", how: "전원을 꺼도 남는 낸드플래시를 HBM처럼 쌓습니다.", place: "연산 칩 가까이(제안된 위치)", role: "크고 자주 바뀌지 않는 데이터 보관", data: "첫 규격은 최대 512GB, 약 0.4~3.0TB/s입니다(2026.08.04).", limit: "D램보다 응답이 늦고 자주 쓰는 데 약합니다.", stage: "규격 공개, 샌디스크 견본 2027년 목표", why: "HBM에 다 담지 못하는 큰 데이터를 가까이 두기 위해", left: "늦은 응답, 쓰기 수명", links: ["memory-map"], book: "hbm.family", src: ["hbf", "hbfs"] },
    ssd: { t: "SSD", kind: "NAND", how: "낸드플래시로 만든 저장장치입니다. 전원을 꺼도 남습니다.", place: "서버의 저장장치 칸", role: "모델 파일과 기록 보관", data: "공개 자료 미확인. 제품마다 차이가 커서 대표 수치를 적지 않았습니다.", limit: "매번 읽어 계산하기에는 느립니다.", stage: "널리 사용", why: "큰 데이터를 싸게 오래 보관하기 위해", left: "메모리로 옮기는 시간", links: ["memory-map"], book: "hbm.tiers", src: [] },
  };
  var GROUPS = [
    ["저장 원리: SRAM", "칩 안의 빠르고 작은 저장 공간", ["sram"]],
    ["저장 원리: DRAM", "전하를 채워 저장하고 주기적으로 다시 채움", ["ddr", "gddr", "hbm", "socamm2", "zhbm"]],
    ["저장 원리: NAND", "전원을 꺼도 남는 저장 공간", ["hbf", "ssd"]],
    ["연결 규격", "메모리의 종류가 아니라 잇는 약속", ["cxl"]],
    ["연산 방식", "메모리 안이나 가까이에서 계산하는 방법", ["pim"]],
    ["연산 주체", "저장이 아니라 계산을 맡음", ["cpu", "gpu", "npu"]],
  ];
  /* 경로: [출발, 도착] */
  var ROUTES = {
    load: { t: "모델 불러오기", path: [["ssd", "cpu"], ["cpu", "ddr"], ["cpu", "gpu"], ["gpu", "hbm"]], s: "저장장치에 있던 모델 파일을 서버 메모리를 거쳐 HBM으로 옮깁니다. 보통 서비스를 시작할 때 한 번 하는 일입니다. 시스템에 따라 저장장치에서 GPU로 바로 보내기도 합니다." },
    token: { t: "답변 한 조각 생성", path: [["hbm", "gpu"], ["gpu", "sram"], ["gpu", "hbm"]], s: "HBM에서 가중치와 KV 캐시를 읽어 계산하고, 새로 생긴 캐시를 HBM에 적습니다. 저장장치에서 모델을 다시 읽지 않습니다." },
    long: { t: "대화가 길어질 때", path: [["hbm", "gpu"], ["gpu", "hbm"], ["gpu", "cpu"], ["cpu", "ddr"]], s: "앞선 대화의 KV 캐시가 쌓여 HBM을 차지합니다. 당장 쓰지 않는 캐시는 서버 메모리로 옮겨 두었다가 다시 가져오는 방법이 있습니다." },
    short: { t: "GPU 메모리가 부족할 때", path: [["gpu", "cpu"], ["cpu", "ddr"], ["cpu", "cxl"]], s: "일부 데이터를 서버 메모리나 CXL 확장 메모리에 둡니다. 멀리 있는 만큼 느려집니다. 정밀도를 낮추거나 GPU 여러 대에 나누어 담는 방법도 함께 씁니다." },
  };
  function get(id) { return LABS.filter(function (l) { return l.id === id; })[0] || null; }
  /* 읽던 장: 책과 장이 모두 자료에 있을 때만 받는다 */
  function chapter(id, from) { var l = get(id); return l && typeof from === "string" && Object.prototype.hasOwnProperty.call(l.links, from) ? from : null; }
  function linkFor(from) {
    var out = [];
    LABS.forEach(function (l) { if (Object.prototype.hasOwnProperty.call(l.links, from)) out.push({ id: l.id, text: l.links[from], href: "#labs?lab=" + l.id + "&from=" + from }); });
    return out;
  }
  return { labs: LABS, ids: LABS.map(function (l) { return l.id; }), get: get, chapter: chapter, linkFor: linkFor, src: SRC, steps: STEPS, bond: BOND, kinds: KINDS, preset: PRESET, nodes: NODES, groups: GROUPS, routes: ROUTES };
});
