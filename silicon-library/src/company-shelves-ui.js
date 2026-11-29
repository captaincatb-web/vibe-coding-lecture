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
  const searchable = companies.map(company => ({
    company,
    fields: [company.name, company.ticker, company.legal, company.english, company.corp, company.category, company.specialty].map(normalize),
  }));
  let lastOpened;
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
    header.append(heading);
    if (missing) header.append(element("p", "요청한 기업을 찾지 못했습니다. 이름이나 그룹으로 찾아보세요.", "profile-notice"));
    const tabs = element("nav", null, "profile-index-tabs");
    tabs.setAttribute("aria-label", "기업 그룹");
    const choices = [{id: "", label: "전체", companies}, ...data.groups];
    const links = choices.map(group => {
      const anchor = link("", path({group: group.id, q: query}));
      const total = element("span", null, "profile-tab-count");
      anchor.append(element("span", group.label.replace(/^(\d)그룹 · /, "$1 · ")), total);
      anchor.dataset.profileGroup = group.id;
      if (group.id === currentGroup) anchor.setAttribute("aria-current", "page");
      tabs.append(anchor);
      return {anchor, total};
    });
    const label = element("label", "기업 찾기", "profile-filter");
    const search = element("input");
    search.type = "search";
    search.placeholder = "회사명, 종목코드 또는 세부 업종";
    search.maxLength = 120;
    search.value = query;
    const controls = element("div", null, "profile-search-controls");
    label.append(search);
    const clear = element("button", "검색어 지우기", "btn profile-search-clear");
    clear.type = "button";
    clear.addEventListener("click", () => {
      search.value = "";
      apply(true);
      search.focus();
    });
    controls.append(label, clear);
    const status = element("p", null, "profile-result-status");
    status.setAttribute("role", "status");
    const list = element("ul", null, "profile-index-list");
    const more = element("button", "기업 더 보기", "btn profile-show-more");
    more.type = "button";
    const allGroups = link("전체 그룹에서 다시 검색", path({q: query}), "profile-more-link profile-empty-scope");
    allGroups.hidden = true;
    const source = element("p", null, "profile-source");
    source.append("수록 자료 ", link("소부장 분석 기업 프로필", sangsaeng + "companies.html"),
      " · " + data.source.date.replace(/-/g, ".") + " 게시본 · ",
      link("재무와 공시 읽는 법", "#textbook?book=FIN"));
    host.append(header, tabs, controls, status, allGroups, list, more, source);
    let found = [];
    let shown = 0;

    function addPage(amount = pageSize) {
      const next = found.slice(shown, shown + amount);
      for (const company of next) {
        const li = element("li");
        const card = link("", path({corp: company.corp, group: currentGroup || "all", q: search.value.trim()}), "profile-book-card");
        card.dataset.profileGroup = company.group;
        card.dataset.corp = company.corp;
        card.addEventListener("click", event => {
          if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
            lastOpened = {corp: company.corp, group: currentGroup, query: search.value.trim(), shown};
          }
        });
        if (!currentGroup) card.append(element("span", groups.get(company.group).label, "profile-book-group"));
        card.append(element("strong", company.name));
        const category = groups.get(company.group).label.includes(" · ") ? "" : company.category;
        const metadata = [company.specialty || category, company.ticker].filter(Boolean).join(" · ");
        if (metadata) card.append(element("span", metadata, "profile-book-meta"));
        li.append(card);
        list.append(li);
      }
      shown += next.length;
      more.hidden = shown >= found.length;
      if (!more.hidden) more.textContent = "기업 " + Math.min(pageSize, found.length - shown) + "곳 더 보기";
      if (found.length) status.textContent = "총 " + number.format(found.length) + "곳 중 " + number.format(shown) + "곳 표시";
    }
    function apply(writeUrl, amount = pageSize) {
      const q = search.value.trim();
      const parts = q.split(/\s+/).map(normalize).filter(Boolean);
      const normalized = normalize(q);
      const matches = searchable.filter(({fields}) => parts.every(part => fields.some(field => field.includes(part))));
      if (normalized) matches.sort((a, b) => Number(b.fields.includes(normalized)) - Number(a.fields.includes(normalized)));
      const totals = new Map();
      for (const {company} of matches) totals.set(company.group, (totals.get(company.group) || 0) + 1);
      found = matches.filter(({company}) => !currentGroup || company.group === currentGroup).map(({company}) => company);
      for (const {anchor, total} of links) {
        const key = anchor.dataset.profileGroup;
        anchor.href = path({group: key, q});
        total.textContent = number.format(key ? totals.get(key) || 0 : matches.length) + "곳";
      }
      clear.hidden = !search.value;
      allGroups.hidden = !currentGroup || found.length > 0 || matches.length === 0;
      allGroups.href = path({q});
      if (writeUrl) history.replaceState(null, "", path({group: currentGroup, q}));
      if (!found.length) status.textContent = "조건에 맞는 기업이 없습니다.";
      list.replaceChildren();
      shown = 0;
      addPage(amount);
    }
    search.addEventListener("input", () => apply(true));
    more.addEventListener("click", () => {
      const first = shown;
      addPage();
      list.children[first]?.querySelector("a").focus();
    });
    const restore = lastOpened?.group === currentGroup && lastOpened.query === query ? lastOpened : null;
    apply(false, restore?.shown || pageSize);
    if (restore) lastOpened = null;
    return restore ? list.querySelector('[data-corp="' + restore.corp + '"]') : null;
  }

  function section(title) {
    const node = element("section", null, "profile-book-section");
    node.append(element("h3", title));
    return node;
  }
  function facts(company) {
    const block = section("기업 개요");
    const groupCategory = groups.get(company.group).label.split(" · ")[1];
    const rows = [
      ["법인명", company.legal],
      ["영문 법인명", company.english],
      ["소부장 분석 분류", company.category === groupCategory ? "" : company.category],
      ["세부 업종", company.specialty === company.category ? "" : company.specialty],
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
      block.append(element("p", "수록된 연간 재무 수치가 없습니다."));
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
    if (rows.some(([, values]) => values.includes(null))) block.append(element("p", "— 수치 미확인", "profile-table-note"));
    return block;
  }

  function filings(company) {
    const block = section("수록 공시");
    const list = element("ul", null, "profile-filings");
    for (const [id, title, received] of company.filings) {
      const item = element("li");
      const day = received || id.slice(0, 8);
      const date = element("time", formatDate(day));
      date.dateTime = day.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      item.append(date, link(title, dart + "dsaf001/main.do?rcpNo=" + id));
      list.append(item);
    }
    block.append(list);
    return block;
  }

  function reading(company) {
    const [process, book] = related[company.specialty] || [];
    if (company.book == null && !process) return null;
    const block = section("함께 읽기");
    const topics = element("div", null, "profile-book-actions");
    if (company.book != null) topics.append(link("이 기업의 서재 해설", "#b" + company.book));
    const core = window.SiliconTextbookCore;
    if (process) topics.append(link(topicNames[process] + " 공정", "#t-" + process));
    if (book && core?.get(book)) topics.append(link(core.get(book).title, core.route(book)));
    block.append(topics);
    return block;
  }

  function detail(host, company, returnGroup, query) {
    const crumbs = element("nav", null, "profile-crumbs");
    crumbs.setAttribute("aria-label", "기업 서가 위치");
    crumbs.append(link("기업 목록으로", path({group: returnGroup, q: query})));
    const book = element("article", null, "profile-reader");
    book.dataset.profileGroup = company.group;
    const head = element("header", null, "profile-reader-head");
    head.append(element("span", groups.get(company.group).label, "profile-book-group"), element("h2", company.name));
    const actions = element("div", null, "profile-book-actions");
    const disclosure = new URL("dsab001/main.do", dart);
    disclosure.search = new URLSearchParams({autoSearch: "Y", textCrpCik: company.corp});
    actions.append(link("소부장 분석 상세 프로필", sangsaeng + "profile.html#" + company.corp), link("DART 기업 공시", disclosure.href));
    head.append(actions);
    const summary = element("div", null, "profile-reader-grid");
    summary.append(facts(company), annual(company));
    book.append(head, summary);
    if (company.filings?.length) book.append(filings(company));
    const links = reading(company);
    if (links) book.append(links);
    const source = element("p", "소부장 분석 프로필 " + data.source.date.replace(/-/g, ".") + " 게시본", "profile-source");
    book.append(source);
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
    let restored;
    if (company) detail(host, company, requestedGroup === "all" ? "" : group || company.group, query);
    else restored = index(host, group, query, Boolean(corp));
    if (restored) {
      restored.focus({preventScroll: true});
      restored.scrollIntoView({block: "center"});
      return;
    }
    const heading = host.querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }

  window.SiliconCompanyShelves = { home, mount, count: companies.length };
})();
