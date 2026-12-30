(function () {
  "use strict";
  const U = Pandao,
    B = Business;

  const app = U.mount({
    id: "reconcile",
    title: "表格清洗与对账工具",
    category: "数据核对",
    eyebrow: "PANDAO // 财务对账仪表盘",
    layout: "dashboard",
    repo: "https://github.com/tianchaodaxing-beep/pandao-reconcile",
  });

  const PRESETS = [
    {
      label: "跨境电商月度对账",
      currency: "¥",
      left: {
        name: "业务订单表.xlsx",
        headers: ["订单号", "下单日期", "应收金额", "渠道", "类目"],
        rowNumbers: [2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26],
        rows: [
          { 订单号: "ORD-2612-001", 下单日期: "2026-12-01", 应收金额: 8400, 渠道: "主站商城", 类目: "家居收纳" },
          { 订单号: "ORD-2612-002", 下单日期: "2026-12-01", 应收金额: 6200, 渠道: "跨境旗舰店", 类目: "厨房工具" },
          { 订单号: "ORD-2612-003", 下单日期: "2026-12-02", 应收金额: 11500, 渠道: "跨境旗舰店", 类目: "桌面电器" },
          { 订单号: "ORD-2612-004", 下单日期: "2026-12-03", 应收金额: 9600, 渠道: "跨境旗舰店", 类目: "户外照明" },
          { 订单号: "ORD-2612-005", 下单日期: "2026-12-03", 应收金额: 5400, 渠道: "主站商城", 类目: "家居收纳" },
          { 订单号: "ORD-2612-006", 下单日期: "2026-12-04", 应收金额: 4200, 渠道: "跨境旗舰店", 类目: "旅行配件" },
          { 订单号: "ORD-2612-006", 下单日期: "2026-12-04", 应收金额: 2800, 渠道: "跨境旗舰店", 类目: "旅行配件" },
          { 订单号: "ORD-2612-007", 下单日期: "2026-12-04", 应收金额: 6800, 渠道: "主站商城", 类目: "桌面电器" },
          { 订单号: "ORD-2612-008", 下单日期: "2026-12-05", 应收金额: 12000, 渠道: "跨境旗舰店", 类目: "厨房工具" },
          { 订单号: "ORD-2612-009", 下单日期: "2026-12-05", 应收金额: 5100, 渠道: "主站商城", 类目: "家居收纳" },
          { 订单号: "ORD-2612-010", 下单日期: "2026-12-06", 应收金额: 8900, 渠道: "跨境旗舰店", 类目: "户外照明" },
          { 订单号: "ORD-2612-011", 下单日期: "2026-12-07", 应收金额: 5300, 渠道: "主站商城", 类目: "旅行配件" },
          { 订单号: "ORD-2612-012", 下单日期: "2026-12-07", 应收金额: 7600, 渠道: "主站商城", 类目: "家居收纳" },
          { 订单号: "ORD-2612-013", 下单日期: "2026-12-08", 应收金额: 10800, 渠道: "跨境旗舰店", 类目: "桌面电器" },
          { 订单号: "ORD-2612-014", 下单日期: "2026-12-08", 应收金额: 6400, 渠道: "主站商城", 类目: "厨房工具" },
          { 订单号: "ORD-2612-015", 下单日期: "2026-12-09", 应收金额: 14600, 渠道: "跨境旗舰店", 类目: "桌面电器" },
          { 订单号: "ORD-2612-016", 下单日期: "2026-12-10", 应收金额: 9200, 渠道: "跨境旗舰店", 类目: "户外照明" },
          { 订单号: "ORD-2612-017", 下单日期: "2026-12-10", 应收金额: 7400, 渠道: "主站商城", 类目: "家居收纳" },
          { 订单号: "ORD-2612-018", 下单日期: "2026-12-11", 应收金额: 4280, 渠道: "跨境旗舰店", 类目: "旅行配件" },
          { 订单号: "ORD-2612-019", 下单日期: "2026-12-11", 应收金额: 8100, 渠道: "跨境旗舰店", 类目: "厨房工具" },
          { 订单号: "ORD-2612-020", 下单日期: "2026-12-12", 应收金额: 11200, 渠道: "跨境旗舰店", 类目: "桌面电器" },
          { 订单号: "ORD-2612-022", 下单日期: "2026-12-13", 应收金额: "", 渠道: "跨境旗舰店", 类目: "家居收纳" },
          { 订单号: "ORD-2612-023", 下单日期: "2026-12-13", 应收金额: 9800, 渠道: "跨境旗舰店", 类目: "户外照明" },
          { 订单号: "ORD-2612-024", 下单日期: "2026-12-14", 应收金额: 10500, 渠道: "跨境旗舰店", 类目: "厨房工具" },
          { 订单号: "", 下单日期: "2026-12-14", 应收金额: 680, 渠道: "主站商城", 类目: "旅行配件" },
        ],
      },
      right: {
        name: "平台收款流水.csv",
        headers: ["订单号", "到账日期", "实收金额", "平台手续费", "退款抵扣", "流水号"],
        rowNumbers: [2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25],
        rows: [
          { 订单号: "ORD-2612-001", 到账日期: "2026-12-02", 实收金额: 8400, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9001" },
          { 订单号: "ORD-2612-002", 到账日期: "2026-12-02", 实收金额: 5890, 平台手续费: 310, 退款抵扣: 0, 流水号: "TX-9002" },
          { 订单号: "ORD-2612-003", 到账日期: "2026-12-03", 实收金额: 10925, 平台手续费: 575, 退款抵扣: 0, 流水号: "TX-9003" },
          { 订单号: "ORD-2612-004", 到账日期: "2026-12-04", 实收金额: 8220, 平台手续费: 480, 退款抵扣: 900, 流水号: "TX-9004" },
          { 订单号: "ORD-2612-005", 到账日期: "2026-12-04", 实收金额: 5400, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9005" },
          { 订单号: "ORD-2612-006", 到账日期: "2026-12-05", 实收金额: 6650, 平台手续费: 350, 退款抵扣: 0, 流水号: "TX-9006" },
          { 订单号: "ORD-2612-007", 到账日期: "2026-12-05", 实收金额: 6800, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9007" },
          { 订单号: "ORD-2612-008", 到账日期: "2026-12-06", 实收金额: 7000, 平台手续费: 250, 退款抵扣: 0, 流水号: "TX-9008A" },
          { 订单号: "ORD-2612-008", 到账日期: "2026-12-07", 实收金额: 4400, 平台手续费: 150, 退款抵扣: 0, 流水号: "TX-9008B" },
          { 订单号: "ORD-2612-009", 到账日期: "2026-12-06", 实收金额: 5100, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9009" },
          { 订单号: "ORD-2612-010", 到账日期: "2026-12-07", 实收金额: 8455, 平台手续费: 445, 退款抵扣: 0, 流水号: "TX-9010" },
          { 订单号: "ORD-2612-011", 到账日期: "2026-12-08", 实收金额: 5296.5, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9011" },
          { 订单号: "ORD-2612-012", 到账日期: "2026-12-08", 实收金额: 7600, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9012" },
          { 订单号: "ORD-2612-013", 到账日期: "2026-12-09", 实收金额: 10260, 平台手续费: 540, 退款抵扣: 0, 流水号: "TX-9013" },
          { 订单号: "ORD-2612-014", 到账日期: "2026-12-09", 实收金额: 6400, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9014" },
          { 订单号: "ORD-2612-015", 到账日期: "2026-12-10", 实收金额: 12850, 平台手续费: 730, 退款抵扣: 400, 流水号: "TX-9015" },
          { 订单号: "ORD-2612-016", 到账日期: "2026-12-15", 实收金额: 8740, 平台手续费: 460, 退款抵扣: 0, 流水号: "TX-9016" },
          { 订单号: "ORD-2612-017", 到账日期: "2026-12-11", 实收金额: 7400, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9017" },
          { 订单号: "ORD-2612-019", 到账日期: "2026-12-12", 实收金额: 7695, 平台手续费: 405, 退款抵扣: 0, 流水号: "TX-9019" },
          { 订单号: "ORD-2612-020", 到账日期: "2026-12-13", 实收金额: 10640, 平台手续费: 560, 退款抵扣: 0, 流水号: "TX-9020" },
          { 订单号: "ORD-2612-021", 到账日期: "2026-12-12", 实收金额: 1350, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9021" },
          { 订单号: "ORD-2612-022", 到账日期: "2026-12-14", 实收金额: 2100, 平台手续费: 0, 退款抵扣: 0, 流水号: "TX-9022" },
          { 订单号: "ORD-2612-023", 到账日期: "2026-12-14", 实收金额: 9310, 平台手续费: 490, 退款抵扣: 0, 流水号: "TX-9023" },
          { 订单号: "ORD-2612-024", 到账日期: "2026-12-15", 实收金额: 9125, 平台手续费: 525, 退款抵扣: 850, 流水号: "TX-9024" },
        ],
      },
      options: {
        stripCurrency: true,
        aggregateDuplicates: true,
        explainFeeRefund: true,
        tolerance: 0.01,
        dateGraceDays: 3,
      },
    },
    {
      label: "韩国结算对账",
      currency: "₩",
      left: {
        name: "平台结算表.xlsx",
        headers: ["주문번호", "정산일자", "정산금액"],
        rowNumbers: [2,3,4,5,6,7,8,9],
        rows: [
          { 주문번호: "KR-1001", 정산일자: "2026-12-01", 정산금액: "₩120,000" },
          { 주문번호: "KR-1002", 정산일자: "2026-12-02", 정산금액: "₩85,000" },
          { 주문번호: "KR-1003", 정산일자: "2026-12-03", 정산금액: "₩210,000" },
          { 주문번호: "KR-1004", 정산일자: "2026-12-04", 정산금액: "₩145,000" },
          { 주문번호: "KR-1005", 정산일자: "2026-12-05", 정산금액: "₩98,000" },
          { 주문번호: "KR-1006", 정산일자: "2026-12-06", 정산금액: "₩164,000" },
          { 주문번호: "KR-1007", 정산일자: "2026-12-07", 정산금액: "₩76,000" },
          { 주문번호: "KR-1008", 정산일자: "2026-12-08", 정산금액: "₩132,000" },
        ],
      },
      right: {
        name: "银行到账表.csv",
        headers: ["주문번호", "입금일자", "입금금액", "수수료", "환불액"],
        rowNumbers: [2,3,4,5,6,7,8,9],
        rows: [
          { 주문번호: "KR-1001", 입금일자: "2026-12-02", 입금금액: "₩114,000", 수수료: "₩6,000", 환불액: "₩0" },
          { 주문번호: "KR-1002", 입금일자: "2026-12-03", 입금금액: "₩76,000", 수수료: "₩4,000", 환불액: "₩0" },
          { 주문번호: "KR-1004", 입금일자: "2026-12-05", 입금금액: "₩137,750", 수수료: "₩7,250", 환불액: "₩0" },
          { 주문번호: "KR-1005", 입금일자: "2026-12-06", 입금금액: "₩83,100", 수수료: "₩4,900", 환불액: "₩10,000" },
          { 주문번호: "KR-1006", 입금일자: "2026-12-11", 입금금액: "₩155,800", 수수료: "₩8,200", 환불액: "₩0" },
          { 주문번호: "KR-1007", 입금일자: "2026-12-08", 입금금액: "₩76,000", 수수료: "₩0", 환불액: "₩0" },
          { 주문번호: "KR-1008", 입금일자: "2026-12-09", 입금금액: "₩125,400", 수수료: "₩6,600", 환불액: "₩0" },
          { 주문번호: "KR-1009", 입금일자: "2026-12-08", 입금금액: "₩50,000", 수수료: "₩0", 환불액: "₩0" },
        ],
      },
      options: {
        stripCurrency: true,
        aggregateDuplicates: true,
        explainFeeRefund: true,
        tolerance: 1,
        dateGraceDays: 3,
      },
    },
    {
      label: "海外拆单收款",
      currency: "$",
      left: {
        name: "订单拆分表.xlsx",
        headers: ["Order ID", "Order Date", "Amount"],
        rowNumbers: [2,3,4,5,6,7,8,9,10],
        rows: [
          { "Order ID": "US-501", "Order Date": "2026-12-01", Amount: "$420.00" },
          { "Order ID": "US-501", "Order Date": "2026-12-01", Amount: "$180.00" },
          { "Order ID": "US-502", "Order Date": "2026-12-02", Amount: "$850.00" },
          { "Order ID": "US-503", "Order Date": "2026-12-03", Amount: "$640.00" },
          { "Order ID": "US-504", "Order Date": "2026-12-04", Amount: "$1,120.00" },
          { "Order ID": "US-505", "Order Date": "2026-12-05", Amount: "$390.00" },
          { "Order ID": "US-506", "Order Date": "2026-12-06", Amount: "$720.00" },
          { "Order ID": "US-507", "Order Date": "2026-12-07", Amount: "$540.00" },
          { "Order ID": "US-508", "Order Date": "2026-12-08", Amount: "$910.00" },
        ],
      },
      right: {
        name: "收款记录.csv",
        headers: ["Order ID", "Payout Date", "Amount", "Fee", "Refund"],
        rowNumbers: [2,3,4,5,6,7,8,9],
        rows: [
          { "Order ID": "US-501", "Payout Date": "2026-12-02", Amount: "$582.00", Fee: "($18.00)", Refund: "$0" },
          { "Order ID": "US-502", "Payout Date": "2026-12-03", Amount: "$500.00", Fee: "($15.00)", Refund: "$0" },
          { "Order ID": "US-502", "Payout Date": "2026-12-04", Amount: "$320.00", Fee: "($10.00)", Refund: "$0" },
          { "Order ID": "US-503", "Payout Date": "2026-12-04", Amount: "$520.80", Fee: "($19.20)", Refund: "($100.00)" },
          { "Order ID": "US-504", "Payout Date": "2026-12-05", Amount: "$1,086.40", Fee: "($33.60)", Refund: "$0" },
          { "Order ID": "US-506", "Payout Date": "2026-12-07", Amount: "$698.40", Fee: "($21.60)", Refund: "$0" },
          { "Order ID": "US-507", "Payout Date": "2026-12-08", Amount: "$537.00", Fee: "$0", Refund: "$0" },
          { "Order ID": "US-508", "Payout Date": "2026-12-09", Amount: "$882.70", Fee: "($27.30)", Refund: "$0" },
        ],
      },
      options: {
        stripCurrency: true,
        aggregateDuplicates: true,
        explainFeeRefund: true,
        tolerance: 0.01,
        dateGraceDays: 3,
      },
    },
  ];

  const GROUPS = {
    金额不同: ["金额不同"],
    单边缺失: ["仅左表存在", "仅右表存在"],
    跨期超限: ["跨期超限"],
    扣费已解释: ["扣费已解释"],
    缺字段待核: ["金额无效", "缺少匹配值", "缺字段待核"],
    重复: ["匹配值重复"],
  };

  const FILTERS = [
    ["all", "全部"],
    ["exceptions", "仅异常"],
    ["金额不同", "金额不同"],
    ["单边缺失", "单边缺失"],
    ["跨期超限", "跨期超限"],
    ["缺字段待核", "缺字段/无效"],
    ["扣费已解释", "扣费已解释"],
    ["verified", "已人工核销"],
  ];

  const VERIFY_TAGS = ["待核", "已核实", "待补单", "待追款"];
  const QUICK_TOLERANCES = [0, 1, 5, 10];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  let left = clone(PRESETS[0].left);
  let right = clone(PRESETS[0].right);
  let currencySymbol = PRESETS[0].currency;
  let results = [];
  let summary = null;
  let trendSeries = [];

  let activeTab = "trace";
  let filter = "all";
  let searchTerm = "";
  let selectedBucket = null;
  let chartGranularity = "day";
  let chartMode = "dual";
  let expandedIds = new Set();
  let annotations = {};

  let pairState = [];
  let cfgState = {
    leftAmount: "",
    rightAmount: "",
    leftDate: "",
    rightDate: "",
    rightFee: "",
    rightRefund: "",
    tolerance: 0.01,
    dateGraceDays: 3,
    ignoreCase: true,
    stripCurrency: true,
    aggregateDuplicates: true,
    explainFeeRefund: true,
  };

  function detectCurrencySymbol(rows, col) {
    if (!rows || !rows.length || !col) return "¥";
    for (const r of rows.slice(0, 10)) {
      const s = String(r[col] ?? "");
      if (s.includes("₩") || /KRW/i.test(s)) return "₩";
      if (s.includes("$") || /USD/i.test(s)) return "$";
      if (s.includes("€") || /EUR/i.test(s)) return "€";
      if (s.includes("¥") || s.includes("￥") || /CNY|RMB/i.test(s)) return "¥";
    }
    return "¥";
  }

  function fmtMoney(n, signed = false) {
    if (n === null || n === undefined || n === "" || Number.isNaN(Number(n))) return "—";
    const numVal = Number(n);
    const sign = signed ? (numVal > 0 ? "+" : numVal < 0 ? "-" : "") : (numVal < 0 ? "-" : "");
    const abs = Math.abs(numVal);
    return sign + currencySymbol + U.money(abs);
  }

  function fmtAxisMoney(n) {
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 10000) {
      const wan = abs / 10000;
      return sign + currencySymbol + (Number.isInteger(wan) ? wan.toFixed(0) : wan.toFixed(1)) + "万";
    }
    if (abs === 0) return currencySymbol + "0";
    return sign + currencySymbol + Math.round(abs).toLocaleString("zh-CN");
  }

  function autoDetectConfig() {
    pairState = [[left.headers[0] || "", right.headers[0] || ""]];
    cfgState.leftAmount = B.detectAmountHeader(left.headers);
    cfgState.rightAmount = B.detectAmountHeader(right.headers);
    cfgState.leftDate = B.detectDateHeader(left.headers);
    cfgState.rightDate = B.detectDateHeader(right.headers);
    cfgState.rightFee = B.detectFeeHeader(right.headers) || B.detectFeeHeader(left.headers);
    cfgState.rightRefund = B.detectRefundHeader(right.headers) || B.detectRefundHeader(left.headers);
    currencySymbol = detectCurrencySymbol(left.rows, cfgState.leftAmount) || detectCurrencySymbol(right.rows, cfgState.rightAmount) || "¥";
  }

  function buildReconcileOptions() {
    return {
      keys: pairState.filter(([a, b]) => a && b),
      leftAmount: cfgState.leftAmount,
      rightAmount: cfgState.rightAmount,
      leftDate: cfgState.leftDate,
      rightDate: cfgState.rightDate,
      leftFee: B.detectFeeHeader(right.headers) ? "" : cfgState.rightFee,
      rightFee: B.detectFeeHeader(right.headers) ? cfgState.rightFee : "",
      leftRefund: B.detectRefundHeader(right.headers) ? "" : cfgState.rightRefund,
      rightRefund: B.detectRefundHeader(right.headers) ? cfgState.rightRefund : "",
      tolerance: cfgState.tolerance,
      dateGraceDays: cfgState.leftDate && cfgState.rightDate ? cfgState.dateGraceDays : null,
      ignoreCase: cfgState.ignoreCase,
      stripCurrency: cfgState.stripCurrency,
      aggregateDuplicates: cfgState.aggregateDuplicates,
      explainFeeRefund: cfgState.explainFeeRefund,
      leftName: left.name,
      rightName: right.name,
      leftRowNumbers: left.rowNumbers,
      rightRowNumbers: right.rowNumbers,
    };
  }

  // Root DOM regions
  const root = app.dashboard;
  const statusBarHost = U.h("div", { class: "dash-status-bar", id: "dash-status-bar" });
  const kpiHost = U.h("section", { class: "kpi-strip", id: "kpi-strip", "aria-label": "核心财务指标" });
  const chartCardHost = U.h("section", { class: "chart-card", id: "chart-card" });
  const shellHost = U.h("section", { class: "workspace-shell", id: "workspace-shell" });
  const tabBarHost = U.h("div", { class: "tab-bar" });
  const tracePane = U.h("div", { class: "tab-pane", id: "tab-trace" });
  const importPane = U.h("div", { class: "tab-pane", id: "tab-import", hidden: true });
  const exportPane = U.h("div", { class: "tab-pane", id: "tab-export", hidden: true });

  shellHost.append(tabBarHost, tracePane, importPane, exportPane);
  root.append(statusBarHost, kpiHost, chartCardHost, shellHost);

  // Hidden JSON file restore input
  const jsonInput = U.h("input", { type: "file", accept: ".json,application/json", hidden: true });
  jsonInput.addEventListener("change", U.run(async () => {
    const f = jsonInput.files && jsonInput.files[0];
    if (!f) return;
    const text = await f.text();
    const session = B.deserializeReconcileSession(text);
    left = session.left;
    right = session.right;
    if (session.config) {
      pairState = session.config.keys || [[left.headers[0], right.headers[0]]];
      cfgState = { ...cfgState, ...session.config };
      currencySymbol = session.config.currencySymbol || detectCurrencySymbol(left.rows, cfgState.leftAmount);
    } else {
      autoDetectConfig();
    }
    annotations = session.annotations || {};
    if (session.ui) {
      chartGranularity = session.ui.chartGranularity || "day";
      chartMode = session.ui.chartMode || "dual";
    }
    selectedBucket = null;
    expandedIds.clear();
    U.markEdited();
    recalculate();
    U.source("快照：" + f.name);
    U.notice("已从本地 JSON 完整还原 " + left.rows.length + " / " + right.rows.length + " 行及核销备注");
    jsonInput.value = "";
  }));
  document.body.append(jsonInput);

  function saveJsonSnapshot() {
    const jsonText = B.serializeReconcileSession({
      left,
      right,
      config: { ...cfgState, keys: pairState, currencySymbol },
      annotations,
      ui: { chartGranularity, chartMode },
    });
    const stamp = B.dateString(new Date()).replace(/-/g, "");
    U.download("对账快照_" + stamp + ".json", jsonText, "application/json;charset=utf-8");
    U.notice("已保存本地对账快照（断网可 100% 还原）");
  }

  function exportUnexplainedXlsx() {
    const rows = B.exportTraceRows(results, { unexplainedOnly: true, annotations });
    if (!rows.length) {
      U.exportRows("对账全部明细.xlsx", B.exportTraceRows(results, { annotations }));
      U.notice("当前无未解释差额，已导出全部明细");
      return;
    }
    U.exportRows("未解释差额及原行号明细.xlsx", rows);
    U.notice("已导出 " + rows.length + " 笔异常与原行号明细 (XLSX)");
  }

  function exportUnexplainedCsv() {
    const rows = B.exportTraceRows(results, { unexplainedOnly: true, annotations });
    const target = rows.length ? rows : B.exportTraceRows(results, { annotations });
    U.exportCsv("未解释差额及原行号明细.csv", B.rowsToCsv(target));
    U.notice("已导出 " + target.length + " 笔原行号明细 (CSV)");
  }

  function exportAllXlsx() {
    U.exportRows("完整对账追溯明细.xlsx", B.exportTraceRows(results, { annotations }));
    U.notice("已导出全部 " + results.length + " 组完整对账追溯明细");
  }

  function summaryText() {
    const s = summary;
    const lines = [
      "【财务对账异常摘要】" + left.name + " ↔ " + right.name,
      "统计周期：" + (trendSeries.length ? trendSeries[0].sortKey + " 至 " + trendSeries[trendSeries.length - 1].sortKey : "未指定日期") +
        "｜金额容差：" + fmtMoney(cfgState.tolerance) + "｜跨期宽限：±" + cfgState.dateGraceDays + "天",
      "匹配率：" + s.matchRate + "%（已平账 " + s.ok + "/" + s.total + " 组，含扣费/退款可解释 " + s.explainedByFeeRefund + " 组）",
      "订单应收合计：" + fmtMoney(s.totalReceivable) + "｜流水实收合计：" + fmtMoney(s.totalReceived),
      "手续费与退款合计：" + fmtMoney(s.totalFeeAndRefund) + "（手续费 " + fmtMoney(s.totalFee) + "，退款 " + fmtMoney(s.totalRefund) + "）",
      "未解释净差额：" + fmtMoney(s.unexplainedNetDiff, true) + "｜异常待核：" + s.pendingExceptionCount + " 笔（已人工核实 " + s.resolvedCount + " 笔）",
    ];
    const ex = B.exceptionResults(results);
    if (ex.length) {
      lines.push("—— 待核异常与原行号 ——");
      ex.slice(0, 12).forEach((r, idx) => {
        const ann = annotations[r.groupId] || {};
        const tag = ann.tag && ann.tag !== "待核" ? " [" + ann.tag + (ann.note ? "：" + ann.note : "") + "]" : "";
        const unexpStr = r.unexplainedDiff === null ? "缺字段待核" : fmtMoney(r.unexplainedDiff, true);
        lines.push(
          (idx + 1) + ". " + r.key + "｜" + r.status + "｜未解释 " + unexpStr +
          "｜左：" + r.leftTrace + "｜右：" + r.rightTrace + tag
        );
      });
    }
    return lines.join("\n");
  }

  function statusTone(status) {
    if (status === "一致" || status === "匹配成功") return "ok";
    if (status === "扣费已解释") return "blue";
    if (status === "跨期超限" || status === "匹配值重复") return "warn";
    return "danger";
  }

  function switchTab(nextTab) {
    activeTab = nextTab;
    renderTabs();
    tracePane.hidden = activeTab !== "trace";
    importPane.hidden = activeTab !== "import";
    exportPane.hidden = activeTab !== "export";
    if (activeTab === "import") renderImportPane();
    if (activeTab === "export") renderExportPane();
  }

  function renderStatusBar() {
    U.clear(statusBarHost);
    const s = summary;
    const tone = s.pendingExceptionCount === 0 ? "ok" : s.missingFieldCount > 0 || Math.abs(s.unexplainedNetDiff) > cfgState.tolerance ? "danger" : "warn";
    const statusLabel = s.pendingExceptionCount === 0
      ? "全部已核平"
      : s.pendingExceptionCount + " 笔异常待核";

    const mascotChip = U.h("span", { class: "dash-mascot-chip" });
    if (app.panda) mascotChip.append(app.panda);
    mascotChip.append(
      U.h("span", { text: "对账健康度" }),
      U.h("span", { class: "kpi-pill " + tone, text: statusLabel }),
    );

    const pairBadge = U.h("span", { class: "dash-pair-badge" }, [
      U.h("strong", { raw: true, text: left.name }),
      U.h("span", { text: left.rows.length + " 行 ↔ " }),
      U.h("strong", { raw: true, text: right.name }),
      U.h("span", { text: right.rows.length + " 行" }),
    ]);

    const leftSide = U.h("div", { class: "dash-status-left" }, [mascotChip, pairBadge]);
    const rightSide = U.h("div", { class: "dash-status-right" }, [
      U.button("导入新表 / 列映射", () => switchTab("import")),
      U.button("读取 JSON 快照", () => jsonInput.click()),
    ]);
    rightSide.querySelectorAll("button").forEach((b) => b.classList.add("small"));
    statusBarHost.append(leftSide, rightSide);
  }

  function renderKpis() {
    U.clear(kpiHost);
    const s = summary;
    const rateTone = s.matchRate >= 95 ? "ok" : s.matchRate >= 70 ? "warn" : "danger";
    const diffZero = Math.abs(s.unexplainedNetDiff) <= cfgState.tolerance + 1e-9;
    const diffTone = diffZero ? "ok" : "danger";
    const diffPill = diffZero ? "账面已平" : s.unexplainedNetDiff > 0 ? "少收警示" : "多收待查";
    const pendingTone = s.pendingExceptionCount === 0 ? "ok" : s.pendingExceptionCount <= 3 ? "warn" : "danger";

    const cards = [
      {
        tone: rateTone,
        label: "对账匹配率",
        pill: s.ok + "/" + s.total + " 组平账",
        pillTone: rateTone,
        value: s.matchRate.toFixed(1) + "%",
        sub: "含扣费/退款可解释 " + s.explainedByFeeRefund + " 组 · 容差 " + fmtMoney(cfgState.tolerance),
      },
      {
        tone: diffTone,
        label: "未解释净差额",
        pill: diffPill,
        pillTone: diffTone,
        value: fmtMoney(s.unexplainedNetDiff, true),
        sub: "应收 " + fmtMoney(s.totalReceivable) + " · 实收 " + fmtMoney(s.totalReceived),
      },
      {
        tone: pendingTone,
        label: "异常待核笔数",
        pill: s.missingFieldCount > 0 ? "含 " + s.missingFieldCount + " 笔缺字段" : (s.resolvedCount > 0 ? "已核销 " + s.resolvedCount + " 笔" : "点击折线筛选"),
        pillTone: s.missingFieldCount > 0 ? "danger" : pendingTone,
        value: s.pendingExceptionCount + " 笔",
        sub: "原始异常 " + s.exceptions + " 笔 · 已人工核实 " + s.resolvedCount + " 笔",
      },
      {
        tone: "blue",
        label: "手续费与退款合计",
        pill: "自动拆解",
        pillTone: "blue",
        value: fmtMoney(s.totalFeeAndRefund),
        sub: "手续费 " + fmtMoney(s.totalFee) + " · 退款抵扣 " + fmtMoney(s.totalRefund),
      },
    ];

    for (const c of cards) {
      kpiHost.append(
        U.h("article", { class: "kpi-card tone-" + c.tone }, [
          U.h("div", { class: "kpi-head" }, [
            U.h("span", { class: "kpi-label", text: c.label }),
            U.h("span", { class: "kpi-pill " + c.pillTone, text: c.pill }),
          ]),
          U.h("div", { class: "kpi-value", text: c.value }),
          U.h("div", { class: "kpi-sub", text: c.sub }),
        ]),
      );
    }
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) el.setAttribute(k, String(v));
    }
    return el;
  }

  function renderChartCard() {
    U.clear(chartCardHost);

    // Header
    const legendItems = chartMode === "dual"
      ? [
          U.h("span", { class: "legend-item" }, [U.h("i", { class: "legend-line receivable" }), "订单应收"]),
          U.h("span", { class: "legend-item" }, [U.h("i", { class: "legend-line received" }), "流水实收"]),
          U.h("span", { class: "legend-item" }, [U.h("i", { class: "legend-dot" }), "超差异常日（点击筛选）"]),
        ]
      : chartMode === "netdiff"
        ? [
            U.h("span", { class: "legend-item" }, [U.h("i", { class: "legend-line receivable", style: "background:#dc2626" }), "未解释净差额走势"]),
            U.h("span", { class: "legend-item" }, [U.h("i", { class: "legend-dot" }), "异常节点（点击筛选）"]),
          ]
        : [
            U.h("span", { class: "legend-item", text: "点击任意异常分类条直接筛选下方明细" }),
          ];

    const granSwitch = U.h("div", { class: "seg-group", role: "group", "aria-label": "时间粒度" }, [
      U.h("button", {
        type: "button",
        "aria-pressed": String(chartGranularity === "day"),
        text: "按日",
        onclick: U.run(() => {
          chartGranularity = "day";
          selectedBucket = null;
          trendSeries = B.buildTrendSeries(results, { granularity: chartGranularity, tolerance: cfgState.tolerance });
          renderChartCard();
          renderTracePane();
        }),
      }),
      U.h("button", {
        type: "button",
        "aria-pressed": String(chartGranularity === "week"),
        text: "按周",
        onclick: U.run(() => {
          chartGranularity = "week";
          selectedBucket = null;
          trendSeries = B.buildTrendSeries(results, { granularity: chartGranularity, tolerance: cfgState.tolerance });
          renderChartCard();
          renderTracePane();
        }),
      }),
    ]);

    const modeSwitch = U.h("div", { class: "seg-group", role: "group", "aria-label": "图表视角" }, [
      ["dual", "应收 vs 实收"],
      ["netdiff", "净差额走势"],
      ["category", "异常构成"],
    ].map(([mode, label]) =>
      U.h("button", {
        type: "button",
        "aria-pressed": String(chartMode === mode),
        text: label,
        onclick: U.run(() => {
          chartMode = mode;
          renderChartCard();
        }),
      }),
    ));

    const header = U.h("div", { class: "chart-header" }, [
      U.h("div", { class: "chart-title-group" }, [
        U.h("h2", { text: chartMode === "dual" ? "应收与实收对账趋势" : chartMode === "netdiff" ? "每日未解释净差额走势" : "异常分类构成与金额占比" }),
        U.h("div", { class: "chart-legend" }, legendItems),
      ]),
      U.h("div", { class: "chart-controls" }, [
        chartMode !== "category" ? granSwitch : null,
        modeSwitch,
      ]),
    ]);

    const stage = U.h("div", { class: "chart-stage" });

    if (chartMode === "category") {
      renderAnomalyBars(stage);
    } else if (!trendSeries.length) {
      stage.append(U.h("div", { class: "empty", text: "当前表格未映射日期列，请在「导入与列映射」中选择日期列以展示趋势折线图。" }));
    } else {
      renderLineChart(stage);
    }

    // Live calibration bar (Tolerance slider + Date grace slider + toggles)
    const tolSlider = U.h("input", {
      type: "range",
      class: "calib-slider",
      id: "tol-slider",
      min: "0",
      max: "10",
      step: "0.5",
      value: String(Math.min(10, Number(cfgState.tolerance) || 0)),
      "aria-label": "金额容差滑块",
    });
    const tolValBadge = U.h("span", { class: "calib-val", id: "tol-val", text: fmtMoney(cfgState.tolerance) });
    tolSlider.addEventListener("input", U.run(() => {
      cfgState.tolerance = Number(tolSlider.value);
      U.markEdited();
      recalculate();
    }));

    const quickTolChips = U.h("div", { class: "quick-chips" }, QUICK_TOLERANCES.map((v) =>
      U.h("button", {
        type: "button",
        class: "quick-chip",
        "data-tol": String(v),
        "aria-pressed": String(Math.abs(Number(cfgState.tolerance) - v) < 0.02),
        text: currencySymbol + v,
        onclick: U.run(() => {
          cfgState.tolerance = v;
          U.markEdited();
          recalculate();
        }),
      }),
    ));

    const graceSlider = U.h("input", {
      type: "range",
      class: "calib-slider",
      id: "grace-slider",
      min: "0",
      max: "7",
      step: "1",
      value: String(cfgState.dateGraceDays),
      "aria-label": "日期跨度宽限天数",
    });
    const graceValBadge = U.h("span", { class: "calib-val", id: "grace-val", text: "±" + cfgState.dateGraceDays + "天" });
    graceSlider.addEventListener("input", U.run(() => {
      cfgState.dateGraceDays = Number(graceSlider.value);
      U.markEdited();
      recalculate();
    }));

    const aggToggle = U.h("input", { type: "checkbox", id: "quick-agg", checked: cfgState.aggregateDuplicates });
    aggToggle.addEventListener("change", U.run(() => {
      cfgState.aggregateDuplicates = aggToggle.checked;
      U.markEdited();
      recalculate();
    }));

    const feeToggle = U.h("input", { type: "checkbox", id: "quick-fee", checked: cfgState.explainFeeRefund });
    feeToggle.addEventListener("change", U.run(() => {
      cfgState.explainFeeRefund = feeToggle.checked;
      U.markEdited();
      recalculate();
    }));

    const calibBar = U.h("div", { class: "calibration-bar" }, [
      U.h("div", { class: "calib-group" }, [
        U.h("span", { class: "calib-label", text: "金额容差" }),
        tolSlider,
        tolValBadge,
        quickTolChips,
      ]),
      U.h("div", { class: "calib-group" }, [
        U.h("span", { class: "calib-label", text: "跨期宽限" }),
        graceSlider,
        graceValBadge,
      ]),
      U.h("div", { class: "calib-toggles" }, [
        U.h("label", { class: "check" }, [aggToggle, "拆单合并"]),
        U.h("label", { class: "check" }, [feeToggle, "扣费/退款拆解"]),
      ]),
    ]);

    chartCardHost.append(header, stage, calibBar);
  }

  function renderAnomalyBars(stage) {
    const cats = summary.categories;
    const items = [
      { key: "金额不同", label: "金额不同", tone: "danger", filterKey: "金额不同" },
      { key: "单边缺失", label: "单边缺失", tone: "danger", filterKey: "单边缺失" },
      { key: "跨期超限", label: "跨期超限", tone: "warn", filterKey: "跨期超限" },
      { key: "缺字段待核", label: "缺字段/金额无效", tone: "danger", filterKey: "缺字段待核" },
      { key: "匹配值重复", label: "重复未汇总", tone: "warn", filterKey: "重复" },
    ];
    const maxCount = Math.max(1, ...items.map((i) => cats[i.key].count));
    const list = U.h("div", { class: "anomaly-bars" });
    for (const item of items) {
      const data = cats[item.key];
      const pct = Math.round((data.count / maxCount) * 100);
      const row = U.h("div", {
        class: "anom-row",
        onclick: U.run(() => {
          filter = item.filterKey;
          selectedBucket = null;
          switchTab("trace");
          renderTracePane();
        }),
      }, [
        U.h("span", { class: "anom-name", text: item.label }),
        U.h("div", { class: "anom-track" }, [
          U.h("div", { class: "anom-fill " + item.tone, style: "width:" + (data.count ? Math.max(6, pct) : 0) + "%" }),
        ]),
        U.h("span", { class: "anom-meta" }, [
          U.h("strong", { text: data.count + " 笔" }),
          data.amount > 0 ? fmtMoney(data.amount) : "—",
        ]),
      ]);
      list.append(row);
    }
    stage.append(list);
  }

  function niceCeil(v) {
    if (v <= 0) return 100;
    const pow = Math.pow(10, Math.floor(Math.log10(v)));
    const step = pow / 2;
    return Math.ceil(v / step) * step;
  }

  function renderLineChart(stage) {
    const data = trendSeries;
    const boxW = stage.clientWidth || (window.innerWidth <= 560 ? 344 : 1080);
    const isNarrow = boxW < 540;
    const W = Math.max(320, Math.round(boxW - (isNarrow ? 20 : 36)));
    const H = isNarrow ? 210 : 258;
    const padL = isNarrow ? 54 : 68, padR = isNarrow ? 14 : 24, padT = 18, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    let minVal = 0, maxVal = 0;
    if (chartMode === "dual") {
      const rawMax = Math.max(100, ...data.flatMap((d) => [d.receivable, d.received]));
      minVal = 0;
      maxVal = niceCeil(rawMax * 1.08);
    } else {
      const vals = data.map((d) => d.unexplainedDiff);
      maxVal = niceCeil(Math.max(100, ...vals, 0) * 1.15);
      minVal = -niceCeil(Math.max(100, ...vals.map((v) => -v), 0) * 1.15);
    }
    const span = Math.max(1, maxVal - minVal);
    const xOf = (i) => data.length === 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW;
    const yOf = (v) => padT + ((maxVal - v) / span) * plotH;

    const svg = svgEl("svg", {
      class: "chart-svg",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": chartMode === "dual" ? "应收与实收对账折线图" : "未解释净差额走势折线图",
    });

    // Defs gradients
    const defs = svgEl("defs");
    const gradBlue = svgEl("linearGradient", { id: "grad-receivable", x1: "0", y1: "0", x2: "0", y2: "1" });
    gradBlue.append(
      svgEl("stop", { offset: "0%", "stop-color": "#2563eb", "stop-opacity": "0.18" }),
      svgEl("stop", { offset: "100%", "stop-color": "#2563eb", "stop-opacity": "0.01" }),
    );
    const gradDiff = svgEl("linearGradient", { id: "grad-diff", x1: "0", y1: "0", x2: "0", y2: "1" });
    gradDiff.append(
      svgEl("stop", { offset: "0%", "stop-color": "#dc2626", "stop-opacity": "0.18" }),
      svgEl("stop", { offset: "100%", "stop-color": "#dc2626", "stop-opacity": "0.02" }),
    );
    defs.append(gradBlue, gradDiff);
    svg.append(defs);

    // Horizontal Gridlines (4 steps)
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = minVal + (span * i) / ticks;
      const y = yOf(val);
      svg.append(svgEl("line", { x1: padL, y1: y, x2: W - padR, y2: y, class: "chart-grid-line" }));
      const label = svgEl("text", { x: padL - 10, y: y + 4, "text-anchor": "end", class: "chart-axis-text" });
      label.textContent = fmtAxisMoney(val);
      svg.append(label);
    }

    if (chartMode === "netdiff") {
      const zeroY = yOf(0);
      svg.append(svgEl("line", { x1: padL, y1: zeroY, x2: W - padR, y2: zeroY, class: "chart-zero-line" }));
    }

    // X-axis labels
    const labelStep = isNarrow ? Math.max(3, Math.ceil(data.length / 4)) : (data.length > 10 ? 2 : 1);
    data.forEach((d, i) => {
      const showLabel = i === 0 || i === data.length - 1 || (i % labelStep === 0 && data.length - 1 - i >= Math.ceil(labelStep / 2));
      if (!showLabel) return;
      const tx = svgEl("text", { x: xOf(i), y: H - 8, "text-anchor": "middle", class: "chart-axis-text" });
      tx.textContent = d.label;
      svg.append(tx);
    });

    // Helper for smooth path
    const buildPath = (pts) => {
      if (!pts.length) return "";
      if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]}`;
      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const cx = ((p0[0] + p1[0]) / 2).toFixed(1);
        d += ` C ${cx} ${p0[1].toFixed(1)}, ${cx} ${p1[1].toFixed(1)}, ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
      }
      return d;
    };

    if (chartMode === "dual") {
      const recPts = data.map((d, i) => [xOf(i), yOf(d.receivable)]);
      const gotPts = data.map((d, i) => [xOf(i), yOf(d.received)]);
      const recPath = buildPath(recPts);
      const areaPath = `${recPath} L ${recPts[recPts.length - 1][0].toFixed(1)} ${(padT + plotH).toFixed(1)} L ${recPts[0][0].toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

      svg.append(svgEl("path", { d: areaPath, fill: "url(#grad-receivable)" }));
      svg.append(svgEl("path", { d: recPath, fill: "none", stroke: "#2563eb", "stroke-width": "2.6", "stroke-linecap": "round" }));
      svg.append(svgEl("path", { d: buildPath(gotPts), fill: "none", stroke: "#0891b2", "stroke-width": "2.2", "stroke-dasharray": "6 4", "stroke-linecap": "round" }));

      // Normal & Anomaly Points
      data.forEach((d, i) => {
        const cx = xOf(i), yRec = yOf(d.receivable), yGot = yOf(d.received);
        const isSelected = selectedBucket && selectedBucket.key === d.key;
        if (d.hasAlert) {
          const color = d.alertTone === "loss" ? "#dc2626" : "#d97706";
          const halo = d.alertTone === "loss" ? "#fee2e2" : "#fef3c7";
          svg.append(svgEl("line", { x1: cx, y1: yRec, x2: cx, y2: yGot, stroke: color, "stroke-width": "1.6", "stroke-dasharray": "2 2", opacity: "0.7" }));
          svg.append(svgEl("circle", { cx, cy: yRec, r: isSelected ? 9 : 7.5, fill: halo, class: "chart-anomaly-dot", "data-bucket": d.key }));
          svg.append(svgEl("circle", { cx, cy: yRec, r: isSelected ? 5.2 : 4.2, fill: color, stroke: "#ffffff", "stroke-width": "1.8", class: "chart-anomaly-dot", "data-bucket": d.key }));
          svg.append(svgEl("circle", { cx, cy: yGot, r: 3.4, fill: "#0891b2", stroke: "#ffffff", "stroke-width": "1.4" }));
        } else {
          svg.append(svgEl("circle", { cx, cy: yRec, r: isSelected ? 5 : 3.2, fill: "#2563eb", stroke: "#ffffff", "stroke-width": "1.5" }));
          svg.append(svgEl("circle", { cx, cy: yGot, r: 2.8, fill: "#0891b2", stroke: "#ffffff", "stroke-width": "1.2" }));
        }
      });
    } else {
      const diffPts = data.map((d, i) => [xOf(i), yOf(d.unexplainedDiff)]);
      const diffPath = buildPath(diffPts);
      const zeroY = yOf(0);
      const areaPath = `${diffPath} L ${diffPts[diffPts.length - 1][0].toFixed(1)} ${zeroY.toFixed(1)} L ${diffPts[0][0].toFixed(1)} ${zeroY.toFixed(1)} Z`;

      svg.append(svgEl("path", { d: areaPath, fill: "url(#grad-diff)" }));
      svg.append(svgEl("path", { d: diffPath, fill: "none", stroke: "#dc2626", "stroke-width": "2.4", "stroke-linecap": "round" }));

      data.forEach((d, i) => {
        const cx = xOf(i), cy = yOf(d.unexplainedDiff);
        const color = !d.hasAlert ? "#059669" : d.alertTone === "loss" ? "#dc2626" : "#d97706";
        svg.append(svgEl("circle", { cx, cy, r: d.hasAlert ? 5.5 : 3.4, fill: color, stroke: "#ffffff", "stroke-width": "1.8", class: "chart-anomaly-dot", "data-bucket": d.key }));
      });
    }

    // Dynamic crosshair layer
    const crosshair = svgEl("line", { x1: 0, y1: padT, x2: 0, y2: padT + plotH, stroke: "#64748b", "stroke-width": "1.1", "stroke-dasharray": "4 3", opacity: "0" });
    const focusRing1 = svgEl("circle", { cx: 0, cy: 0, r: 6.5, fill: "none", stroke: "#2563eb", "stroke-width": "2", opacity: "0" });
    const focusRing2 = svgEl("circle", { cx: 0, cy: 0, r: 5.5, fill: "none", stroke: "#0891b2", "stroke-width": "2", opacity: "0" });
    svg.append(crosshair, focusRing1, focusRing2);

    // Floating Tooltip
    const tooltip = U.h("div", { class: "chart-tooltip", id: "chart-tooltip" });

    // Interactive column hit areas
    const colW = data.length === 1 ? plotW : plotW / (data.length - 1);
    data.forEach((d, i) => {
      const cx = xOf(i);
      const hitX = Math.max(padL - 8, cx - colW / 2);
      const hitW = Math.min(W - padR - hitX + 8, colW);
      const rect = svgEl("rect", {
        x: hitX,
        y: padT,
        width: Math.max(16, hitW),
        height: plotH,
        class: "chart-hit-col",
        "data-date": d.key,
        "data-has-alert": String(d.hasAlert),
      });

      const showAt = () => {
        crosshair.setAttribute("x1", String(cx));
        crosshair.setAttribute("x2", String(cx));
        crosshair.setAttribute("opacity", "1");
        if (chartMode === "dual") {
          focusRing1.setAttribute("cx", String(cx));
          focusRing1.setAttribute("cy", String(yOf(d.receivable)));
          focusRing1.setAttribute("opacity", "1");
          focusRing2.setAttribute("cx", String(cx));
          focusRing2.setAttribute("cy", String(yOf(d.received)));
          focusRing2.setAttribute("opacity", "1");
        } else {
          focusRing1.setAttribute("cx", String(cx));
          focusRing1.setAttribute("cy", String(yOf(d.unexplainedDiff)));
          focusRing1.setAttribute("stroke", d.hasAlert ? "#dc2626" : "#059669");
          focusRing1.setAttribute("opacity", "1");
          focusRing2.setAttribute("opacity", "0");
        }

        const badgeClass = !d.hasAlert ? "ok" : d.alertTone === "loss" ? "danger" : "warn";
        const badgeText = !d.hasAlert ? "已平账" : d.exceptionCount + " 笔异常";
        const diffClass = Math.abs(d.unexplainedDiff) <= cfgState.tolerance ? "pos" : "neg";

        U.clear(tooltip).append(
          U.h("div", { class: "chart-tooltip-head" }, [
            U.h("span", { text: d.key }),
            U.h("span", { class: "kpi-pill " + badgeClass, text: badgeText }),
          ]),
          U.h("div", { class: "chart-tooltip-row" }, [U.h("span", { text: "订单应收" }), U.h("b", { text: fmtMoney(d.receivable) })]),
          U.h("div", { class: "chart-tooltip-row" }, [U.h("span", { text: "流水实收" }), U.h("b", { text: fmtMoney(d.received) })]),
          U.h("div", { class: "chart-tooltip-row" }, [U.h("span", { text: "手续费与退款" }), U.h("b", { text: fmtMoney(d.feeRefund) })]),
          U.h("div", { class: "chart-tooltip-row" }, [
            U.h("span", { text: "未解释差额" }),
            U.h("b", { class: diffClass, text: fmtMoney(d.unexplainedDiff, true) }),
          ]),
          U.h("div", { class: "chart-tooltip-foot", text: d.hasAlert ? "点击节点筛选该时段异常明细 →" : "点击查看该时段全部对账行" }),
        );

        const stageRect = stage.getBoundingClientRect();
        const relX = (cx / W) * stageRect.width;
        const tipW = 236;
        const leftPx = relX + tipW + 22 > stageRect.width ? Math.max(10, relX - tipW - 14) : Math.max(10, relX + 14);
        tooltip.style.left = leftPx + "px";
        tooltip.classList.add("show");
      };

      rect.addEventListener("mouseenter", showAt);
      rect.addEventListener("mousemove", showAt);
      rect.addEventListener("click", U.run(() => {
        selectedBucket = selectedBucket && selectedBucket.key === d.key ? null : d;
        if (selectedBucket && d.hasAlert) filter = "exceptions";
        else if (!selectedBucket && filter === "exceptions") filter = "all";
        activeTab = "trace";
        renderChartCard();
        renderTabs();
        renderTracePane();
      }));
      svg.append(rect);
    });

    stage.addEventListener("mouseleave", () => {
      crosshair.setAttribute("opacity", "0");
      focusRing1.setAttribute("opacity", "0");
      focusRing2.setAttribute("opacity", "0");
      tooltip.classList.remove("show");
    });

    stage.append(svg, tooltip);
  }

  function renderTabs() {
    U.clear(tabBarHost);
    const tabs = [
      { id: "trace", label: "逐行追溯与核销", count: String(results.length) },
      { id: "import", label: "导入表格与列映射", count: left.headers.length + "/" + right.headers.length },
      { id: "export", label: "导出、快照与 A4 签核单", count: summary.exceptions > 0 ? summary.exceptions + " 异常" : "已平" },
    ];
    const list = U.h("div", { class: "tab-list", role: "tablist" }, tabs.map((t) =>
      U.h("button", {
        type: "button",
        role: "tab",
        class: "tab-btn",
        "data-tab": t.id,
        "aria-selected": String(activeTab === t.id),
        onclick: U.run(() => switchTab(t.id)),
      }, [
        U.h("span", { text: t.label }),
        U.h("span", { class: "tab-count", text: t.count }),
      ]),
    ));

    const quickExport = U.h("div", { class: "dash-status-right" }, [
      U.button("导出未解释差额 (XLSX)", exportUnexplainedXlsx),
      U.button("导出 CSV", exportUnexplainedCsv),
    ]);
    quickExport.querySelectorAll("button").forEach((b) => b.classList.add("small"));
    tabBarHost.append(list, quickExport);
  }

  function filteredResults() {
    let list = results;
    if (selectedBucket) {
      const idSet = new Set(selectedBucket.groupIds);
      list = list.filter((r) => idSet.has(r.groupId));
    }
    if (filter === "exceptions") list = B.exceptionResults(list);
    else if (filter === "verified") list = list.filter((r) => (annotations[r.groupId] || {}).tag === "已核实");
    else if (filter !== "all") {
      const statuses = GROUPS[filter] || [filter];
      list = list.filter((r) => statuses.includes(r.status));
    }
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLocaleLowerCase();
      list = list.filter((r) => {
        const ann = annotations[r.groupId] || {};
        return (
          String(r.key).toLocaleLowerCase().includes(q) ||
          String(r.leftTrace).toLocaleLowerCase().includes(q) ||
          String(r.rightTrace).toLocaleLowerCase().includes(q) ||
          String(r.status).toLocaleLowerCase().includes(q) ||
          String(ann.note || "").toLocaleLowerCase().includes(q)
        );
      });
    }
    return list;
  }

  function countForFilter(key) {
    let base = results;
    if (selectedBucket) {
      const idSet = new Set(selectedBucket.groupIds);
      base = base.filter((r) => idSet.has(r.groupId));
    }
    if (key === "all") return base.length;
    if (key === "exceptions") return B.exceptionResults(base).length;
    if (key === "verified") return base.filter((r) => (annotations[r.groupId] || {}).tag === "已核实").length;
    const statuses = GROUPS[key] || [key];
    return base.filter((r) => statuses.includes(r.status)).length;
  }

  function renderDetailDrawer(r) {
    const ann = annotations[r.groupId] || { tag: "待核", note: "" };
    const la = r.leftAmountParsed !== null ? fmtMoney(r.leftAmountParsed) : (r.leftAmount === "" ? "缺失" : String(r.leftAmount));
    const ra = r.rightAmountParsed !== null ? fmtMoney(r.rightAmountParsed) : (r.rightAmount === "" ? "缺失" : String(r.rightAmount));
    const unexpText = r.unexplainedDiff === null ? "待核（不可冲平）" : fmtMoney(r.unexplainedDiff, true);
    const unexpHigh = r.unexplainedDiff === null || Math.abs(r.unexplainedDiff) > cfgState.tolerance ? "highlight-danger" : "highlight-ok";

    const drawer = U.h("div", { class: "detail-drawer" });

    if (r.missingField) {
      drawer.append(
        U.h("div", { class: "missing-alert-banner" }, [
          U.h("span", { text: "缺字段保护：" + (r.missingReason || "存在缺失或无法解析的字段，系统已锁定待核，绝不自动冲平。") }),
        ]),
      );
    }

    drawer.append(
      U.h("div", { class: "breakdown-strip" }, [
        U.h("div", { class: "bk-box" }, [U.h("span", { text: "订单应收（左表）" }), U.h("strong", { text: la })]),
        U.h("div", { class: "bk-box" }, [U.h("span", { text: "手续费扣款" }), U.h("strong", { text: fmtMoney(r.feeAmount || 0) })]),
        U.h("div", { class: "bk-box" }, [U.h("span", { text: "退款抵扣" }), U.h("strong", { text: fmtMoney(r.refundAmount || 0) })]),
        U.h("div", { class: "bk-box" }, [U.h("span", { text: "流水实收（右表）" }), U.h("strong", { text: ra })]),
        U.h("div", { class: "bk-box " + unexpHigh }, [U.h("span", { text: "未解释余额" }), U.h("strong", { text: unexpText })]),
      ]),
    );

    const buildRawSide = (title, tableName, rowsList) => {
      const card = U.h("div", { class: "raw-side-card" }, [
        U.h("div", { class: "raw-side-head" }, [
          U.h("strong", { raw: true, text: title + " · " + tableName }),
          U.h("span", { text: rowsList.length ? rowsList.length + " 行" : "无记录" }),
        ]),
      ]);
      if (!rowsList.length) {
        card.append(U.h("p", { class: "hint", text: "该侧未找到对应原始记录。" }));
      } else {
        for (const item of rowsList) {
          const kv = U.h("div", { class: "raw-kv-list" }, Object.entries(item.data).map(([k, v]) =>
            U.h("span", { raw: true }, [U.h("em", { text: k + ":" }), String(v === "" ? "（空）" : v)]),
          ));
          card.append(
            U.h("div", { class: "raw-row-item" }, [
              U.h("div", { class: "raw-row-num" }, [
                U.h("span", { raw: true, text: tableName + " #第" + item.rowNum + "行" }),
              ]),
              kv,
            ]),
          );
        }
      }
      return card;
    };

    drawer.append(
      U.h("div", { class: "raw-compare-grid" }, [
        buildRawSide("左表原始行", r.leftTableName, r.leftRows || []),
        buildRawSide("右表原始行", r.rightTableName, r.rightRows || []),
      ]),
    );

    // Manual verification controls
    let currentTag = ann.tag || "待核";
    const noteInput = U.h("input", {
      type: "text",
      placeholder: "填写核销备注（如：已核实平台活动扣款 / 待财务补单 / 需追款）",
      value: ann.note || "",
    });
    const tagButtons = VERIFY_TAGS.map((tag) => {
      const btn = U.h("button", {
        type: "button",
        class: "verify-tag-btn",
        "data-tag": tag,
        "aria-pressed": String(currentTag === tag),
        text: tag,
        onclick: U.run(() => {
          currentTag = tag;
          tagButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-tag") === currentTag)));
          annotations[r.groupId] = { tag: currentTag, note: noteInput.value.trim(), updatedAt: new Date().toISOString() };
          U.markEdited();
          summary = B.reconcileDashboardSummary(results, annotations);
          renderStatusBar();
          renderKpis();
          renderTabs();
          renderTracePane();
          U.notice("已将 " + r.key + " 标记为「" + currentTag + "」");
        }),
      });
      return btn;
    });

    const saveNoteBtn = U.button("保存备注", () => {
      annotations[r.groupId] = { tag: currentTag, note: noteInput.value.trim(), updatedAt: new Date().toISOString() };
      U.markEdited();
      summary = B.reconcileDashboardSummary(results, annotations);
      renderStatusBar();
      renderKpis();
      renderTracePane();
      U.notice("已保存 " + r.key + " 的人工核销记录");
    }, true);
    saveNoteBtn.classList.add("small");

    drawer.append(
      U.h("div", { class: "verify-bar" }, [
        U.h("div", { class: "verify-tags" }, [
          U.h("span", { class: "calib-label", text: "人工核销" }),
          ...tagButtons,
        ]),
        U.h("div", { class: "verify-note-wrap" }, [noteInput, saveNoteBtn]),
      ]),
    );

    return drawer;
  }

  function renderTracePane() {
    U.clear(tracePane);
    const rows = filteredResults();

    const pills = U.h("div", { class: "pills" }, FILTERS.map(([val, label]) =>
      U.h("button", {
        type: "button",
        class: "pill",
        "aria-pressed": String(filter === val),
        onclick: U.run(() => {
          filter = val;
          renderTracePane();
        }),
      }, [U.h("span", { text: label }), U.h("b", { text: String(countForFilter(val)) })]),
    ));

    const searchBox = U.h("input", {
      type: "search",
      placeholder: "搜订单号 / 原表行号 / 备注…",
      value: searchTerm,
      "aria-label": "搜索对账明细",
    });
    searchBox.addEventListener("input", () => {
      searchTerm = searchBox.value;
      renderTraceTableOnly();
    });

    const searchControls = U.h("div", { class: "trace-search" });
    if (selectedBucket) {
      searchControls.append(
        U.h("span", { class: "date-filter-chip" }, [
          "时段筛选：" + selectedBucket.key,
          U.h("button", {
            type: "button",
            "aria-label": "清除时段筛选",
            text: "×",
            onclick: U.run(() => {
              selectedBucket = null;
              renderChartCard();
              renderTracePane();
            }),
          }),
        ]),
      );
    }
    searchControls.append(searchBox);

    const toolbar = U.h("div", { class: "trace-toolbar" }, [pills, searchControls]);
    const tableHost = U.h("div", { id: "trace-table-host" });
    tracePane.append(toolbar, tableHost);

    function renderTraceTableOnly() {
      U.clear(tableHost);
      const list = filteredResults();
      if (!list.length) {
        tableHost.append(U.h("div", { class: "empty", text: "当前筛选条件下无匹配对账记录。" }));
        return;
      }

      const thead = U.h("thead", {}, U.h("tr", {}, [
        U.h("th", { text: "追溯" }),
        U.h("th", { text: "匹配值 / 模式" }),
        U.h("th", { text: "业务 / 到账日" }),
        U.h("th", { text: "原表与行号追溯" }),
        U.h("th", { class: "numeric", text: "订单应收" }),
        U.h("th", { class: "numeric", text: "流水实收" }),
        U.h("th", { class: "numeric", text: "手续费 / 退款" }),
        U.h("th", { class: "numeric", text: "未解释余额" }),
        U.h("th", { text: "对账状态" }),
        U.h("th", { text: "核销打标" }),
      ]));

      const tbody = U.h("tbody");
      list.slice(0, 500).forEach((r) => {
        const isExpanded = expandedIds.has(r.groupId);
        const tone = statusTone(r.status);
        const ann = annotations[r.groupId] || {};
        const tag = ann.tag || (B.isException(r) ? "待核" : "—");
        const markClass = tag === "已核实" ? "done" : tag === "待补单" ? "followup" : tag === "待追款" ? "collect" : "";
        const rowClass = "trace-row" + (isExpanded ? " expanded" : "") + (tone === "danger" ? " has-alert" : tone === "warn" ? " has-warn" : "");

        const shortD = (iso) => (iso && iso.length >= 10 ? iso.slice(5) : (iso || "缺"));
        const dateLine = r.leftDate || r.rightDate
          ? shortD(r.leftDate) + "→" + shortD(r.rightDate) + (r.dateLagDays !== null ? " (" + (r.dateLagDays >= 0 ? "+" : "") + r.dateLagDays + "天)" : "")
          : "—";

        const feeRefTotal = B.round((r.feeAmount || 0) + (r.refundAmount || 0));
        const unexpClass = r.unexplainedDiff === null || Math.abs(r.unexplainedDiff) > cfgState.tolerance ? "danger" : "ok";
        const unexpText = r.unexplainedDiff === null ? "待核" : fmtMoney(r.unexplainedDiff, true);

        const tr = U.h("tr", {
          class: rowClass,
          "data-key": r.key,
          onclick: U.run(() => {
            if (expandedIds.has(r.groupId)) expandedIds.delete(r.groupId);
            else expandedIds.add(r.groupId);
            renderTraceTableOnly();
          }),
        }, [
          U.h("td", {}, U.h("span", { class: "expand-btn", text: isExpanded ? "−" : "+" })),
          U.h("td", { raw: true }, U.h("div", { class: "key-cell" }, [
            U.h("strong", { text: r.key }),
            U.h("span", { class: "pattern-tag", text: r.matchPattern + " (" + r.leftCount + "↔" + r.rightCount + ")" }),
          ])),
          U.h("td", { raw: true, text: dateLine }),
          U.h("td", { raw: true }, U.h("div", { class: "row-ref-cell" }, [
            U.h("span", { class: "ref-chip" }, ["左 ", U.h("span", { class: "ref-num", text: r.leftTrace })]),
            U.h("span", { class: "ref-chip" }, ["右 ", U.h("span", { class: "ref-num", text: r.rightTrace })]),
          ])),
          U.h("td", { class: "numeric", raw: true, text: r.leftAmountParsed !== null ? fmtMoney(r.leftAmountParsed) : (r.leftAmount === "" ? "—" : String(r.leftAmount)) }),
          U.h("td", { class: "numeric", raw: true, text: r.rightAmountParsed !== null ? fmtMoney(r.rightAmountParsed) : (r.rightAmount === "" ? "—" : String(r.rightAmount)) }),
          U.h("td", { class: "numeric", raw: true, text: feeRefTotal > 0 ? fmtMoney(feeRefTotal) : "—" }),
          U.h("td", { class: "numeric", raw: true }, U.h("span", { class: "diff-val " + unexpClass, text: unexpText })),
          U.h("td", {}, U.h("span", { class: "status-badge " + tone, text: r.status })),
          U.h("td", { raw: true }, U.h("span", { class: "mark-badge " + markClass, title: ann.note || "", text: tag + (ann.note ? " · 备注" : "") })),
        ]);
        tbody.append(tr);

        if (isExpanded) {
          const detailTr = U.h("tr", { class: "detail-row" }, [
            U.h("td", { colspan: "10" }, renderDetailDrawer(r)),
          ]);
          tbody.append(detailTr);
        }
      });

      tableHost.append(U.h("div", { class: "trace-table-wrap" }, U.h("table", { class: "trace-table" }, [thead, tbody])));
      if (list.length > 500) {
        tableHost.append(U.h("p", { class: "hint", text: "页面显示前500组，导出包含全部结果。" }));
      }
    }

    renderTraceTableOnly();
  }

  function renderImportPane() {
    U.clear(importPane);

    // Card 1: File Imports
    const importCard = U.h("div", { class: "sub-card" }, [
      U.h("h3", { text: "选择左右两份表格（完整保留原表名与原始行号）" }),
      U.fileInput("左侧表格（如业务订单表 XLSX/CSV）", async (f) => {
        left = await U.readRows(f);
        autoDetectConfig();
        annotations = {};
        selectedBucket = null;
        expandedIds.clear();
        U.markEdited();
        recalculate();
        renderImportPane();
        U.source("文件：" + left.name + " / " + right.name);
        U.notice("已读取左表 " + left.rows.length + " 行（保留原始行号）");
      }),
      U.h("p", { class: "hint", raw: true, text: "当前左表：" + left.name + " · " + left.rows.length + " 行" }),
      U.fileInput("右侧表格（如平台/银行流水 XLSX/CSV）", async (f) => {
        right = await U.readRows(f);
        autoDetectConfig();
        annotations = {};
        selectedBucket = null;
        expandedIds.clear();
        U.markEdited();
        recalculate();
        renderImportPane();
        U.source("文件：" + left.name + " / " + right.name);
        U.notice("已读取右表 " + right.rows.length + " 行（保留原始行号）");
      }),
      U.h("p", { class: "hint", raw: true, text: "当前右表：" + right.name + " · " + right.rows.length + " 行" }),
      U.actions(
        U.button("下载左表模板", () => U.exportRows("左表模板.xlsx", left.rows.slice(0, 5))),
        U.button("下载右表模板", () => U.exportRows("右表模板.xlsx", right.rows.slice(0, 5))),
        U.button("清洗并导出左表", () => {
          const r = B.cleanRows(left.rows);
          U.exportRows("清洗结果.xlsx", r.rows);
          U.notice("已保留 " + r.rows.length + " 行，移除 " + r.duplicates + " 个重复行");
        }),
      ),
    ]);

    // Card 2: Column Mapping & Rules
    const pairsHost = U.h("div", { class: "pairs" });
    const renderPairInputs = () => {
      U.clear(pairsHost);
      pairState.forEach(([lKey, rKey], idx) => {
        const a = U.field("左表匹配列", "left-key-" + idx, lKey, "text", left.headers);
        const b = U.field("右表匹配列", "right-key-" + idx, rKey, "text", right.headers);
        a.input.addEventListener("change", () => { pairState[idx][0] = a.input.value; });
        b.input.addEventListener("change", () => { pairState[idx][1] = b.input.value; });
        const rm = U.button("移除", () => {
          if (pairState.length <= 1) throw Error("至少保留一个匹配列");
          pairState.splice(idx, 1);
          renderPairInputs();
        });
        rm.classList.add("small");
        rm.disabled = pairState.length <= 1;
        pairsHost.append(U.h("div", { class: "pair" }, [a.wrap, b.wrap, rm]));
      });
    };
    renderPairInputs();

    const fLeftAmt = U.field("左表金额列", "left-amount", cfgState.leftAmount, "text", [["", "不比较金额"], ...left.headers]);
    const fRightAmt = U.field("右表金额列", "right-amount", cfgState.rightAmount, "text", [["", "不比较金额"], ...right.headers]);
    const fLeftDate = U.field("左表日期列", "left-date", cfgState.leftDate, "text", [["", "不使用日期"], ...left.headers]);
    const fRightDate = U.field("右表日期列", "right-date", cfgState.rightDate, "text", [["", "不使用日期"], ...right.headers]);
    const fFee = U.field("手续费列（可选）", "fee-col", cfgState.rightFee, "text", [["", "不拆解手续费"], ...right.headers, ...left.headers.filter((h) => !right.headers.includes(h))]);
    const fRefund = U.field("退款抵扣列（可选）", "refund-col", cfgState.rightRefund, "text", [["", "不拆解退款"], ...right.headers, ...left.headers.filter((h) => !right.headers.includes(h))]);
    const fTol = U.field("允许金额差额", "tolerance-num", cfgState.tolerance, "number");
    const fGrace = U.field("日期跨度宽限（天）", "grace-num", cfgState.dateGraceDays, "number");

    const chkCase = U.h("input", { type: "checkbox", checked: cfgState.ignoreCase });
    const chkCurr = U.h("input", { type: "checkbox", checked: cfgState.stripCurrency });
    const chkAgg = U.h("input", { type: "checkbox", checked: cfgState.aggregateDuplicates });
    const chkFee = U.h("input", { type: "checkbox", checked: cfgState.explainFeeRefund });

    const applyMapping = () => {
      if (Boolean(fLeftAmt.input.value) !== Boolean(fRightAmt.input.value)) {
        throw Error("请同时选择两侧金额列，或同时关闭金额比较");
      }
      cfgState.leftAmount = fLeftAmt.input.value;
      cfgState.rightAmount = fRightAmt.input.value;
      cfgState.leftDate = fLeftDate.input.value;
      cfgState.rightDate = fRightDate.input.value;
      cfgState.rightFee = fFee.input.value;
      cfgState.rightRefund = fRefund.input.value;
      cfgState.tolerance = Number(fTol.input.value);
      cfgState.dateGraceDays = Number(fGrace.input.value);
      cfgState.ignoreCase = chkCase.checked;
      cfgState.stripCurrency = chkCurr.checked;
      cfgState.aggregateDuplicates = chkAgg.checked;
      cfgState.explainFeeRefund = chkFee.checked;
      U.markEdited();
      recalculate();
      switchTab("trace");
      U.notice("已应用列映射并重新计算对账结果");
    };

    const configCard = U.h("div", { class: "sub-card" }, [
      U.h("h3", { text: "匹配列、金额、日期与拆解字段映射" }),
      pairsHost,
      U.h("div", { class: "grid" }, [fLeftAmt.wrap, fRightAmt.wrap, fLeftDate.wrap, fRightDate.wrap, fFee.wrap, fRefund.wrap, fTol.wrap, fGrace.wrap]),
      U.h("div", { class: "checks" }, [
        U.h("label", { class: "check" }, [chkCase, "忽略大小写"]),
        U.h("label", { class: "check" }, [chkCurr, "识别币种与括号负数"]),
        U.h("label", { class: "check" }, [chkAgg, "拆单合并汇总"]),
        U.h("label", { class: "check" }, [chkFee, "手续费/退款拆解"]),
      ]),
      U.actions(
        U.button("增加匹配列", () => {
          pairState.push([left.headers[0] || "", right.headers[0] || ""]);
          renderPairInputs();
        }),
        U.button("应用并重新对账", applyMapping, true),
      ),
    ]);

    importPane.append(U.h("div", { class: "import-grid" }, [importCard, configCard]));
  }

  function renderExportPane() {
    U.clear(exportPane);
    const s = summary;
    const sumText = summaryText();

    const exportCard = U.h("div", { class: "sub-card" }, [
      U.h("h3", { text: "未解释差额明细导出与本地快照" }),
      U.h("p", { class: "hint", text: "导出文件自动包含原表名、原始行号、手续费、退款抵扣、未解释余额及人工核销备注；本地 JSON 快照支持完全断网回读。" }),
      U.actions(
        U.button("导出未解释差额 (XLSX)", exportUnexplainedXlsx, true),
        U.button("导出未解释差额 (CSV)", exportUnexplainedCsv),
        U.button("导出全部明细 (XLSX)", exportAllXlsx),
      ),
      U.h("div", { class: "divider" }),
      U.actions(
        U.button("保存本地快照 (.json)", saveJsonSnapshot),
        U.button("导入快照还原 (.json)", () => jsonInput.click()),
        U.button("打印白底 A4 签核单", () => window.print()),
      ),
    ]);

    const summaryCard = U.h("div", { class: "sub-card" }, [
      U.h("h3", { text: "可复制财务异常摘要" }),
      U.h("pre", { class: "summary-pre", raw: true, text: sumText }),
      U.actions(
        U.button("复制对账异常摘要", async () => {
          await U.copyText(sumText);
          U.notice("对账异常摘要已复制到剪贴板");
        }, true),
      ),
    ]);

    // White A4 Sign-off Sheet Preview (also printed by @media print)
    const period = trendSeries.length
      ? trendSeries[0].sortKey + " 至 " + trendSeries[trendSeries.length - 1].sortKey
      : B.dateString(new Date());
    const signoffRows = B.exceptionResults(results);

    const a4TableHead = U.h("thead", {}, U.h("tr", {}, [
      U.h("th", { text: "匹配值" }),
      U.h("th", { text: "异常状态" }),
      U.h("th", { text: "左表来源与行号" }),
      U.h("th", { text: "右表来源与行号" }),
      U.h("th", { class: "numeric", text: "订单应收" }),
      U.h("th", { class: "numeric", text: "流水实收" }),
      U.h("th", { class: "numeric", text: "未解释余额" }),
      U.h("th", { text: "核销状态与备注" }),
    ]));

    const a4TableBody = U.h("tbody", {}, (signoffRows.length ? signoffRows : results.slice(0, 10)).map((r) => {
      const ann = annotations[r.groupId] || {};
      const markStr = (ann.tag || "待核") + (ann.note ? "：" + ann.note : "");
      return U.h("tr", {}, [
        U.h("td", { raw: true, text: r.key }),
        U.h("td", { text: r.status }),
        U.h("td", { raw: true, text: r.leftTrace }),
        U.h("td", { raw: true, text: r.rightTrace }),
        U.h("td", { class: "numeric", raw: true, text: r.leftAmountParsed !== null ? fmtMoney(r.leftAmountParsed) : "缺失" }),
        U.h("td", { class: "numeric", raw: true, text: r.rightAmountParsed !== null ? fmtMoney(r.rightAmountParsed) : "缺失" }),
        U.h("td", { class: "numeric", raw: true, text: r.unexplainedDiff === null ? "待核" : fmtMoney(r.unexplainedDiff, true) }),
        U.h("td", { raw: true, text: markStr }),
      ]);
    }));

    const a4Sheet = U.h("div", { class: "a4-preview-wrap" }, [
      U.h("article", { class: "a4-sheet", id: "a4-signoff" }, [
        U.h("div", { class: "a4-head" }, [
          U.h("div", {}, [
            U.h("h3", { text: "财务对账签核单" }),
            U.h("p", { raw: true, text: "核对单据：" + left.name + "（" + left.rows.length + "行） ↔ " + right.name + "（" + right.rows.length + "行）" }),
          ]),
          U.h("div", { class: "a4-meta-right" }, [
            U.h("div", { text: "对账周期：" + period }),
            U.h("div", { text: "口径：金额容差 " + fmtMoney(cfgState.tolerance) + " · 跨期宽限 ±" + cfgState.dateGraceDays + "天" }),
            U.h("div", { text: "打印日期：" + B.dateString(new Date()) }),
          ]),
        ]),
        U.h("div", { class: "a4-kpi-grid" }, [
          U.h("div", { class: "a4-kpi" }, [U.h("span", { text: "对账匹配率" }), U.h("strong", { text: s.matchRate.toFixed(1) + "% (" + s.ok + "/" + s.total + ")" })]),
          U.h("div", { class: "a4-kpi" }, [U.h("span", { text: "应收 / 实收合计" }), U.h("strong", { text: fmtMoney(s.totalReceivable) + " / " + fmtMoney(s.totalReceived) })]),
          U.h("div", { class: "a4-kpi" }, [U.h("span", { text: "手续费与退款合计" }), U.h("strong", { text: fmtMoney(s.totalFeeAndRefund) })]),
          U.h("div", { class: "a4-kpi" }, [U.h("span", { text: "未解释净差额" }), U.h("strong", { text: fmtMoney(s.unexplainedNetDiff, true) })]),
        ]),
        U.h("div", { class: "table-wrap" }, U.h("table", { class: "trace-table" }, [a4TableHead, a4TableBody])),
        U.h("div", { class: "a4-sign-grid" }, [
          U.h("div", {}, [U.h("div", { text: "对账制表人" }), U.h("div", { class: "a4-sign-line" })]),
          U.h("div", {}, [U.h("div", { text: "财务复核人" }), U.h("div", { class: "a4-sign-line" })]),
          U.h("div", {}, [U.h("div", { text: "审批签核人" }), U.h("div", { class: "a4-sign-line" })]),
          U.h("div", {}, [U.h("div", { text: "签核日期" }), U.h("div", { class: "a4-sign-line" })]),
        ]),
      ]),
    ]);

    exportPane.append(U.h("div", { class: "export-top-grid" }, [exportCard, summaryCard]), a4Sheet);
  }

  function recalculate() {
    if (!left.rows.length || !right.rows.length) {
      throw Error("两份表格均需包含数据行");
    }
    results = B.reconcile(left.rows, right.rows, buildReconcileOptions());
    summary = B.reconcileDashboardSummary(results, annotations);
    trendSeries = B.buildTrendSeries(results, { granularity: chartGranularity, tolerance: cfgState.tolerance });
    if (selectedBucket) {
      selectedBucket = trendSeries.find((b) => b.key === selectedBucket.key) || null;
    }
    renderStatusBar();
    renderKpis();
    renderChartCard();
    renderTabs();
    renderTracePane();
    if (activeTab === "export") renderExportPane();
  }

  function applyPreset(preset) {
    left = clone(preset.left);
    right = clone(preset.right);
    currencySymbol = preset.currency || "¥";
    autoDetectConfig();
    cfgState.stripCurrency = preset.options.stripCurrency;
    cfgState.aggregateDuplicates = preset.options.aggregateDuplicates;
    cfgState.explainFeeRefund = preset.options.explainFeeRefund;
    cfgState.tolerance = preset.options.tolerance;
    cfgState.dateGraceDays = preset.options.dateGraceDays;
    cfgState.ignoreCase = true;
    annotations = {};
    selectedBucket = null;
    expandedIds.clear();
    filter = "all";
    searchTerm = "";
    recalculate();
    if (activeTab === "import") renderImportPane();
    U.source("预设：" + preset.label, { isDemo: true });
  }

  function snapshot() {
    return {
      left: clone(left),
      right: clone(right),
      currencySymbol,
      pairState: clone(pairState),
      cfgState: clone(cfgState),
      annotations: clone(annotations),
    };
  }

  function restore(state) {
    if (!state) return;
    left = clone(state.left);
    right = clone(state.right);
    currencySymbol = state.currencySymbol || "¥";
    pairState = clone(state.pairState);
    cfgState = clone(state.cfgState);
    annotations = clone(state.annotations || {});
    selectedBucket = null;
    expandedIds.clear();
    recalculate();
  }

  U.presets(
    PRESETS.map((preset) => ({
      label: preset.label,
      apply: () => applyPreset(preset),
    })),
    { active: 0, capture: snapshot, restore },
  );

  // Top Header Quick Actions
  const topActions = document.querySelector("#top-actions");
  const jsonBtn = U.button("保存快照", saveJsonSnapshot);
  jsonBtn.prepend(U.icon("save"));
  const exportBtn = U.button("导出异常", exportUnexplainedXlsx);
  exportBtn.prepend(U.icon("table"));
  const printBtn = U.button("打印签核单", () => {
    renderExportPane();
    window.print();
  });
  printBtn.prepend(U.icon("print"));
  topActions.append(jsonBtn, exportBtn, printBtn);

  // Boot default preset
  applyPreset(PRESETS[0]);
  U.source("演示数据", { isDemo: true });
})();
