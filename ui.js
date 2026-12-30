(function (root) {
  "use strict";
  const h = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") node.textContent = v;
      else if (k === "raw") { if (v) node.setAttribute("data-user-content", ""); }
      else if (k === "class") node.className = v;
      else if (k.startsWith("on") && typeof v === "function")
        node.addEventListener(k.slice(2), v);
      else if (v !== false && v !== null && v !== undefined)
        node.setAttribute(k, String(v));
    }
    for (const child of [].concat(children)) {
      if (child !== null && child !== undefined)
        node.append(
          child instanceof Node
            ? child
            : document.createTextNode(String(child)),
        );
    }
    if (!attrs.raw && root.PandaoLang) root.PandaoLang.apply(node);
    return node;
  };
  function clear(node) {
    node.replaceChildren();
    return node;
  }
  function setText(node, value) {
    if (!node) return;
    if (root.PandaoLang) root.PandaoLang.set(node, value);
    else node.textContent = String(value ?? "");
  }
  const ICONS = {
    menu: "M3 6h18M3 12h18M3 18h18",
    undo: "M9 5l-6 6 6 6M4 11h11q6 0 6 7",
    local: "M12 3l8 3v6q0 6-8 9-8-3-8-9V6zM8 12l3 3 5-6",
    save: "M12 3v12m-5-5 5 5 5-5M4 14v4a2 2 0 002 2h12a2 2 0 002-2v-4",
    print: "M7 8V3h10v5M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2M7 14h10v7H7z",
    copy: "M9 9h10v10a2 2 0 01-2 2H9a2 2 0 01-2-2V11a2 2 0 012-2Zm-3 6H5a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v1",
    search: "M11 4a7 7 0 107 7 7 7 0 00-7-7Zm5 12 5 5",
    tools: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    box: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
    table: "M4 5h16v14H4zM4 10h16M10 10v9",
    book: "M5 4h9a3 3 0 013 3v13H8a3 3 0 01-3-3zM17 7h2v13H8",
  };
  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", ICONS[name] || ICONS.tools);
    svg.append(path);
    return svg;
  }
  const BRAND_SVG =
    '<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#2563eb" d="M2 13Q2 9 6 9H10Q11 17 18 18V22Q18 26 14 26H6Q2 26 2 22Z"/><path fill="#e51e50" d="M12 6Q12 2 16 2H22Q26 2 26 6V12Q26 16 22 16H20Q13 16 12 9Z"/></svg>';
  function brand() {
    const node = h("div", { class: "brand" });
    node.innerHTML = BRAND_SVG + "<span>PANDAO</span>";
    return node;
  }
  const TOOLS = [
    ["profit", "利润测算", "calc"],
    ["quote", "报价核对", "quote"],
    ["meeting", "会议任务", "meeting"],
    ["inventory", "库存与补货", "box"],
    ["reconcile", "表格对账", "table"],
    ["knowledge", "资料检索", "book"],
    ["cashflow", "现金流预算", "cash"],
    ["funnel", "客户转化", "funnel"],
    ["receivables", "应收账款", "receivables"],
    ["schedule", "工期排程", "schedule"],
    ["suppliers", "供应商评分", "suppliers"],
    ["timesheet", "工时与费用", "timesheet"],
  ];
  function panel(title) {
    const el = h("section", { class: "panel" }, h("h2", { text: title }));
    return el;
  }
  function field(label, name, value = "", type = "text", options = null) {
    const input = options
      ? h(
          "select",
          { name, id: name },
          options.map((o) =>
            h("option", {
              value: typeof o === "string" ? o : o[0],
              text: typeof o === "string" ? o : o[1],
            }),
          ),
        )
      : h(type === "textarea" ? "textarea" : "input", {
          name,
          id: name,
          type: type === "textarea" ? null : type,
          value: type === "textarea" ? null : value,
          step: type === "number" ? "any" : null,
        });
    input.value = value;
    const wrap = h("label", { class: "field" }, [
      h("span", { text: label }),
      input,
    ]);
    return { wrap, input };
  }
  function button(text, fn, primary = false) {
    return h("button", {
      type: "button",
      class: "btn" + (primary ? " primary" : ""),
      text,
      onclick: run(fn),
    });
  }
  function actions(...buttons) {
    return h("div", { class: "actions" }, buttons);
  }
  function notice(message, error = false) {
    const n = document.querySelector("#notice");
    if (!n) return;
    setText(n, message);
    n.className = "notice show" + (error ? " error" : "");
    if (error) n.scrollIntoView({ block: "nearest" });
  }
  function run(fn) {
    return (...args) => {
      try {
        const n = document.querySelector("#notice");
        if (n) n.className = "notice";
        const r = fn(...args);
        if (r && typeof r.then === "function")
          r.catch((e) => notice(e.message, true));
      } catch (e) {
        notice(e.message, true);
      }
    };
  }
  let demoActive = true;
  function setDemo(flag) {
    demoActive = !!flag;
    document.body.setAttribute("data-demo", demoActive ? "1" : "0");
  }
  function markEdited() {
    if (demoActive) setDemo(false);
  }
  function source(text, options = {}) {
    const el = document.querySelector("#source");
    const isDemo = options.isDemo === true || String(text) === "演示数据";
    if (el) {
      if (isDemo) {
        el.textContent = "";
        el.hidden = true;
      } else {
        el.hidden = false;
        setText(el, text);
      }
    }
    if (options.isDemo !== undefined) setDemo(options.isDemo);
  }
  let presetList = [],
    presetCapture = null,
    presetRestore = null,
    activePreset = 0,
    undoState = null;
  function renderPresets() {
    const host = document.querySelector("#presets");
    if (!host) return;
    [...host.children].forEach((node, index) =>
      node.setAttribute("aria-pressed", index === activePreset ? "true" : "false"),
    );
  }
  function renderUndo() {
    const node = document.querySelector("#undo");
    if (node) node.hidden = !undoState;
  }
  function applyPreset(index) {
    if (!presetList[index]) return;
    undoState = {
      snapshot: presetCapture ? presetCapture() : null,
      demo: demoActive,
      index: activePreset,
    };
    activePreset = index;
    presetList[index].apply();
    setDemo(true);
    renderPresets();
    renderUndo();
  }
  function undo() {
    if (!undoState) return;
    if (presetRestore) presetRestore(undoState.snapshot);
    setDemo(undoState.demo);
    activePreset = undoState.index;
    undoState = null;
    renderPresets();
    renderUndo();
  }
  function presets(list, options = {}) {
    presetList = list || [];
    presetCapture = options.capture || null;
    presetRestore = options.restore || null;
    activePreset = options.active || 0;
    const host = document.querySelector("#presets");
    if (!host) return;
    clear(host);
    presetList.forEach((preset, index) =>
      host.append(
        h("button", {
          type: "button",
          "aria-pressed": index === activePreset ? "true" : "false",
          text: preset.label,
          onclick: run(() => applyPreset(index)),
        }),
      ),
    );
    renderUndo();
  }
  function hud(data = {}) {
    const card = document.querySelector("#hud");
    if (!card) return;
    if (data.eyebrow) setText(document.querySelector("#hud-eyebrow"), data.eyebrow);
    if (data.kpi !== undefined)
      setText(document.querySelector("#hud-kpi"), data.kpi);
    setText(document.querySelector("#hud-unit"), data.unit || "");
    const badge = document.querySelector("#hud-badge");
    if (badge) {
      setText(badge, data.badge || "");
      badge.hidden = !data.badge;
    }
    const host = document.querySelector("#hud-metrics");
    if (host && data.metrics) {
      clear(host);
      for (const [label, value] of data.metrics)
        host.append(
          h("div", {}, [h("span", { text: label }), h("b", { text: value })]),
        );
    }
    const buddy = document.querySelector(".buddy");
    const buddyText = document.querySelector("#buddy-text");
    if (buddyText) setText(buddyText, data.status || "");
    if (buddy) buddy.hidden = !data.status;
    if (data.tone) document.body.setAttribute("data-tone", data.tone);
    card.setAttribute("data-empty", data.empty ? "1" : "0");
  }
  async function copyText(text) {
    const value = String(text ?? "");
    if (!value) throw Error("没有可复制的内容");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (e) {
      /* 浏览器拒绝时改用选区复制 */
    }
    const area = h("textarea", {
      style: "position:fixed;left:-9999px;top:0;opacity:0",
      "aria-hidden": "true",
    });
    area.value = value;
    document.body.append(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (e) {
      copied = false;
    }
    area.remove();
    if (!copied) throw Error("浏览器未允许复制，请手动选中文字复制");
    return true;
  }
  function mount(meta) {
    document.title = meta.title + " · PANDAO";
    const panda = document.getElementById("panda");
    clear(document.body);
    const nav = h("nav", { "aria-label": "工具导航" });
    for (const [id, label] of TOOLS) {
      const link = h("a", {
        href: "https://tianchaodaxing-beep.github.io/pandao-" + id + "/",
        text: label,
      });
      if (id === meta.id) {
        link.setAttribute("aria-current", "page");
        link.append(h("i", { class: "dot" }));
      }
      nav.append(link);
    }
    const hub = h("a", { href: "https://github.com/tianchaodaxing-beep/pandao-open-tools", target: "_blank", rel: "noopener" }, ["全部工具", " (12)"]);
    nav.append(hub);
    const preferences = h("div", { class: "preferences" }, [
      h("div", { id: "lang-slot" }),
      h("small", {}, [icon("local"), h("span", { text: "数据在本机处理" })]),
    ]);
    const aside = h("aside", { id: "side" }, [brand(), nav, preferences]);
    const shade = h("button", {
      id: "shade",
      type: "button",
      "aria-label": "关闭导航",
    });
    const modes = h("div", { class: "modes" }, [
      h("div", { class: "switch", id: "presets", role: "group" }),
      h("button", { id: "undo", type: "button", hidden: true }, [
        icon("undo"),
        h("span", { text: "撤销" }),
      ]),
    ]);
    const header = h("header", {}, [
      h("div", { class: "mobile" }, [
        h(
          "button",
          {
            id: "menu",
            type: "button",
            "aria-label": "打开导航",
            "aria-controls": "side",
            "aria-expanded": "false",
          },
          icon("menu"),
        ),
        brand(),
      ]),
      h("h1", { text: meta.title }),
      modes,
      h("div", { class: "actions", id: "top-actions" }),
    ]);
    const sourcebar = h("div", { class: "sourcebar" }, [
      h("span", { id: "source", hidden: true }),
      h("span", { class: "tag", text: "数据在本机处理" }),
    ]);
    const noticeBox = h("p", {
      id: "notice",
      role: "status",
      "aria-live": "polite",
      class: "notice",
    });
    const input = h("div", { class: "input-col" }),
      output = h("div", { class: "output-col" });
    const hudCard = h("section", { id: "hud", class: "panel", "aria-live": "polite" }, [
      h("div", { class: "hud-main" }, [
        h("p", {
          class: "eyebrow",
          id: "hud-eyebrow",
          text: meta.eyebrow || meta.category || "",
        }),
        h("div", { class: "result" }, [
          h("strong", { id: "hud-kpi", text: "—" }),
          h("span", { id: "hud-unit", text: "" }),
          h("span", { id: "hud-badge", hidden: true, text: "" }),
        ]),
        h("div", { class: "hud-metrics", id: "hud-metrics" }),
      ]),
      h("div", { class: "hud-side" }, [
        h("div", { class: "buddy", hidden: true }, h("span", { id: "buddy-text", text: "" })),
      ]),
    ]);
    const isDashboard = meta.layout === "dashboard";
    const dashboardRoot = isDashboard ? h("div", { id: "dashboard-root", class: "dashboard-root" }) : null;
    if (!isDashboard) {
      const side = hudCard.querySelector(".hud-side");
      if (panda) side.append(panda);
    }
    const workspaceNode = isDashboard
      ? h("div", { class: "workspace dashboard-workspace" }, [dashboardRoot])
      : h("div", { class: "workspace" }, [input, hudCard, output]);
    const main = h("main", {}, [
      header,
      sourcebar,
      noticeBox,
      workspaceNode,
      h("footer", {}, [
        h("span", { class: "license" }, [
          "个人与非商用免费 · 商用授权联系 ",
          h("a", {
            href: "mailto:tianchaodaxing@gmail.com",
            text: "tianchaodaxing@gmail.com",
          }),
        ]),
      ]),
    ]);
    document.body.append(aside, shade, main);
    document.querySelector("#undo").addEventListener("click", run(undo));
    document.querySelector("#menu").addEventListener("click", () => {
      const open = document.body.classList.toggle("drawer");
      document.querySelector("#menu").setAttribute("aria-expanded", String(open));
    });
    shade.addEventListener("click", () => {
      document.body.classList.remove("drawer");
      document.querySelector("#menu").setAttribute("aria-expanded", "false");
    });
    const onEdit = (event) => {
      const target = event.target;
      if (!target || !target.closest || !target.closest(".workspace")) return;
      if (target.matches("input,select,textarea")) markEdited();
    };
    document.addEventListener("input", onEdit, true);
    document.addEventListener("change", onEdit, true);
    const relocateLanguage = () => {
      const button = document.getElementById("pandao-language");
      const slot = document.getElementById("lang-slot");
      if (button && slot && button.parentElement !== slot) {
        button.className = "language-button";
        slot.append(button);
      }
    };
    const propagateLanguage = (event) => {
      const code = event && event.detail ? event.detail : "zh";
      document.querySelectorAll("#side a").forEach((link) => {
        link.search = code === "en" ? "?lang=en" : "";
      });
    };
    document.addEventListener("pandao-language", propagateLanguage);
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", relocateLanguage, { once: true });
    else setTimeout(relocateLanguage, 0);
    setDemo(true);
    return { input, output, hud, dashboard: dashboardRoot, panda, sourcebar };
  }
  function table(columns, rows) {
    const head = h(
      "thead",
      {},
      h(
        "tr",
        {},
        columns.map((c) => h("th", { text: c.label || c })),
      ),
    );
    const body = h(
      "tbody",
      {},
      rows.map((row) =>
        h(
          "tr",
          {},
          columns.map((c) =>
            h("td", {
              raw: !(c.translate || c.key === "status" || c.key === "state" || c.label === "状态" || c.label === "关键任务"),
              class: c.wrap ? "wrap" : c.number ? "numeric" : "",
              text:
                typeof c === "string"
                  ? (row[c] ?? "")
                  : typeof c.value === "function"
                    ? c.value(row)
                    : (row[c.key] ?? ""),
            }),
          ),
        ),
      ),
    );
    return h("div", { class: "table-wrap" }, h("table", {}, [head, body]));
  }
  function metrics(items) {
    return h(
      "div",
      { class: "metrics" },
      items.map((i) =>
        h("div", { class: "metric" }, [
          h("div", { class: "label", text: i[0] }),
          h("div", { class: "value", text: i[1] }),
          h("div", { class: "unit", text: i[2] || "" }),
        ]),
      ),
    );
  }
  function number(value, label, min = -Infinity, max = Infinity) {
    if (value === null || value === undefined || String(value).trim() === "")
      throw Error("请填写" + label);
    const n = Number(String(value).replace(/,/g, ""));
    if (!Number.isFinite(n) || n < min || n > max)
      throw Error(
        label +
          "须为" +
          (min === -Infinity
            ? "有效数字"
            : min + "至" + (max === Infinity ? "更大" : max) + "之间的数字"),
      );
    return n;
  }
  function money(n) {
    return new Intl.NumberFormat("zh-CN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  }
  function values(form) {
    return Object.fromEntries(new FormData(form));
  }
  function download(name, data, type = "text/plain;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = h("a", { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function safeCell(value) {
    return typeof value === "string" && /^[\s]*[=+@-]/.test(value)
      ? "'" + value
      : value;
  }
  function exportRows(name, rows) {
    if (root.PandaoLang) { name = root.PandaoLang.t(name); rows = root.PandaoLang.headers(rows); }
    if (!rows.length) throw Error("没有可导出的结果");
    const safe = rows.map((r) =>
      Object.fromEntries(Object.entries(r).map(([k, v]) => [k, safeCell(v)])),
    );
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(safe), "结果");
    XLSX.writeFile(book, name.endsWith(".xlsx") ? name : name + ".xlsx");
  }
  function exportCsv(name, csvText) {
    if (root.PandaoLang) name = root.PandaoLang.t(name);
    if (!csvText) throw Error("没有可导出的结果");
    download(
      name.endsWith(".csv") ? name : name + ".csv",
      csvText,
      "text/csv;charset=utf-8",
    );
  }
  async function readRows(file, dateHeaders = [], expectedHeaders = []) {
    if (!file) throw Error("请选择表格");
    if (file.size > 10 * 1024 * 1024) throw Error("请选择小于10 MB的表格");
    if (!/\.(xlsx|xls|csv|tsv)$/i.test(file.name))
      throw Error("请选择 Excel 或 CSV 表格");
    let book;
    if (/\.(csv|tsv)$/i.test(file.name)) {
      const bytes = await file.arrayBuffer();
      let txt = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
      if (txt.includes("\uFFFD"))
        txt = new TextDecoder("gb18030").decode(bytes);
      book = XLSX.read(txt, { type: "string", raw: true });
    } else
      book = XLSX.read(await file.arrayBuffer(), {
        type: "array",
        cellDates: true,
      });
    const sheetName = book.SheetNames[0];
    const sheet = book.Sheets[sheetName];
    if (!sheet) throw Error("表格没有工作表");
    const rawData = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      blankrows: true,
    });
    const headerRowIdx = rawData.findIndex((r) => Array.isArray(r) && r.some((x) => String(x ?? "").trim()));
    if (headerRowIdx < 0) throw Error("表格没有数据");
    const headers = rawData[headerRowIdx].map((x) =>
      String(x ?? "")
        .replace(/^\uFEFF/, "")
        .trim(),
    );
    if (root.PandaoLang) for (let i=0;i<headers.length;i++) headers[i]=root.PandaoLang.canonicalHeader(headers[i],expectedHeaders);
    if (headers.some((x) => !x) || new Set(headers).size !== headers.length)
      throw Error("第一行须为非空且不重复的列名");
    const rows = [];
    const rowNumbers = [];
    for (let i = headerRowIdx + 1; i < rawData.length; i++) {
      const r = rawData[i];
      if (!Array.isArray(r) || !r.some((x) => String(x ?? "").trim())) continue;
      if (rows.length >= 20000) throw Error("单次最多读取20,000行，请拆分文件");
      const obj = Object.fromEntries(headers.map((k, colIdx) => {
        const v = r[colIdx];
        const value = v instanceof Date
          ? [v.getFullYear(), String(v.getMonth() + 1).padStart(2, "0"), String(v.getDate()).padStart(2, "0")].join("-")
          : v ?? "";
        return [k, value];
      }));
      rows.push(obj);
      rowNumbers.push(i + 1);
    }
    if (!rows.length) throw Error("表格没有数据行，请填写模板后重新选择");
    return { headers, rows, rowNumbers, name: file.name, sheetName };
  }
  function fileInput(
    label,
    onRead,
    multiple = false,
    accept = ".xlsx,.xls,.csv,.tsv",
  ) {
    const input = h("input", { type: "file", accept, multiple });
    input.addEventListener(
      "change",
      run(async () => {
        const fs = Array.from(input.files);
        if (!fs.length) return;
        await onRead(multiple ? fs : fs[0]);
      }),
    );
    return h("label", { class: "field filedrop" }, [
      h("span", { text: label }),
      input,
    ]);
  }
  function dataPanel(title, template, onRead, expectedHeaders = []) {
    const p = panel(title);
    p.append(
      fileInput("选择表格", async (f) => {
        const data = await readRows(f, [], expectedHeaders);
        markEdited();
        await onRead(data);
        source("文件：" + f.name);
        notice("已读取 " + data.rows.length + " 行");
      }),
      actions(
        button(
          "下载输入模板",
          run(() => exportRows("输入模板.xlsx", template)),
        ),
      ),
    );
    return p;
  }
  root.Pandao = {
    h,
    clear,
    setText,
    icon,
    panel,
    field,
    button,
    actions,
    notice,
    run,
    source,
    mount,
    table,
    metrics,
    number,
    money,
    values,
    download,
    safeCell,
    exportRows,
    exportCsv,
    readRows,
    fileInput,
    dataPanel,
    hud,
    presets,
    undo,
    markEdited,
    setDemo,
    copyText,
  };
})(globalThis);
