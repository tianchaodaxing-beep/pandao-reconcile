(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Business = api;
})(globalThis, function () {
  "use strict";
  function num(value, label, min = -Infinity, max = Infinity) {
    if (value === null || value === undefined || String(value).trim() === "")
      throw Error("请填写" + label);
    const n = Number(String(value).replace(/,/g, ""));
    if (!Number.isFinite(n) || n < min || n > max)
      throw Error(label + "不是有效数字");
    return n;
  }
  const round = (n) => {
    if (!Number.isFinite(n) || Math.abs(n) > Number.MAX_SAFE_INTEGER / 100)
      throw Error("数值超出可计算范围");
    return Math.round((n + Number.EPSILON) * 100) / 100;
  };
  function profit(row) {
    const price = num(row.price, "售价", 0),
      quantity = num(row.quantity, "数量", 0.000001),
      purchase = num(row.purchase, "采购成本", 0),
      exchange = num(row.exchange, "汇率", 0.000001),
      shipping = num(row.shipping, "物流成本", 0),
      other = num(row.other, "其他单件成本", 0),
      feeRate = num(row.feeRate, "平台费率", 0, 100),
      ads = num(row.ads, "广告费用", 0),
      fixed = num(row.fixed, "固定费用", 0);
    const revenue = price * quantity,
      cost = (purchase * exchange + shipping + other) * quantity,
      fees = (revenue * feeRate) / 100;
    const result = revenue - cost - fees - ads - fixed;
    const margin = revenue ? (result / revenue) * 100 : null;
    const unitContribution =
      price * (1 - feeRate / 100) - purchase * exchange - shipping - other;
    return {
      revenue: round(revenue),
      cost: round(cost),
      fees: round(fees),
      ads: round(ads),
      fixed: round(fixed),
      profit: round(result),
      margin: margin === null ? null : round(margin),
      unitProfit: round(result / quantity),
      breakEvenQuantity:
        unitContribution > 0
          ? Math.ceil((ads + fixed) / unitContribution)
          : null,
    };
  }
  function quote(items, discount, tax) {
    if (!items.length) throw Error("请添加报价项目");
    discount = num(discount, "折扣", 0, 100);
    tax = num(tax, "税率", 0, 100);
    const lines = items.map((i) => {
      const name = String(i.name || "").trim();
      if (!name) throw Error("请填写项目名称");
      const qty = num(i.quantity, "数量", 0.000001),
        price = num(i.price, "单价", 0);
      return { ...i, name, quantity: qty, price, amount: round(qty * price) };
    });
    const subtotal = round(lines.reduce((s, i) => s + i.amount, 0)),
      deduction = round((subtotal * discount) / 100),
      net = round(subtotal - deduction),
      taxAmount = round((net * tax) / 100);
    return {
      lines,
      subtotal,
      discount: deduction,
      net,
      tax: taxAmount,
      total: round(net + taxAmount),
    };
  }
  function inventory(row) {
    const sku = String(row.sku || "").trim();
    if (!sku) throw Error("请填写商品编号");
    const daily = num(row.daily, "日均销量", 0),
      stock = num(row.stock, "现有库存", 0),
      inbound = num(row.inbound, "在途库存", 0),
      committed = num(row.committed, "已占用库存", 0),
      lead = num(row.lead, "采购周期", 0),
      safety = num(row.safety, "安全库存天数", 0),
      review = num(row.review, "补货间隔", 0),
      pack = num(row.pack, "包装数量", 0.000001),
      moq = num(row.moq, "起订量", 0);
    const position = stock + inbound - committed,
      reorder = daily * (lead + safety),
      target = daily * (lead + safety + review),
      gap = Math.max(target - position, 0),
      suggestion = gap > 0 ? Math.ceil(Math.max(gap, moq) / pack) * pack : 0;
    return {
      sku,
      position: round(position),
      reorder: round(reorder),
      target: round(target),
      suggestion: round(suggestion),
      coverage:
        daily > 0 ? round(Math.max(stock - committed, 0) / daily) : null,
      status:
        daily === 0
          ? "无销量参考"
          : position <= reorder
            ? "需要补货"
            : "库存充足",
    };
  }
  function resolveDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = new Date(value.trim() + "T12:00:00");
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }
  const RISK_ORDER = [
    "现货断货",
    "现货告急",
    "需要补货",
    "无销量参考",
    "库存充足",
  ];
  function riskRank(risk) {
    const index = RISK_ORDER.indexOf(risk);
    return index < 0 ? RISK_ORDER.length : index;
  }
  function sortByRisk(rows, key = "stockoutRisk") {
    return (rows || [])
      .slice()
      .sort((a, b) => riskRank(a && a[key]) - riskRank(b && b[key]));
  }
  // v1.1.0: 穿透在途库存遮蔽，暴露现货断货与现货告急，并给出预计断货日与整箱建议。
  function inventoryAnalysis(row, today) {
    const base = inventory(row);
    const daily = num(row.daily, "日均销量", 0),
      stock = num(row.stock, "现有库存", 0),
      inbound = num(row.inbound, "在途库存", 0),
      committed = num(row.committed, "已占用库存", 0),
      lead = num(row.lead, "采购周期", 0),
      pack = num(row.pack, "包装数量", 0.000001);
    const available = round(Math.max(stock - committed, 0));
    const coverage = base.coverage;
    let stockoutRisk, tone;
    if (daily === 0) {
      stockoutRisk = "无销量参考";
      tone = "healthy";
    } else if (available <= 0) {
      stockoutRisk = "现货断货";
      tone = "loss";
    } else if (coverage !== null && coverage < lead) {
      stockoutRisk = "现货告急";
      tone = "loss";
    } else if (base.status === "需要补货") {
      stockoutRisk = "需要补货";
      tone = "thin";
    } else {
      stockoutRisk = "库存充足";
      tone = "healthy";
    }
    const cartons = base.suggestion > 0 ? Math.ceil(base.suggestion / pack) : 0;
    const days = coverage === null ? null : Math.floor(coverage);
    return {
      sku: base.sku,
      available,
      inbound: round(inbound),
      committed: round(committed),
      daily: round(daily),
      lead: round(lead),
      pack: round(pack),
      position: base.position,
      reorder: base.reorder,
      target: base.target,
      suggestion: base.suggestion,
      coverage,
      status: base.status,
      stockoutRisk,
      tone,
      cartons,
      orderInDays: days === null ? null : days - lead,
      stockoutDate: days === null ? "" : dateString(resolveDate(today), days),
      masked: inbound > 0 && available <= 0,
    };
  }
  const ACTIONABLE_RISKS = ["现货断货", "现货告急", "需要补货"];
  function formatPurchaseOrder(rows, options = {}) {
    const list = (rows || []).filter(
      (r) =>
        r &&
        (ACTIONABLE_RISKS.includes(r.stockoutRisk) ||
          (options.all === true && r.suggestion > 0)),
    );
    if (!list.length) return "";
    const title = options.title || "采购催货单";
    const lines = [title + "（共 " + list.length + " 个商品）"];
    list.forEach((r, index) => {
      const coverage =
        r.coverage === null || r.coverage === undefined ? "—" : r.coverage;
      const suggestion = r.suggestion === undefined ? 0 : r.suggestion;
      const cartons = r.cartons === undefined ? 0 : r.cartons;
      const inbound = r.inbound === undefined || r.inbound === null ? 0 : r.inbound;
      lines.push(
        index +
          1 +
          ". " +
          r.sku +
          "｜" +
          r.stockoutRisk +
          "｜现货可售 " +
          coverage +
          " 天｜建议补货 " +
          suggestion +
          " 件（" +
          cartons +
          " 箱）｜在途 " +
          inbound +
          " 件",
      );
    });
    return lines.join("\n");
  }
  function normalize(value, fold = true) {
    const s = String(value ?? "")
      .normalize("NFKC")
      .trim();
    return fold ? s.toLocaleLowerCase() : s;
  }
  const CURRENCY_SYMBOLS = /[₩$¥￥€£₹₽₺₴₦฿₫₱₲₵₸원]/g;
  const CURRENCY_CODES =
    /^(?:KRW|USD|CNY|RMB|EUR|JPY|GBP|HKD|SGD|TWD|AUD|CAD)(?=[-+(\d])/i;
  const CURRENCY_CODES_TAIL =
    /(?:KRW|USD|CNY|RMB|EUR|JPY|GBP|HKD|SGD|TWD|AUD|CAD)$/i;
  // v1.1.0: 默认保持旧行为（只去千分位）；stripCurrency 时额外识别币种符号与会计括号。
  function parseAmount(value, options = {}) {
    const strip = !!(options && options.stripCurrency === true);
    if (typeof value === "number")
      return Number.isFinite(value) ? value : null;
    if (value === null || value === undefined) return null;
    let text = String(value).normalize("NFKC").trim();
    if (!text) return null;
    if (!strip) {
      const plain = Number(text.replace(/,/g, ""));
      return Number.isFinite(plain) ? plain : null;
    }
    let negative = false;
    const paren = /^\(([\s\S]*)\)$/.exec(text);
    if (paren) {
      negative = true;
      text = paren[1].trim();
    }
    text = text.replace(/[\s\u00a0\u202f\u2007]/g, "");
    text = text.replace(CURRENCY_SYMBOLS, "");
    text = text.replace(CURRENCY_CODES, "");
    text = text.replace(CURRENCY_CODES_TAIL, "");
    if (/-$/.test(text) && /\d/.test(text.slice(0, -1))) {
      negative = !negative;
      text = text.slice(0, -1);
    }
    const cleaned = text.replace(/,/g, "");
    if (!cleaned || !/\d/.test(cleaned) || /[^\d.+\-eE]/.test(cleaned))
      return null;
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) return null;
    return negative ? -Math.abs(parsed) : parsed;
  }
  const AMOUNT_HEADER_STRONG =
    /(金额|到账|实收|应收|应付|结算|收款|付款|合计|总计|amount|total|settlement|payment|paid|value|금액|정산|결제|입금|출금|매출|합계)/i;
  const AMOUNT_HEADER_WEAK =
    /(单价|价格|售价|费用|运费|price|fee|cost|단가|가격|요금|운임)/i;
  const DATE_HEADER =
    /(日期|时间|下单日|到账日|结算日|交易日|入账日|date|time|day|일자|날짜)/i;
  const FEE_HEADER =
    /(手续费|佣金|服务费|扣费|平台费|渠道费|fee|commission|charge|수수료)/i;
  const REFUND_HEADER =
    /(退款|退货|冲红|抵扣|退回|refund|return|chargeback|환불)/i;
  function detectAmountHeader(headers) {
    const list = (headers || []).map((name) => String(name ?? ""));
    return (
      list.find((name) => AMOUNT_HEADER_STRONG.test(name) && !DATE_HEADER.test(name) && !FEE_HEADER.test(name) && !REFUND_HEADER.test(name)) ||
      list.find((name) => AMOUNT_HEADER_STRONG.test(name) && !DATE_HEADER.test(name)) ||
      list.find((name) => AMOUNT_HEADER_STRONG.test(name)) ||
      list.find((name) => AMOUNT_HEADER_WEAK.test(name) && !DATE_HEADER.test(name)) ||
      ""
    );
  }
  function detectDateHeader(headers) {
    const list = (headers || []).map((name) => String(name ?? ""));
    return list.find((name) => DATE_HEADER.test(name)) || "";
  }
  function detectFeeHeader(headers) {
    const list = (headers || []).map((name) => String(name ?? ""));
    return list.find((name) => FEE_HEADER.test(name)) || "";
  }
  function detectRefundHeader(headers) {
    const list = (headers || []).map((name) => String(name ?? ""));
    return list.find((name) => REFUND_HEADER.test(name)) || "";
  }
  function parseIsoDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return dateString(value);
    }
    if (typeof value === "number" && Number.isFinite(value) && value > 25000 && value < 80000) {
      const utc = Date.UTC(1899, 11, 30) + Math.round(value) * 86400000;
      const d = new Date(utc);
      if (!Number.isNaN(d.getTime())) return dateString(d);
    }
    const text = String(value ?? "").normalize("NFKC").trim();
    if (!text) return "";
    const m = text.match(/^(\d{4})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})/);
    if (!m) return "";
    const iso = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    const d = new Date(iso + "T12:00:00");
    return Number.isNaN(d.getTime()) || dateString(d) !== iso ? "" : iso;
  }
  function diffCalendarDays(startIso, endIso) {
    if (!startIso || !endIso) return null;
    const a = new Date(startIso + "T12:00:00");
    const b = new Date(endIso + "T12:00:00");
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }
  function formatRowRef(tableName, rowNums) {
    if (!rowNums || !rowNums.length) return "—";
    const prefix = tableName ? tableName + " " : "";
    if (rowNums.length === 1) return prefix + "#第" + rowNums[0] + "行";
    return prefix + "#第" + rowNums.join(",") + "行";
  }
  const OK_STATUS = ["一致", "匹配成功", "扣费已解释"];
  function isException(result) {
    return !!result && !OK_STATUS.includes(result.status);
  }
  function exceptionResults(results) {
    return (results || []).filter(isException);
  }
  function exportRows(results, options = {}) {
    const list = options.exceptionsOnly
      ? exceptionResults(results)
      : (results || []).slice();
    return list.map((r) => ({
      匹配值: r.key,
      结果: r.status,
      左表行数: r.leftCount,
      右表行数: r.rightCount,
      左表金额: r.leftAmount,
      右表金额: r.rightAmount,
      差额: r.difference,
    }));
  }
  function exportTraceRows(results, options = {}) {
    const annotations = options.annotations || {};
    const list = options.unexplainedOnly
      ? (results || []).filter((r) => isException(r) || (typeof r.unexplainedDiff === "number" && Math.abs(r.unexplainedDiff) > 1e-9))
      : options.exceptionsOnly
        ? exceptionResults(results)
        : (results || []).slice();
    return list.map((r) => {
      const ann = annotations[r.groupId || r.key] || {};
      return {
        匹配值: r.key,
        匹配模式: r.matchPattern || "1对1",
        对账状态: r.status,
        业务日期: r.leftDate || "",
        到账日期: r.rightDate || "",
        跨期天数: r.dateLagDays === null || r.dateLagDays === undefined ? "" : r.dateLagDays,
        左表来源与行号: r.leftTrace || formatRowRef(r.leftTableName, r.leftRowNums),
        右表来源与行号: r.rightTrace || formatRowRef(r.rightTableName, r.rightRowNums),
        订单应收: r.leftAmountParsed !== null && r.leftAmountParsed !== undefined ? r.leftAmountParsed : r.leftAmount,
        流水实收: r.rightAmountParsed !== null && r.rightAmountParsed !== undefined ? r.rightAmountParsed : r.rightAmount,
        原始差额: r.difference,
        手续费扣款: r.feeAmount || 0,
        退款抵扣: r.refundAmount || 0,
        未解释余额: r.unexplainedDiff === null || r.unexplainedDiff === undefined ? "" : r.unexplainedDiff,
        核销标记: ann.tag || "待核",
        核销备注: ann.note || "",
      };
    });
  }
  function rowsToCsv(rows) {
    if (!rows || !rows.length) return "";
    const headers = Object.keys(rows[0]);
    const escape = (val) => {
      let s = val === null || val === undefined ? "" : String(val);
      if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
      if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    };
    const lines = [headers.map(escape).join(",")];
    for (const row of rows) {
      lines.push(headers.map((h) => escape(row[h])).join(","));
    }
    return "\uFEFF" + lines.join("\r\n");
  }
  function reconcileSummary(results) {
    const list = results || [];
    const total = list.length;
    const ok = list.filter((r) => OK_STATUS.includes(r.status)).length;
    let sumLeft = 0,
      sumRight = 0,
      absDiff = 0,
      amountGroups = 0,
      invalidAmounts = 0;
    const counts = {};
    for (const r of list) {
      counts[r.status] = (counts[r.status] || 0) + 1;
      const la = typeof r.leftAmount === "number" ? r.leftAmount : null;
      const ra = typeof r.rightAmount === "number" ? r.rightAmount : null;
      if (la !== null) sumLeft += la;
      if (ra !== null) sumRight += ra;
      if (la !== null && ra !== null) amountGroups++;
      if (typeof r.difference === "number") absDiff += Math.abs(r.difference);
      if (r.status === "金额无效") invalidAmounts++;
    }
    return {
      total,
      ok,
      exceptions: total - ok,
      sumLeft: round(sumLeft),
      sumRight: round(sumRight),
      netDiff: round(sumLeft - sumRight),
      absDiff: round(absDiff),
      matchRate: total ? round((ok / total) * 100) : 0,
      amountGroups,
      invalidAmounts,
      counts,
    };
  }
  function reconcileDashboardSummary(results, annotations = {}) {
    const base = reconcileSummary(results);
    const list = results || [];
    let totalReceivable = 0,
      totalReceived = 0,
      totalFee = 0,
      totalRefund = 0,
      unexplainedNetDiff = 0,
      unexplainedAbsDiff = 0,
      explainedByFeeRefund = 0,
      missingFieldCount = 0,
      dateExceededCount = 0,
      resolvedCount = 0,
      pendingExceptionCount = 0;
    const categories = {
      金额不同: { count: 0, amount: 0 },
      单边缺失: { count: 0, amount: 0 },
      跨期超限: { count: 0, amount: 0 },
      缺字段待核: { count: 0, amount: 0 },
      匹配值重复: { count: 0, amount: 0 },
    };
    for (const r of list) {
      const la = typeof r.leftAmountParsed === "number" ? r.leftAmountParsed : (typeof r.leftAmount === "number" ? r.leftAmount : null);
      const ra = typeof r.rightAmountParsed === "number" ? r.rightAmountParsed : (typeof r.rightAmount === "number" ? r.rightAmount : null);
      if (la !== null) totalReceivable += la;
      if (ra !== null) totalReceived += ra;
      if (typeof r.feeAmount === "number") totalFee += r.feeAmount;
      if (typeof r.refundAmount === "number") totalRefund += r.refundAmount;
      if (r.status === "扣费已解释") explainedByFeeRefund++;
      if (r.missingField || r.status === "金额无效" || r.status === "缺少匹配值" || r.status === "缺字段待核") {
        missingFieldCount++;
      }
      if (r.status === "跨期超限" || r.dateExceeded) dateExceededCount++;

      const unexp = typeof r.unexplainedDiff === "number" ? r.unexplainedDiff : null;
      if (unexp !== null) {
        unexplainedNetDiff += unexp;
        unexplainedAbsDiff += Math.abs(unexp);
      }

      const ann = annotations[r.groupId || r.key] || {};
      if (isException(r)) {
        if (ann.tag === "已核实") resolvedCount++;
        else pendingExceptionCount++;

        const absImpact = unexp !== null ? Math.abs(unexp) : (la !== null ? Math.abs(la) : (ra !== null ? Math.abs(ra) : 0));
        if (r.status === "金额不同") {
          categories.金额不同.count++;
          categories.金额不同.amount += absImpact;
        } else if (r.status === "仅左表存在" || r.status === "仅右表存在") {
          categories.单边缺失.count++;
          categories.单边缺失.amount += absImpact;
        } else if (r.status === "跨期超限") {
          categories.跨期超限.count++;
          categories.跨期超限.amount += absImpact;
        } else if (r.status === "匹配值重复") {
          categories.匹配值重复.count++;
          categories.匹配值重复.amount += absImpact;
        } else {
          categories.缺字段待核.count++;
          categories.缺字段待核.amount += absImpact;
        }
      }
    }
    for (const k of Object.keys(categories)) {
      categories[k].amount = round(categories[k].amount);
    }
    return {
      ...base,
      totalReceivable: round(totalReceivable),
      totalReceived: round(totalReceived),
      totalFee: round(totalFee),
      totalRefund: round(totalRefund),
      totalFeeAndRefund: round(totalFee + totalRefund),
      unexplainedNetDiff: round(unexplainedNetDiff),
      unexplainedAbsDiff: round(unexplainedAbsDiff),
      explainedByFeeRefund,
      missingFieldCount,
      dateExceededCount,
      resolvedCount,
      pendingExceptionCount,
      categories,
    };
  }
  function weekKeyOf(isoDate) {
    if (!isoDate) return { key: "未知日期", label: "未知日期", sortKey: "9999-99-99" };
    const d = new Date(isoDate + "T12:00:00");
    if (Number.isNaN(d.getTime())) return { key: "未知日期", label: "未知日期", sortKey: "9999-99-99" };
    const day = (d.getDay() + 6) % 7;
    const mon = new Date(d.getTime());
    mon.setDate(d.getDate() - day);
    const sun = new Date(mon.getTime());
    sun.setDate(mon.getDate() + 6);
    const monIso = dateString(mon);
    const sunIso = dateString(sun);
    return {
      key: monIso + "~" + sunIso,
      label: monIso.slice(5) + "~" + sunIso.slice(5),
      sortKey: monIso,
    };
  }
  function buildTrendSeries(results, options = {}) {
    const granularity = options.granularity === "week" ? "week" : "day";
    const tolerance = typeof options.tolerance === "number" ? options.tolerance : 0.01;
    const buckets = new Map();
    for (const r of results || []) {
      const dateIso = r.primaryDate || r.leftDate || r.rightDate || "";
      if (!dateIso) continue;
      let bucketKey, label, sortKey;
      if (granularity === "week") {
        const w = weekKeyOf(dateIso);
        bucketKey = w.key;
        label = w.label;
        sortKey = w.sortKey;
      } else {
        bucketKey = dateIso;
        label = dateIso.slice(5);
        sortKey = dateIso;
      }
      if (!buckets.has(bucketKey)) {
        buckets.set(bucketKey, {
          key: bucketKey,
          label,
          sortKey,
          receivable: 0,
          received: 0,
          feeRefund: 0,
          unexplainedDiff: 0,
          exceptionCount: 0,
          dateExceededCount: 0,
          totalCount: 0,
          groupIds: [],
          dates: new Set(),
        });
      }
      const b = buckets.get(bucketKey);
      const la = typeof r.leftAmountParsed === "number" ? r.leftAmountParsed : (typeof r.leftAmount === "number" ? r.leftAmount : null);
      const ra = typeof r.rightAmountParsed === "number" ? r.rightAmountParsed : (typeof r.rightAmount === "number" ? r.rightAmount : null);
      if (la !== null) b.receivable += la;
      if (ra !== null) b.received += ra;
      b.feeRefund += (r.feeAmount || 0) + (r.refundAmount || 0);
      if (typeof r.unexplainedDiff === "number") b.unexplainedDiff += r.unexplainedDiff;
      b.totalCount++;
      if (isException(r)) b.exceptionCount++;
      if (r.status === "跨期超限" || r.dateExceeded) b.dateExceededCount++;
      b.groupIds.push(r.groupId || r.key);
      b.dates.add(dateIso);
    }
    return [...buckets.values()]
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map((b) => {
        const receivable = round(b.receivable);
        const received = round(b.received);
        const rawDiff = round(receivable - received);
        const unexplainedDiff = round(b.unexplainedDiff);
        const feeRefund = round(b.feeRefund);
        const hasSevere = Math.abs(unexplainedDiff) > tolerance + 1e-9 || (b.exceptionCount > b.dateExceededCount);
        const hasAlert = b.exceptionCount > 0 || Math.abs(unexplainedDiff) > tolerance + 1e-9;
        return {
          key: b.key,
          label: b.label,
          sortKey: b.sortKey,
          receivable,
          received,
          rawDiff,
          feeRefund,
          unexplainedDiff,
          exceptionCount: b.exceptionCount,
          dateExceededCount: b.dateExceededCount,
          totalCount: b.totalCount,
          hasAlert,
          alertTone: !hasAlert ? "ok" : hasSevere ? "loss" : "thin",
          groupIds: b.groupIds,
          dates: [...b.dates].sort(),
        };
      });
  }
  function reconcile(left, right, config) {
    if (!config.keys || !config.keys.length)
      throw Error("请选择至少一个匹配列");
    const tolerance = num(config.tolerance, "允许差额", 0);
    const folds = config.ignoreCase !== false;
    const stripCurrency = config.stripCurrency === true;
    const aggregate = config.aggregateDuplicates === true;
    const explainFeeRefund = config.explainFeeRefund === true;
    const hasDateGrace =
      config.dateGraceDays !== null &&
      config.dateGraceDays !== undefined &&
      config.dateGraceDays !== "";
    const dateGraceDays = hasDateGrace
      ? num(config.dateGraceDays, "日期宽限天数", 0, 365)
      : null;
    const leftName = config.leftName || "左表";
    const rightName = config.rightName || "右表";
    const leftRowNumbers = Array.isArray(config.leftRowNumbers) ? config.leftRowNumbers : null;
    const rightRowNumbers = Array.isArray(config.rightRowNumbers) ? config.rightRowNumbers : null;
    const parse = (value) => parseAmount(value, { stripCurrency });
    const rowNumberOf = (row, side, index) => {
      const explicit = side === 0 ? leftRowNumbers : rightRowNumbers;
      if (explicit && typeof explicit[index] === "number") return explicit[index];
      if (row && typeof row.__row === "number") return row.__row;
      return index + 2;
    };
    const sumAmounts = (entries, column) => {
      let total = 0;
      for (const entry of entries) {
        const value = parse(entry.row[column]);
        if (value === null) return null;
        total += value;
      }
      return round(total);
    };
    const sumOptionalAdjustment = (entries, column) => {
      if (!column) return { total: 0, invalid: false, present: false };
      let total = 0;
      let present = false;
      for (const entry of entries) {
        const raw = entry.row[column];
        if (raw === null || raw === undefined || String(raw).trim() === "") continue;
        present = true;
        const value = parse(raw);
        if (value === null) return { total: 0, invalid: true, present: true };
        total += Math.abs(value);
      }
      return { total: round(total), invalid: false, present };
    };
    const extractDateInfo = (entries, column, pickLatest = false) => {
      if (!column || !entries.length) return { iso: "", missing: false, invalid: false };
      const valid = [];
      let missing = false;
      let invalid = false;
      for (const entry of entries) {
        const raw = entry.row[column];
        if (raw === null || raw === undefined || String(raw).trim() === "") {
          missing = true;
          continue;
        }
        const iso = parseIsoDate(raw);
        if (!iso) {
          invalid = true;
          continue;
        }
        valid.push(iso);
      }
      valid.sort();
      return {
        iso: valid.length ? (pickLatest ? valid[valid.length - 1] : valid[0]) : "",
        missing,
        invalid,
      };
    };
    const maps = [new Map(), new Map()],
      invalid = [];
    [left, right].forEach((rows, side) =>
      rows.forEach((r, index) => {
        const rowNum = rowNumberOf(r, side, index);
        const parts = config.keys.map((k) => normalize(r[k[side]], folds));
        if (parts.some((v) => !v)) {
          const parsedAmt = side === 0
            ? (config.leftAmount ? parse(r[config.leftAmount]) : null)
            : (config.rightAmount ? parse(r[config.rightAmount]) : null);
          const dateCol = side === 0 ? config.leftDate : config.rightDate;
          const dateIso = dateCol ? parseIsoDate(r[dateCol]) : "";
          const rowNumsL = side === 0 ? [rowNum] : [];
          const rowNumsR = side === 1 ? [rowNum] : [];
          invalid.push({
            groupId: "missing-key-" + side + "-" + rowNum,
            key: "第" + rowNum + "行",
            status: "缺少匹配值",
            matchPattern: "待核",
            leftCount: side === 0 ? 1 : 0,
            rightCount: side === 1 ? 1 : 0,
            leftAmount: side === 0 ? r[config.leftAmount] : "",
            rightAmount: side === 1 ? r[config.rightAmount] : "",
            leftAmountParsed: side === 0 ? parsedAmt : null,
            rightAmountParsed: side === 1 ? parsedAmt : null,
            difference: "",
            feeAmount: 0,
            refundAmount: 0,
            unexplainedDiff: parsedAmt === null ? null : (side === 0 ? parsedAmt : round(-parsedAmt)),
            missingField: true,
            missingReason: "缺少匹配主键，保持待核不自动冲平",
            leftDate: side === 0 ? dateIso : "",
            rightDate: side === 1 ? dateIso : "",
            primaryDate: dateIso,
            dateLagDays: null,
            dateExceeded: false,
            leftTableName: leftName,
            rightTableName: rightName,
            leftRowNums: rowNumsL,
            rightRowNums: rowNumsR,
            leftTrace: formatRowRef(leftName, rowNumsL),
            rightTrace: formatRowRef(rightName, rowNumsR),
            leftRows: side === 0 ? [{ rowNum, data: r }] : [],
            rightRows: side === 1 ? [{ rowNum, data: r }] : [],
            left: side === 0 ? r : null,
            right: side === 1 ? r : null,
          });
          return;
        }
        const key = JSON.stringify(parts);
        if (!maps[side].has(key)) maps[side].set(key, []);
        maps[side].get(key).push({ row: r, rowNum });
      }),
    );
    const results = [...invalid];
    for (const key of new Set([...maps[0].keys(), ...maps[1].keys()])) {
      const aEntries = maps[0].get(key) || [],
        bEntries = maps[1].get(key) || [];
      const a = aEntries.map((e) => e.row);
      const b = bEntries.map((e) => e.row);
      const leftRowNums = aEntries.map((e) => e.rowNum);
      const rightRowNums = bEntries.map((e) => e.rowNum);
      const leftDateInfo = extractDateInfo(aEntries, config.leftDate, false);
      const rightDateInfo = extractDateInfo(bEntries, config.rightDate, true);
      const dateLagDays = diffCalendarDays(leftDateInfo.iso, rightDateInfo.iso);

      const leftParsed = config.leftAmount && aEntries.length ? sumAmounts(aEntries, config.leftAmount) : null;
      const rightParsed = config.rightAmount && bEntries.length ? sumAmounts(bEntries, config.rightAmount) : null;

      let status,
        difference = "",
        la = "",
        ra = "",
        feeAmount = 0,
        refundAmount = 0,
        unexplainedDiff = null,
        missingField = false,
        missingReason = "",
        dateExceeded = false;

      const duplicated = a.length > 1 || b.length > 1;
      const matchPattern = !a.length || !b.length
        ? "单边缺失"
        : a.length === 1 && b.length === 1
          ? "1对1"
          : a.length > 1 && b.length === 1
            ? "多对1合并收款"
            : a.length === 1 && b.length > 1
              ? "1对多分批收款"
              : "多对多拆单汇总";

      const feeR = sumOptionalAdjustment(bEntries, config.rightFee);
      const feeL = !config.rightFee ? sumOptionalAdjustment(aEntries, config.leftFee) : { total: 0, invalid: false, present: false };
      const refR = sumOptionalAdjustment(bEntries, config.rightRefund);
      const refL = !config.rightRefund ? sumOptionalAdjustment(aEntries, config.leftRefund) : { total: 0, invalid: false, present: false };
      const feeInvalid = feeR.invalid || feeL.invalid;
      const refundInvalid = refR.invalid || refL.invalid;
      feeAmount = round(feeR.total + feeL.total);
      refundAmount = round(refR.total + refL.total);

      if (duplicated && !aggregate) {
        status = "匹配值重复";
        if (leftParsed !== null && rightParsed !== null) {
          unexplainedDiff = round(leftParsed - rightParsed - (explainFeeRefund ? feeAmount + refundAmount : 0));
        }
      } else if (!a.length) {
        status = "仅右表存在";
        missingField = true;
        missingReason = "仅右表存在流水，缺左表订单记录，保持待核";
        if (rightParsed !== null) unexplainedDiff = round(-rightParsed);
      } else if (!b.length) {
        status = "仅左表存在";
        missingField = true;
        missingReason = "仅左表存在订单，缺右表收款流水，保持待核";
        if (leftParsed !== null) unexplainedDiff = round(leftParsed);
      } else if (config.leftAmount && config.rightAmount) {
        const rawLeft = aggregate
          ? a.map((row) => row[config.leftAmount]).join(" + ")
          : a[0][config.leftAmount];
        const rawRight = aggregate
          ? b.map((row) => row[config.rightAmount]).join(" + ")
          : b[0][config.rightAmount];
        const leftValue = aggregate
          ? sumAmounts(aEntries, config.leftAmount)
          : parse(a[0][config.leftAmount]);
        const rightValue = aggregate
          ? sumAmounts(bEntries, config.rightAmount)
          : parse(b[0][config.rightAmount]);
        if (leftValue === null || rightValue === null) {
          status = "金额无效";
          missingField = true;
          missingReason = "金额为空或格式无法解析，保持待核不按零冲平";
          la = rawLeft;
          ra = rawRight;
          unexplainedDiff = null;
        } else {
          try {
            la = leftValue;
            ra = rightValue;
            difference = round(la - ra);
            if (feeInvalid || refundInvalid) {
              missingField = true;
              missingReason = "手续费或退款字段存在无效字符，保持待核不自动冲平";
              unexplainedDiff = difference;
            } else if (explainFeeRefund) {
              unexplainedDiff = round(difference - feeAmount - refundAmount);
            } else {
              unexplainedDiff = difference;
            }

            if (Math.abs(la - ra) <= tolerance + 1e-9 && !missingField) {
              status = "一致";
            } else if (
              explainFeeRefund &&
              !missingField &&
              (feeAmount > 0 || refundAmount > 0) &&
              Math.abs(unexplainedDiff) <= tolerance + 1e-9
            ) {
              status = "扣费已解释";
            } else {
              status = "金额不同";
            }

            if (hasDateGrace && config.leftDate && config.rightDate) {
              if (leftDateInfo.missing || rightDateInfo.missing || leftDateInfo.invalid || rightDateInfo.invalid) {
                missingField = true;
                missingReason = missingReason || "缺少或无效业务/到账日期，保持待核不自动冲平";
                if (OK_STATUS.includes(status)) status = "缺字段待核";
              } else if (dateLagDays !== null && Math.abs(dateLagDays) > dateGraceDays) {
                dateExceeded = true;
                if (OK_STATUS.includes(status)) status = "跨期超限";
              }
            }
          } catch (e) {
            status = "金额无效";
            missingField = true;
            missingReason = "金额超出可计算范围，保持待核";
            la = rawLeft;
            ra = rawRight;
            difference = "";
            unexplainedDiff = null;
          }
        }
      } else status = "匹配成功";

      const displayKey = JSON.parse(key).join(" / ");
      results.push({
        groupId: key,
        key: displayKey,
        status,
        matchPattern,
        leftCount: a.length,
        rightCount: b.length,
        leftAmount: la,
        rightAmount: ra,
        leftAmountParsed: leftParsed,
        rightAmountParsed: rightParsed,
        difference,
        feeAmount,
        refundAmount,
        unexplainedDiff,
        missingField,
        missingReason,
        leftDate: leftDateInfo.iso,
        rightDate: rightDateInfo.iso,
        primaryDate: leftDateInfo.iso || rightDateInfo.iso || "",
        dateLagDays,
        dateExceeded,
        leftTableName: leftName,
        rightTableName: rightName,
        leftRowNums,
        rightRowNums,
        leftTrace: formatRowRef(leftName, leftRowNums),
        rightTrace: formatRowRef(rightName, rightRowNums),
        leftRows: aEntries.map((e) => ({ rowNum: e.rowNum, data: e.row })),
        rightRows: bEntries.map((e) => ({ rowNum: e.rowNum, data: e.row })),
        left: a.length === 1 ? a[0] : null,
        right: b.length === 1 ? b[0] : null,
      });
    }
    return results;
  }
  function serializeReconcileSession(payload) {
    return JSON.stringify(
      {
        schema: "pandao-reconcile-session",
        version: "2.0",
        savedAt: new Date().toISOString(),
        left: payload.left,
        right: payload.right,
        config: payload.config,
        annotations: payload.annotations || {},
        ui: payload.ui || {},
      },
      null,
      2,
    );
  }
  function deserializeReconcileSession(text) {
    let parsed;
    try {
      parsed = typeof text === "string" ? JSON.parse(text) : text;
    } catch (e) {
      throw Error("快照文件不是有效 JSON，请选择本工具保存的快照");
    }
    if (
      !parsed ||
      parsed.schema !== "pandao-reconcile-session" ||
      !parsed.left ||
      !Array.isArray(parsed.left.rows) ||
      !Array.isArray(parsed.left.headers) ||
      !parsed.right ||
      !Array.isArray(parsed.right.rows) ||
      !Array.isArray(parsed.right.headers)
    ) {
      throw Error("快照格式无效，缺少左右表或配置数据");
    }
    return parsed;
  }
  function cleanRows(rows) {
    const seen = new Set(),
      result = [];
    let duplicates = 0;
    for (const row of rows) {
      const clean = Object.fromEntries(
        Object.entries(row).map(([k, v]) => [
          k,
          typeof v === "string" ? v.normalize("NFKC").trim() : v,
        ]),
      );
      const signature = JSON.stringify(clean);
      if (seen.has(signature)) {
        duplicates++;
        continue;
      }
      seen.add(signature);
      result.push(clean);
    }
    return { rows: result, duplicates };
  }
  function dateString(date, offsetDays = 0) {
    if (offsetDays) {
      date = new Date(date.getTime());
      date.setDate(date.getDate() + offsetDays);
    }
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function dateIn(text, base) {
    const valid = (s) => {
      const d = new Date(s + "T12:00:00");
      return Number.isNaN(d.getTime()) || dateString(d) !== s ? "" : s;
    };
    let m = text.match(/(20\d{2})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})日?/);
    if (m)
      return valid(`${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`);
    const d = new Date(base + "T12:00:00");
    if (Number.isNaN(d.getTime())) throw Error("请选择有效会议日期");
    m = text.match(/(\d{1,2})月(\d{1,2})日/);
    if (m) {
      // Compare calendar days without daylight saving adjustments.
      const year = d.getFullYear();
      const meeting = Date.UTC(year, d.getMonth(), d.getDate());
      const candidate = Date.UTC(year, Number(m[1]) - 1, Number(m[2]));
      const dueYear = meeting - candidate > 180 * 86400000 ? year + 1 : year;
      return valid(
        String(dueYear) + "-" + m[1].padStart(2, "0") + "-" + m[2].padStart(2, "0"),
      );
    }
    if (/后天|明天|今天/.test(text)) {
      d.setDate(
        d.getDate() + (/后天/.test(text) ? 2 : /明天/.test(text) ? 1 : 0),
      );
      return dateString(d);
    }
    m = text.match(/(本周|这周|下周|周|星期)([一二三四五六日天])/);
    if (m) {
      const target = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 0, 天: 0 }[
          m[2]
        ],
        current = d.getDay(),
        monday = (current + 6) % 7,
        targetMonday = (target + 6) % 7;
      let delta = targetMonday - monday;
      if (m[1] === "下周") delta += 7;
      else if ((m[1] === "周" || m[1] === "星期") && delta < 0) delta += 7;
      d.setDate(d.getDate() + delta);
      return dateString(d);
    }
    return "";
  }
  function tasks(text, base) {
    if (!String(text).trim()) throw Error("请粘贴会议内容");
    const out = [];
    const lines = String(text)
      .replace(/\r/g, "")
      .split(/\n|[；;]/)
      .map((x) => x.trim())
      .filter(Boolean);
    for (const [index, line] of lines.entries()) {
      if (
        /^(?:(?:本次|此次|这次)?讨论|(?:会议|话题|主题|议题)(?:内容|主题)?)/.test(
          line,
        ) &&
        !/负责|待办|需要|请|安排|TODO|行动项/i.test(line)
      )
        continue;
      if (
        !/负责|待办|需要|请|安排|跟进|提交|完成|确认|处理|制作|检查|整理|采购|联系|更新|TODO|行动项/i.test(
          line,
        )
      )
        continue;
      if (/^(已经|已)(完成|处理)|^(没有|无需|不需要)(任务|处理)/.test(line))
        continue;
      const ownerMatch =
        line.match(/负责人[：:]\s*([^，,。；;\s]+)/) ||
        line.match(/(?:^|[，,。\s])@([\p{L}\p{N}_-]+)/u) ||
        line.match(/(?:^|[：:，,\s])(?:由|请)?([\p{L}]{2,12})负责/u);
      let owner = ownerMatch ? ownerMatch[1] : "";
      if (/^(需要|请|我们|大家|本周|下周|今天|明天)$/.test(owner)) owner = "";
      const deadlineText = (line.match(
        /20\d{2}[年\/.\-]\d{1,2}[月\/.\-]\d{1,2}日?|\d{1,2}月\d{1,2}日|(?:本周|这周|下周|周|星期)[一二三四五六日天]|后天|明天|今天/,
      ) || [""])[0];
      out.push({
        id: out.length + 1,
        task: line.replace(/^[-*\d、.)\s]+/, ""),
        owner,
        due: dateIn(line, base),
        deadlineText,
        status: "待处理",
        source: line,
        line: index + 1,
      });
    }
    return out;
  }
  // v1.1.0: 韩文助词剥离 + 英文复数/词形回退，提升召回且保持旧检索结果兼容。
  const KO_SUFFIXES = [
    "에서는",
    "에게서",
    "으로는",
    "이라고",
    "라고서",
    "했습니다",
    "합니다",
    "습니다",
    "입니다",
    "됩니다",
    "해요",
    "해서",
    "하며",
    "하고",
    "하지만",
    "까지",
    "부터",
    "에게",
    "한테",
    "에서",
    "으로",
    "처럼",
    "보다",
    "마다",
    "밖에",
    "조차",
    "마저",
    "만큼",
    "이나",
    "거나",
    "라도",
    "든지",
    "이랑",
    "라고",
    "은",
    "는",
    "이",
    "가",
    "을",
    "를",
    "의",
    "에",
    "로",
    "과",
    "와",
    "도",
    "만",
    "랑",
    "서",
  ].sort((a, b) => b.length - a.length);
  function koreanStems(word) {
    const out = [];
    if (word.length < 3) return out;
    for (const suffix of KO_SUFFIXES) {
      if (word.length - suffix.length >= 2 && word.endsWith(suffix)) {
        out.push(word.slice(0, word.length - suffix.length));
        break;
      }
    }
    if (!out.length) out.push(word.slice(0, 2));
    return out.filter((stem) => stem && stem !== word);
  }
  function englishStems(word) {
    const out = [];
    if (word.length <= 3) return out;
    if (word.endsWith("ies")) out.push(word.slice(0, -3) + "y");
    if (word.endsWith("es")) out.push(word.slice(0, -2));
    if (word.endsWith("s") && !word.endsWith("ss")) out.push(word.slice(0, -1));
    if (word.endsWith("ing")) {
      const base = word.slice(0, -3);
      out.push(base);
      if (base.length > 2 && base[base.length - 1] === base[base.length - 2])
        out.push(base.slice(0, -1));
      out.push(base + "e");
    }
    if (word.endsWith("ed")) {
      const base = word.slice(0, -2);
      out.push(base);
      if (base.length > 2 && base[base.length - 1] === base[base.length - 2])
        out.push(base.slice(0, -1));
    }
    return out.filter((stem) => stem.length >= 3 && stem !== word);
  }
  function expandTerm(token) {
    if (/^[\uac00-\ud7af]+$/.test(token))
      return [token, ...koreanStems(token)];
    if (/^[a-z0-9]+$/.test(token))
      return [token, ...englishStems(token)];
    return [token];
  }
  function tokenize(text) {
    const norm = String(text).normalize("NFKC").toLocaleLowerCase();
    const words =
      norm.match(/[a-z0-9]+|[\uac00-\ud7af]{2,}|[\u4e00-\u9fff]+/g) || [];
    const tokens = [];
    for (const word of words) {
      if (/^[\u4e00-\u9fff]+$/.test(word)) {
        if (word.length === 1) tokens.push(word);
        else
          for (let i = 0; i < word.length - 1; i++)
            tokens.push(word.slice(i, i + 2));
      } else if (/^[\uac00-\ud7af]+$/.test(word)) {
        tokens.push(word);
        for (const stem of koreanStems(word)) tokens.push(stem);
      } else {
        tokens.push(word);
        for (const stem of englishStems(word)) tokens.push(stem);
      }
    }
    return tokens;
  }
  function chunks(documents) {
    const result = [];
    for (const doc of documents) {
      const lines = String(doc.text).replace(/\r/g, "").split("\n");
      let text = "",
        start = 1,
        endLine = 1;
      const flush = () => {
        if (text.trim())
          result.push({
            name: doc.name,
            start,
            end: Math.max(start, endLine),
            text: text.trim(),
            tokens: tokenize(text),
          });
        text = "";
      };
      for (let i = 0; i < lines.length; i++) {
        const fragments = lines[i].match(/[\s\S]{1,1000}/g) || [""];
        for (const fragment of fragments) {
          if (text.length + fragment.length > 1100 && text) flush();
          if (!text) start = i + 1;
          endLine = i + 1;
          text += fragment + "\n";
        }
        if (!lines[i].trim() && text.length > 180) flush();
      }
      flush();
    }
    return result;
  }
  function search(documents, query, limit = 10) {
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) throw Error("请输入至少一个文字或数字关键词");
    const corpus = chunks(documents);
    if (!corpus.length) return [];
    const variants = terms.map((term) => expandTerm(term));
    const sets = corpus.map((chunk) => new Set(chunk.tokens));
    const average =
      corpus.reduce((s, c) => s + c.tokens.length, 0) / corpus.length || 1;
    const frequency = new Map(
      terms.map((term, index) => [
        term,
        sets.filter((set) => variants[index].some((v) => set.has(v))).length,
      ]),
    );
    const phrase = normalize(query);
    return corpus
      .map((c) => {
        let score = 0,
          matched = 0;
        const counts = new Map();
        for (const t of c.tokens) counts.set(t, (counts.get(t) || 0) + 1);
        for (const [index, term] of terms.entries()) {
          let count = 0;
          for (const variant of variants[index])
            count = Math.max(count, counts.get(variant) || 0);
          if (count) {
            matched++;
            const df = frequency.get(term);
            const idf = Math.log(1 + (corpus.length - df + 0.5) / (df + 0.5));
            score +=
              (idf * count * 2.2) /
              (count + 1.2 * (0.25 + (0.75 * c.tokens.length) / average));
          }
        }
        if (phrase && normalize(c.text).includes(phrase)) score += 2;
        return { ...c, score, matched };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
      .slice(0, limit);
  }
  function searchSummary(results, documents = []) {
    const list = results || [];
    const files = new Map();
    for (const result of list)
      files.set(result.name, (files.get(result.name) || 0) + 1);
    const distribution = [...files.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const totalFiles = Array.isArray(documents)
      ? documents.length
      : distribution.length;
    return {
      hits: list.length,
      matchedFiles: distribution.length,
      totalFiles,
      files: distribution,
      coverage: totalFiles ? round((distribution.length / totalFiles) * 100) : 0,
    };
  }
  function formatCitation(result, withCitation = true) {
    const text = String(result && result.text !== undefined ? result.text : "");
    if (!withCitation) return text;
    const name = result && result.name ? String(result.name) : "";
    const start = result && result.start !== undefined ? result.start : "";
    const end = result && result.end !== undefined ? result.end : "";
    return text + "\n—— " + name + " 第" + start + "至" + end + "行";
  }
  return {
    num,
    round,
    profit,
    quote,
    inventory,
    inventoryAnalysis,
    riskRank,
    sortByRisk,
    formatPurchaseOrder,
    normalize,
    parseAmount,
    detectAmountHeader,
    detectDateHeader,
    detectFeeHeader,
    detectRefundHeader,
    parseIsoDate,
    diffCalendarDays,
    formatRowRef,
    reconcile,
    reconcileSummary,
    reconcileDashboardSummary,
    buildTrendSeries,
    isException,
    exceptionResults,
    exportRows,
    exportTraceRows,
    rowsToCsv,
    serializeReconcileSession,
    deserializeReconcileSession,
    cleanRows,
    dateString,
    dateIn,
    tasks,
    tokenize,
    chunks,
    search,
    searchSummary,
    formatCitation,
  };
});
