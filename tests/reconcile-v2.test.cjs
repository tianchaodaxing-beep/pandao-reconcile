const test = require("node:test");
const assert = require("node:assert/strict");
const B = require("../core.js");

test("v2: 完整保留原始表名与原表行号（含跳过空行与拆单多行）", () => {
  const left = [
    { 订单号: "ORD-1", 应收: 500, 下单日: "2026-12-01" },
    { 订单号: "ORD-2", 应收: 300, 下单日: "2026-12-02" },
    { 订单号: "ORD-2", 应收: 200, 下单日: "2026-12-02" },
    { 订单号: "", 应收: 99, 下单日: "2026-12-03" },
  ];
  const right = [
    { 订单号: "ORD-1", 实收: 480, 手续费: 20, 到账日: "2026-12-02" },
    { 订单号: "ORD-2", 实收: 490, 手续费: 0, 到账日: "2026-12-03" },
  ];
  const res = B.reconcile(left, right, {
    keys: [["订单号", "订单号"]],
    leftAmount: "应收",
    rightAmount: "实收",
    rightFee: "手续费",
    leftDate: "下单日",
    rightDate: "到账日",
    tolerance: 0.01,
    aggregateDuplicates: true,
    explainFeeRefund: true,
    leftName: "订单表.xlsx",
    rightName: "流水表.csv",
    leftRowNumbers: [14, 18, 22, 31],
    rightRowNumbers: [29, 35],
  });

  const missing = res.find((r) => r.status === "缺少匹配值");
  assert.equal(missing.leftTrace, "订单表.xlsx #第31行");
  assert.deepEqual(missing.leftRowNums, [31]);
  assert.equal(missing.missingField, true);

  const ord1 = res.find((r) => r.key === "ord-1");
  assert.equal(ord1.leftTrace, "订单表.xlsx #第14行");
  assert.equal(ord1.rightTrace, "流水表.csv #第29行");
  assert.equal(ord1.status, "扣费已解释");
  assert.equal(ord1.feeAmount, 20);
  assert.equal(ord1.unexplainedDiff, 0);

  const ord2 = res.find((r) => r.key === "ord-2");
  assert.equal(ord2.matchPattern, "多对1合并收款");
  assert.equal(ord2.leftTrace, "订单表.xlsx #第18,22行");
  assert.equal(ord2.rightTrace, "流水表.csv #第35行");
  assert.equal(ord2.leftRows.length, 2);
  assert.equal(ord2.difference, 10);
  assert.equal(ord2.unexplainedDiff, 10);
  assert.equal(ord2.status, "金额不同");
});

test("v2: 1对多分批收款 + 手续费 + 退款拆解精确核算未解释余额", () => {
  const left = [
    { id: "B-100", amt: 12000, d: "2026-12-05" },
    { id: "B-200", amt: 9600, d: "2026-12-06" },
  ];
  const right = [
    { id: "B-100", amt: 7000, fee: 250, ref: 0, d: "2026-12-06" },
    { id: "B-100", amt: 4400, fee: 150, ref: 0, d: "2026-12-07" },
    { id: "B-200", amt: 8220, fee: 480, ref: 900, d: "2026-12-07" },
  ];
  const res = B.reconcile(left, right, {
    keys: [["id", "id"]],
    leftAmount: "amt",
    rightAmount: "amt",
    rightFee: "fee",
    rightRefund: "ref",
    leftDate: "d",
    rightDate: "d",
    tolerance: 0.01,
    aggregateDuplicates: true,
    explainFeeRefund: true,
  });

  const b100 = res.find((r) => r.key === "b-100");
  assert.equal(b100.matchPattern, "1对多分批收款");
  assert.equal(b100.leftAmount, 12000);
  assert.equal(b100.rightAmount, 11400);
  assert.equal(b100.difference, 600);
  assert.equal(b100.feeAmount, 400);
  assert.equal(b100.refundAmount, 0);
  assert.equal(b100.unexplainedDiff, 200);
  assert.equal(b100.status, "金额不同");

  const b200 = res.find((r) => r.key === "b-200");
  assert.equal(b200.difference, 1380);
  assert.equal(b200.feeAmount, 480);
  assert.equal(b200.refundAmount, 900);
  assert.equal(b200.unexplainedDiff, 0);
  assert.equal(b200.status, "扣费已解释");
});

test("v2: 缺字段与无效字符记录严格保持待核，绝不自动冲平", () => {
  const left = [
    { id: "M-1", amt: "", d: "2026-12-01" },
    { id: "M-2", amt: 1000, d: "2026-12-01" },
    { id: "M-3", amt: 500, d: "" },
    { id: "M-4", amt: 420, d: "2026-12-02" },
  ];
  const right = [
    { id: "M-1", amt: 1000, fee: 0, d: "2026-12-01" },
    { id: "M-2", amt: 950, fee: "待定", d: "2026-12-01" },
    { id: "M-3", amt: 500, fee: 0, d: "2026-12-02" },
  ];
  const res = B.reconcile(left, right, {
    keys: [["id", "id"]],
    leftAmount: "amt",
    rightAmount: "amt",
    rightFee: "fee",
    leftDate: "d",
    rightDate: "d",
    tolerance: 5,
    dateGraceDays: 3,
    explainFeeRefund: true,
  });

  const m1 = res.find((r) => r.key === "m-1");
  assert.equal(m1.status, "金额无效");
  assert.equal(m1.missingField, true);
  assert.equal(m1.unexplainedDiff, null);

  const m2 = res.find((r) => r.key === "m-2");
  assert.equal(m2.status, "金额不同");
  assert.equal(m2.missingField, true);
  assert.equal(m2.unexplainedDiff, 50);

  const m3 = res.find((r) => r.key === "m-3");
  assert.equal(m3.status, "缺字段待核");
  assert.equal(m3.missingField, true);

  const m4 = res.find((r) => r.key === "m-4");
  assert.equal(m4.status, "仅左表存在");
  assert.equal(m4.missingField, true);
  assert.equal(m4.unexplainedDiff, 420);
});

test("v2: 容差滑块与日期跨度宽限天数实时重算匹配率与趋势折线", () => {
  const left = [
    { id: "T-1", amt: 5300, d: "2026-12-05" },
    { id: "T-2", amt: 9200, d: "2026-12-10" },
    { id: "T-3", amt: 4000, d: "2026-12-11" },
  ];
  const right = [
    { id: "T-1", amt: 5296.5, fee: 0, d: "2026-12-06" },
    { id: "T-2", amt: 8740, fee: 460, d: "2026-12-15" },
    { id: "T-3", amt: 4000, fee: 0, d: "2026-12-12" },
  ];
  const baseCfg = {
    keys: [["id", "id"]],
    leftAmount: "amt",
    rightAmount: "amt",
    rightFee: "fee",
    leftDate: "d",
    rightDate: "d",
    explainFeeRefund: true,
  };

  const rStrict = B.reconcile(left, right, { ...baseCfg, tolerance: 0.01, dateGraceDays: 3 });
  const sStrict = B.reconcileDashboardSummary(rStrict);
  assert.equal(sStrict.ok, 1);
  assert.equal(sStrict.exceptions, 2);
  assert.equal(sStrict.matchRate, 33.33);

  const rTol5 = B.reconcile(left, right, { ...baseCfg, tolerance: 5, dateGraceDays: 3 });
  const sTol5 = B.reconcileDashboardSummary(rTol5);
  assert.equal(sTol5.ok, 2);
  assert.equal(sTol5.exceptions, 1);
  assert.equal(sTol5.dateExceededCount, 1);

  const rGrace5 = B.reconcile(left, right, { ...baseCfg, tolerance: 5, dateGraceDays: 5 });
  const sGrace5 = B.reconcileDashboardSummary(rGrace5);
  assert.equal(sGrace5.ok, 3);
  assert.equal(sGrace5.exceptions, 0);
  assert.equal(sGrace5.matchRate, 100);

  const daySeries = B.buildTrendSeries(rStrict, { granularity: "day", tolerance: 0.01 });
  assert.equal(daySeries.length, 3);
  assert.equal(daySeries[0].hasAlert, true);
  assert.equal(daySeries[1].hasAlert, true);
  assert.equal(daySeries[2].hasAlert, false);

  const weekSeries = B.buildTrendSeries(rStrict, { granularity: "week", tolerance: 0.01 });
  assert.equal(weekSeries.length, 2);
  assert.equal(weekSeries.reduce((s, d) => s + d.receivable, 0), 18500);
});

test("v2: 人工核销打标、原行号 CSV 导出及离线 JSON 快照 100% 还原", () => {
  const left = {
    name: "订单表.xlsx",
    headers: ["订单号", "下单日期", "应收金额"],
    rowNumbers: [2, 3],
    rows: [
      { 订单号: "O-1", 下单日期: "2026-12-01", 应收金额: 1000 },
      { 订单号: "O-2", 下单日期: "2026-12-02", 应收金额: 2000 },
    ],
  };
  const right = {
    name: "流水表.csv",
    headers: ["订单号", "到账日期", "实收金额", "手续费"],
    rowNumbers: [2, 3],
    rows: [
      { 订单号: "O-1", 到账日期: "2026-12-02", 实收金额: 1000, 手续费: 0 },
      { 订单号: "O-2", 到账日期: "2026-12-03", 实收金额: 1850, 手续费: 50 },
    ],
  };
  const config = {
    keys: [["订单号", "订单号"]],
    leftAmount: "应收金额",
    rightAmount: "实收金额",
    rightFee: "手续费",
    leftDate: "下单日期",
    rightDate: "到账日期",
    tolerance: 0.01,
    dateGraceDays: 3,
    explainFeeRefund: true,
    leftName: left.name,
    rightName: right.name,
    leftRowNumbers: left.rowNumbers,
    rightRowNumbers: right.rowNumbers,
  };
  const res = B.reconcile(left.rows, right.rows, config);
  const o2 = res.find((r) => r.key === "o-2");
  const annotations = {
    [o2.groupId]: { tag: "已核实", note: "=活动立减100元" },
  };

  const dash = B.reconcileDashboardSummary(res, annotations);
  assert.equal(dash.exceptions, 1);
  assert.equal(dash.resolvedCount, 1);
  assert.equal(dash.pendingExceptionCount, 0);
  assert.equal(dash.unexplainedNetDiff, 100);

  const exported = B.exportTraceRows(res, { unexplainedOnly: true, annotations });
  assert.equal(exported.length, 1);
  assert.equal(exported[0].左表来源与行号, "订单表.xlsx #第3行");
  assert.equal(exported[0].右表来源与行号, "流水表.csv #第3行");
  assert.equal(exported[0].未解释余额, 100);
  assert.equal(exported[0].核销标记, "已核实");

  const csv = B.rowsToCsv(exported);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("'=活动立减100元"));
  assert.ok(csv.includes("订单表.xlsx #第3行"));

  const json = B.serializeReconcileSession({ left, right, config, annotations });
  const restored = B.deserializeReconcileSession(json);
  assert.deepEqual(restored.left, left);
  assert.deepEqual(restored.right, right);
  assert.deepEqual(restored.annotations, annotations);

  const res2 = B.reconcile(restored.left.rows, restored.right.rows, restored.config);
  const dash2 = B.reconcileDashboardSummary(res2, restored.annotations);
  assert.deepEqual(dash2, dash);

  assert.throws(() => B.deserializeReconcileSession("{bad json"), /有效 JSON/);
  assert.throws(() => B.deserializeReconcileSession(JSON.stringify({ schema: "wrong" })), /快照格式无效/);
});

test("v2: 中英韩日期/手续费/退款表头自动识别与核心日期差算例", () => {
  assert.equal(B.detectAmountHeader(["订单号", "到账日期", "实收金额", "平台手续费", "退款抵扣"]), "实收金额");
  assert.equal(B.detectAmountHeader(["주문번호", "입금일자", "입금금액", "수수료"]), "입금금액");
  assert.equal(B.detectDateHeader(["订单号", "下单日期", "应收金额"]), "下单日期");
  assert.equal(B.detectDateHeader(["주문번호", "정산일자", "정산금액"]), "정산일자");
  assert.equal(B.detectFeeHeader(["Order ID", "Amount", "Fee"]), "Fee");
  assert.equal(B.detectFeeHeader(["订单号", "实收金额", "平台手续费"]), "平台手续费");
  assert.equal(B.detectRefundHeader(["订单号", "实收金额", "退款抵扣"]), "退款抵扣");
  assert.equal(B.detectRefundHeader(["주문번호", "환불액"]), "환불액");
  assert.equal(B.diffCalendarDays("2026-12-10", "2026-12-15"), 5);
  assert.equal(B.parseIsoDate("2026/12/5"), "2026-12-05");
});
