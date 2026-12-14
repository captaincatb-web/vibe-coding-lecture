(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiliconCompanyShelfTopics = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const related = {
    "증착·열처리": ["dep", "FIL"],
    "전구체": ["dep", "FIL"],
    "식각·세정": ["etch", "ETC"],
    "세정·CMP": ["cmp", "CMP"],
    "CMP 슬러리": ["cmp", "CMP"],
    "세정·코팅": ["clean", "ETC"],
    "플라즈마·전원": ["etch", "PLS"],
    "클린룸·유틸리티": ["infra", "FAB"],
    "온도제어·가스처리": ["infra", "FAB"],
    "진공·펌프": ["infra", "FAB"],
    "가스": ["infra", "FAB"],
    "웨이퍼": ["wafer", "PRC"],
    "펠리클·마스크": ["photo", "LIT"],
    "검사·테스트": ["test", "MET"],
    "프로브카드·소켓": ["test", "TST"],
    "테스트 소켓": ["test", "TST"],
    "레이저·후공정": ["pkg", "PKG"],
    "패키지 기판·PCB": ["pkg", "PKG"],
    "패키징 소재": ["pkg", "PKG"],
  };
  return function topicFor(specialty) {
    return Object.hasOwn(related, specialty) ? related[specialty] : [];
  };
});
