/* 기업 해설: 소부장 분석 프로필(공시·재무)에서 읽을 수 있는 사실만으로 해설 문장을 만들고,
   프로필 기업을 '기업 해설 책장'에 책등으로 꽂는다. 추정·전망 문장은 만들지 않는다. */
(function () {
  "use strict";
  const data = globalThis.SiliconCompanyShelvesData;
  if (!data) return;

  // 세부 업종 → 반도체 공정에서의 역할(교육용 일반 설명)
  const ROLE = {
    "증착·열처리": "웨이퍼 위에 얇은 막을 쌓거나(증착) 열을 가해 막의 성질을 바꾸는(열처리) 장비입니다. 회로 층을 하나씩 만들 때마다 반복해서 쓰입니다.",
    "온도제어·가스처리": "공정 챔버의 온도를 맞추는 칠러와, 공정 뒤 남은 유해 가스를 태우거나 걸러 내는 스크러버 같은 설비입니다. 장비 옆에서 수율과 안전을 받칩니다.",
    "클린룸·유틸리티": "먼지와 온습도를 관리하는 클린룸, 초순수·가스·전력 같은 팹의 기반 시설을 만듭니다. 팹 증설 투자와 함께 움직입니다.",
    "진공·펌프": "증착·식각 챔버를 진공으로 만드는 펌프와 밸브입니다. 거의 모든 전공정 장비에 들어가는 핵심 부품입니다.",
    "케미칼 공급장치": "식각·세정에 쓰는 약액을 정해진 농도와 양으로 장비에 보내는 공급 설비입니다.",
    "세정·CMP": "웨이퍼 표면의 오염을 씻어 내고(세정), 막을 평평하게 갈아 내는(CMP) 공정에 쓰입니다.",
    "식각·세정": "필요 없는 막을 깎아 회로 모양을 남기는(식각) 공정과 세정 공정에 쓰입니다.",
    "쿼츠·세라믹": "고온·플라즈마를 견디는 석영·세라믹 부품입니다. 챔버 안에서 닳아 주기적으로 바꾸는 소모성 부품이 많습니다.",
    "플라즈마·전원": "식각·증착에 필요한 플라즈마를 만드는 고주파 전원(RF)과 관련 부품입니다.",
    "검사·테스트": "만든 회로에 결함이 없는지, 칩이 전기적으로 동작하는지 확인하는 장비입니다. 수율을 숫자로 보여 주는 단계입니다.",
    "다이아몬드 공구": "웨이퍼를 자르거나 갈 때 쓰는 다이아몬드 휠·블레이드입니다.",
    "세정·코팅": "장비 부품을 다시 쓰기 위해 씻고 보호막을 입히는 서비스와 소재입니다.",
    "레이저·후공정": "웨이퍼 절단·마킹·패키징 같은 후공정에 쓰는 레이저 장비입니다.",
    "프로브카드·소켓": "웨이퍼 상태의 칩에 바늘을 대 전기 신호를 확인하는 프로브카드와, 패키지 칩을 꽂는 소켓입니다.",
    "테스트 소켓": "패키지 칩을 테스트 장비에 연결하는 소켓입니다. 칩 종류가 바뀔 때마다 새로 맞춥니다.",
    "실리콘·SiC 소모품": "식각 챔버 안에서 플라즈마에 닿는 실리콘·탄화규소 링 같은 소모품입니다.",
    "패키지 기판·PCB": "칩을 메인보드와 연결하는 패키지 기판과 인쇄회로기판입니다. 고성능 칩일수록 층수가 늘고 미세해집니다.",
    "케미칼": "식각액·세정액·현상액 같은 공정용 화학 약품입니다. 순도가 수율을 좌우합니다.",
    "전구체": "증착 공정에서 막의 원료가 되는 화합물입니다. 막 종류마다 다른 전구체가 필요합니다.",
    "가스": "식각·증착·세정에 쓰는 특수가스입니다. 순도와 안정적인 공급이 중요합니다.",
    "정밀 가공": "장비 부품을 높은 정밀도로 깎고 다듬는 가공 기업입니다.",
    "펠리클·마스크": "노광 때 회로 원판(마스크)을 먼지로부터 보호하는 얇은 막(펠리클)과 마스크 관련 소재입니다.",
    "웨이퍼": "반도체의 바탕이 되는 실리콘 원판입니다.",
    "패키징 소재": "칩을 감싸고 붙이는 데 쓰는 봉지재·접착 소재입니다.",
    "CMP 슬러리": "CMP 공정에서 막을 갈아 낼 때 쓰는 연마액입니다.",
    "클린룸 소모품": "클린룸에서 쓰는 방진복·와이퍼 같은 소모품입니다.",
    "중고장비 유통": "쓰던 반도체 장비를 사고팔고 고쳐 다시 공급합니다.",
    "반도체 유통": "반도체 부품을 제조사와 수요처 사이에서 공급합니다.",
    "구매대행·유통": "장비·부품 구매를 대행하고 공급합니다.",
    "설비": "팹 설비를 짓거나 공급합니다.",
    "디스플레이 장비": "디스플레이 패널 제조 장비가 주력이며, 일부 기술을 반도체 공정에도 씁니다.",
  };
  const CATEGORY_ROLE = {
    "장비": "반도체를 만드는 공정 장비 또는 그 주변 설비를 만듭니다. 고객사의 설비 투자 계획에 따라 매출이 크게 움직이는 편입니다.",
    "부품": "장비 안에 들어가거나 공정 중에 닳아 교체하는 부품을 만듭니다. 소모성 부품은 공장 가동률을 따라 꾸준히 팔립니다.",
    "소재": "공정에 쓰는 화학·가스·원재료를 공급합니다. 생산량이 늘면 함께 쓰이는 양이 늘어나는 구조입니다.",
    "원자재": "공정에 쓰는 원재료를 공급합니다.",
  };
  const QUESTIONS = {
    "장비": ["매출 가운데 반도체 고객 비중은 얼마인가? (사업보고서 ‘사업의 내용’)", "수주잔고는 늘고 있는가? (분기보고서 ‘주요 계약’·‘수주 현황’)"],
    "부품": ["매출에서 소모성 부품(교체 수요) 비중은 얼마인가?", "주요 고객사 가동률 변화가 실적에 어떻게 반영됐는가?"],
    "소재": ["주력 제품의 고객 인증(퀄) 단계는 어디까지 왔는가?", "원재료 가격 변동이 영업이익률에 어떻게 반영됐는가?"],
  };

  // 분야: 소부장 분석의 세부 업종(segments) → 성장 분석 품목 경로 → 공개 사업 내용으로 정한 분류 순.
  // 근거가 없으면 '분야 미분류'로 둔다. (scripts/build-company-fields 참고 기록: docs/company-explain.md)
  const FIELD = {"01203808":"기타 장비","00218052":"전공정 장비","00540863":"인프라·유틸리티","00162285":"인프라·유틸리티","00136271":"인프라·유틸리티","00203874":"인프라·유틸리티","00298340":"인프라·유틸리티","00361637":"전공정 장비","00484682":"인프라·유틸리티","01135941":"전공정 장비","00260569":"인프라·유틸리티","00531014":"전공정 장비","00209780":"전공정 장비","00524421":"전공정 장비","00625401":"인프라·유틸리티","01365825":"전공정 장비","00361646":"인프라·유틸리티","00216762":"인프라·유틸리티","00321578":"전공정 부품","00521390":"전공정 부품","00118275":"검사·테스트","00486653":"후공정 부품","00137447":"후공정 부품","00597454":"전공정 부품","00260426":"검사·테스트","00892304":"검사·테스트","00530556":"전공정 장비","00468374":"전공정 부품","00246417":"후공정 장비","00410623":"후공정 부품","00997812":"전공정 부품","00365934":"후공정 장비","00325112":"후공정 장비","00660750":"전공정 부품","01478712":"기판·전자부품","00178897":"공정 케미칼","00118804":"공정 케미칼","00144261":"특수가스","00453965":"공정 케미칼","00180740":"공정 케미칼","00210360":"전공정 부품","00203111":"공정 케미칼","00223434":"노광 소재","00155221":"웨이퍼","00121686":"후공정 소재","00530185":"공정 케미칼","01261893":"공정 케미칼","00184773":"전공정 부품","00920379":"기판·전자부품","00965187":"공정 케미칼","00140955":"공정 케미칼","01032413":"기판·전자부품","00595191":"특수가스","00579999":"후공정 장비","01170865":"후공정 장비","00624509":"전공정 장비","01261644":"인프라 부품","00363486":"인프라·유틸리티","00447760":"후공정 장비","00127802":"장비 부품·SW","00599285":"유통","00580056":"검사·테스트","00659161":"전공정 장비","00605328":"인프라·유틸리티","00358271":"인프라·유틸리티","01090471":"기타 장비","01288827":"전공정 장비","01016479":"장비 부품·SW","00173944":"장비 부품·SW","00866451":"전공정 장비","00210980":"인프라·유틸리티","00925587":"인프라·유틸리티","00479787":"후공정 장비","00666204":"장비 부품·SW","00442570":"전공정 장비","00493185":"전공정 장비","00492894":"인프라·유틸리티","00304076":"인프라·유틸리티","00535676":"후공정 장비","00531917":"인프라·유틸리티","00244747":"전공정 장비","00208444":"전공정 장비","00677486":"장비 부품·SW","00377018":"전공정 장비","00765569":"검사·테스트","01080252":"검사·테스트","01344363":"후공정 장비","00530413":"기타 장비","00576798":"전공정 장비","00911229":"인프라·유틸리티","01068348":"유통","01573381":"후공정 장비","01028933":"인프라·유틸리티","00197759":"후공정 장비","00544577":"전공정 장비","00610083":"전공정 장비","00216498":"인프라·유틸리티","01596221":"인프라·유틸리티","00406222":"검사·테스트","01546101":"전공정 장비","01307593":"인프라·유틸리티","01264234":"기타 장비","00540447":"검사·테스트","01745173":"검사·테스트","01174038":"검사·테스트","01383229":"인프라·유틸리티","01309421":"인프라·유틸리티","00252135":"전공정 장비","01325429":"후공정 장비","00958327":"인프라·유틸리티","00610861":"전공정 장비","01366000":"후공정 장비","01957282":"검사·테스트","01113754":"인프라·유틸리티","00957373":"검사·테스트","00938721":"후공정 장비","00161383":"후공정 장비","00227333":"전공정 부품","00471068":"후공정 소재","00117212":"후공정 소재","00415646":"기판·전자부품","00369657":"후공정 부품","00568188":"후공정 부품","00596677":"유통","00652007":"전공정 부품","00366942":"전공정 부품","01301623":"전공정 부품","00127200":"기판·전자부품","00133858":"인프라 부품","00158219":"외주 제조","00203023":"전공정 부품","01529982":"공정 케미칼","00138598":"기판·전자부품","00360142":"유통","00572905":"후공정 부품","01208751":"전공정 장비","00128661":"유통","00525934":"기타","00105961":"기판·전자부품","00543107":"후공정 부품","00580065":"전공정 부품","00536286":"외주 제조","00769158":"전공정 부품","00152686":"기판·전자부품","00245472":"전공정 부품","01035368":"후공정 부품","01015160":"전공정 부품","01867758":"후공정 장비","00378363":"전공정 부품","00155586":"후공정 부품","01343665":"후공정 부품","01370863":"전공정 부품","00886792":"후공정 부품","00624378":"후공정 부품","00923516":"후공정 부품","01199727":"후공정 부품","00838005":"전공정 부품","00350482":"후공정 부품","01601222":"기타","00561732":"전공정 부품","01105621":"전공정 부품","00870861":"전공정 부품","00258360":"전공정 부품","00668965":"전공정 부품","01476219":"기판·전자부품","00617314":"기판·전자부품","01179608":"전공정 부품","01359736":"후공정 부품","00102858":"공정 케미칼","00157681":"공정 케미칼","00855163":"후공정 소재","00181299":"후공정 부품","00301246":"외주 제조","01566248":"공정 케미칼","01760738":"공정 케미칼","00619507":"공정 케미칼","00216647":"인프라·유틸리티","00145260":"후공정 소재","01237540":"후공정 소재","00276834":"기판·전자부품","00242934":"생산 부자재","00371485":"공정 케미칼","00256955":"후공정 소재","00189538":"외주 제조","00445054":"외주 제조","00389998":"후공정 소재","00488989":"외주 제조","00191472":"공정 케미칼","00129387":"후공정 소재","01329957":"공정 케미칼","00654272":"공정 케미칼","00863533":"노광 소재","01011368":"금속·타겟 소재","01747977":"공정 케미칼","00866062":"공정 케미칼","00602172":"후공정 소재","00107613":"후공정 소재","01367586":"공정 케미칼","00897752":"공정 케미칼","01089350":"공정 케미칼","00145163":"기판·전자부품","01027828":"공정 케미칼","01016309":"노광 소재"};
  // 분야별 수록 근거: 회사 제품 페이지 또는 공시 원문.
  const FIELD_REVIEW = {
    "01090471": ["검사·테스트", "반도체·PCB용 검사와 측정 장비를 개발합니다. 공시에는 이차전지 전극 장비도 별도 사업으로 기재돼 있습니다.", "https://kind.krx.co.kr/external/2026/11/12/000796/20261112001551/11013.htm"],
    "00677486": ["정밀 광학", "반도체 검사 장비에 들어가는 광학계 등 정밀 광학 부품과 시스템을 설계·가공합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261116000114"],
    "00530413": ["전공정 장비 이력", "공시에 반도체 도포·현상 장비 이력이 확인됩니다. 2026년 9월 소액공모 공시에서 해당 품목 매출은 중단사업으로 기재돼 있습니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260914000408"],
    "01068348": ["장비 유통·재생", "반도체 중고 장비를 매입해 재생·개조하고 고객 공정에 맞춰 공급하는 사업을 합니다.", "https://www.erussell.co.kr/"],
    "01028933": ["전공정 장비", "노광 공정의 도포·현상 설비에서 온도와 습도를 제어하는 장비를 공급합니다.", "https://www.melcon.co.kr/"],
    "01307593": ["인프라·유틸리티", "프로세스 배관과 중앙공급시스템을 구축합니다. 주요 고객 산업에는 이차전지와 반도체가 포함됩니다.", "https://www.aik.co.kr/main/index.html"],
    "01264234": ["전공정 장비", "진공 기술을 기반으로 반도체·디스플레이 제조 장비를 개발합니다.", "https://www.latplasma.com/default/company/company01.php"],
    "01745173": ["검사·테스트", "반도체·디스플레이 등에서 제품의 환경 내구성을 검증하는 복합 신뢰성 시험 장비를 제조합니다.", "https://kind.krx.co.kr/external/2026/03/13/000734/20260313002113/00591.htm"],
    "01309421": ["장비 부품·SW", "반도체 생산라인의 진공펌프 설치에 쓰이는 스태커와 진공펌프 부품을 생산합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261113000049"],
    "01325429": ["후공정 장비", "웨이퍼를 개별 칩으로 절단하는 다이싱 장비를 비롯해 전자부품 자동화 장비를 제조합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260813001621"],
    "00610861": ["후공정 장비", "웨이퍼 정렬·접합 장비와 진공 클러스터 시스템을 공급합니다.", "https://www.kosteks.com/"],
    "01366000": ["기판 제조 장비", "PCB 습식 공정 장비와 유리기판 생산 장비를 제품군으로 제시합니다.", "https://www.taesung2000.com/"],
    "01957282": ["검사·테스트", "테라헤르츠 기술로 첨단 패키지 내부의 결함을 검사하는 장비를 제공합니다.", "https://teraview.com/"],
    "01113754": ["인프라·유틸리티", "반도체 공정에 화학물질을 혼합·공급하는 중앙공급장치를 제작하고 설치합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814000992"],
    "01867758": ["후공정 장비", "연결 산업용 장비 부문에서 자회사 한화세미텍이 다이본더 등 반도체 패키징 장비를 생산합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261112000313"],
    "00155586": ["후공정 부품", "반도체 칩과 외부 회로를 연결하는 리드프레임 사업을 영위합니다. 연결 범위에는 바이오 사업도 포함됩니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260813001458"],
    "00350482": ["후공정 부품", "반도체 패키지의 칩과 외부 회로를 연결하는 리드프레임 계열 부품을 생산합니다.", "https://www.swmv.co.kr/"],
    "01601222": ["인프라 부품", "자동화 장비에서 움직이는 케이블을 보호하고 안내하는 케이블 체인, 튜브, 커넥터를 제조합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260813000287"],
    "01105621": ["전공정 부품", "반도체·디스플레이 공정 장비에 들어가는 진공 챔버와 특수 진공 밸브를 제조합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260911000458"],
    "00870861": ["전공정 부품", "반도체 공정 장비에 쓰이는 탄화규소(SiC) 부품을 생산합니다.", "https://www.ymc-inc.com/default/02/01/04.php"],
    "00668965": ["전공정 부품", "증착 재료를 보관·공급하는 캐니스터와 초음파 액면 센서, 스퍼터링 타겟을 공급합니다.", "https://kind.krx.co.kr/external/2026/03/19/000215/20260319001023/11011.htm"],
    "01476219": ["후공정 부품", "SiC·GaN 전력반도체 모듈의 방열을 돕는 스페이서와 패키지 구조 부품을 공급합니다.", "https://kind.krx.co.kr/external/2026/03/18/001152/20260318005374/11011.htm"],
    "00129387": ["후공정 소재", "반도체 패키징 봉지재(EMC) 제조에 쓰이는 수지 마스터배치를 전자재료 제품군으로 제공합니다.", "https://spsamhwa.com/museum/future/electronic-materials/"],
    "01329957": ["후공정 소재", "소재 사업에서 디스플레이와 고성능 반도체 패키징 공정용 정밀화학 소재를 개발·공급합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260813001760"],
    "01011368": ["정밀 금속소재", "특수 진공 용해 기술로 첨단금속을 생산하며 공시에 고성능 금속 타겟 제조사에 대한 공급을 기재합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814004157"],
    "00897752": ["공정 케미칼", "전자소재 부문에 반도체 공정 소재와 디스플레이 식각액 첨가제 등을 포함합니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814001466"],
    "00145163": ["기판·전자부품", "기판·전자재료에 쓰이는 소재를 공급합니다. 회사는 전자재료용 소재 공급계약을 공시했습니다.", "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261014800148"],
    "01016309": ["공정 케미칼", "정밀 화합물을 합성하며 전자·에너지 소재 제품군에 반도체용 소재를 포함합니다.", "https://www.hanchem.net/product_semi"],
  };
  const FIELD_ORDER = {
    "장비": ["전공정 장비", "후공정 장비", "검사·테스트", "인프라·유틸리티", "장비 부품·SW", "기타 장비", "유통", "분야 미분류"],
    "부품": ["전공정 부품", "후공정 부품", "인프라 부품", "기판·전자부품", "외주 제조", "유통", "기타", "분야 미분류"],
    "소재": ["공정 케미칼", "특수가스", "노광 소재", "웨이퍼", "금속·타겟 소재", "후공정 소재", "기판·전자부품", "외주 제조", "생산 부자재", "분야 미분류"],
  };
  const companies = data.groups.flatMap(g => g.companies.map(c => Object.assign({group: g.id, groupLabel: g.label}, c)));
  const groupLabel = c => c.groupLabel || ((data.groups.find(g => g.id === c.group) || {}).label) || "";
  const catOf = c => { const gl = groupLabel(c).split(" · ")[1]; return c.category || (gl === "원자재" ? "소재" : gl) || "기타"; };
  // 분야 자료가 없으면 공시 업종(한국표준산업분류)을 그대로 쓰고, 공정 역할은 지어내지 않는다
  const byIndustry = c => !FIELD_REVIEW[c.corp] && !FIELD[c.corp] && !c.specialty;
  const fieldOf = c => FIELD_REVIEW[c.corp]?.[0] || FIELD[c.corp] || c.specialty || (c.industry ? "업종: " + c.industry : "분야 미분류");
  const row = (c, name) => ((c.annual && c.annual.rows) || []).find(r => r[0] === name);
  const fmt = v => Number(v).toLocaleString("ko-KR");
  const pct = (a, b) => (a == null || b == null || !b ? null : (a / b - 1) * 100);
  // 이름 끝 글자의 받침에 맞춘 조사(한글이 아니면 함께 적는다)
  const topic = name => { const code = name.charCodeAt(name.length - 1) - 0xac00; return name + (code < 0 || code > 11171 ? "은(는)" : code % 28 ? "은" : "는"); };
  const clean = s => String(s || "").replace(/&nbsp;?/g, " ").replace(/\s+/g, " ").trim();

  function explain(c) {
    const cat = catOf(c), out = {intro: "", perf: [], role: "", questions: QUESTIONS[cat] || QUESTIONS["부품"]};
    const city = clean(c.address).split(" ").slice(0, 2).join(" ");
    const year = /^\d{8}$/.test(c.founded || "") ? c.founded.slice(0, 4) + "년 설립" : "";
    const reviewed = FIELD_REVIEW[c.corp];
    const field = fieldOf(c);
    out.intro = `${topic(c.name)} ${c.specialty ? c.specialty + " 분야의 " : field !== "분야 미분류" ? field + " 분야의 " : ""}${cat} 기업입니다.` + [year, city && `본사 ${city}`].filter(Boolean).map(s => " " + s).join(",") + (year || city ? "." : "");
    if (reviewed) out.intro = `${c.name}의 기업 해설 분야는 ${field}입니다.`;
    if (byIndustry(c)) {
      out.intro = `${topic(c.name)} 소부장 분석에서 ${cat}${cat === "부품" ? "으로" : "로"} 분류한 기업입니다.` + [year, city && `본사 ${city}`].filter(Boolean).map(s => " " + s).join(",") + (year || city ? "." : "");
      out.role = "";
      out.industry = c.book != null ? `${c.industry ? `공시 업종은 ‘${c.industry}’입니다. ` : ""}공급 품목은 연결된 서재 해설에서 볼 수 있습니다.` : c.industry ? `공시 업종은 ‘${c.industry}’입니다. 반도체 공정에 공급하는 품목은 아직 확인하지 않았습니다.` : "공시 업종과 반도체 공정에 공급하는 품목은 아직 확인하지 않았습니다.";
      out.questions = ["반도체 공정에 공급하는 제품이나 서비스는 무엇인가? (회사 홈페이지)", "주요 매출처와 매출 구성은 어떠한가? (감사보고서 주석)"];
    } else out.role = reviewed?.[1] || ROLE[c.specialty] || CATEGORY_ROLE[cat] || "";
    if (reviewed) out.fieldSource = reviewed[2];
    const s = row(c, "매출액"), o = row(c, "영업이익"), debt = row(c, "부채총계"), eq = row(c, "자본총계");
    const ys = (c.annual && c.annual.years) || [];
    if (s && ys.length) {
      const v = s[1], last = v.length - 1, first = v.findIndex(x => x != null);
      if (v[last] != null && first >= 0 && first < last) {
        const g = pct(v[last], v[first]);
        const from = `${ys[first]}년 ${fmt(v[first])}억 원`;
        const to = `${ys[last]}년 ${fmt(v[last])}억 원`;
        if (g == null || g === 0) {
          out.perf.push(`매출은 ${from}, ${to}입니다.`);
        } else {
          out.perf.push(`매출은 ${from}에서 ${to}으로 ${g > 0 ? "늘었습니다" : "줄었습니다"}(${g > 0 ? "+" : ""}${g.toFixed(1)}%).`);
        }
      } else if (v[last] != null) out.perf.push(`${ys[last]}년 매출은 ${fmt(v[last])}억 원입니다.`);
      if (o && o[1][last] != null && v[last]) {
        const m = (o[1][last] / v[last]) * 100, prev = o[1][last - 1];
        let turn = "";
        if (prev != null && prev < 0 && o[1][last] >= 0) turn = " 전년 적자에서 흑자로 돌아섰습니다.";
        else if (prev != null && prev >= 0 && o[1][last] < 0) turn = " 전년 흑자에서 적자로 돌아섰습니다.";
        out.perf.push(`${ys[last]}년 영업이익은 ${fmt(o[1][last])}억 원, 영업이익률 ${m.toFixed(1)}%입니다.${turn}`);
      }
      if (debt && eq && debt[1][last] != null && eq[1][last] > 0) {
        const r = (debt[1][last] / eq[1][last]) * 100;
        out.perf.push(`부채비율(부채 ÷ 자본)은 ${r.toFixed(0)}%로 ${r < 100 ? "자본이 부채보다 큰" : r < 200 ? "보통 수준의" : "부채가 큰 편인"} 재무 구조입니다.`);
      }
    }
    if (!out.perf.length) out.perf.push("수록된 연간 재무 수치가 없어 실적 해설을 만들지 않았습니다.");
    return out;
  }

  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[ch]));
  function section(c) {
    const e = explain(c), node = document.createElement("section");
    node.className = "profile-book-section profile-explain";
    node.innerHTML = `<h3>기업 해설</h3><p class="pe-intro">${esc(e.intro)}</p>`
      + (e.role ? `<h4>공정 속 역할</h4><p>${esc(e.role)}</p>` : "")
      + (e.industry ? `<h4>공시 업종</h4><p>${esc(e.industry)}</p>` : "")
      + (e.fieldSource ? `<p class="pe-note"><a href="${esc(e.fieldSource)}" target="_blank" rel="noopener">분야 확인 자료 (새 탭)</a></p>` : "")
      + `<h4>숫자로 본 최근 3년</h4><ul>${e.perf.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`
      + `<h4>더 확인할 질문</h4><ol>${e.questions.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`
      + `<p class="pe-note">공시 재무(개별·별도), 업종과 공개 사업 자료를 바탕으로 만든 해설입니다. 사업 내용은 DART 원문에서 확인하세요.</p>`;
    return node;
  }

  // 기업 해설 책장: 서재 해설(46권)이 없는 프로필 기업을 분류별 책등으로 꽂는다
  const folded = f => f.startsWith("업종: ") || f === "분야 미분류";
  const SHELF = [["소재", "소재 · 원자재"], ["부품", "부품"], ["장비", "장비"], ["기타", "유통·기타"]];
  const COLORS = {"소재": ["#2f5d50", "#e9d8a6"], "부품": ["#5b3a6b", "#f1d4e5"], "장비": ["#22476b", "#cfe3f5"], "기타": ["#6b4a2b", "#f3e1c7"]};

  // 서재 책등과 같은 색·크기 규칙(seed 기반)과 분류별 표지 문양
  const PALETTE = [["#20566a", "#f4d9a1"], ["#743b53", "#f6c8b6"], ["#2e4c78", "#d4dcf2"], ["#8a482f", "#ffe0a6"], ["#37594a", "#e7e3b1"], ["#5d467c", "#efceee"], ["#813d43", "#ffdbaf"], ["#3c596c", "#cbe8ed"], ["#69502e", "#f9dfaa"], ["#354b65", "#e2d8c5"]];
  const seed = t => { let h = 2166136261; for (const ch of String(t)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rnd = n => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
  const W = 'stroke="#fff" fill="none"';
  const MOTIFS = {
    "소재": r => { let g = ""; for (let k = 0; k < 6; k++) { const x = 40 + r() * 120, y = 30 + r() * 70, s = 10 + r() * 8; g += `<path d="M${x} ${y - s}l${s * .87} ${s / 2}v${s}l-${s * .87} ${s / 2}-${s * .87}-${s / 2}v-${s}z" ${W} stroke-opacity=".75" stroke-width="1.3"/>`; } return g + `<path d="M20 112h160" stroke="#fff" stroke-opacity=".4" stroke-width="5"/>`; },
    "부품": r => { let g = `<circle cx="100" cy="64" r="40" ${W} stroke-width="5" stroke-opacity=".8"/><circle cx="100" cy="64" r="22" ${W} stroke-opacity=".6"/>`; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + r() * .2; g += `<line x1="${(100 + Math.cos(a) * 44).toFixed(1)}" y1="${(64 + Math.sin(a) * 44).toFixed(1)}" x2="${(100 + Math.cos(a) * 54).toFixed(1)}" y2="${(64 + Math.sin(a) * 54).toFixed(1)}" stroke="#fff" stroke-width="3" stroke-opacity=".7"/>`; } return g; },
    "장비": r => { const bx = 50 + r() * 60; let g = `<path d="M14 24h172" stroke="#fff" stroke-width="2.5"/><rect x="${bx.toFixed(1)}" y="26" width="40" height="14" rx="2" fill="#fff" fill-opacity=".8"/><line x1="${(bx + 20).toFixed(1)}" y1="40" x2="${(bx + 20).toFixed(1)}" y2="62" stroke="#fff"/>`; [30, 82, 134].forEach(x => { g += `<rect x="${x}" y="70" width="40" height="40" rx="3" ${W} stroke-width="1.4"/><circle cx="${x + 20}" cy="90" r="${6 + r() * 6}" fill="#fff" fill-opacity=".3"/>`; }); return g; },
    "기타": r => { let g = ""; for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) g += `<rect x="${34 + j * 34}" y="${24 + k * 30}" width="28" height="22" rx="2" ${W} stroke-opacity="${(.4 + r() * .6).toFixed(2)}"/>`; return g; },
  };
  function book(c, k, f) {
    const sd = seed((c.ticker || c.corp) + c.name), color = PALETTE[sd % PALETTE.length], shape = seed(c.corp) % 3;
    const style = `--volume-color:${color[0]};--volume-foil:${color[1]};--spine-height:${236 + shape * 14}px;--spine-width:${46 + shape * 3}px`;
    const q = [c.name, c.ticker, c.legal, c.english, catOf(c), c.specialty, f].filter(Boolean).join(" ").toLowerCase();
    const art = `<svg class="art" viewBox="0 0 200 130" aria-hidden="true" focusable="false">${(MOTIFS[k] || MOTIFS["기타"])(rnd(sd))}</svg>`;
    return `<div class="spine-slot"><a class="pe-book pe-spine" href="#profiles?corp=${esc(c.corp)}" data-q="${esc(q)}" style="${style}" title="${esc(c.name)} · ${esc(f)}">`
      + `<span class="pe-top volume-top"><span class="code">${esc(c.ticker || "비상장")}</span><span aria-hidden="true">✦</span></span>`
      + `<span class="pe-labels spine-labels"><span class="t${c.name.length > 7 ? " spine-title-long" : ""}">${esc(c.name)}</span><span class="i">${esc(c.specialty || f)}</span></span>`
      + art + `<span class="pe-bottom volume-bottom"><span class="d"></span><span class="visually-hidden">프로필 해설</span></span></a></div>`;
  }
  // 분류 탭: 권수·상장사 수·주요 분야를 보여 주고, 고른 분류의 책장만 편다
  const TAB_KEY = "siliconLibrary:profileShelf:v1";
  function tabs(by) {
    return `<div class="profile-group-grid pe-sum-grid" role="group" aria-label="분류 고르기">` + SHELF.filter(([k]) => by[k]).map(([k, label]) => {
      const rows = by[k], fields = {};
      rows.filter(c => !byIndustry(c)).forEach(c => { const f = fieldOf(c); fields[f] = (fields[f] || 0) + 1; });
      const top = Object.entries(fields).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"));
      return `<button type="button" class="profile-group-card pe-sum-card" data-pe-tab="${k}" aria-pressed="false" aria-controls="pe-shelf-${k}" style="--shelf-edge:${COLORS[k][0]}">`
        + `<span class="profile-group-meta"><strong>${esc(label)}</strong><span>${rows.length}권 · 상장 ${rows.filter(c => c.ticker).length}곳</span></span>`
        + `<span class="profile-group-preview">${esc(top.slice(0, 3).map(([f]) => f).join(" · "))}${top.length > 3 ? ` 외 ${top.length - 3}개 분야` : ""}</span></button>`;
    }).join("") + `</div>`;
  }
  function catalog(host) {
    if (!host) return;
    const list = companies.filter(c => c.book == null);
    const by = {};
    list.forEach(c => { const k = SHELF.some(([s]) => s === catOf(c)) ? catOf(c) : "기타"; (by[k] = by[k] || []).push(c); });
    const total = list.length;
    let h = `<section class="library-catalog-heading pe-catalog-head" id="library-profile-shelf" aria-labelledby="pe-shelf-title"><div><h2 id="pe-shelf-title" tabindex="-1">프로필 기업 해설 <span class="pe-count">${total}권</span></h2>`
      + `<p>소부장 분석 프로필 기업 가운데 위 책장에 없는 곳을 공시 재무와 업종으로 해설했습니다. 분류를 고르고 책등을 누르세요.</p></div>`
      + `</section>` + tabs(by);
    SHELF.forEach(([k, label]) => {
      const rows = (by[k] || []).sort((a, b) => a.name.localeCompare(b.name, "ko"));
      if (!rows.length) return;
      const fields = {};
      rows.forEach(c => { const f = fieldOf(c); (fields[f] = fields[f] || []).push(c); });
      const known = (FIELD_ORDER[k] || []).filter(f => f !== "분야 미분류");
      const order = known.concat(Object.keys(fields).filter(f => !known.includes(f) && f !== "분야 미분류").sort((a, b) => fields[b].length - fields[a].length || a.localeCompare(b, "ko")), "분야 미분류");
      h += `<section class="pe-shelf" id="pe-shelf-${k}"><div class="library-section-title"><h2 tabindex="-1">${esc(label)}</h2><span>${rows.length}권</span></div>`
        + `<nav class="pe-fields" aria-label="${esc(label)} 분야 바로가기">${order.filter(f => fields[f] && !folded(f)).map(f => `<a href="#pe-f-${k}-${encodeURIComponent(f)}" data-pe-field="pe-f-${k}-${esc(f)}">${esc(f)} <span>${fields[f].length}</span></a>`).join("")}</nav>`;
      const cases = names => `<div class="pe-case">` + names.map(f =>
        `<div class="pe-field" id="pe-f-${k}-${esc(f)}"><h3>${esc(f.replace(/^업종: /, ""))} <span>${fields[f].length}</span></h3><div class="spine-rack pe-rack">`
        + fields[f].map(c => book(c, k, f)).join("") + `</div></div>`).join("") + `</div>`;
      const shown = order.filter(f => fields[f] && !folded(f)), rest = order.filter(f => fields[f] && folded(f));
      if (shown.length) h += cases(shown);
      // 공급 품목을 확인하지 못한 기업은 공시 업종별로 묶어 접어 둔다. 찾을 때는 펼친다.
      if (rest.length) h += `<details class="pe-more"${shown.length ? "" : " open"}><summary>공시 업종만 확인한 기업 <span>${rest.reduce((n, f) => n + fields[f].length, 0)}곳</span></summary>${cases(rest)}</details>`;
      h += `</section>`;
    });
    host.innerHTML = h;
    host.querySelectorAll("[data-pe-field]").forEach(a => a.addEventListener("click", ev => {
      ev.preventDefault();
      const t = document.getElementById(a.dataset.peField);
      if (t) t.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
    }));
    const tabButtons = [...host.querySelectorAll("[data-pe-tab]")];
    let active = tabButtons[0] && tabButtons[0].dataset.peTab, searching = false;
    try { const saved = sessionStorage.getItem(TAB_KEY); if (tabButtons.some(b => b.dataset.peTab === saved)) active = saved; } catch (e) { /* 저장 못 해도 동작 */ }
    function showTab() {
      tabButtons.forEach(b => b.setAttribute("aria-pressed", String(!searching && b.dataset.peTab === active)));
      // 찾는 동안에는 모든 분류의 결과를 함께 보여 준다
      host.querySelectorAll(".pe-shelf").forEach(s => {
        s.hidden = searching ? !s.querySelector(".pe-spine:not([hidden])") : s.id !== "pe-shelf-" + active;
      });
    }
    tabButtons.forEach(b => b.addEventListener("click", () => {
      active = b.dataset.peTab;
      try { sessionStorage.setItem(TAB_KEY, active); } catch (e) { /* 저장 못 해도 동작 */ }
      if (searching) {
        const t = document.getElementById("pe-shelf-" + active);
        if (!t.hidden) { t.querySelector("h2").focus({preventScroll: true}); t.scrollIntoView({block: "start"}); }
      } else showTab();
    }));
    // 위 책장 검색어로 프로필 책등도 함께 거른다
    const books = host.querySelectorAll(".pe-spine");
    const fields = host.querySelectorAll(".pe-field");
    const countLabel = host.querySelector(".pe-count");
    const folds = [...host.querySelectorAll(".pe-more")].map(node => ({node, open: node.open}));
    return function filter(query) {
      const term = query.trim().toLowerCase();
      let shown = 0;
      books.forEach(book => {
        book.hidden = !!term && !book.dataset.q.includes(term);
        book.parentElement.hidden = book.hidden;
        if (!book.hidden) shown++;
      });
      fields.forEach(field => { field.hidden = !field.querySelector(".pe-spine:not([hidden])"); });
      folds.forEach(fold => {
        if (term && !searching) fold.open = fold.node.open;
        fold.node.hidden = !fold.node.querySelector(".pe-spine:not([hidden])");
        if (term || searching) fold.node.open = term ? true : fold.open;
      });
      searching = !!term;
      showTab();
      countLabel.textContent = term ? `${shown}/${total}권` : `${total}권`;
    };
  }

  globalThis.SiliconCompanyExplain = {explain, section, catalog, count: () => companies.filter(c => c.book == null).length};
})();
