(() => {
  "use strict";

  const month = period => Number(period.slice(0, 4)) * 12 + Number(period.slice(5));
  const periodLabel = period => period.replace("-", ".");
  const valueFormat = new Intl.NumberFormat("ko-KR", {maximumFractionDigits: 1});
  const axisFormat = new Intl.NumberFormat("ko-KR", {notation: "compact", maximumFractionDigits: 1});
  const dashes = [[], [7, 4], [2, 4]];
  const selectedColors = ["--trend-1", "--trend-2", "--trend-3"];

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function scale(values) {
    const min = Math.min(0, ...values);
    const max = Math.max(0, ...values);
    const rough = (max - min || 1) / 4;
    const factor = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 5, 10].find(value => value * factor >= rough) * factor;
    const bottom = Math.floor(min / step);
    const top = Math.max(bottom + 1, Math.ceil(max / step));
    return {step, bottom, top};
  }

  function point(ctx, index, x, y) {
    ctx.beginPath();
    if (index === 0) ctx.arc(x, y, 4, 0, 2 * Math.PI);
    else if (index === 1) ctx.rect(x - 4, y - 4, 8, 8);
    else {
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
    }
    ctx.fill();
  }

  function draw(canvas, rows, series, selectedPeriod, unit) {
    const {clientWidth: width, clientHeight: height} = canvas;
    if (width < 120 || !height) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const theme = getComputedStyle(canvas);
    const color = name => theme.getPropertyValue(name).trim();
    const {step, bottom, top} = scale(series.flatMap(points => points.map(item => item.value)));
    const left = 48, right = width - 28, topEdge = 22, bottomEdge = height - 30;
    const first = month(rows[0].period), last = month(rows.at(-1).period);
    const x = period => first === last ? (left + right) / 2 : left + (month(period) - first) / (last - first) * (right - left);
    const y = value => bottomEdge - (value / step - bottom) / (top - bottom) * (bottomEdge - topEdge);
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = color("--muted");
    ctx.textAlign = "right";
    ctx.fillText(unit, left - 6, 11);
    for (let tick = bottom; tick <= top; tick++) {
      const position = y(tick * step);
      ctx.beginPath();
      ctx.strokeStyle = color(tick === 0 ? "--muted" : "--line");
      ctx.moveTo(left, position);
      ctx.lineTo(right, position);
      ctx.stroke();
      ctx.fillText(axisFormat.format(tick * step), left - 6, position + 4);
    }
    ctx.textAlign = "center";
    let previous = -Infinity;
    for (const [index, {period}] of rows.entries()) {
      const px = x(period);
      if (index > 0 && index < rows.length - 1 && (px - previous < 57 || right - px < 57)) continue;
      ctx.fillText(periodLabel(period), px, height - 10);
      previous = px;
    }
    if (selectedPeriod) {
      ctx.strokeStyle = color("--muted");
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(x(selectedPeriod), topEdge);
      ctx.lineTo(x(selectedPeriod), bottomEdge);
      ctx.stroke();
    }
    series.forEach((points, index) => {
      ctx.strokeStyle = ctx.fillStyle = color(selectedColors[index]);
      ctx.lineWidth = 2;
      ctx.setLineDash(dashes[index]);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        if (month(b.period) - month(a.period) !== 12) continue;
        ctx.beginPath();
        ctx.moveTo(x(a.period), y(a.value));
        ctx.lineTo(x(b.period), y(b.value));
        ctx.stroke();
      }
      for (const {period, value} of points) point(ctx, index, x(period), y(value));
    });
  }

  function mount(host, rows, requested, onMetric, period) {
    const metricKeys = window.SiliconCompanyCompare.metrics.filter(name =>
      rows.some(({columns}) => columns.some(column => Number.isFinite(column.values.get(name)))));
    if (!metricKeys.length) return {setPeriod() {}};
    const companies = rows[0].columns.map(column => column.company);
    const heading = element("h3", "결산 시점별 추이");
    heading.id = "profile-trend-title";
    host.setAttribute("aria-labelledby", heading.id);
    const header = element("div", null, "profile-trend-head");
    const control = element("div", null, "profile-compare-period");
    const label = element("label", "지표");
    const select = element("select");
    select.id = "profile-trend-metric";
    label.htmlFor = select.id;
    for (const metric of metricKeys) select.add(new Option(metric, metric));
    if (metricKeys.includes(requested)) select.value = requested;
    control.append(label, select);
    header.append(heading, control);
    const legend = element("ul", null, "profile-trend-legend");
    companies.forEach((company, index) => {
      const entry = element("li", company.name);
      entry.dataset.series = String(index);
      legend.append(entry);
    });
    const canvas = element("canvas", null, "profile-trend-plot");
    canvas.setAttribute("aria-hidden", "true");
    const values = element("details", null, "profile-trend-values");
    values.append(element("summary", "기간별 수치 보기"));
    const numberTable = element("table");
    values.append(numberTable);
    const explanation = element("p", "선은 결산월이 같고 1년 간격으로 자료가 있는 구간을 연결합니다.", "profile-source");
    host.append(header, legend, canvas, explanation, values);
    let series, unit;

    function redraw() {
      draw(canvas, rows, series, period, unit);
    }
    function rebuild() {
      const metric = select.value;
      unit = metric === "영업이익률" ? "%" : "억 원";
      series = companies.map((_, index) => rows.flatMap(({period, columns}) => {
        const value = columns[index].values.get(metric);
        return Number.isFinite(value) ? [{period, value}] : [];
      }));
      const thead = element("thead");
      const header = element("tr");
      for (const title of ["결산 연월", ...companies.map(company => company.name)]) {
        const th = element("th", title);
        th.scope = "col";
        header.append(th);
      }
      thead.append(header);
      const tbody = element("tbody");
      for (const {period, columns} of rows) {
        const row = element("tr");
        const th = element("th", periodLabel(period));
        th.scope = "row";
        row.append(th);
        for (const {values} of columns) {
          const value = values.get(metric);
          row.append(element("td", Number.isFinite(value) ? valueFormat.format(value) : "—"));
        }
        tbody.append(row);
      }
      numberTable.replaceChildren(element("caption", metric + " · " + unit), thead, tbody);
      redraw();
    }
    select.addEventListener("change", () => {
      rebuild();
      onMetric(select.value);
    });
    const resize = new ResizeObserver(redraw);
    const theme = new MutationObserver(() => {
      if (canvas.isConnected) redraw();
      else cleanup();
    });
    function cleanup() {
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("hashchange", cleanup);
    }
    window.addEventListener("hashchange", cleanup, {once: true});
    resize.observe(canvas);
    theme.observe(document.documentElement, {attributeFilter: ["data-theme"]});
    rebuild();
    return {
      setPeriod(value) {
        period = value;
        redraw();
      },
      get metric() { return select.value; },
    };
  }

  window.SiliconCompanyTrend = {mount};
})();
