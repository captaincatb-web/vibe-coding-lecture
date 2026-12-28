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
    "Case Western Reserve대 · 구리 다마신 공정 (2017, 원리)",
    "https://engineering.case.edu/sites/default/files/akolkar_reference_module_interfacechemelectrochem_2018.pdf#page=1"
  ],
  "etch": [
    "MicroChemicals · 결정 방향에 따른 식각 (2012, 원리)",
    "https://www.seas.upenn.edu/~nanosop/documents/silicon_etching.pdf#page=2"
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
    "조지아공대 · 이온주입과 활성화",
    "https://alan.ece.gatech.edu/ECE6450/Lectures/ECE6450L5-Ion%20Implantation.pdf#page=2"
  ],
  "cmp": [
    "MIT · 구리 CMP와 공정 제어 (1999, 원리)",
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
'현상 직후 그림에서 창 바닥에 보이는 것은?',['가공할 막','실리콘 바닥'],0,'사진처럼 무늬를 옮겼습니다. 다음 식각 단계에서 아래 막에 홈을 냅니다.',['etch','metro'],['loop','photo','met']);
topic('etch','식각','감광막에 낸 창을 따라 어떻게 홈을 팔까?',
'감광막으로 가린 부분을 보호하면서 창 아래에 드러난 재료를 제거합니다. 목표는 정해 둔 깊이와 모양을 얻으면서 아래층을 보존하는 것입니다.',
[['보호막의 창','보라색 감광막 사이로 식각할 절연막이 드러나 있습니다.'],['홈 가공','가스에 에너지를 주면 전하를 띤 입자와 반응성이 큰 입자가 생깁니다. 이 플라즈마를 이용해 창 아래의 절연막을 깎습니다.'],['보호막 제거','남은 감광막과 잔여물을 걷어 내면 절연막에 배선이 들어갈 홈이 남습니다.']],
'좁은 홈만 바닥이 덜 깎였다','현상 직후의 창 폭과 식각 뒤 단면을 먼저 비교합니다. 입구는 정상인데 깊이 차이가 난다면 좁은 곳에 반응물이 도달하고 부산물이 빠져나가는 조건을 살핍니다.',
'선택비는 두 재료의 식각 속도 비율입니다. 방향성은 옆과 아래 중 어느 방향으로 더 깎이는지를 뜻합니다. 습식도 수산화칼륨(KOH)으로 단결정 실리콘을 깎을 때는 결정 방향에 따라 속도가 달라집니다.',
'아래 막까지 손상될 때 확인할 두 가지는?',['입구의 선폭과 홈의 폭만','막 간 선택비와 식각 종료 시점'],1,'목표막을 다 걷어 낸 뒤에는 아래 막이 노출됩니다. 노출된 시간과 그 막이 깎이는 속도가 모두 중요합니다.',['photo','clean','dep'],['loop','etch','cu']);
topic('dep','증착·배선','구리선을 만들 때 왜 홈부터 팔까?',
'증착은 표면에 얇은 막을 더하는 일입니다. 배선은 전기가 흐를 길을 만드는 일입니다. 구리 다마신 공정에서는 절연막에 홈을 먼저 파고, 그 안을 구리로 채운 뒤 위에 남은 구리를 걷어 냅니다.',
[['홈 벽을 감싸기','구리가 절연막으로 퍼지는 것을 막는 배리어와 접착 등을 돕는 라이너를 적용합니다. 진한 선은 이 얇은 층들을 묶어 표시합니다.'],['구리 씨앗막 형성','전기도금할 때 전류가 흐르도록 끊김 없이 얇은 구리막을 입힙니다. 이 막을 시드라고 합니다.'],['전기도금으로 채우기','전류를 흘려 구리를 자라게 합니다. 두 홈 위를 잇는 여분의 구리는 다음 CMP에서 제거합니다.']],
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
[['영역 선택','이온이 들어가면 안 되는 곳을 충분히 두꺼운 보호막으로 가립니다. 그림은 한 영역만 확대한 모습입니다.'],['이온 가속','전하를 띤 원자, 즉 이온을 전기장으로 가속합니다. 열린 영역에 이온이 들어갑니다.'],['깊이별 분포','이온은 모두 같은 깊이에서 멈추지 않습니다. 주입으로 생긴 결정 손상은 뒤의 열처리로 줄입니다.']],
'주입량은 같은데 도핑 깊이가 다르다','면적당 넣은 이온 수를 나타내는 주입량과 이온 한 개가 가진 에너지를 따로 확인합니다. 같은 원소라도 에너지, 표면막 두께, 입사 방향이 다르면 깊이 분포가 달라질 수 있습니다.',
'주입 직후의 원자 수와 전류를 흐르게 하는 데 기여하는 원자 수는 다를 수 있습니다. 열처리 뒤 전기 특성까지 확인해야 합니다.',
'같은 종류의 이온을 더 깊게 넣으려면 우선 무엇을 볼까요?',['주입 에너지','주입한 총개수만'],0,'같은 막과 입사 조건에서는 에너지가 커지면 대체로 평균 주입 깊이가 증가합니다.',['diff','photo'],['ion','tr','loop']);
topic('diff','확산·열처리','이온을 넣고 왜 다시 열을 가할까?',
'이온이 들어오면 가지런하던 실리콘 결정에 손상이 생깁니다. 주입 후 열처리로 손상을 줄이고 도핑 원자가 전기적으로 제 역할을 하게 합니다. 이렇게 도핑 원자가 전기적으로 기여하게 되는 것을 활성화라고 합니다.',
[['주입 직후','점의 배열이 흐트러지고 일부 도핑 원자는 정상적인 결정 자리에서 벗어나 있습니다.'],['열처리','원자가 이동할 수 있게 됩니다. 결정 손상이 회복되면서 일부 도핑 원자가 실리콘 자리를 차지합니다.'],['열처리 후','전기적으로 기여하는 원자가 늘어납니다. 이때 도핑 분포가 원래보다 퍼질 수도 있습니다.']],
'열처리 뒤 저항은 낮아졌지만 접합이 깊어졌다','얇은 막의 전기 저항 특성을 나타내는 면저항과 깊이별 도핑 분포를 나눠 봅니다. 목표 온도뿐 아니라 가열·유지·냉각에 걸린 시간도 비교합니다.',
'활성화는 원자가 전기적으로 기여하는 변화이고 확산은 위치가 퍼지는 현상입니다. 빠르게 가열하고 식히는 방식은 활성화를 얻으면서 불필요한 확산을 줄이려는 선택입니다.',
'면저항만 같으면 깊이 분포도 같을까요?',['같다','깊이를 따로 확인해야 한다'],1,'서로 다른 깊이 분포에서도 층 전체의 전도 특성이 비슷하게 나올 수 있습니다.',['imp','metro'],['ion','loop']);
topic('metro','계측·검사','선폭이 맞아도 불량이 생기는 이유는?',
'계측은 폭·두께·위치처럼 정해 둔 값을 숫자로 재는 일입니다. 검사는 무늬가 끊기거나 붙은 곳, 이물질 등 이상을 찾습니다. 아래 그림은 위에서 본 배선입니다.',
[['선폭 측정','두 가장자리 사이의 거리를 잽니다. 측정 위치와 기준을 맞춰야 결과를 비교할 수 있습니다.'],['층간 정렬 측정','아래층 기준과 지금 만든 무늬의 중심이 얼마나 어긋났는지 잽니다. 이를 오버레이라고 합니다.'],['결함 검사','기준 무늬와 비교해 두 선 사이가 붙은 곳을 찾습니다. 전기적 영향은 별도 시험으로 확인합니다.']],
'평균 선폭은 정상인데 특정 구역에서만 합선이 발생했다','평균을 내기 전의 위치별 데이터와 결함 지도를 겹칩니다. 반복되는 좌표가 있는지 보고, 해당 지점의 확대 영상과 전기 시험 결과를 대조합니다.',
'모든 곳을 재기 어려워 일부 지점을 뽑아 측정합니다. 측정하지 않은 곳의 국부 결함은 평균에 반영되지 않습니다. 같은 위치를 다시 쟀을 때의 흔들림도 확인합니다.',
'폭은 같지만 두 층의 중심이 어긋났습니다. 볼 지표는?',['오버레이','막 두께'],0,'폭은 한 무늬의 치수이고 오버레이는 서로 다른 층의 상대 위치입니다.',['photo','test'],['met','loop']);
topic('pkg','패키징','작은 칩을 어떻게 기판에 연결할까?',
'웨이퍼에서 잘라 낸 칩 한 조각을 다이라고 합니다. 패키지는 다이의 작은 전기 접점을 바깥으로 연결하고 칩을 보호합니다. 여기서는 가는 금속선을 쓰는 와이어 본딩 방식을 봅니다.',
[['다이 부착','잘라 낸 다이를 패키지 기판에 고정합니다. 그림에서 파란 부분은 칩, 초록 부분은 기판입니다.'],['전기 연결','칩 윗면의 단자와 기판 단자를 가는 금속선으로 잇습니다. 기판 배선이 신호를 바깥 단자로 보냅니다.'],['보호와 외부 단자','수지로 칩과 금속선을 보호하고 기판 아래에 납땜용 볼을 붙입니다. 그림은 내부가 보이도록 그렸습니다.']],
'조립 전에는 통과한 칩이 조립 후 신호를 내지 않는다','먼저 검사 소켓 접촉을 확인합니다. 문제가 같은 단자에 반복되면 칩 패드, 와이어 접합부, 기판 배선과 외부 단자 순으로 끊어진 곳을 좁혀 봅니다.',
'플립칩은 칩을 뒤집어 접합용 돌기인 범프로 기판에 연결합니다. 가는 금속선이 그리는 고리가 없어지고 칩 면 안쪽에도 접점을 배치할 수 있습니다.',
'와이어 본딩에서 칩과 기판 사이로 신호를 보내는 것은?',['보호용 수지','가는 금속선'],1,'수지는 보호재이고 가는 금속선이 전기 신호를 전달합니다.',['test','hbm'],['pkg','hb']);
topic('hbm','범핑·TSV·HBM','칩 안과 칩 사이를 잇는 전극은 어떻게 다를까?',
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
  ['구리 배선 만들기',[
    ['photo',2,'자리 표시','보라색 감광막에 창을 두 개 엽니다. 창 아래에 보이는 하늘색 절연막은 아직 평평합니다. 여기에 구리선이 들어갈 홈을 팔 겁니다.'],
    ['etch',2,'홈 파기','두 창 아래의 절연막을 깎고 감광막을 벗깁니다. 다음 막을 입히기 전에는 잔여물을 세정합니다.'],
    ['dep',1,'벽면 코팅','구리가 절연막으로 퍼지지 않도록 홈의 벽과 바닥에 차단막을 입힙니다. 그 위에 도금 전류가 흐를 얇은 구리 씨앗막을 만듭니다.'],
    ['dep',2,'구리 채우기','구리가 두 홈을 채웠지만 위쪽은 한 덩어리입니다. 이 상태로 두면 두 선이 서로 통합니다.'],
    ['cmp',2,'배선 분리','표면을 덮은 구리와 전도성 차단막을 갈아내면 홈 안에 두 구리선이 따로 남습니다. 세정한 뒤 잔여물과 높이 차이를 확인합니다.']
  ]],
  ['도핑 영역 만들기',[
    ['imp',0,'영역 선택','트랜지스터의 소스나 드레인처럼 전기적 특성을 바꿀 곳을 정합니다. 나머지 부분은 마스크로 가립니다.'],
    ['imp',1,'이온주입','이온이 열린 곳으로 들어갑니다. 같은 원소와 입사 조건에서 이온의 에너지를 높이면 대체로 더 깊이 들어갑니다.'],
    ['diff',0,'결정 확대','실리콘 내부를 원자 단위로 확대한 그림입니다. 주황색 도핑 원자 일부는 아직 정상 결정 자리에서 벗어나 있습니다.'],
    ['diff',2,'활성화','열처리를 거쳐 일부 도핑 원자가 결정 자리를 차지합니다. 이 영역의 전기적 특성이 목표와 맞는지 측정합니다.']
  ]],
  ['칩 쌓기',[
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
// 같은 단면을 뒤쪽으로 연장해 그린 사투영도. 좌표 단위는 실제 치수가 아니다.
function model(p,i) {
  const desc=paths[p][1][i][3];
  const colors={
    si:['#acccdf','#739bb6','#466682'], ox:['#d2f2fb','#a2dae9','#64a3bf'],
    resist:['#c7acf2','#a68bdc','#7655a8'], cu:['#ffbe82','#ee8d4c','#bf592b'],
    barrier:['#395775','#1b344c','#152c3c'], gold:['#ffde88','#f9bf51','#d18832']
  };
  const point=(x,y,z=0)=>[+(54+x+z*.69).toFixed(2),+(104+y+.087*x-.49*z).toFixed(2)];
  const pt=(...v)=>point(...v).join(',');
  let g='';
  function face(a,fill){
    g+='<polygon points="'+a.map(v=>pt(...v)).join(' ')+'" fill="'+fill+'" stroke="'+fill+'" stroke-width=".5" stroke-linejoin="round"/>';
  }
  function layer(x,y,w,h,key,z=0,d=105){
    const [top,front,side]=colors[key],r=x+w,b=y+h,t=z+d;
    face([[x,y,z],[x,y,t],[r,y,t],[r,y,z]],top);
    face([[r,y,z],[r,y,t],[r,b,t],[r,b,z]],side);
    face([[x,y,z],[r,y,z],[r,b,z],[x,b,z]],front);
  }
  function pin(x,y,txt,dx,dy){
    const [a,b]=point(x,y), tx=a+dx,ty=b+dy;
    g+=line('M'+a+' '+b+'L'+tx+' '+(ty-10),'#edfaff',1.3)+dot(a,b,3,Ink)+dot(a,b,1.4,White)+
      '<text x="'+tx+'" y="'+(ty+6)+'" fill="#f5fcff" text-anchor="middle" font-size="14" font-weight="600">'+txt+'</text>';
  }
  function post(x,y,h,key,r=8){
    const [a,b]=point(x,y),c=colors[key];
    g+=wafer(a,b+h,r,r*.45,c[1])+rect(a-r,b,r*2,h,c[1])+rect(a-r+2,b,3,h,c[0])+wafer(a,b,r,r*.45,c[0]);
  }
  if(p===0){
    layer(0,52,274,22,'si');
    layer(0,37,274,15,'ox');
    if(i===0) layer(0,0,274,37,'ox');
    for(const [x,w] of [[0,47],[91,88],[223,51]]){
      if(i===0) layer(x,-19,w,19,'resist');
      else layer(x,0,w,37,'ox');
    }
    if(i===2){
      for(const x of [179,47]){
        layer(x,34,44,3,'barrier');
        layer(x,0,3,34,'barrier');
        layer(x+3,31,38,3,'cu'); layer(x+3,0,3,31,'cu');
        face([[x+38,0],[x+41,0],[x+41,34],[x+38,34]],colors.cu[1]);
        face([[x+44,0],[x+44,0,105],[x+44,37,105],[x+44,37]],colors.ox[1]);
        face([[x+41,0],[x+44,0],[x+44,34],[x+41,34]],colors.barrier[1]);
      }
      for(const [x,w] of [[0,50],[88,94],[220,54]]) layer(x,-3,w,3,'barrier');
      for(const [x,w] of [[0,53],[85,100],[217,57]]) layer(x,-6,w,3,'cu');
    }
    // 절연막과 맞닿는 구리 옆면은 밖에서 보이지 않는다.
    if(i>=3){
      layer(0,0,274,52,'ox');
      for(const x of [47,179]){
        face([[x,0],[x,0,105],[x+44,0,105],[x+44,0]],colors.barrier[0]);
        face([[x,0],[x+44,0],[x+44,37],[x,37]],colors.barrier[1]);
        face([[x+3,0],[x+3,0,105],[x+41,0,105],[x+41,0]],colors.cu[0]);
        face([[x+3,0],[x+41,0],[x+41,34],[x+3,34]],colors.cu[1]);
      }
      if(i===3) {
        for(const [x,w] of [[0,50],[88,94],[220,54]]) face([[x,-3],[x+w,-3],[x+w,0],[x,0]],colors.barrier[1]);
        for(const x of [50,182]) face([[x,-3],[x+38,-3],[x+38,0],[x,0]],colors.cu[1]);
        layer(0,-18,274,15,'cu');
      }
    }
    if(i<3) pin(69,i===0?0:32,['열린 창','홈','씨앗막'][i],-20,108-(i===0?0:32));
    else pin(69,18,'구리',-22,90);
    pin(i===3?136:142,i===3?-10:24,i===3?'이어진 구리층':'절연막',28,i===3?118:84);
  } else if(p===1){
    if(i<2){
      layer(0,0,274,74,'si');
      layer(0,-17,80,17,'resist'); layer(194,-17,80,17,'resist');
      if(i) {
        for(const x of [94,117,140,163,186]){
          const [a,b]=point(x,0,48);
          g+=down(a,b-55,42,Gold);
        }
        for(let k=0;k<22;k++) g+=dot(...point(86+k*31%103,10+k*13%26),3.6,Gold);
      }
      pin(42,-10,'마스크',-10,117); pin(145,48,i?'주입한 영역':'실리콘',30,59);
    } else {
      const grid=(a,b)=>[83+36*a,40+31*b];
      for(let a=0;a<8;a++)for(let b=0;b<5;b++){
        const [x,y]=grid(a,b);
        if(a<7) g+=line('M'+x+' '+y+'h36','#41717a',1.5);
        if(b<4) g+=line('M'+x+' '+y+'v31','#41717a',1.5);
      }
      for(let a=0;a<8;a++)for(let b=0;b<5;b++){
        const [x,y]=grid(a,b),dop=[10,18,21,28].includes(a*5+b);
        if(dop&&i===2) g+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="none" stroke="#a1c1d2" stroke-dasharray="3 3"/>';
        g+=dot(x+(dop&&i===2?14:0),y+(dop&&i===2?12:0),8,dop?Cu:Si);
      }
      g+='<text x="210" y="210" text-anchor="middle" fill="white" font-size="15">결정 격자 확대 · '+(i===2?'주입 직후':'열처리 후')+'</text>';
    }
  } else {
    const die=(y,h)=>{
      layer(0,y,274,h,'si');
      for(const x of [38,137,236]) post(x,y,h,'cu');
    };
    if(i===0) layer(0,36,274,36,'si');
    if(i===1){
      g+='<path d="M'+pt(0,36)+'L'+pt(0,72)+'L'+pt(274,72)+'L'+pt(274,36)+'" fill="none" stroke="#9dc6cd" stroke-dasharray="5 5"/>';
      for(const x of [38,137,236]) g+=line('M'+pt(x,68)+'v-24m-5 5l5 -5 5 5','#92ead5',2);
    }
    if(i===2){
      die(43,34);
      for(const x of [38,137,236]) post(x,24,19,'gold',10);
    }
    die(i===2?-10:0,i===2?34:36);
    pin(38,15,'TSV',-19,92);
    pin(i===2?137:192,i===2?34:28,i===2?'마이크로범프':i?'뒷면 가공':'실리콘',30,i===2?73:79);
  }
  return '<svg viewBox="0 0 450 250" role="img" aria-label="'+desc+'"><defs><pattern id="pg-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#ddf7ef" opacity=".17"/></pattern></defs><rect width="450" height="250" fill="url(#pg-dots)"/>'+g+'</svg>';
}
// 교육용으로 구성한 관찰값과 대조군. 양산 기준이나 특정 업체의 실측값이 아니다.
const cases={
  wafer:['같은 위치에서 반복될까?', '서로 다른 웨이퍼의 입고 검사에서는 이상이 없었습니다. 같은 노광 장비에 올리자 장비 기준으로 같은 자리에서만 높이가 달라집니다.', '여러 웨이퍼에서 위치가 고정된다면 척의 접촉면과 높이 측정 계통부터 비교합니다. 웨이퍼를 따라 위치가 바뀌면 뒷면 오염과 휨도 후보입니다.'],
  photo:['두 선이 얼마나 겹칠까?', '위아래 선의 폭은 모두 40 nm입니다. 한쪽이 폭 방향으로 6 nm 밀렸습니다. 선이 서로 평행할 때 겹치는 폭을 구해 보세요.', '40 − 6 = 34 nm입니다. 선폭 자체는 그대로여도 겹치는 폭은 6 ÷ 40 × 100 = 15% 줄었습니다. 전기적 합격 여부는 접점 설계와 허용 기준으로 판단합니다.'],
  etch:['식각 시간을 더 늘려도 될까?', '넓은 홈은 아래 막이 드러났고 좁은 홈에만 목표막이 20 nm 남았습니다. 목표막과 아래 막의 식각 속도를 각각 분당 100 nm, 10 nm로 가정합니다.', '선택비는 100 ÷ 10 = 10입니다. 같은 속도가 유지된다면 20 ÷ 100 = 0.2분 동안 아래 막도 10 × 0.2 = 2 nm 깎입니다. 실제로는 좁은 홈의 식각 속도를 따로 재야 합니다.'],
  dep:['홈의 입구와 바닥이 똑같이 덮였을까?', '전기도금 전에 평평한 윗면의 구리 씨앗막은 20 nm, 홈 바닥은 8 nm로 측정됐습니다. 바닥 두께가 윗면의 몇 퍼센트인지 구해 보세요.', '8 ÷ 20 × 100 = 40%입니다. 이 값은 두 위치의 두께 비율입니다. 중간 벽면에서 막이 끊겼는지는 단면을 더 확인해야 합니다.'],
  cmp:['구리 손실이 저항에 미치는 영향은?', '같은 길이와 폭을 가진 직사각형 구리선의 두께가 100 nm에서 80 nm로 균일하게 줄었다고 가정합니다. 재료의 비저항은 같습니다.', '저항은 단면적에 반비례하므로 100 ÷ 80 = 1.25배, 즉 25% 증가합니다. 실제 디싱은 두께가 고르지 않아 가장 깊은 곳 한 점만으로 전체 단면적을 계산할 수 없습니다.'],
  clean:['입자 제거율이 높으면 성공일까?', '같은 면적에서 같은 크기 기준으로 센 입자가 세정 전 200개, 세정 후 10개입니다. 그런데 금속막 두께도 줄었습니다.', '입자 수는 (200 − 10) ÷ 200 × 100 = 95% 감소했습니다. 보호해야 할 금속의 손실과 허용 기준을 비교한 뒤 세정 조건을 판단합니다.'],
  imp:['원자 수가 같으면 깊이도 같을까?', '같은 면적의 두 시료에 같은 종류의 이온을 같은 양만큼 넣었습니다. 두 번째 시료의 농도 분포가 더 깊은 곳에서 정점을 보입니다.', '원자 총량이 같아도 분포는 달라집니다. 가속 에너지와 입사각을 비교하고, 주입 전 표면에 있던 막의 두께와 두 시료의 열처리 이력도 대조합니다.'],
  diff:['같은 최고 온도인데 왜 결과가 다를까?', '두 웨이퍼의 최고 온도는 같습니다. 첫 번째는 바로 식혔고 두 번째는 그 온도를 더 오래 유지했습니다.', '높은 온도에 머문 시간이 다릅니다. 온도 이력 전체와 열처리 전후의 면저항, 깊이별 농도 분포를 비교해야 활성화와 확산의 영향을 구분할 수 있습니다.'],
  metro:['평균이 같으면 분포도 같을까?', '다섯 지점의 선폭이 A에서는 모두 40 nm, B에서는 36, 38, 40, 42, 44 nm입니다. 평균만 보면 어느 쪽이 더 고른지 알 수 있을까요?', '두 평균 모두 200 ÷ 5 = 40 nm입니다. 최댓값과 최솟값의 차이는 A가 0 nm, B가 44 − 36 = 8 nm입니다. 분포와 측정 위치를 함께 봅니다.'],
  pkg:['문제가 칩을 따라갈까, 소켓에 남을까?', '패키지 A는 소켓 1에서 실패하고 소켓 2에서는 통과했습니다. 정상 대조품 B도 소켓 1에서만 실패합니다.', '두 제품이 같은 자리에서 실패했으므로 우선 소켓 1의 접촉 상태와 연결 경로를 확인합니다. 이 기록만으로 와이어가 끊어졌다고 판단하기 어렵습니다.'],
  hbm:['적층 직전과 직후, 어디서 달라졌을까?', '적층 전에는 접근 가능한 각 칩의 전극이 도통 시험을 통과했습니다. 적층 후 위아래 칩을 지나는 한 경로에서만 신호가 끊깁니다.', '적층하면서 추가된 접합부의 정렬과 접촉 상태를 우선 확인합니다. 적층 중 전극 손상이나 시험 접촉 문제도 가능하므로 위치를 바꾼 검사와 단면 관찰로 확인합니다.'],
  test:['어느 검사 자리부터 확인할까?', '검사 자리 A는 100개 중 5개, B는 20개 중 2개가 실패했습니다. 실패한 개수와 비율을 각각 비교해 보세요.', 'A는 5 ÷ 100 = 5%, B는 2 ÷ 20 = 10%입니다. B의 관측 실패율이 높지만 표본이 작습니다. 같은 대조품을 두 자리에서 시험해 원인을 좁힙니다.'],
  infra:['공급 계통 문제와 개별 장비 문제를 어떻게 가를까?', '세정기 A와 B는 같은 초순수 분기 배관을 쓰고 C는 다른 분기를 씁니다. 같은 시간에 A와 B에서만 얼룩이 관찰됐습니다.', 'A와 B가 공유하는 지점 전후의 수질 기록부터 비교합니다. 두 장비가 같은 약액이나 건조 조건도 공유하는지 확인해야 초순수 문제로 단정하는 오류를 줄일 수 있습니다.']
};
function exercise(id){
  const [title,question,reason]=cases[id];
  return '<div class="pg-example"><b>'+title+'</b><p>'+question+'</p><details><summary>판단 과정 보기</summary><p>'+reason+'</p></details></div>';
}
const caseIds=['copper','doping','stack'];
const views={all:'전체',process:'공정 백과',books:'교과서',labs:'실험',parts:'산업·품목'};
const viewKey=()=>new URLSearchParams(location.hash.split('?')[1]).get('view');
const menu=()=>'<nav class="pg-menu" aria-label="기술 백과 분야">'+Object.entries(views).map(([k,v])=>
  '<a href="#tech'+(k==='all'?'':'?view='+k)+'"'+((Object.keys(views).includes(viewKey())?viewKey():'all')===k?' aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav>';
const aliases={
  wafer:'웨이퍼 실리콘 잉곳 CZ 단결정 연마 휨',photo:'리소그래피 포토레지스트 photolithography CD EUV PR 감광액',
  etch:'etching 에칭 플라즈마 과식각 RIE 선택비',dep:'구리 다마신 배리어 시드 도금 PVD ALD CVD ECP 보이드 void',
  cmp:'연마 평탄화 dishing erosion 에로전 이로전 슬러리 합선',clean:'세척 초순수 파티클 잔사 오염',
  imp:'이온 주입 도핑 implantation 불순물',diff:'어닐링 annealing 활성화 열처리 도핑',metro:'검사 계측 CD overlay 오버레이 결함',
  pkg:'패키지 packaging 플립칩 본딩 몰딩',hbm:'적층 고대역폭 메모리 TSV DRAM HBM zHBM 하이브리드 본딩 마이크로범프 관통전극',
  test:'테스트 probe 수율 전기 검사 프로브',infra:'팹 공장 클린룸 초순수 유틸리티 UPW'
};
const norm=s=>s.toLowerCase().replace(/[\s·()\-]/g,'');
const terms=Object.fromEntries(ids.map(id=>{
  const t=topics[id];
  return [id,norm([t.name,t.ask,t.lead,t.stages.flat().join(' '),t.caseTitle,t.check,t.detail,...cases[id],aliases[id]].join(' '))];
}));
const recordKey='siliconLibrary:processQuiz:v1';
const done=new Set();
try {
  const saved=JSON.parse(localStorage.getItem(recordKey)||'[]');
  if(Array.isArray(saved)) saved.filter(id=>ids.includes(id)).forEach(id=>done.add(id));
} catch(e){ /* 저장소 사용이 제한되면 이번 방문 중에만 유지한다. */ }
const progress=()=>'<span class="pg-progress"><span title="이 브라우저에 저장됩니다">맞힌 문제 <b>'+done.size+' / '+ids.length+'</b></span><progress value="'+done.size+'" max="'+ids.length+'" aria-label="맞힌 공정 문제 수"></progress></span>';
const caseURL=(p,i,flat=false)=>'#tech?case='+caseIds[p]+'&step='+(i+1)+(flat?'&diagram=section':'');
function journey(p,i,flat){
  const steps=paths[p][1], [id,j,action,desc]=steps[i];
  const question=[
    ['두 구리선은 어디에 생길까?','감광막을 벗기면 무엇이 남을까?','왜 얇은 막부터 입힐까?','구리를 채웠는데 왜 합선될까?','두 선을 어떻게 분리할까?'],
    ['어디에 이온을 넣을까?','원자는 어느 깊이까지 들어갈까?','주입만으로 충분할까?','열을 가하면 무엇이 바뀔까?'],
    ['칩 안에 어떻게 전극을 만들까?','뒷면을 왜 얇게 만들까?','위아래 칩은 무엇으로 이을까?']
  ];
  return '<div class="pg-modes pg-stories" role="group" aria-label="학습 사례">'+paths.map(([title],k)=>'<button type="button" data-story="'+k+'" aria-pressed="'+(p===k)+'">'+title+'</button>').join('')+'</div>'+
    '<div class="pg-scene"><div class="pg-plate'+(flat?' flat':'')+'"><div class="pg-switch" role="group" aria-label="그림 방식">'+['입체','단면'].map((label,n)=>'<button type="button" data-projection="'+n+'" aria-pressed="'+(Number(flat)===n)+'">'+label+'</button>').join('')+'</div>'+
    (flat?figure(id,j):model(p,i))+'<small>개념도 · 실제 비율과 다릅니다</small></div>'+
    '<div class="pg-copy" aria-live="polite" aria-atomic="true"><span class="pg-k">'+(i+1)+' / '+steps.length+'　'+action+'</span><h3>'+question[p][i]+'</h3><p>'+desc+'</p>'+
    '<div class="pg-actions">'+link(id)+'<button type="button" data-advance>'+(i===steps.length-1?'처음부터 ↺':'다음 단계 →')+'</button></div></div></div>'+
    '<div class="pg-modes pg-steps" role="group" aria-label="그림 단계">'+steps.map((s,k)=>'<button type="button" data-step="'+k+'" aria-pressed="'+(i===k)+'"><span>'+(k+1)+'</span>'+s[2]+'</button>').join('')+'</div>';
}
function index(){
  const params=new URLSearchParams(location.hash.split('?')[1]);
  const p=Math.max(0,caseIds.indexOf(params.get('case')));
  const i=Math.max(0,Math.min(paths[p][1].length-1,(parseInt(params.get('step'),10)||1)-1));
  const flat=params.get('diagram')==='section';
  const groups=[['바탕과 무늬','회로를 그릴 판을 준비하고 가공할 자리를 정합니다.'],['막과 배선','막을 쌓고 다듬고 씻는 작업은 여러 층에서 반복됩니다.'],['소자와 측정','전기적 성질을 조절합니다. 계측과 검사는 제조 중 수시로 합니다.'],['조립과 시험','조립 전에도 시험합니다. 적층은 제품에 따라 선택합니다.'],['공장 전체','공기와 물 등은 공정 전반에 필요합니다.']];
  const cuts=[0,3,6,9,12,13];
  const story='<div class="pg-lab" data-path="'+p+'" data-stage="'+i+'" data-flat="'+Number(flat)+'">'+journey(p,i,flat)+'</div>';
  const catalog='<div class="pg-directory"><div class="pg-title-row"><h2 class="sec-t">공정 백과</h2>'+progress()+'</div>'+
    '<div class="pg-find"><label><span class="visually-hidden">공정명, 용어 또는 불량 증상 검색</span><input type="search" placeholder="공정 검색  예) 디싱, 합선, TSV" autocomplete="off"></label><button type="button" data-unread aria-pressed="false">남은 문제</button></div>'+
    '<small role="status" class="pg-count">13개 공정 · 번호는 학습 순서입니다. 제조할 때는 여러 공정을 반복합니다.</small>'+
    groups.map(([n,d],k)=>'<div class="pg-group"><div><b>'+n+'</b><small>'+d+'</small></div>'+ids.slice(cuts[k],cuts[k+1]).map(id=>'<a data-topic="'+id+'" href="#t-'+id+'"><span class="pg-k">'+num(id)+'</span> <strong>'+topics[id].name+'</strong>'+(done.has(id)?'<span class="pg-tick" aria-label="정답 완료"> ✓</span>':'')+'<small>'+topics[id].ask+'</small><span class="pg-match"></span></a>').join('')+'</div>').join('')+'</div>';
  return '<section class="pg pg-index">'+(viewKey()==='process'?catalog:story+catalog)+'</section>';
}
function filterTopics(root){
  const q=norm(root.querySelector('input').value), only=root.querySelector('[data-unread]').getAttribute('aria-pressed')==='true';
  let count=0;
  root.querySelectorAll('[data-topic]').forEach(a=>{
    const id=a.dataset.topic, t=topics[id];
    a.hidden=(only&&done.has(id))||!terms[id].includes(q);
    if(!a.hidden)count++;
    const detail=q&&[t.caseTitle,t.check,t.detail,t.lead,...t.stages.flat(),...cases[id]].find(s=>norm(s).includes(q));
    const sentences=detail?detail.split(/(?<=\.) /):[];
    const at=sentences.findIndex(s=>norm(s).includes(q));
    a.querySelector('.pg-match').textContent=at<0?'':sentences.slice(at>0&&/^(이를|이것|여기)/.test(sentences[at])?at-1:at,at+1).join(' ');
  });
  root.querySelectorAll('.pg-group').forEach(row=>{row.hidden=!row.querySelector('[data-topic]:not([hidden])');});
  root.querySelector('.pg-count').textContent=count?count+'개 공정 · 번호는 학습 순서입니다. 제조할 때는 여러 공정을 반복합니다.':
    (only&&done.size===ids.length?'모든 문제를 맞혔습니다. 남은 문제 필터를 끄면 다시 볼 수 있습니다.':'검색 결과가 없습니다. 다른 용어를 입력하거나 필터를 해제해 보세요.');
}
const activities={
  wafer:['#n-zhbm/wafer','웨이퍼끼리 붙이면 어떤 점이 달라질까?'],
  photo:[caseURL(0,0),'구리 배선의 위치 정하기'],etch:[caseURL(0,1),'홈을 판 다음 단계 보기'],
  dep:[caseURL(0,3),'도금 직후와 평탄화 후 비교'],cmp:[caseURL(0,4),'분리된 구리선의 단면 보기'],
  clean:[caseURL(0,1),'식각 후 세정이 필요한 시점'],imp:[caseURL(1,1),'이온이 들어가는 영역 보기'],
  diff:[caseURL(1,2),'열처리 전후의 원자 배열 비교'],metro:['#labs?lab=hbm-process','공정 단계별 불량 예시 찾아보기'],
  pkg:['#n-hbm/package','HBM과 AI 칩을 한 패키지로 묶는 방법'],hbm:['#labs?lab=hbm-process','HBM 제조 15단계 직접 보기'],
  test:['#labs?lab=bonding-yield','W2W와 D2W의 양품 수 비교'],infra:['#t-clean','초순수를 사용하는 세정 사례']
};
function lessonNav(id){
  return '<div class="pg-toolbar"><a href="#tech?view=process">공정 백과</a><select aria-label="다른 공정으로 이동">'+ids.map(k=>'<option value="'+k+'"'+(k===id?' selected':'')+'>'+num(k)+'　'+topics[k].name+'</option>').join('')+'</select></div>';
}
function practice(id) {
  const more=[activities[id]];
  const labs={photo:['lithography','빛의 파장과 해상도 실험'],dep:['ald','ALD 사이클과 막 두께 실험'],cmp:['cmp','압력·시간과 연마량 실험'],pkg:['packaging','HBM 구조 분해하기']};
  if(labs[id]) more.push(['#labs?lab='+labs[id][0],labs[id][1]]);
  if(id==='hbm') more.push(['#n-hbm/making','TSV 형성 원리'],['#n-zhbm/structure','zHBM과 구조 비교'],['#labs?lab=bonding-yield','W2W와 D2W 수율 실험']);
  return '<div class="pg-links pg-practice"><b>이어 보기</b>'+more.map(([href,t])=>'<a href="'+href+'">'+t+' →</a>').join('')+'</div>';
}
function lesson(id){
  const t=topics[id];
  const section=(level,title,body)=>'<section class="pg-part tsec"><h3><span class="pg-k">'+level+'</span>'+title+'</h3>'+body+'</section>';
  return '<article class="pg pg-lesson">'+
    section('입문',t.ask,'<p>'+t.lead+'</p>'+legend(id)+'<div class="pg-figs">'+t.stages.map(([a,b],i)=>'<figure><div class="pg-art">'+figure(id,i)+'</div><figcaption><b><span class="pg-k">0'+(i+1)+'</span>'+a+'</b>'+b+'</figcaption></figure>').join('')+'</div><small>이해를 돕기 위해 일부 층과 단계를 생략한 개념도입니다. 크기와 개수는 실제 제품과 다릅니다.</small>')+
    section('실무',t.caseTitle,'<p>'+t.check+'</p>'+(id==='cmp'?cmpCases():'')+'<small>아래는 학습용 가상 사례입니다. 실제 제품의 측정값이나 판정 기준과 다릅니다.</small>'+exercise(id))+
    section('심화','원리 짚어보기','<p>'+t.detail+'</p>')+
    '<div class="pg-quiz" data-quiz="'+id+'"><div class="pg-title-row"><span class="pg-k">이해 확인</span>'+progress()+'</div><h4>'+t.quiz+'</h4><div>'+t.options.map((o,k)=>'<button type="button" aria-pressed="false" data-pick="'+k+'">'+o+'</button>').join('')+'</div><p role="status"></p></div>'+
    practice(id)+'<div class="pg-links"><b>연결 공정</b>'+t.related.map(link).join('')+'</div><div class="pg-links"><b>원리 참고 자료</b>'+t.sources.map(k=>'<a href="'+refs[k][1]+'" target="_blank" rel="noopener noreferrer">'+refs[k][0]+' ↗</a>').join('')+'</div></article>';
}
document.addEventListener('change',e=>{
  if(e.target.matches('.pg-toolbar select')&&ids.includes(e.target.value)) location.hash='t-'+e.target.value;
});
document.addEventListener('input',e=>{
  if(e.target.matches('.pg-find input')) filterTopics(e.target.closest('.pg-directory'));
});
document.addEventListener('click',function(e){
  const b=e.target.closest('.pg button');
  if(!b) return;
  const lab=b.closest('.pg-lab'), q=b.closest('[data-quiz]');
  if(b.hasAttribute('data-unread')){
    b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
    filterTopics(b.closest('.pg-directory'));
  }
  if(lab){
    const p=Number(b.dataset.story??lab.dataset.path),last=Number(lab.dataset.stage);
    const i=b.hasAttribute('data-advance')?(last+1)%paths[p][1].length:
      Number(b.dataset.step??(b.hasAttribute('data-story')?0:last));
    const flat=Number(b.dataset.projection??lab.dataset.flat)===1;
    Object.assign(lab.dataset,{path:p,stage:i,flat:Number(flat)});
    lab.innerHTML=journey(p,i,flat);
    const key=['advance','step','story','projection'].find(k=>b.hasAttribute('data-'+k));
    lab.querySelector('[data-'+key+']'+(key==='advance'?'':'[aria-pressed="true"]')).focus({preventScroll:true});
    history.replaceState(history.state,'',caseURL(p,i,flat));
  }
  if(q){
    const t=topics[q.dataset.quiz], ok=Number(b.dataset.pick)===t.answer;
    q.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    q.dataset.ok=String(ok);
    q.querySelector('[role=status]').textContent=(ok?'정답입니다. ':'다시 살펴보세요. ')+t.reason;
    if(ok){
      done.add(t.id);
      try { localStorage.setItem(recordKey,JSON.stringify([...done])); } catch(e) { /* 이번 방문만 기록 */ }
      q.querySelector('.pg-progress').outerHTML=progress();
    }
    if(q.closest('.is-paged'))q.dispatchEvent(new Event('toggle'));
  }
});
// 교과서의 개별 장에서 같은 질문을 다루는 실험으로 연결한다.
function readingPaths(){
  const guides=[
    ['AI는 왜 답변을 조금씩 이어 쓸까?',
     '언어 모델은 앞의 내용을 바탕으로 다음 토큰을 예측합니다. 토큰은 한 글자일 수도, 여러 글자일 수도 있습니다. 질문을 한꺼번에 처리할 때와 답을 이어 쓸 때의 차이를 비교해 보세요.',
     'hbm/token','토큰 하나를 만들 때','zhbm/infer','추론과 메모리','ai-inference','답변 생성 따라가기'],
    ['8단을 12단으로 쌓으면 대역폭도 1.5배가 될까?',
     '한 층의 용량이 같다면 총용량은 12 ÷ 8 = 1.5배입니다. 외부 데이터 선의 수와 선당 전송 속도가 같다면 이론 대역폭은 그대로입니다. 실험에서 층수와 통로 수를 따로 바꿔 보세요.',
     'hbm/stack','높이와 용량','hbm/speed','대역폭 계산','memory-structure','층수와 통로 바꾸기'],
    ['구리 기둥을 채운 뒤 왜 웨이퍼를 갈아낼까?',
     '앞면에서 만든 전극은 처음에는 실리콘 안에 묻혀 있습니다. 뒷면을 얇게 가공해 전극 끝을 드러내야 다음 칩으로 신호를 보낼 접점을 만들 수 있습니다.',
     'hbm/making','관통 전극 만들기','hbm/bonding','칩 사이 접합','hbm-process','제조 15단계 보기'],
    ['좋은 칩만 골라 붙이면 항상 더 저렴할까?',
     '웨이퍼끼리 한 번에 붙이는 W2W는 칩 위치가 정해져 있습니다. 칩을 골라 붙이는 D2W는 선별에 유리하지만 개별 정렬과 접합이 필요합니다. 양품 한 개당 비용을 같은 조건에서 비교해 보세요.',
     'zhbm/wafer','웨이퍼끼리 붙이기','zhbm/d2w','칩을 골라 붙이기','bonding-yield','양품 수와 비용 비교'],
    ['HBM을 늘리면 더 큰 메모리가 왜 또 필요할까?',
     'AI가 자주 읽는 데이터는 빨리 가져와야 하고, 모델과 긴 대화 기록은 큰 공간을 차지합니다. 각 데이터가 어디에 머물고 어떤 경로로 이동하는지 따라가 보세요.',
     'hbm/tiers','용량을 보완하는 방법','hbm/family','HBM과 HBF 비교','memory-map','데이터 이동 경로 보기']
  ];
  return '<section class="pg pg-read"><h2 class="sec-t">질문으로 찾아 읽기</h2>'+guides.map(([q,a,id1,t1,id2,t2,lab,act],k)=>
    '<details'+(k===0?' open':'')+'><summary><span class="pg-k">0'+(k+1)+'</span>'+q+'</summary><p>'+a+'</p><div class="pg-links"><a href="#n-'+id1+'">'+t1+' ↗</a><a href="#n-'+id2+'">'+t2+' ↗</a><a href="#labs?lab='+lab+'">'+act+' →</a></div></details>'
  ).join('')+'</section>';
}
window.ProcessGuide={readingPaths,index,lesson,lessonNav,menu,viewKey,topics,ids};
})();
