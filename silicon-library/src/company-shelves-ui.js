(() => {
  "use strict";

  const data = window.SiliconCompanyShelvesData;
  if (!data) return;
  const groups = new Map(data.groups.map(group => [group.id, group]));
  const companies = data.groups.flatMap(group => group.companies.map(company => ({...company, group: group.id})));
  const byCorp = new Map(companies.map(company => [company.corp, company]));
  const byBook = new Map(companies.filter(company => Number.isInteger(company.book)).map(company => [company.book, company.corp]));
  const compare = window.SiliconCompanyCompare;
  const selectionKey = "siliconLibrary:companyComparison:v1";
  let selected = [];
  try { selected = compare.selection(JSON.parse(sessionStorage.getItem(selectionKey)), byCorp); } catch {}
  const number = new Intl.NumberFormat("ko-KR");
  const decimal = new Intl.NumberFormat("ko-KR", {maximumFractionDigits: 1});
  const formatPeriod = period => period.replace("-", ".");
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
  function choose(corp, adding) {
    if (adding && selected.length < compare.limit && !selected.includes(corp)) selected.push(corp);
    if (!adding) selected = selected.filter(id => id !== corp);
    try { sessionStorage.setItem(selectionKey, JSON.stringify(selected)); } catch {}
  }
  function comparisonPanel(onRemove) {
    const box = element("div", null, "profile-comparison-panel");
    const status = element("p");
    status.setAttribute("role", "status");
    const chips = element("div", null, "profile-comparison-chips");
    const actions = element("div", null, "profile-comparison-actions");
    box.append(status, chips, actions);
    function update({group, q, picking, detail = false}) {
      box.hidden = !picking && selected.length === 0;
      status.textContent = selected.length === compare.limit ? "3곳 선택 · 최대 선택 수" :
        selected.length ? selected.length + "곳 선택 · 최대 3곳" : "비교할 기업을 2~3곳 선택하세요.";
      chips.replaceChildren(...selected.map(corp => {
        const company = byCorp.get(corp);
        const button = element("button", company.name + " ×");
        button.type = "button";
        button.setAttribute("aria-label", company.name + " 비교 선택 해제");
        button.addEventListener("click", () => {
          choose(corp, false);
          onRemove();
        });
        return button;
      }));
      const links = [];
      if (selected.length >= 2) links.push(link("재무 비교하기", path({compare: selected.join(","), group, q}), "profile-compare-launch"));
      if (detail && selected.length > 0) links.push(link("비교할 기업 더 고르기", path({pick: "1"})));
      actions.replaceChildren(...links);
    }
    return {box, update};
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
    const intro = element("p", "소부장 분석 1~6그룹의 기업 프로필과 공시, 관련 공정을 살펴보세요.");
    const cards = element("div", null, "profile-group-grid");
    cards.append(...data.groups.map(shelfCard));
    section.append(head, intro, cards);
    host.replaceChildren(section);
  }

  function index(host, currentGroup, query, missing, pickMode) {
    const header = element("header", null, "profile-catalog-head");
    const heading = element("h2", currentGroup ? groups.get(currentGroup).label + " 기업 서가" : "기업 서가");
    header.append(heading);
    if (!currentGroup) header.append(element("p", "수록 범위는 소부장 분석 1~6그룹입니다."));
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
    let picking = pickMode;
    const pick = element("button", "비교 선택", "btn profile-pick-toggle");
    pick.type = "button";
    pick.addEventListener("click", () => {
      picking = !picking;
      writeRoute();
      updateLinks();
      updateSelection();
    });
    controls.append(pick);
    const panel = comparisonPanel(() => {
      updateSelection();
      pick.focus();
    });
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
    host.append(header, tabs, controls, panel.box, status, allGroups, list, more, source);
    let found = [];
    let shown = 0;

    function writeRoute() {
      history.replaceState(null, "", path({group: currentGroup, q: search.value.trim(), pick: picking ? "1" : ""}));
    }
    function updateSelection() {
      pick.setAttribute("aria-pressed", String(picking));
      for (const control of list.querySelectorAll(".profile-card-pick")) {
        const input = control.querySelector("input");
        control.hidden = !picking;
        input.checked = selected.includes(input.value);
        input.disabled = selected.length >= compare.limit && !input.checked;
      }
      panel.update({group: currentGroup, q: search.value.trim(), picking});
    }
    function updateLinks() {
      const q = search.value.trim();
      const flags = {q, pick: picking ? "1" : ""};
      for (const {anchor} of links) anchor.href = path({group: anchor.dataset.profileGroup, ...flags});
      allGroups.href = path(flags);
      for (const card of list.querySelectorAll(".profile-book-card")) {
        card.href = path({corp: card.dataset.corp, group: currentGroup || "all", ...flags});
      }
    }
    function addPage(amount = pageSize) {
      const next = found.slice(shown, shown + amount);
      for (const company of next) {
        const li = element("li");
        const card = link("", path({corp: company.corp}), "profile-book-card");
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
        const control = element("label", null, "profile-card-pick");
        const checkbox = element("input");
        checkbox.type = "checkbox";
        checkbox.value = company.corp;
        checkbox.setAttribute("aria-label", company.name + " 비교 선택");
        checkbox.addEventListener("change", () => {
          choose(company.corp, checkbox.checked);
          updateSelection();
        });
        control.append(checkbox, "비교 선택");
        li.append(card, control);
        list.append(li);
      }
      shown += next.length;
      more.hidden = shown >= found.length;
      if (!more.hidden) more.textContent = "기업 " + Math.min(pageSize, found.length - shown) + "곳 더 보기";
      if (found.length) status.textContent = "총 " + number.format(found.length) + "곳 중 " + number.format(shown) + "곳 표시";
      updateLinks();
      updateSelection();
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
        total.textContent = number.format(key ? totals.get(key) || 0 : matches.length) + "곳";
      }
      clear.hidden = !search.value;
      allGroups.hidden = !currentGroup || found.length > 0 || matches.length === 0;
      if (writeUrl) writeRoute();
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
      ["공시 업종", company.industry],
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
    const {years, periods, rows, audited} = company.annual;
    const container = element("div", null, "profile-table-scroll");
    const table = element("table");
    table.append(element("caption", "개별·별도 재무 · 억 원 · " + (audited ? "감사보고서" : "사업보고서")));
    const thead = element("thead");
    const head = element("tr");
    const headings = years.map((year, index) => periods?.[index] ? formatPeriod(periods[index]) : year + " 사업연도");
    for (const text of ["항목", ...headings]) {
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
    const [process, book] = window.SiliconCompanyShelfTopics(company.specialty);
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

  function disclosureLink(company) {
    const url = new URL("dsab001/main.do", dart);
    url.search = new URLSearchParams({autoSearch: "Y", textCrpCik: company.corp});
    return url.href;
  }

  function columnSource({company, receipt}) {
    return receipt ? dart + "dsaf001/main.do?rcpNo=" + receipt : disclosureLink(company);
  }

  function renderComparison(host, codes, group, q, requested, requestedMetric) {
    const header = element("header", null, "profile-catalog-head");
    const nav = element("nav", null, "profile-crumbs");
    nav.setAttribute("aria-label", "기업 서가 위치");
    nav.append(link("기업 목록으로", path({group, q, pick: "1"})));
    header.append(nav, element("h2", "기업 재무 비교"));
    host.append(header);
    if (codes.length < 2) {
      host.append(element("p", "기업 목록에서 비교할 기업을 2~3곳 선택하세요."));
      return;
    }
    const companiesToCompare = codes.map(corp => byCorp.get(corp));
    const initial = compare.summary(companiesToCompare, requested);
    const historyRows = compare.timeline(companiesToCompare);
    const periodControl = element("div", null, "profile-compare-period");
    const label = element("label", "결산 시점");
    const dropdown = element("select");
    dropdown.id = "profile-compare-period";
    label.htmlFor = dropdown.id;
    for (const [period, count] of initial.available) {
      dropdown.add(new Option(formatPeriod(period) + " · " + count + "곳", period, false, period === initial.period));
    }
    periodControl.append(label, dropdown);
    if (initial.available.length) {
      const toolbar = element("div", null, "profile-compare-toolbar");
      const download = element("button", "전체 기간 CSV", "btn");
      download.type = "button";
      download.addEventListener("click", () => {
        const csv = compare.csv(historyRows, columnSource, data.source.date);
        const href = URL.createObjectURL(new Blob([csv], {type: "text/csv;charset=utf-8"}));
        const file = link("", href);
        file.download = "silicon-library-financial-comparison.csv";
        file.click();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
      });
      toolbar.append(periodControl, download);
      host.append(toolbar);
    }
    const results = element("div", null, "profile-compare-results");
    const trendHost = element("section", null, "profile-compare-trend");
    trendHost.hidden = !historyRows.length;
    const sourceHost = element("div", null, "profile-compare-evidence");
    host.append(results, trendHost, sourceHost);

    let trend;
    function writeRoute(metric) {
      history.replaceState(null, "", path({compare: codes.join(","), group, q, period: dropdown.value, metric}));
    }

    function render(model) {
      results.replaceChildren();
      if (!model.period) {
        results.append(element("p", "선택 기업의 결산 시점을 확인할 수 있는 재무 수치가 없습니다.", "profile-notice"));
      } else {
        const {columns, coverage, period} = model;
        if (coverage < columns.length) results.append(element("p",
          formatPeriod(period) + " 결산 자료는 선택한 " + columns.length + "곳 중 " + coverage + "곳에서 확인됩니다.", "profile-notice"));
        const table = element("table");
        table.append(element("caption", formatPeriod(period) + " 결산 · 개별·별도 재무 · 억 원"));
        const thead = element("thead");
        const head = element("tr");
        const metric = element("th", "항목");
        metric.scope = "col";
        head.append(metric);
        for (const {company} of columns) {
          const th = element("th");
          th.scope = "col";
          th.append(link(company.name, path({corp: company.corp})));
          head.append(th);
        }
        thead.append(head);
        const tbody = element("tbody");
        for (const label of compare.metrics) {
          if (!columns.some(column => Number.isFinite(column.values.get(label)))) continue;
          const row = element("tr");
          const th = element("th", label);
          th.scope = "row";
          row.append(th);
          for (const column of columns) {
            const value = column.values.get(label);
            const display = Number.isFinite(value) ? label === "영업이익률" ? decimal.format(value) + "%" : number.format(value) : "—";
            row.append(element("td", display));
          }
          tbody.append(row);
        }
        table.append(thead, tbody);
        results.append(table, element("p", "— 수치 미확인 · 영업이익률은 표의 매출액과 영업이익으로 계산", "profile-source"));
      }
      const sources = section("자료 출처");
      const list = element("ul", null, "profile-compare-sources");
      for (const {company, source, receipt, reason} of model.columns) {
        const item = element("li");
        item.append(element("strong", company.name), element("span", reason || source));
        item.append(link(receipt ? source + " 원문" : "DART 공시 목록",
          columnSource({company, receipt})));
        item.append(link("소부장 분석 프로필", sangsaeng + "profile.html#" + company.corp));
        list.append(item);
      }
      sources.append(list, element("p", "소부장 분석 프로필 " + data.source.date.replace(/-/g, ".") + " 게시본", "profile-source"));
      sourceHost.replaceChildren(sources);
    }
    render(initial);
    if (historyRows.length) trend = window.SiliconCompanyTrend.mount(trendHost, historyRows, requestedMetric, writeRoute, initial.period);
    dropdown.addEventListener("change", () => {
      writeRoute(trend?.metric);
      render(compare.summary(companiesToCompare, dropdown.value));
      trend?.setPeriod(dropdown.value);
    });
  }

  function detail(host, company, returnGroup, query, picking, from) {
    const crumbs = element("nav", null, "profile-crumbs");
    crumbs.setAttribute("aria-label", "기업 서가 위치");
    crumbs.append(link("기업 목록으로", path({group: returnGroup, q: query, pick: picking ? "1" : ""})));
    if (from) crumbs.append(link("통합 탐색으로", from));
    const book = element("article", null, "profile-reader");
    book.dataset.profileGroup = company.group;
    const head = element("header", null, "profile-reader-head");
    head.append(element("span", groups.get(company.group).label, "profile-book-group"), element("h2", company.name));
    const actions = element("div", null, "profile-book-actions");
    const toggle = element("button", "비교에 추가", "btn profile-reader-pick");
    toggle.type = "button";
    const panel = comparisonPanel(() => {
      updateSelection();
      toggle.focus();
    });
    function updateSelection() {
      const active = selected.includes(company.corp);
      toggle.setAttribute("aria-pressed", String(active));
      toggle.textContent = active ? "비교에서 빼기" : "비교에 추가";
      toggle.disabled = !active && selected.length >= compare.limit;
      panel.update({group: returnGroup, q: query, detail: true});
    }
    toggle.addEventListener("click", () => {
      choose(company.corp, !selected.includes(company.corp));
      updateSelection();
    });
    actions.append(link("소부장 분석 상세 프로필", sangsaeng + "profile.html#" + company.corp),
      link("DART 기업 공시", disclosureLink(company)), toggle);
    head.append(actions, panel.box);
    updateSelection();
    const summary = element("div", null, "profile-reader-grid");
    summary.append(facts(company), annual(company));
    book.append(head, summary);
    if (window.SiliconCompanyExplain) book.append(window.SiliconCompanyExplain.section(company));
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
    const picking = params.get("pick") === "1";
    const origin = params.get("from") || "";
    const from = /^#explore(?:\?|$)/.test(origin) && origin.length <= 2048 ? origin : "";
    host.replaceChildren();
    let restored;
    if (params.has("compare")) {
      const codes = compare.selection(params.get("compare").split(","), byCorp);
      renderComparison(host, codes, group, query, params.get("period"), params.get("metric"));
    } else if (company) detail(host, company, requestedGroup === "all" ? "" : group || company.group, query, picking, from);
    else restored = index(host, group, query, Boolean(corp), picking);
    if (restored) {
      restored.focus({preventScroll: true});
      restored.scrollIntoView({block: "center"});
      return;
    }
    const heading = host.querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }

  function bookProfileURL(index) {
    const corp = byBook.get(index);
    return corp ? path({corp}) : "";
  }
  window.SiliconCompanyShelves = { home, mount, bookProfileURL, count: companies.length };
})();
