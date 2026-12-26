"use strict";

const {execFileSync} = require("node:child_process");
const {writeFileSync} = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {loadData} = require("./load-silicon-library");

const site = "https://captaincatb-web.github.io/Sangsaengnews/";
const output = path.join(__dirname, "..", "silicon-library", "src", "company-shelves-data.js");
const normalizeCompany = name => String(name || "").normalize("NFKC").toLowerCase()
  .replace(/주식회사|\(주\)|\b(?:co\.?\s*,?\s*ltd|inc|corporation)\b\.?/g, "")
  .replace(/[^\p{L}\p{N}]/gu, "");
const allowedGroups = /^g[1-6]$/;
const metrics = ["매출액", "영업이익", "당기순이익", "총자산", "부채총계", "자본총계"];
// DART 기업개황의 한국표준산업분류(중분류) 이름. 세부 업종 자료가 없는 기업은 이 공시 업종만 보여 준다.
const INDUSTRIES = {
  "13": "섬유제품 제조", "14": "의복 제조", "20": "화학물질·화학제품 제조", "21": "의료용 물질·의약품 제조",
  "22": "고무·플라스틱제품 제조", "23": "비금속 광물제품 제조", "24": "1차 금속 제조", "25": "금속 가공제품 제조",
  "26": "전자부품·컴퓨터·통신장비 제조", "27": "의료·정밀·광학기기 제조", "28": "전기장비 제조", "29": "기타 기계·장비 제조",
  "30": "자동차·트레일러 제조", "34": "산업용 기계·장비 수리", "35": "전기·가스·증기 공급", "41": "종합 건설", "45": "자동차·부품 판매",
  "46": "도매·상품 중개", "58": "출판(소프트웨어 포함)", "62": "컴퓨터 프로그래밍·시스템 통합", "71": "전문 서비스",
  "72": "엔지니어링·과학기술 서비스", "73": "기타 전문·과학·기술 서비스",
};
const industryOf = code => /^2927/.test(code || "") ? "반도체·디스플레이 제조용 기계 제조" : INDUSTRIES[String(code || "").slice(0, 2)] || "";
const clean = value => String(value || "").replace(/&nbsp;?/g, " ").replace(/\s+/g, " ").trim();
// 서재 책 이름과 국내 법인명이 달라 자동으로 이어지지 않는 같은 회사(국내 법인)
const BOOK_ALIASES = {
  "다이킨첨단머티리얼즈코리아": "다이킨첨단머티리얼즈", "칸토덴카코리아": "칸토덴카",
  "닛폰산소메티슨코리아": "Nippon Sanso Matheson", "JSR전자재료코리아": "JSR",
  "솔스티스코리아": "Solstice", "린데에이엠티": "린데",
};
const receipt = value => /^\d{14}$/.test(value || "");

function reportingPeriods(profile, years, audited) {
  if (audited) {
    // The filing title takes precedence over the current closing-month field.
    // A company can change its closing month, or the register can be out of date.
    return years.map(year => {
      const auditor = (profile.audit || []).find(item => item.period === year + "년" && receipt(item.rcept_no));
      const filing = (profile.filings || []).find(item => item.rcept_no === auditor?.rcept_no);
      const title = filing?.title?.replace(/^\[[^\]]+\]\s*/, "");
      const match = /^감사보고서\s*\((\d{4})\.(0[1-9]|1[0-2])\)$/.exec(title || "");
      return match ? {period: match[1] + "-" + match[2], receipt: auditor.rcept_no} : {};
    });
  }
  const month = Number(profile.acc_mt);
  if (!Number.isInteger(month) || month < 1 || month > 12) return;
  const lastYear = profile.financials.years.at(-1);
  const reportYear = Number(profile.report_year);
  if (month !== 12 && lastYear !== reportYear && lastYear !== reportYear + 1) return;
  // Business-report years start in the first calendar year. The dashboard
  // fallback stores end years, identified by report_year.
  const offset = Number(month !== 12 && lastYear === reportYear);
  return years.map(year => {
    const period = (year + offset) + "-" + String(month).padStart(2, "0");
    const name = "사업보고서 (" + period.replace("-", ".") + ")";
    const direct = (profile.filings || []).find(item =>
      item.title?.replace(/^\[[^\]]+\]\s*/, "") === name && receipt(item.rcept_no));
    return {period, receipt: direct?.rcept_no};
  });
}
function download(file, version) {
  const url = new URL("data/" + file, site);
  url.searchParams.set("v", version || Date.now());
  return execFileSync("curl", ["--fail", "--silent", "--show-error", "--location", "--max-time", "40", "--retry", "2", url.href], {
    encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
  });
}

function records() {
  const build = JSON.parse(download("build.json"));
  const context = vm.createContext({window: Object.create(null)}, {codeGeneration: {strings: false, wasm: false}});
  for (const file of ["companies.js", "profiles.js", "segments.js", "master.js"]) {
    vm.runInContext(download(file, build.version), context, {filename: file, timeout: 1000});
  }
  if (JSON.parse(download("build.json")).sha !== build.sha) {
    throw new Error("프로필 배포가 시작됐습니다. 배포 완료 후 다시 실행해 주세요.");
  }

  const {COMPANY_GROUPS, COMPANY_PROFILES, COMPANY_SEGMENTS, SEMI_MASTER} = context.window;
  const {B} = loadData();
  const overview = new Map(SEMI_MASTER.rows.map(row => [row.corp, row.k]));
  const names = new Map();
  for (const [index, book] of B.entries()) {
    if (book.ref) continue;
    const stripped = book.n.replace(/\s*\([^)]*\)/g, "");
    const koreanAlias = [...book.n.matchAll(/\(([^)]*[가-힣][^)]*)\)/g)].map(match => match[1]);
    for (const text of [book.n, stripped, ...koreanAlias]) {
      const key = normalizeCompany(text);
      if (!key) continue;
      if (!names.has(key)) names.set(key, new Set());
      names.get(key).add(index);
    }
  }

  const seen = new Set();
  const groups = COMPANY_GROUPS.filter(group => allowedGroups.test(group.id)).map(group => ({
    id: group.id,
    label: group.label,
    companies: group.companies.map(([name, corp, ticker]) => {
      if (!/^\d{8}$/.test(corp) || seen.has(corp)) throw new Error("DART 고유번호 확인 필요: " + corp);
      seen.add(corp);
      const profile = COMPANY_PROFILES[corp];
      if (!profile) throw new Error("공개 프로필이 없습니다: " + corp);
      const [classification, specialty] = COMPANY_SEGMENTS[corp] || [];
      const fallback = overview.get(corp);
      const category = classification || (fallback && fallback !== "불명확" ? fallback : "");
      const related = new Set();
      for (const alias of [name, profile.stock_name, profile.corp_name, profile.corp_name_eng]) {
        for (const index of names.get(normalizeCompany(alias)) || []) related.add(index);
      }
      const alias = BOOK_ALIASES[name];
      if (alias) for (const index of names.get(normalizeCompany(alias)) || []) related.add(index);
      const company = {corp, name};
      const facts = {ticker, legal: profile.corp_name, english: clean(profile.corp_name_eng), category, specialty,
        industry: specialty ? "" : industryOf(profile.induty_code),
        address: clean(profile.adres), founded: /^\d{8}$/.test(profile.est_dt || "") ? profile.est_dt : "",
        website: safeWebsite(profile.hm_url), book: related.size === 1 ? [...related][0] : undefined};
      for (const [key, value] of Object.entries(facts)) if (value || value === 0) company[key] = value;
      const annual = profile.financials;
      if (annual && annual.years?.length && annual.rows) {
        const years = annual.years.map((year, index) => ({year, index}))
          .filter(({index}) => metrics.some(label => Number.isFinite(annual.rows[label]?.[index])));
        const rows = metrics.map(label => [label, years.map(({index}) => {
          const value = annual.rows[label]?.[index];
          return Number.isFinite(value) ? value : null;
        })]).filter(([, cells]) => cells.some(value => value !== null));
        if (rows.length) {
          const yearLabels = years.map(item => item.year);
          const audited = profile.fin_source === "audit";
          company.annual = {years: yearLabels, rows, audited};
          const periods = reportingPeriods(profile, yearLabels, audited);
          if (periods?.some(item => item.period)) {
            company.annual.periods = periods.map(item => item.period || null);
            const reports = periods.map(item => item.receipt || null);
            if (reports.some(Boolean)) company.annual.reports = reports;
          }
        }
      }
      const filings = [];
      const titles = new Set();
      const sorted = (profile.filings || []).filter(item => receipt(item.rcept_no) && item.title?.trim())
        .map(item => ({...item, date: /^\d{8}$/.test(item.date || "") ? item.date : item.rcept_no.slice(0, 8)}))
        .sort((a, b) => b.date.localeCompare(a.date) || b.rcept_no.localeCompare(a.rcept_no));
      for (const item of sorted) {
        const title = item.title.trim().replace(/\s+/g, " ");
        if (titles.has(title)) continue;
        titles.add(title);
        filings.push([item.rcept_no, title, item.date]);
        if (filings.length === 3) break;
      }
      if (filings.length) company.filings = filings;
      return company;
    }),
  }));
  if (groups.length !== 6 || groups.some(group => !group.companies.length)) throw new Error("1~6그룹을 확인할 수 없습니다.");
  return {source: {commit: build.sha, date: build.builtAt.slice(0, 10)}, groups};
}

function safeWebsite(value) {
  if (!value) return "";
  const link = /^https?:\/\//i.test(value) ? value : "https://" + value;
  try {
    const url = new URL(link);
    return url.hostname.includes(".") && !url.username && !url.password && !url.port ? url.href : "";
  } catch {
    return "";
  }
}

const data = records();
const groups = data.groups.map(group => {
  const companies = group.companies.map(company => "      " + JSON.stringify(company)).join(",\n");
  return "    {id: " + JSON.stringify(group.id) + ", label: " + JSON.stringify(group.label) + ", companies: [\n" + companies + "\n    ]}";
});
writeFileSync(output, "// Generated by scripts/update-company-shelves.js from the published profiles.\n" +
  "globalThis.SiliconCompanyShelvesData = {\n  source: " + JSON.stringify(data.source) + ",\n  groups: [\n" +
  groups.join(",\n") + "\n  ]\n};\n");
console.log("기업 서가", data.groups.map(group => group.label + " " + group.companies.length + "곳").join(" · "));
