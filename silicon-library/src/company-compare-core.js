(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiliconCompanyCompare = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const limit = 3;
  const metrics = ["매출액", "영업이익", "영업이익률", "당기순이익", "총자산", "부채총계", "자본총계"];
  const csvPercent = new Intl.NumberFormat("en-US", {useGrouping: false, maximumFractionDigits: 1});

  function selection(ids, catalog) {
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter(id => typeof id === "string" && catalog.has(id)))].slice(0, limit);
  }

  function periods(companies) {
    const counts = new Map();
    for (const company of companies) {
      for (const period of new Set(company.annual?.periods || [])) {
        if (!period) continue;
        counts.set(period, (counts.get(period) || 0) + 1);
      }
    }
    return [...counts].sort(([a], [b]) => b.localeCompare(a));
  }

  function atPeriod(company, period) {
    const annual = company.annual;
    const index = period ? annual?.periods?.indexOf(period) ?? -1 : -1;
    if (index < 0) return {company, values: new Map(), reason: annual?.periods?.some(Boolean) ?
      "해당 결산 자료 없음" : annual ? "결산 시점 미확인" : "연간 재무 미수록"};
    const values = new Map(annual.rows.map(([label, data]) => [label, data[index]]));
    const sales = values.get("매출액");
    const income = values.get("영업이익");
    if (sales > 0 && Number.isFinite(income)) values.set("영업이익률", income / sales * 100);
    const source = annual.audited ? "감사보고서" : "사업보고서";
    return {company, values, source, receipt: annual.reports?.[index]};
  }

  function summary(companies, requested) {
    const available = periods(companies);
    const counts = new Map(available);
    const bestCoverage = Math.max(0, ...counts.values());
    const period = counts.has(requested) ? requested : available.find(([, count]) => count === bestCoverage)?.[0];
    const columns = companies.map(company => atPeriod(company, period));
    return {available, period, columns, coverage: counts.get(period) || 0};
  }

  function timeline(companies) {
    return periods(companies).reverse().map(([period]) => ({
      period, columns: companies.map(company => atPeriod(company, period)),
    }));
  }

  function csvCell(value) {
    if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
    if (value == null) return "";
    const text = String(value);
    const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
  }

  function csv(history, sourceLink, published) {
    const rows = [["기업명", "종목코드", "DART 고유번호", "결산 연월", "재무 범위",
      ...metrics.map(metric => metric + (metric === "영업이익률" ? "(%)" : "(억 원)")), "자료 상태", "자료 출처", "게시 기준일"]];
    for (const {period, columns} of history) {
      for (const column of columns) {
        const {company, values, reason, source} = column;
        rows.push([company.name, company.ticker, company.corp, period, reason ? "" : "개별·별도",
          ...metrics.map(metric => {
            const value = values.get(metric);
            return metric === "영업이익률" && Number.isFinite(value) ? Number(csvPercent.format(value)) : value;
          }), reason || source, sourceLink(column), published]);
      }
    }
    return "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
  }

  return {limit, metrics, selection, summary, timeline, csv};
});
