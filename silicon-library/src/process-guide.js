/* 공정 백과 · 읽기 순서와 웨이퍼의 실제 이동 순서를 구별한다. */
(function () {
'use strict';
const refs = {
  "wafer": [
    "SUMCO · 실리콘 웨이퍼 제조",
    "https://www.sumcosi.com/english/products/process/"
  ],
  "loop": [
    "ASML · 칩을 만드는 과정",
    "https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made"
  ],
  "cu": [
    "Applied Materials · 구리 배선 통합 공정",
    "https://ir.appliedmaterials.com/static-files/109fae11-37aa-4eb4-993a-f82f880dfc3b#page=25"
  ],
  "etch": [
    "UC Irvine · 실리콘의 방향성 습식 식각",
    "https://www.inrf.uci.edu/wordpress/wp-content/uploads/sop-wet-anisotropic-si-etch-using-koh.pdf#page=1"
  ],
  "hb": [
    "SK하이닉스 · 웨이퍼 레벨 패키지와 TSV",
    "https://news.skhynix.com/en/semiconductor-back-end-process-episode-8-the-process-stages-of-wafer-level-packages/"
  ],
  "test": [
    "SK하이닉스 · 반도체 테스트",
    "https://news.skhynix.com/en/semiconductor-back-end-process-episode-1-understanding-semiconductor-testing/"
  ],
  "fab": [
    "삼성전자 · 초순수의 역할",
    "https://semiconductor.samsung.com/kr/support/tools-resources/dictionary/purity-on-another-level-ultrapure-water/"
  ],
  "cl": [
    "SCREEN · 웨이퍼 세정",
    "https://www.screen.co.jp/spe/en/process"
  ],
  "ion": [
    "Applied Materials · 이온주입과 열처리",
    "https://www.appliedmaterials.com/eu/en/semiconductor/products/modify.html"
  ],
  "cmp": [
    "MIT · 구리 CMP와 공정 제어",
    "https://boning.mit.edu/wp-content/uploads/2022/11/Copper-CMP-and-Process-Control.pdf#page=2"
  ],
  "pkg": [
    "SK하이닉스 · 패키지 조립",
    "https://news.skhynix.com/en/semiconductor-back-end-process-episode-6-conventional-packages/"
  ],
  "met": [
    "KLA · 패턴 계측",
    "https://ir.kla.com/news-events/press-releases/detail/144/kla-tencor-extends-its-5d-patterning-control-solution"
  ],
  "hy": [
    "imec · 칩렛과 3차원 접합",
    "https://www.imec-int.com/en/articles/chiplets-piecing-together-next-generation-chips-part-i"
  ],
  "photo": [
    "MicroChemicals · 양성·음성 감광막의 현상",
    "https://www.microchemicals.com/PRODUCTS/Photochemicals/Developer/"
  ],
  "infra": [
    "Intel · 클린룸의 공기 흐름",
    "https://virtualmuseum.intel.com/fabtour/airflow.html"
  ],
  "tr": [
    "삼성전자 · 트랜지스터의 구조",
    "https://semiconductor.samsung.com/kr/news-events/tech-blog/3nm-gaa-mbcfet-unrivaled-sram-design-flexibility/"
  ]
};
const topics = {};
function topic(id, name, ask, lead, stages, caseTitle, check, detail, quiz, options, answer, reason, related, sources) {
  topics[id] = {id, name, ask, lead, stages, caseTitle, check, detail, quiz, options, answer, reason, related, sources};
}
topic('wafer','웨이퍼 제조','회로를 그리기 전에 왜 표면부터 다듬을까?',
'둥근 실리콘 판 한 장에 여러 개의 칩을 만듭니다. 판이 휘거나 표면이 울퉁불퉁하면 위치마다 높이가 달라져 작은 무늬에 고르게 초점을 맞추기 어렵습니다.',
[['단결정 성장','녹인 고순도 실리콘에 씨앗 결정을 대고 천천히 끌어올려 원통 모양의 단결정 덩어리인 잉곳을 키웁니다.'],['절단과 가공','잉곳을 얇게 자른 뒤 두께 차이와 절단 자국을 줄이고 가장자리를 다듬습니다.'],['연마와 세정','표면을 매끄럽게 연마하고 오염을 없앤 뒤 평탄도와 결함을 확인합니다.']],
'웨이퍼 가장자리에서만 초점이 벗어났다','입고 때 측정한 높이 지도와 노광 장비가 읽은 높이 지도를 겹쳐 봅니다. 뒷면 입자가 판을 들어 올렸는지, 판을 잡는 척의 특정 위치에서 반복되는지도 확인합니다.',
'두께와 휨은 다릅니다. 양면 사이 간격이 일정해도 판 전체가 활처럼 휠 수 있습니다. 두께 편차와 웨이퍼 형상을 따로 측정하는 이유입니다.',
'두께가 일정하면 판이 평평하다고 볼 수 있을까요?',['그렇다','휘어 있을 수도 있다'],1,'앞뒷면이 함께 휘면 두께는 일정할 수 있습니다.',['photo','metro'],['wafer','loop']);
topic('photo','노광(포토)','빛을 비추면 회로가 바로 생길까?',
'포토 공정은 다음 단계에서 가공할 자리를 정합니다. 빛에 반응하는 얇은 막인 감광막(PR)에 무늬를 만든 뒤 그 아래 재료를 가공합니다. 그림은 빛을 받은 곳이 현상액에 녹는 양성 감광막의 예입니다.',
[['감광막 도포','아래 막 위에 감광액을 고르게 펴고 가열해 용매를 줄입니다. 보라색이 감광막입니다.'],['노광','마스크의 무늬를 광학계로 투영합니다. 그림에서 노란 빛이 닿은 부분은 현상액에 더 잘 녹게 됩니다.'],['현상','해당 부분을 녹여 창을 엽니다. 창 아래 하늘색 막은 아직 남아 있습니다.']],
'선의 폭은 맞는데 아래층과 어긋났다','현상 직후 선폭(CD)과 아래층에 대한 위치 오차(오버레이)를 구분합니다. 폭이 정상이라면 정렬 마크의 상태와 위치별 어긋남부터 살펴봅니다.',
'초점은 상이 맺히는 높이, 노광량은 막이 받은 빛의 양입니다. 두 조건을 함께 바꾸며 허용 선폭을 만족하는 범위를 찾습니다. 음성 감광막에서는 노광된 부분이 남습니다.',
'현상 직후 그림에서 창 바닥에 보이는 것은?',['가공할 막','이미 완성된 구리선'],0,'사진처럼 무늬를 옮겼습니다. 다음 식각 단계에서 아래 막에 홈을 냅니다.',['etch','metro'],['loop','photo','met']);
topic('etch','식각','감광막의 창을 어떻게 실제 홈으로 옮길까?',
'감광막이 가린 부분은 보호하고 열린 부분의 재료를 제거합니다. 목표는 정해 둔 깊이와 모양을 얻으면서 아래층을 보존하는 것입니다.',
[['보호막의 창','보라색 감광막 사이로 식각할 절연막이 드러나 있습니다.'],['홈 가공','이 예에서는 플라즈마 속 입자와 반응성 물질을 이용해 아래 방향으로 절연막을 깎습니다.'],['보호막 제거','남은 감광막과 잔여물을 걷어 내면 절연막에 배선이 들어갈 홈이 남습니다.']],
'좁은 홈만 바닥이 덜 깎였다','현상 직후의 창 폭과 식각 뒤 단면을 먼저 비교합니다. 입구는 정상인데 깊이 차이가 난다면 좁은 곳에 반응물이 도달하고 부산물이 빠져나가는 조건을 살핍니다.',
'선택비는 두 재료의 식각 속도 비율입니다. 방향성은 옆과 아래 중 어느 방향으로 더 깎이는지를 뜻합니다. 습식도 수산화칼륨(KOH)으로 단결정 실리콘을 깎을 때는 결정 방향에 따라 속도가 달라집니다.',
'아래 막까지 손상될 때 확인할 두 가지는?',['웨이퍼 지름과 포장','막 간 선택비와 식각 종료 시점'],1,'목표막을 다 걷어 낸 뒤에는 아래 막이 노출됩니다. 노출된 시간과 그 막이 깎이는 속도가 모두 중요합니다.',['photo','clean','dep'],['loop','etch','cu']);
topic('dep','증착·배선','구리선을 만들 때 왜 홈부터 팔까?',
'증착은 표면에 얇은 막을 더하는 일입니다. 배선은 전기가 흐를 길을 만드는 일입니다. 구리 다마신 공정에서는 절연막에 홈을 먼저 파고, 그 안을 구리로 채운 뒤 위에 남은 구리를 걷어 냅니다.',
[['홈 벽을 감싸기','구리가 절연막으로 퍼지는 것을 막는 배리어와 접착 등을 돕는 라이너를 적용합니다. 그림의 진한 선은 이 얇은 층을 묶어 표시합니다.'],['구리 씨앗막 형성','전기도금할 때 전류가 흐르도록 끊김 없이 얇은 구리막을 입힙니다. 이 막을 시드라고 합니다.'],['전기도금으로 채우기','전류를 흘려 구리를 자라게 합니다. 두 홈 위를 잇는 여분의 구리는 다음 CMP에서 제거합니다.']],
'도금한 구리선 안에서 빈 공간이 나왔다','도금 전 홈의 입구와 바닥에서 씨앗막이 끊겼는지 확인합니다. 이어 도금 도중 입구가 먼저 막혀 빈 공간이 갇혔는지 중간 단면을 비교합니다.',
'물리 기상 증착(PVD)은 재료에서 나온 원자를 표면에 붙입니다. 화학 기상 증착(CVD)은 기체의 화학 반응을 이용합니다. 원자층 증착(ALD)은 표면 반응을 번갈아 일으켜 두께를 조절합니다. 깊은 홈의 피복은 반응물 공급과 노출 시간의 영향을 받습니다.',
'도금한 직후 두 홈의 구리가 연결돼 보입니다. 다음은?',['CMP로 위의 구리를 제거한다','도금을 계속한다'],0,'홈 안의 구리를 남기고 표면의 구리와 전도성 배리어를 제거해야 두 배선이 분리됩니다.',['etch','cmp'],['cu','cmp','loop']);
topic('cmp','CMP(평탄화)','구리를 채웠는데 왜 다시 갈아낼까?',
'홈 밖의 구리가 남으면 옆 배선과 전기가 통할 수 있습니다. 화학 기계적 평탄화(CMP)는 표면에서 화학 반응을 일으키고 패드로 문질러 여분의 막을 제거합니다.',
[['연마 전','구리가 두 홈 사이를 덮고 있습니다. 두 선을 분리해야 합니다.'],['연마 중','약액과 미세 입자가 들어 있는 슬러리를 공급하고 패드와 웨이퍼를 상대 운동시킵니다.'],['연마 후','홈 사이의 구리와 배리어를 제거합니다. 분리된 두 선 위로 다음 층을 만들 수 있습니다.']],
'넓은 선의 가운데가 움푹 파였다','구리 표면만 주변 절연막보다 낮아졌는지 확인합니다. 이를 디싱이라 합니다. 조밀한 배선 구역에서 절연막을 포함한 영역 전체가 낮아지면 에로전도 살핍니다.',
'연마가 부족하면 구리가 남아 합선될 수 있고 과하면 배선의 단면적이 줄어 저항이 커질 수 있습니다. 종료 시점, 패드 상태와 무늬 밀도를 함께 비교합니다.',
'조밀한 영역의 절연막까지 주변보다 낮아졌다면?',['디싱만 확인한다','에로전을 함께 확인한다'],1,'구리 한 줄 안의 높이 차이와 주변 영역에 대한 높이 차이는 기준면이 다릅니다. 두 현상이 함께 나타날 수도 있습니다.',['dep','clean','metro'],['cmp','cu']);
topic('clean','세정','물로 헹군 뒤에도 왜 불량이 생길까?',
'세정은 다음 작업을 방해하는 입자나 잔류물 등을 제거합니다. 연마 뒤에 남은 입자와 식각 뒤에 남은 반응 부산물은 성질이 달라 세정 방법도 달라집니다.',
[['오염 확인','무엇이 어느 막 위에 남았는지 확인합니다. 그림은 연마 뒤 입자가 붙은 예입니다.'],['오염 제거와 헹굼','표면과 오염에 맞는 약액이나 물리적 방법으로 떼어 내고 초순수로 씻어 냅니다.'],['건조와 재검사','물 자국이 생기지 않게 말립니다. 남은 오염과 원래 막의 손상을 함께 확인합니다.']],
'입자는 줄었지만 금속 표면이 거칠어졌다','세정 전후의 입자 수뿐 아니라 막 두께와 표면 상태도 비교합니다. 약액 노출 중 금속이 손상됐는지, 건조 과정에 얼룩이 생겼는지 나눠 확인합니다.',
'식각은 설계한 모양대로 대상 막을 제거합니다. 세정은 오염 제거가 목적이며 일부 표면막을 함께 걷어 내기도 합니다. 장비 부품 세정은 공정 장비를 유지하는 별도 작업입니다.',
'입자 수가 줄면 세정 성공이라고 판단해도 될까요?',['막 손상도 확인한다','입자 수만 보면 된다'],0,'깨끗해 보여도 필요한 막이 손상되면 다음 공정에서 문제가 생깁니다.',['cmp','etch','infra'],['cl','fab']);
topic('imp','이온주입','실리콘 안에 다른 원자를 왜 넣을까?',
'트랜지스터는 게이트에 가하는 전압으로 두 단자 사이의 전류를 조절합니다. 소스와 드레인 같은 영역에 붕소나 인 등의 원자를 넣어 전기적 성질을 바꿉니다. 이를 도핑이라고 합니다. 이온주입은 도핑 방법 중 하나입니다.',
[['영역 선택','이온을 막을 수 있는 두께의 마스크로 보호할 부분을 가립니다. 그림은 한 영역만 확대한 모습입니다.'],['이온 가속','전하를 띤 원자, 즉 이온을 전기장으로 가속합니다. 열린 영역에 이온이 들어갑니다.'],['깊이별 분포','이온은 모두 같은 깊이에서 멈추지 않습니다. 주입으로 생긴 결정 손상은 뒤의 열처리로 줄입니다.']],
'주입량은 같은데 도핑 깊이가 다르다','면적당 넣은 이온 수를 나타내는 주입량과 이온 한 개가 가진 에너지를 따로 확인합니다. 같은 원소라도 에너지, 표면막 두께, 입사 방향이 다르면 깊이 분포가 달라질 수 있습니다.',
'주입 직후의 원자 수와 전류를 흐르게 하는 데 기여하는 원자 수는 다를 수 있습니다. 열처리 뒤 전기 특성까지 확인해야 합니다.',
'같은 종류의 이온을 더 깊게 넣으려면 우선 무엇을 볼까요?',['주입 에너지','주입한 총개수만'],0,'같은 막과 입사 조건에서는 에너지가 커지면 대체로 평균 주입 깊이가 증가합니다.',['diff','photo'],['ion','tr','loop']);
topic('diff','확산·열처리','이온을 넣고 왜 다시 열을 가할까?',
'이온이 들어오면 가지런하던 실리콘 결정에 손상이 생깁니다. 주입 후 열처리로 손상을 줄이고 도핑 원자가 전기적으로 제 역할을 하게 합니다. 이렇게 도핑 원자가 전기적으로 기여하게 되는 것을 활성화라고 합니다.',
[['주입 직후','점의 배열이 흐트러지고 일부 도핑 원자는 정상적인 결정 자리에서 벗어나 있습니다.'],['열처리','원자가 이동할 수 있게 됩니다. 결정 손상이 회복되면서 일부 도핑 원자가 실리콘 자리를 차지합니다.'],['열처리 후','전기적으로 기여하는 원자가 늘어납니다. 이때 도핑 분포가 원래보다 퍼질 수도 있습니다.']],
'열처리 뒤 저항은 낮아졌지만 접합이 깊어졌다','얇은 층의 전기 저항을 나타내는 면저항과 깊이별 도핑 분포를 나눠 봅니다. 목표 온도뿐 아니라 가열·유지·냉각에 걸린 시간도 비교합니다.',
'활성화는 원자가 전기적으로 기여하는 변화이고 확산은 위치가 퍼지는 현상입니다. 빠르게 가열하고 식히는 방식은 활성화를 얻으면서 불필요한 확산을 줄이려는 선택입니다.',
'면저항만 같으면 깊이 분포도 같을까요?',['같다','깊이를 따로 확인해야 한다'],1,'서로 다른 깊이 분포에서도 층 전체의 전도 특성이 비슷하게 나올 수 있습니다.',['imp','metro'],['ion','loop']);
topic('metro','계측·검사','선폭이 맞아도 불량이 생기는 이유는?',
'계측은 폭·두께·위치처럼 정해 둔 값을 숫자로 재는 일입니다. 검사는 무늬가 끊기거나 붙은 곳, 이물질 등 이상을 찾습니다. 아래 그림은 위에서 본 배선입니다.',
[['선폭 측정','두 가장자리 사이의 거리를 잽니다. 측정 위치와 기준을 맞춰야 결과를 비교할 수 있습니다.'],['층간 정렬 측정','아래층 기준과 지금 만든 무늬의 중심이 얼마나 어긋났는지 잽니다. 이를 오버레이라고 합니다.'],['결함 검사','정상 무늬와 비교해 두 선 사이가 붙은 곳을 찾습니다. 전기적 영향은 별도 시험으로 확인합니다.']],
'평균 선폭은 정상인데 특정 구역에서만 합선이 발생했다','평균을 내기 전의 위치별 데이터와 결함 지도를 겹칩니다. 반복되는 좌표가 있는지 보고, 해당 지점의 확대 영상과 전기 시험 결과를 대조합니다.',
'모든 곳을 재기 어려워 일부 지점을 뽑아 측정합니다. 측정하지 않은 곳의 국부 결함은 평균에 반영되지 않습니다. 같은 위치를 다시 쟀을 때의 흔들림도 확인합니다.',
'폭은 같지만 두 층의 중심이 어긋났습니다. 볼 지표는?',['오버레이','막 두께'],0,'폭은 한 무늬의 치수이고 오버레이는 서로 다른 층의 상대 위치입니다.',['photo','test'],['met','loop']);
topic('pkg','패키징','작은 칩을 어떻게 기판에 연결할까?',
'웨이퍼에서 잘라 낸 칩 한 조각을 다이라고 합니다. 패키지는 다이의 작은 전기 접점을 바깥으로 연결하고 칩을 보호합니다. 여기서는 가는 금속선을 쓰는 와이어 본딩 방식을 봅니다.',
[['다이 부착','잘라 낸 다이를 패키지 기판에 고정합니다. 그림에서 파란 부분은 칩, 초록 부분은 기판입니다.'],['전기 연결','칩 윗면의 단자와 기판 단자를 가는 금속선으로 잇습니다. 기판 배선이 신호를 바깥 단자로 보냅니다.'],['보호와 외부 단자','수지로 칩과 금속선을 보호하고 기판 아래에 납땜용 볼을 붙입니다. 그림은 내부가 보이도록 그렸습니다.']],
'조립 전에는 통과한 칩이 조립 후 신호를 내지 않는다','먼저 검사 소켓 접촉을 확인합니다. 문제가 같은 단자에 반복되면 칩 패드, 와이어 접합부, 기판 배선과 외부 단자 순으로 끊어진 곳을 좁혀 봅니다.',
'플립칩은 칩을 뒤집어 접합용 돌기인 범프로 기판에 연결합니다. 가는 금속선이 그리는 고리가 없어지고 칩 면 안쪽에도 접점을 배치할 수 있습니다.',
'와이어 본딩에서 칩과 기판 사이로 신호를 보내는 것은?',['보호용 수지','가는 금속선'],1,'수지는 보호재이고 가는 금속선이 전기 신호를 전달합니다.',['test','hbm'],['pkg','hb']);
topic('hbm','범핑·TSV·HBM','칩 내부와 칩 사이는 어떻게 이어질까?',
'고대역폭 메모리(HBM)는 여러 메모리 칩을 쌓고 많은 신호선을 병렬로 사용합니다. 실리콘을 관통하는 전극(TSV)은 칩 내부를 지나고, 마이크로범프는 서로 다른 칩의 단자를 이어 줍니다.',
[['칩 안에 전극 만들기','이 예에서는 웨이퍼 앞면에서 깊은 구멍을 파고 절연층과 금속막을 입힌 뒤 구리로 채웁니다. 아직 뒷면은 막혀 있습니다.'],['뒷면 얇게 만들기','웨이퍼를 임시로 지지하고 뒷면 실리콘을 줄여 전극 끝을 드러냅니다. 절연과 접점 형성 등은 그림에서 생략했습니다.'],['칩 사이 연결하기','위아래 칩의 접점을 맞춰 붙입니다. 구리색 기둥이 TSV, 칩 경계의 둥근 금색 부분이 마이크로범프입니다.']],
'적층한 뒤 특정 신호 경로가 끊겼다','적층 전 전극 검사 기록을 확인하고 접합 뒤 연결 시험 결과와 비교합니다. 내부 전극과 칩 경계의 접합 불량은 비슷한 전기 증상을 낼 수 있습니다.',
'범핑은 접합용 돌기를 만드는 공정입니다. 하이브리드 본딩은 매우 평평한 절연막과 금속 패드를 직접 맞붙입니다. 칩 경계의 접합 방식을 바꾸어도 실리콘 내부를 지나는 경로는 별도로 설계합니다.',
'그림에서 두 칩의 경계에서 위아래 단자를 잇는 것은?',['마이크로범프','실리콘 내부의 구리 기둥'],0,'기둥은 한 칩 안을 지나고, 금색 범프가 다음 칩으로 연결합니다. 그림은 범프를 쓰는 구조의 일부입니다.',['pkg','cmp','test'],['hb','hy']);
topic('test','테스트','칩을 포장하기 전과 후에 왜 두 번 시험할까?',
'웨이퍼 단계에서는 조립에 보낼 칩을 고릅니다. 패키지 단계에서는 외부 단자까지 포함한 상태에서 기능과 전기 특성을 확인합니다. 제품에 따라 중간 시험이나 추가 검증이 들어갑니다.',
[['웨이퍼 시험','프로브 카드의 미세한 바늘을 칩 접점에 대고 신호를 보내 응답을 읽습니다.'],['결과 지도','칩 위치별로 결과를 기록합니다. 그림의 ×는 시험 조건을 통과하지 못한 위치입니다.'],['패키지 시험','조립한 제품을 소켓에 꽂고 외부 단자를 통해 정해진 조건에서 동작하는지 확인합니다.']],
'특정 검사 자리에서만 실패가 몰렸다','제품 위치를 바꿔도 같은 검사 자리에서 실패하는지 봅니다. 소켓이나 바늘의 접촉 문제인지, 제품을 따라가는 현상인지 구분하고 최초 결과를 함께 남깁니다.',
'가상 예에서 처음 시험한 칩 100개 중 92개가 통과했다면 최초 통과율은 92 ÷ 100 × 100 = 92%입니다. 재시험으로 통과한 칩을 더한 결과와 구분해야 합니다.',
'같은 칩 100개 중 처음 92개 통과, 재시험에서 3개 추가 통과. 최초 통과율은?',['95%','92%'],1,'최초 통과율은 92%입니다. 재시험을 포함한 누적 통과율은 (92 + 3) ÷ 100 × 100 = 95%입니다.',['metro','pkg','hbm'],['test','pkg']);
topic('infra','팹 인프라','여러 장비가 동시에 흔들리면 어디를 볼까?',
'반도체 공장인 팹에는 공기, 물, 가스, 전력 등을 공급하고 사용한 물질을 배출·처리하는 설비가 있습니다. 여러 장비가 같은 공급 계통을 쓰면 한곳의 변화가 여러 공정에 나타날 수 있습니다.',
[['공급','클린룸에는 여과한 공기를 보내고 장비에는 용도에 맞는 초순수와 가스를 별도 배관으로 공급합니다.'],['사용 지점','큰 공급 설비가 정상이어도 개별 장비 앞의 필터나 배관 상태에 따라 실제 공급 조건이 달라질 수 있습니다.'],['회수와 처리','사용한 물과 배기는 종류에 맞는 경로로 분리합니다. 그림은 물 계통의 예이며 배관 설계도는 아닙니다.']],
'서로 다른 세정기에서 같은 시간대에 얼룩이 늘었다','이상 발생 시각과 공통 초순수 공급 구간을 대조합니다. 같은 공급망의 정상 장비, 다른 공급망의 장비도 함께 비교하면 공통 원인 범위를 줄일 수 있습니다.',
'초순수는 이온·입자·유기물 등 불순물을 매우 낮게 관리한 물입니다. 전기 비저항이 정상이어도 입자나 유기물까지 정상이라고 판단할 수 없어 오염 종류별 지표가 필요합니다.',
'여러 장비에 문제가 동시에 생기면 어떤 자료가 유용할까요?',['공급 계통도와 시각별 기록','장비 한 대의 평균값만'],0,'사용한 시간과 공유하는 공급 구간을 함께 보면 공통 원인 가설을 검토할 수 있습니다.',['clean','metro'],['fab','infra']);


// 각 그림은 실제 치수와 무관한 설명용 개념도. 동일한 좌표로 앞뒤 공정을 연결한다.
const Si='#7594ad', Ox='#b2e0ec', Cu='#df7738', Pr='#8b6ec1', Ink='#1d4353', Gold='#f0b73e', Mint='#278679', Red='#b83b42', White='#fff';
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const line=(d,c=Ink,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const down=(x,y,h,c)=>line('M'+x+' '+y+'v'+h+'m-4 -4l4 4 4 -4',c,2.5);
const wafer=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const base=rect(18,90,184,23,Si), film=rect(18,54,184,36,Ox);
const mask=c=>rect(18,37,32,17,c)+rect(80,37,60,17,c)+rect(170,37,32,17,c);
const trench=base+rect(18,54,184,36,Ox)+[50,140].map(x=>rect(x,53,30,28,'#eff6f6')).join('');
const contour='M18 54H50V81H80V54H140V81H170V54H202';
const filled=base+film+[50,140].map(x=>rect(x,54,30,27,Ink)+rect(x+2,54,26,25,Cu)).join('');
function drawing(id,i) {
  let s='';
  const spots=[38,110,182];
  switch(id) {
  case 'wafer':
    if(!i) s=wafer(110,94,76,17,Ink)+wafer(110,92,63,13,'#f3ad58')+rect(80,40,60,53,Si)+wafer(110,92,30,8,Si)+wafer(110,40,30,9,Ox)+rect(104,7,12,33,Ink)+line('M157 64V24m-6 6l6 -6 6 6',Mint,3);
    if(i===1) s=rect(32,27,86,73,Si)+wafer(32,63.5,15,36.5,Si)+many(6,j=>wafer(111+j*13,64,14,37,Ink)+wafer(113+j*13,64,14,37,Ox))+line('M135 10L115 114',Cu,2);
    if(i===2) s=wafer(110,71,84,37,Ink)+wafer(110,65,84,37,Si)+line('M55 74L117 40M64 79L120 48','#c9eef4',4)+line('M159 14V44M144 29H174M181 42V56M174 49H188',Mint,3);
    break;
  case 'photo':
    s=base+film+(i===2?mask(Pr):rect(18,37,184,17,Pr));
    if(i===1) s+=mask(Ink).replaceAll('y="37"','y="6"').replaceAll('height="17"','height="6"')+[50,140].map(x=>rect(x,6,30,48,'#ffdc79')+down(x+15,12,26,'#a35e13')).join('');
    break;
  case 'etch':
    s=i===0?base+film+mask(Pr):trench;
    if(i===1) s+=mask(Pr)+down(65,14,57,Mint)+down(155,14,57,Mint);
    break;
  case 'dep':
    s=trench+line(contour,Ink,4);
    if(i===1) s+='<g transform="translate(0 -3)">'+line('M18 54H53V81H77V54H143V81H167V54H202',Cu,3)+'</g>';
    if(i===2) s=filled+rect(18,52,184,2,Ink)+rect(18,29,184,23,Cu)+rect(52,51,26,4,Cu)+rect(142,51,26,4,Cu);
    break;
  case 'cmp':
    s=i===0?drawing('dep',2):filled;
    if(i===1) s+=rect(18,43,184,11,Cu)+rect(13,18,194,16,Ink,3)+many(13,j=>dot(22+j*14.5,38,3,Mint))+line('M75 9H145l-5 -4m5 4l-5 4',Mint,2);
    break;
  case 'clean':
    s=filled;
    if(i<2) s+=many(8,j=>dot(30+22*j,50-(i?j%3*12+8:0),3+j%2,Red));
    if(i===1) s+=line('M20 19Q33 10 50 19T80 19T110 19T140 19T170 19T200 19','#3692bd',3)+line('M174 33h25l-6 -5m6 5l-6 5','#3692bd',2);
    if(i===2) s+=line('M96 26l9 9 19 -20',Mint,4);
    break;
  case 'imp':
    s=rect(18,56,184,57,Si)+(i<2?rect(18,36,52,20,Pr)+rect(150,36,52,20,Pr):'');
    if(i===1) s+=many(5,j=>down(78+j*16,9,49,Cu));
    if(i>0) s+=many(i===1?6:17,j=>dot(77+j*23%68,66+j*17%27,3.2,Gold));
    break;
  case 'diff':
    s=rect(23,28,174,85,Ox,4)+many(40,j=>{
      const dop=[12,15,23,28].includes(j), moving=dop&&i!==2;
      return dot(40+(j%8)*20+(moving?8:0),39+Math.floor(j/8)*16+(moving?7:0),5,dop?Cu:Si);
    });
    if(i===1) s+=many(6,j=>line('M'+(55+j*22)+' 25q-5 -5 0 -10t0 -10',Cu,2));
    break;
  case 'metro':
    s=many(3,j=>rect(35+j*60,16,30,94,Si,2));
    if(!i) s+=line('M95 22V9M125 22V9M95 12H125M100 8L95 12L100 16M120 8L125 12L120 16',Ink);
    if(i===1) s+=rect(104,50,30,28,Cu)+line('M110 9V116M119 32V95',Ink,1.6)+line('M110 32H119',Red,4);
    if(i===2) s+=rect(65,60,30,11,Cu)+'<circle cx="80" cy="66" r="24" stroke="'+Red+'" stroke-width="2.5" fill="none"/>';
    break;
  case 'pkg':
    s=rect(15,81,190,14,Mint)+rect(57,54,106,27,Si)+[30,65,143,178].map((x,j)=>rect(x,j===1||j===2?50:77,12,4,Cu)).join('');
    if(i) s+=line('M36 77Q45 9 71 50M184 77Q175 9 149 50',Cu,3);
    if(i===2) s+='<g opacity=".22">'+rect(20,17,180,64,Ink,9)+'</g>'+many(7,j=>dot(38+j*24,102,7,Ink));
    break;
  case 'hbm': {
    const chip=y=>rect(18,y,184,34,Si)+spots.map(x=>rect(x-7,y,14,34,Ink)+rect(x-5,y,10,34,Cu)).join('');
    s=chip(22);
    if(!i) s+=rect(18,56,184,50,Si);
    if(i===1) s+=line('M18 58V106H202V58','#9bb2b6',1)+many(3,j=>line('M'+(60+j*50)+' 93v-26m-4 4l4 -4 4 4',Mint));
    if(i===2) s+=chip(74)+spots.map(x=>rect(x-12,55,24,4,Ink)+rect(x-12,71,24,4,Ink)+dot(x,65,7,Gold)).join('');
    break;
  }
  case 'test':
    if(!i) s=rect(21,83,178,23,Si)+rect(30,14,160,17,Mint)+many(5,j=>rect(37+j*33,78,15,5,Cu)+line('M'+(56+j*33)+' 31v25l-12 22',Ink,2.6));
    if(i===1) s=dot(110,62,56,Si)+many(21,j=>{let n=j+(j<3?1:j<18?2:3),x=68+n%5*18,y=20+Math.floor(n/5)*18;return rect(x,y,14,14,White,1)+([5,13].includes(j)?line('M'+(x+3)+' '+(y+3)+'l8 8m0 -8l-8 8',Red):'')});
    if(i===2) s=rect(22,84,176,23,Ink)+rect(37,33,146,31,Si)+rect(37,64,146,8,Mint)+many(6,j=>dot(50+24*j,78,6,Cu))+down(110,7,20,Mint);
    break;
  case 'infra':
    s=rect(22,28,48,57,Ink,6)+rect(26,49,40,32,Ox,3)+line('M70 53H179V76M110 53V76',Si,6);
    if(!i) s+=line('M70 53H135l-7 -6m7 6l-7 6',Mint,3);
    if(i) s+=[110,179].map(x=>rect(x-22,73,44,25,Mint,3)+wafer(x,85,15,5,White)).join('');
    if(i===2) s+=line('M179 99V112H46M110 99V112M53 106l-7 6 7 6',Cu,4);
    break;
  }
  return s;
}
function figure(id,i){
  return '<svg viewBox="0 0 220 124" role="img" aria-label="'+topics[id].stages[i][1]+'">'+drawing(id,i)+'</svg>';
}

const ids=Object.keys(topics);
const num=id=>String(ids.indexOf(id)+1).padStart(2,'0');
const link=id=>'<a href="#t-'+id+'">'+topics[id].name+' ↗</a>';
function cmpCases(){
  const start=rect(15,48,190,48,Ox)+rect(15,96,190,15,Si);
  const dip=start+'<path d="M50 48Q110 81 170 48V85H50Z" fill="'+Cu+'"/><path d="M50 48Q110 81 170 48Z" fill="#eff6f6"/>'+down(110,24,35,Red);
  const loss=start+rect(45,48,130,14,'#eff6f6')+many(6,j=>rect(49+j*22,62,12,23,Cu))+down(110,24,32,Red);
  return '<div class="pg-compare">'+[dip,loss].map((g,i)=>'<figure><div class="pg-art"><svg viewBox="0 0 220 124" aria-hidden="true">'+g+'<path d="M15 48H205" stroke="'+Ink+'" stroke-dasharray="4 4" fill="none"/></svg></div><figcaption>'+(i?'에로전 · 절연막까지 함께 낮아짐':'디싱 · 구리선 가운데가 파임')+'</figcaption></figure>').join('')+'</div>';
}
const paths=[
  ['구리 배선 만들기','두 구리선을 어떻게 분리할까?',[
    ['photo',2,'자리 표시','보라색 감광막에 창 두 개를 엽니다. 아래의 하늘색 절연막에는 아직 홈이 없습니다. 절연막은 나중에 두 구리선 사이로 전류가 흐르지 않게 합니다.'],
    ['etch',2,'홈 파기','두 창 아래의 절연막을 깎고 감광막을 벗깁니다. 다음 막을 입히기 전에는 잔여물을 세정합니다.'],
    ['dep',1,'벽면 코팅','구리가 절연막으로 퍼지는 것을 막는 막과 도금을 위한 얇은 구리 씨앗막을 만듭니다.'],
    ['dep',2,'구리 채우기','구리가 두 홈을 채웠지만 위쪽은 한 덩어리입니다. 이 상태로 두면 두 선이 서로 통합니다.'],
    ['cmp',2,'배선 분리','위쪽의 여분을 갈아내면 홈 속에 구리선 두 개가 따로 남습니다. 세정한 뒤 잔여물과 높이 차이를 확인합니다.']
  ]],
  ['도핑 영역 만들기','실리콘의 어느 부분에 이온을 넣을까?',[
    ['imp',0,'영역 선택','트랜지스터의 소스나 드레인처럼 전기적 특성을 바꿀 곳을 정합니다. 나머지 부분은 마스크로 가립니다.'],
    ['imp',1,'이온주입','전하를 띤 원자가 열린 곳에 들어갑니다. 주입하는 양과 깊이를 따로 관리합니다.'],
    ['diff',0,'결정 확대','실리콘 내부를 원자 단위로 확대한 그림입니다. 주황색 도핑 원자 일부는 아직 정상 결정 자리에서 벗어나 있습니다.'],
    ['diff',2,'활성화','열처리를 거쳐 일부 도핑 원자가 결정 자리를 차지합니다. 이 영역의 전기적 특성이 목표와 맞는지 측정합니다.']
  ]],
  ['칩 쌓기','칩 안과 칩 사이에 각각 어떤 연결이 필요할까?',[
    ['hbm',0,'내부 전극','실리콘에 깊은 구멍을 파고 구리로 채웁니다. 여기서는 아직 아래쪽이 막혀 있습니다.'],
    ['hbm',1,'뒷면 가공','실리콘 뒷면을 얇게 가공해 전극 끝을 드러냅니다.'],
    ['hbm',2,'접합','금색의 마이크로범프가 두 칩의 전극을 잇습니다. 전극이 멀쩡해도 접합부가 끊기면 신호가 전달되지 않습니다.']
  ]]
];
const legends={
  photo:[[Pr,'감광막'],[Ox,'절연막'],[Si,'아래층']],
  etch:[[Pr,'감광막'],[Ox,'절연막'],[Si,'아래층']],
  dep:[[Cu,'구리'],[Ink,'배리어·라이너'],[Ox,'절연막']],
  cmp:[[Cu,'구리'],[Ox,'절연막'],[Mint,'슬러리 입자']],
  clean:[[Red,'오염 입자'],[Cu,'구리'],[Ox,'절연막']],
  imp:[[Pr,'마스크'],[Si,'실리콘'],[Gold,'주입 원자']],
  diff:[[Si,'실리콘 원자'],[Cu,'도핑 원자']],
  metro:[[Si,'배선 무늬'],[Cu,'비교할 부분']],
  pkg:[[Si,'칩'],[Cu,'금속 연결'],[Mint,'기판']],
  hbm:[[Si,'실리콘'],[Cu,'관통 전극'],[Gold,'범프']],
  test:[[Si,'시험 대상'],[Cu,'접점'],[Red,'시험 실패']],
  infra:[[Si,'공급 배관'],[Mint,'사용 장비'],[Cu,'회수 배관']]
};
function legend(id){
  return '<div class="pg-legend">'+(legends[id]||[]).map(([c,t])=>'<span><i style="background:'+c+'"></i>'+t+'</span>').join('')+'</div>';
}
function journey(p,i){
  const [name,ask,steps]=paths[p], [id,j,,desc]=steps[i];
  return '<div class="pg-modes" role="group" aria-label="학습 사례">'+paths.map(([title],k)=>'<button type="button" data-story="'+k+'" aria-pressed="'+(p===k)+'">'+title+'</button>').join('')+'</div>'+
    '<div class="pg-scene"><div class="pg-art">'+figure(id,j)+legend(id)+'</div>'+
    '<div aria-live="polite"><span class="pg-k">'+name+'　'+(i+1)+' / '+steps.length+'</span><h3>'+ask+'</h3><p>'+desc+'</p>'+link(id)+'</div></div>'+
    '<div class="pg-modes pg-steps" role="group" aria-label="그림 단계">'+steps.map((s,k)=>'<button type="button" data-step="'+k+'" aria-pressed="'+(i===k)+'">'+(k+1)+'  '+s[2]+'</button>').join('')+'</div>';
}
function index(){
  const groups=[['바탕과 무늬','웨이퍼를 준비하고 가공할 위치를 정합니다.'],['막과 배선','막을 쌓고 다듬고 씻는 작업은 여러 층에서 반복됩니다.'],['소자와 측정','전기적 성질을 조절합니다. 계측과 검사는 제조 중 수시로 합니다.'],['조립과 시험','조립 전에도 시험합니다. 적층은 제품에 따라 선택합니다.'],['공장 전체','공기와 물 등은 공정 전반에 필요합니다.']];
  const cuts=[0,3,6,9,12,13];
  return '<section class="pg pg-index"><h2 class="sec-t">공정 백과</h2><p>그림 아래의 단계를 눌러 변화를 비교하세요. 공정별로 <b>입문 → 실무 → 심화</b> 순으로 읽을 수 있습니다.</p>'+
   '<div class="pg-lab" data-path="0">'+journey(0,0)+'</div><div class="pg-sub">공정별 찾아보기 <small>번호는 학습 순서입니다. 실제 제조에서는 여러 공정을 반복합니다.</small></div>'+
   groups.map(([n,d],k)=>'<div class="pg-group"><div><b>'+n+'</b><small>'+d+'</small></div>'+ids.slice(cuts[k],cuts[k+1]).map(id=>'<a href="#t-'+id+'"><span class="pg-k">'+num(id)+'</span> <strong>'+topics[id].name+'</strong><small>'+topics[id].ask+'</small></a>').join('')+'</div>').join('')+'</section>';
}
function lesson(id){
  const t=topics[id];
  const section=(level,title,body)=>'<section class="pg-part tsec"><h3><span class="pg-k">'+level+'</span>'+title+'</h3>'+body+'</section>';
  return '<article class="pg pg-lesson">'+
    section('입문',t.ask,'<p>'+t.lead+'</p>'+legend(id)+'<div class="pg-figs">'+t.stages.map(([a,b],i)=>'<figure><div class="pg-art">'+figure(id,i)+'</div><figcaption><b><span class="pg-k">0'+(i+1)+'</span>'+a+'</b>'+b+'</figcaption></figure>').join('')+'</div><small>이해를 돕기 위해 일부 층과 단계를 생략한 개념도입니다. 크기와 개수는 실제 제품과 다릅니다.</small>')+
    section('실무',t.caseTitle,'<p>'+t.check+'</p>'+(id==='cmp'?cmpCases():'')+'<small>원인 확인을 연습하는 가상 사례입니다. 실제 판단에는 해당 제품의 측정 데이터와 판정 기준이 필요합니다.</small>')+
    section('심화','한 걸음 더','<p>'+t.detail+'</p>')+
    '<div class="pg-quiz" data-quiz="'+id+'"><span class="pg-k">이해 확인</span><h4>'+t.quiz+'</h4><div>'+t.options.map((o,k)=>'<button type="button" aria-pressed="false" data-pick="'+k+'">'+o+'</button>').join('')+'</div><p role="status"></p></div>'+
    '<div class="pg-links"><b>연결 공정</b>'+t.related.map(link).join('')+'</div><div class="pg-links"><b>원리 참고 자료</b>'+t.sources.map(k=>'<a href="'+refs[k][1]+'" target="_blank" rel="noopener noreferrer">'+refs[k][0]+' ↗</a>').join('')+'</div></article>';
}
document.addEventListener('click',function(e){
  const b=e.target.closest('.pg button');
  if(!b) return;
  const lab=b.closest('.pg-lab'), q=b.closest('[data-quiz]');
  if(lab){
    const p=Number(b.dataset.story??lab.dataset.path), i=Number(b.dataset.step||0);
    lab.dataset.path=p;
    lab.innerHTML=journey(p,i);
    lab.querySelector((b.hasAttribute('data-step')?'[data-step]':'[data-story]')+'[aria-pressed="true"]').focus({preventScroll:true});
  }
  if(q){
    const t=topics[q.dataset.quiz], ok=Number(b.dataset.pick)===t.answer;
    q.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    q.dataset.ok=String(ok);
    q.querySelector('[role=status]').textContent=(ok?'정답입니다. ':'다시 살펴보세요. ')+t.reason;
  }
});
window.ProcessGuide={index,lesson,topics,ids};
})();
