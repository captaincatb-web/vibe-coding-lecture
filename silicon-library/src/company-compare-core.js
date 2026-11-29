(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiliconCompanyCompare = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const limit = 3;
  const metrics = ["매출액", "영업이익", "영업이익률", "당기순이익", "총자산", "부채총계", "자본총계"];

  function selection(ids, catalog) {
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter(id => typeof id === "string" && catalog.has(id)))].slice(0, limit);
  }

  function summary(companies, requested) {
    const counts = new Map();
    for (const company of companies) {
      for (const period of new Set(company.annual?.periods || [])) {
        if (!period) continue;
        counts.set(period, (counts.get(period) || 0) + 1);
      }
    }
    const available = [...counts].sort(([a], [b]) => b.localeCompare(a));
    const bestCoverage = Math.max(0, ...counts.values());
    const period = counts.has(requested) ? requested : available.find(([, count]) => count === bestCoverage)?.[0];
    const columns = companies.map(company => {
      const annual = company.annual;
      const index = annual?.periods?.indexOf(period) ?? -1;
      const source = annual?.audited ? "감사보고서" : "사업보고서";
      if (index < 0) return {company, values: new Map(), reason: annual?.periods?.some(Boolean) ?
        "해당 결산 자료 없음" : annual ? "결산 시점 미확인" : "연간 재무 미수록"};
      const values = new Map(annual.rows.map(([label, data]) => [label, data[index]]));
      const sales = values.get("매출액");
      const income = values.get("영업이익");
      if (sales > 0 && Number.isFinite(income)) values.set("영업이익률", income / sales * 100);
      return {company, values, source, receipt: annual.reports?.[index]};
    });
    return {available, period, columns, coverage: counts.get(period) || 0};
  }

  return {limit, metrics, selection, summary};
});
