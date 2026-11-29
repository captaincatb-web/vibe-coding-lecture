(() => {
  "use strict";

  const data = window.SiliconCompanyShelvesData;
  if (!data) return;
  const groups = new Map(data.groups.map(group => [group.id, group]));
  const companies = data.groups.flatMap(group => group.companies.map(company => ({...company, group: group.id})));
  const byCorp = new Map(companies.map(company => [company.corp, company]));
  const number = new Intl.NumberFormat("ko-KR");
  const formatDate = value => value ? value.replace(/^(\d{4})(\d{2})(\d{2}).*$/, "$1.$2.$3") : "";
  const sangsaeng = "https://captaincatb-web.github.io/Sangsaengnews/";
  const dart = "https://dart.fss.or.kr/";
  const pageSize = 24;
  const normalize = value => String(value || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const related = {
    "증착·열처리": ["dep", "FIL"],
    "식각·세정": ["etch", "ETC"],
    "세정·CMP": ["cmp", "CMP"],
    "CMP 슬러리": ["cmp", "CMP"],
    "세정·코팅": ["clean", "ETC"],
    "플라즈마·전원": ["etch", "PLS"],
    "클린룸·유틸리티": ["infra", "FAB"],
    "온도제어·가스처리": ["infra", "FAB"],
    "진공·펌프": ["infra", "FAB"],
    "웨이퍼": ["wafer", "PRC"],
    "펠리클·마스크": ["photo", "LIT"],
    "검사·테스트": ["test", "MET"],
    "프로브카드·소켓": ["test", "TST"],
    "레이저·후공정": ["pkg", "PKG"],
    "패키지 기판·PCB": ["pkg", "PKG"],
    "패키징 소재": ["pkg", "PKG"],
  };
  const topicNames = {
    dep: "증착과 배선", etch: "식각", cmp: "CMP", clean: "웨이퍼 세정", infra: "팹 인프라",
    wafer: "웨이퍼 제조", photo: "노광", test: "전기 테스트", pkg: "패키징",
  };

  function element(tag, value, cls) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  }
  function link(label, href, cls) {
    const node = element("a", label, cls);
    node.href = href;
    return node;
  }
  function path(params = {}) {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) if (value) query.set(name, value);
    return query.size ? "#profiles?" + query : "#profiles";
  }

  function shelfCard(group) {
    const card = link("", path({group: group.id}), "profile-group-card");
    card.dataset.profileGroup = group.id;
    const info = element("span", null, "profile-group-meta");
    info.append(element("strong", group.label), element("span", number.format(group.companies.length) + "곳"));
    const preview = group.companies.slice(0, 2).map(company => company.name).join(" · ");
    card.append(info, element("span", preview, "profile-group-preview"));
    return card;
  }

  function home(host) {
    const section = element("section", null, "profile-home");
    section.setAttribute("aria-labelledby", "profile-home-title");
    const head = element("div", null, "profile-home-head");
    const title = element("h2", "기업 서가");
    title.id = "profile-home-title";
    head.append(title, link(number.format(companies.length) + "곳 전체 보기", path(), "profile-more-link"));
    const intro = element("p", "소부장 기업 프로필을 그룹별로 살펴보고 공시와 관련 공정을 함께 읽으세요.");
    const cards = element("div", null, "profile-group-grid");
    cards.append(...data.groups.map(shelfCard));
    section.append(head, intro, cards);
    host.replaceChildren(section);
  }

  function index(host, currentGroup, query, missing) {
    const header = element("header", null, "profile-catalog-head");
    const heading = element("h2", currentGroup ? groups.get(currentGroup).label + " 기업 서가" : "기업 서가");
    header.append(heading, element("p", "소부장 분석의 1~6그룹에서 기업명, 종목코드, 세부 업종으로 찾을 수 있습니다."));
    if (missing) header.append(element("p", "요청한 기업을 찾지 못했습니다. 이름이나 그룹으로 찾아보세요.", "profile-notice"));
    const tabs = element("nav", null, "profile-index-tabs");
    tabs.setAttribute("aria-label", "기업 그룹");
    const choices = [{id: "", label: "전체", companies}, ...data.groups];
    const links = choices.map(group => {
      const anchor = link(group.label + " " + number.format(group.companies.length), path({group: group.id, q: query}));
      anchor.dataset.profileGroup = group.id;
      if (group.id === currentGroup) anchor.setAttribute("aria-current", "page");
      tabs.append(anchor);
      return anchor;
    });
    const label = element("label", "기업 찾기", "profile-filter");
    const search = element("input");
    search.type = "search";
    search.placeholder = "회사명, 종목코드 또는 세부 업종";
    search.maxLength = 120;
    search.value = query;
    label.append(search);
    const status = element("p", null, "profile-result-status");
    status.setAttribute("role", "status");
    const list = element("ul", null, "profile-index-list");
    const more = element("button", "기업 더 보기", "btn profile-show-more");
    more.type = "button";
    const source = element("p", null, "profile-source");
    source.append("수록 자료 ", link("소부장 분석 기업 프로필", sangsaeng + "companies.html"),
      " · " + data.source.date.replace(/-/g, ".") + " 공개본");
    host.append(header, tabs, label, status, list, more, source);
    const groupItems = currentGroup ? companies.filter(company => company.group === currentGroup) : companies;
    const searchable = groupItems.map(company => [
      company,
      [company.name, company.ticker, company.legal, company.english, company.corp, company.category, company.specialty].map(normalize),
    ]);
    let found = [];
    let shown = 0;

    function addPage() {
      const next = found.slice(shown, shown + pageSize);
      for (const company of next) {
        const li = element("li");
        const card = link("", path({corp: company.corp, group: currentGroup || "all", q: search.value.trim()}), "profile-book-card");
        card.dataset.profileGroup = company.group;
        card.append(element("span", groups.get(company.group).label, "profile-book-group"),
          element("strong", company.name));
        const metadata = [company.specialty || company.category, company.ticker].filter(Boolean).join(" · ");
        if (metadata) card.append(element("span", metadata, "profile-book-meta"));
        li.append(card);
        list.append(li);
      }
      shown += next.length;
      more.hidden = shown >= found.length;
    }
    function apply(writeUrl) {
      const q = search.value.trim();
      const parts = q.split(/\s+/).map(normalize).filter(Boolean);
      found = searchable.filter(([, fields]) => parts.every(part => fields.some(field => field.includes(part)))).map(([company]) => company);
      links.forEach(anchor => {
        anchor.href = path({group: anchor.dataset.profileGroup, q});
      });
      if (writeUrl) history.replaceState(null, "", path({group: currentGroup, q}));
      status.textContent = found.length ? number.format(found.length) + "곳" : "조건에 맞는 기업이 없습니다.";
      list.replaceChildren();
      shown = 0;
      addPage();
    }
    search.addEventListener("input", () => apply(true));
    more.addEventListener("click", () => {
      const first = shown;
      addPage();
      list.children[first]?.querySelector("a").focus();
    });
    apply(false);
  }

  function section(title) {
    const node = element("section", null, "profile-book-section");
    node.append(element("h3", title));
    return node;
  }
  function facts(company) {
    const block = section("기업 개요");
    const rows = [
      ["법인명", company.legal],
      ["영문 법인명", company.english],
      ["분류", company.category],
      ["세부 업종", company.specialty],
      ["종목코드", company.ticker],
      ["DART 고유번호", company.corp],
      ["설립일", formatDate(company.founded)],
      ["공시 주소", company.address],
      ["홈페이지", company.website && link("공식 사이트", company.website)],
    ];
    const list = element("dl", null, "profile-facts");
    for (const [term, value] of rows) {
      if (!value) continue;
      const item = element("div");
      const detail = element("dd");
      detail.append(value);
      item.append(element("dt", term), detail);
      list.append(item);
    }
    block.append(list);
    return block;
  }

  function annual(company) {
    const block = section("연간 재무");
    if (!company.annual) {
      block.append(element("p", "이 프로필에 수록된 연간 재무 수치가 없습니다. 최신 공시는 DART에서 확인할 수 있습니다."));
      return block;
    }
    const {years, rows, audited} = company.annual;
    const container = element("div", null, "profile-table-scroll");
    const table = element("table");
    table.append(element("caption", "개별·별도 재무 · 억 원 · " + (audited ? "감사보고서" : "사업보고서")));
    const thead = element("thead");
    const head = element("tr");
    for (const text of ["항목", ...years.map(year => year + "년")]) {
      const cell = element("th", text);
      cell.scope = "col";
      head.append(cell);
    }
    thead.append(head);
    const tbody = element("tbody");
    for (const [metric, values] of rows) {
      const tr = element("tr");
      const label = element("th", metric);
      label.scope = "row";
      tr.append(label);
      for (const value of values) tr.append(element("td", value == null ? "—" : number.format(value)));
      tbody.append(tr);
    }
    table.append(thead, tbody);
    container.append(table);
    block.append(container);
    return block;
  }

  function filings(company) {
    const block = section("최근 공시");
    const list = element("ul", null, "profile-filings");
    for (const [id, title] of company.filings) {
      const item = element("li");
      const date = element("time", formatDate(id));
      date.dateTime = id.slice(0, 4) + "-" + id.slice(4, 6) + "-" + id.slice(6, 8);
      item.append(date, link(title, dart + "dsaf001/main.do?rcpNo=" + id));
      list.append(item);
    }
    block.append(list);
    return block;
  }

  function reading(company) {
    const block = section("함께 읽기");
    const topics = element("div", null, "profile-book-actions");
    if (company.book != null) topics.append(link("이 기업의 기존 서재 해설", "#b" + company.book));
    const core = window.SiliconTextbookCore;
    const [process, book] = related[company.specialty] || [null, "IND"];
    if (process) topics.append(link(topicNames[process] + " 공정", "#t-" + process));
    for (const id of new Set([book, "FIN"])) {
      if (core?.get(id)) topics.append(link(core.get(id).title, core.route(id)));
    }
    block.append(topics);
    return block;
  }

  function detail(host, company, returnGroup, query) {
    const crumbs = element("nav", null, "profile-crumbs");
    crumbs.setAttribute("aria-label", "기업 서가 위치");
    crumbs.append(link("기업 서가", path()), link(groups.get(company.group).label, path({group: company.group})));
    const book = element("article", null, "profile-reader");
    book.dataset.profileGroup = company.group;
    const head = element("header", null, "profile-reader-head");
    head.append(element("span", groups.get(company.group).label, "profile-book-group"), element("h2", company.name));
    if (company.specialty) head.append(element("p", company.specialty));
    const actions = element("div", null, "profile-book-actions");
    const disclosure = new URL("dsab001/main.do", dart);
    disclosure.search = new URLSearchParams({autoSearch: "Y", textCrpCik: company.corp});
    actions.append(link("소부장 분석 상세 프로필", sangsaeng + "profile.html#" + company.corp), link("DART 기업 공시", disclosure.href));
    head.append(actions);
    book.append(head, facts(company), annual(company));
    if (company.filings?.length) book.append(filings(company));
    book.append(reading(company));
    const source = element("p", "자료 기준 " + data.source.date.replace(/-/g, ".") + " · 소부장 분석 공개 프로필", "profile-source");
    book.append(source, link("기업 목록으로", path({group: returnGroup, q: query}), "profile-more-link"));
    host.append(crumbs, book);
  }

  function mount(host, hash) {
    const params = new URLSearchParams(hash.split("?")[1] || "");
    const requestedGroup = params.get("group");
    const group = groups.has(requestedGroup) ? requestedGroup : "";
    const query = (params.get("q") || "").slice(0, 120);
    const corp = params.get("corp");
    const company = byCorp.get(corp);
    host.replaceChildren();
    if (company) detail(host, company, requestedGroup === "all" ? "" : group || company.group, query);
    else index(host, group, query, Boolean(corp));
    const heading = host.querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }

  window.SiliconCompanyShelves = { home, mount, count: companies.length };
})();
