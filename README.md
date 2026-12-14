# Vibe Coding Lecture

## 실리콘 서재 2.0

기존 책장형 기업 도감에 공정·품목 통합 탐색, 출처와 기존 검증 기록, 직접 조작하는 학습 랩을 연결한 정적 웹 프로젝트입니다. GitHub Pages에서 빌드된 정적 파일을 제공합니다.

- **통합 탐색:** 한글·영문·약어 검색, 제품↔공정↔기업 연결, 최대 3곳 기업 비교, 탐색 책갈피·최근 본 항목·공유·인쇄.
- **기업 서가:** `#profiles`에서 소부장 분석의 1~6그룹을 회사명·종목코드·업종으로 검색합니다. 공개 프로필이 갱신되면 `npm run update:company-shelves`로 서재 데이터를 만들고 `npm run check`로 확인합니다.
- **프로필 기업 해설:** 기업 해설 책장 아래에 서재 해설이 없는 프로필 기업 203곳을 소재·부품·장비와 분야별 책등으로 꽂고, 공시 재무로 만든 해설(공정 속 역할·3년 실적·확인 질문)을 붙였습니다. [안내](docs/company-explain.md) · [변경 기록](docs/changelog-2026-11.md)
- **첫 화면 책장:** 46권을 책등이 나란히 보이는 나무 책꽂이에 배치했습니다. 색상·금박 장식·품목 문양과 서가 바로가기를 제공하며, 교과서 14종도 같은 책등 형태로 표시합니다. [책꽂이 안내](docs/colorful-books.md)
- **학습 랩:** 노광, ALD, CMP 교육 모델, 공정 시퀀스, HBM 개념 구조. 수식·단위·가정·한계·퀴즈를 함께 표시합니다.
- **학습 경로:** 입문·실무·심화·산업 4개 경로의 16단계 완료 표시, 퀴즈 선택 기록, 마지막 실습 이어가기와 용어집. 기록은 현재 브라우저에 저장됩니다.
- **책 본문:** 기존 품목·공정 연결을 바탕으로 읽기 길잡이와 실습 연결을 제공하고, 핵심 기술의 기존 주의사항과 수치 검증 상태를 함께 표시합니다. [책 본문 개선 안내](docs/reading-guide.md)
- **원리 확장:** 31개 품목의 작동 흐름·관련 품목 비교·이해 확인 문답과 기업별 제품 평가 질문을 제공합니다. 확장 설명도 통합 탐색에서 검색할 수 있습니다. [반복 개선 기록](docs/reading-depth.md)
- **내부 교과서:** 산업·공정·소재·메모리·패키징·계측·전력반도체·공시 등 14종, 70개 장과 핵심 용어 84개를 직접 작성했습니다. 각 교과서는 기본 원리 3장에 계산 예제와 종합 사례를 한 장씩 연결합니다. 기업 책의 ‘함께 읽을 교과서’에서 이어 읽고, 본문·계산값 검색·전체 읽기·인쇄를 이용합니다. [교과서 안내](docs/local-textbooks.md)
- **주간 업데이트:** 서재 기준일은 기록된 콘텐츠 편집일과 최근 수집일 중 최신 날짜로 표시합니다. 매주 월요일 오전 9시(한국 시간)에 공식 뉴스룸·기술 매체·공식 릴리스를 확인하고, 새 자료의 제목·원문 날짜·링크를 첫 화면과 관련 책·교과서에 반영합니다. 자동 수집 자료는 ‘원문 대조 전’으로 표시합니다. [자동 갱신 안내](docs/weekly-updates.md)
- **이어서 탐색:** 책을 읽고 돌아와도 검색어·신뢰도·즐겨찾기 필터가 유지됩니다. 주간 자료는 `#updates`에서 전체 목록을 제목·출처·주제로 검색하고, 필터가 포함된 주소를 공유하거나 관련 교과서로 이어 읽을 수 있습니다.
- **회사별로 다른 내용:** 전구체에 이어 가스·노광·CMP·웨이퍼·기판·필름·검사·부품·인프라까지 45개 회사 기록에 해설 135개·사례 45개·제품과 사업 카드 128개를 연결했습니다. 각 책의 ‘이 회사의 기술장 읽기’에서 읽고 품목별 비교표로 이어갑니다. 자료가 없는 두 기록은 확인 과제와 목록 표기를 구분합니다. [회사별 해설 안내](docs/company-chapters.md)
- **지표와 사례로 깊게 읽기:** 31개 품목에 평가 축 93개와 가정 사례 31개를 추가했습니다. 관측·원인 후보·비교할 자료·해석 범위를 나누고, 교과서 계산 예제 11개에서는 입력·단위·가정·계산·한계를 함께 표시합니다. [적용 학습 안내](docs/applied-reading.md)
- 기존 46개 책 URL, 45개 기업 레코드, 13개 공정, 31개 기술과 PR #3의 심화 콘텐츠를 보존합니다. 기업 레코드 수는 법인 수가 아닙니다.

Node.js 24 LTS와 Python 3을 권장합니다. GitHub의 검사·주간 갱신도 Node.js 24를 사용합니다.

```bash
npm ci
npm run build
npm run check
python3 -m http.server 8767 --bind 127.0.0.1
```

로컬 서버에서 `/silicon-library/`를 열면 됩니다. 화면별 경로는 `#explore`, `#labs`, `#learn`입니다. 개발 브랜치에서 `npm run build` 후 생성본도 함께 커밋합니다.

주간 자료를 수동 갱신하려면 `npm run update:weekly` 후 `npm run check`를 실행합니다. 주간 화면 검사는 서버가 실행된 상태에서 `npm run test:weekly`로 확인합니다. GitHub의 예약 작업은 기본 브랜치에서 실행되며 검증 후 기존 Pages 브랜치에 자료를 저장하고 재배포를 요청합니다.

UI 검사는 별도 터미널에서 `npm run test:ui`, `npm run test:explorer`, `npm run test:labs`, `npm run test:study`, `npm run test:reading`, `npm run test:a11y`로 실행합니다. Playwright 브라우저 설치는 `npx playwright install chromium`을 사용합니다. 학습 기록의 동작과 저장 실패 처리는 [학습 이어가기 안내](docs/study-progress.md), 관리형 클라우드의 구체적인 검증 명령은 [통합 검증 기록](docs/v2-release-validation.md)을 참고하세요.

공정 연결은 특정 고객 납품을 뜻하지 않으며, 교육 모델의 계산값은 실제 양산 성능 예측값이 아닙니다. [구현·사용 안내](docs/v2-experience.md)와 [출처 정책](docs/sources-and-licenses.md)을 함께 확인하세요.

학습 기록과 책 본문 개선의 검사 범위·결과는 [추가 검증 기록](docs/study-reading-validation.md)에 정리했습니다.

## Showreel

Remotion으로 제작한 강연 쇼릴 프로젝트입니다. 영상 구성은 `showreel/src/Root.tsx`에 등록되어 있으며, 결과물은 `showreel/out/`에 저장합니다.

## 시작하기

필수 도구: Node.js 20 이상과 Chromium 기반 브라우저.

```bash
cd showreel
npm ci
```

현재 Remotion 설정에는 특정 Chromium 경로가 지정되어 있습니다. 다른 환경에서는 아래처럼 설치된 Chromium 경로를 명시해 실행하세요.

```bash
npx remotion studio src/index.ts --browser-executable=/usr/bin/chromium
```

클라우드 환경에서는 `/usr/bin/chromium`을 사용할 수 있습니다. Studio가 준비되면 터미널에 표시된 로컬 주소로 열어 컴포지션을 미리 봅니다.

## 컴포지션

`Reel`은 16:9 쇼릴입니다. `NewsSemis`, `NewsAi`는 뉴스 형식 영상이고, `ShortSemis`, `ShortAi`, `ShortSemisEn`, `ShortAiEn`, `ShortRoadster`는 세로형 쇼츠입니다.

등록된 전체 컴포지션은 다음 명령으로 확인할 수 있습니다.

```bash
npx remotion compositions src/index.ts --browser-executable=/usr/bin/chromium
```

## 렌더링

기본 쇼릴을 렌더링합니다.

```bash
npx remotion render src/index.ts Reel out/reel.mp4 --browser-executable=/usr/bin/chromium
```

기존 npm 스크립트도 사용할 수 있습니다. Chromium 경로가 이미 설정된 환경에서 실행합니다.

```bash
npm run render
npm run render:semis
npm run render:ai
```

## 검증

타입 검사는 다음 명령으로 수행합니다.

```bash
npx tsc --noEmit
```

`out/`의 기존 MP4 파일은 예시 결과물입니다. 새 렌더 결과를 검토한 뒤 필요한 파일만 반영하세요.
