const test=require('node:test'); const assert=require('node:assert/strict'); const B=require('../core.js');
const cfg={keys:[['id','id']],leftAmount:'money',rightAmount:'money',tolerance:.01};
test("金额差异左右缺失独立核对",()=>{const r=B.reconcile([{id:'A',money:100},{id:'B',money:50}],[{id:'A',money:99},{id:'C',money:3}],cfg);assert.deepEqual(r.map(x=>x.status),['金额不同','仅左表存在','仅右表存在']);assert.equal(r[0].difference,1);});
test("重复匹配值不自动配对",()=>{const r=B.reconcile([{id:'A',money:1},{id:'A',money:2}],[{id:'A',money:3}],cfg);assert.equal(r[0].status,'匹配值重复');assert.equal(r[0].leftCount,2);});
test("空匹配值保留两侧行数",()=>{const r=B.reconcile([{id:'',money:1}],[{id:'',money:1}],cfg);assert.equal(r.length,2);assert.equal(r.reduce((s,x)=>s+x.leftCount,0),1);assert.equal(r.reduce((s,x)=>s+x.rightCount,0),1);});
test("无效金额不是零",()=>{assert.equal(B.reconcile([{id:'A',money:''}],[{id:'A',money:0}],cfg)[0].status,'金额无效');});
test("金额容差边界处理浮点数",()=>{assert.equal(B.reconcile([{id:'A',money:1.01}],[{id:'A',money:1}],cfg)[0].status,'一致');});
test("全角和首尾空格统一",()=>{assert.equal(B.reconcile([{id:' Ａ ',money:1}],[{id:'a',money:1}],cfg)[0].status,'一致');});
test("可以保留大小写差异",()=>{assert.equal(B.reconcile([{id:'A'}],[{id:'a'}],{...cfg,ignoreCase:false})[0].status,'仅左表存在');});
test("联合键不会发生分隔符冲突",()=>{const r=B.reconcile([{x:'a / b',y:'c'}],[{x:'a',y:'b / c'}],{keys:[['x','x'],['y','y']],tolerance:0});assert.equal(r.length,2);});
test("清洗保留数字并去重",()=>{const r=B.cleanRows([{x:' A ',n:1},{x:'A',n:1},{x:'A',n:2}]);assert.equal(r.rows.length,2);assert.equal(r.duplicates,1);assert.equal(r.rows[0].n,1);});
test("无匹配列被拒绝",()=>{assert.throws(()=>B.reconcile([],[],{keys:[],tolerance:0}));});

// v1.1.0：币种符号、拆单汇总与异常导出
test("币种符号与会计括号可解析",()=>{
  assert.equal(B.parseAmount('₩1,200',{stripCurrency:true}),1200);
  assert.equal(B.parseAmount('$1,200.50',{stripCurrency:true}),1200.5);
  assert.equal(B.parseAmount('(300.25)',{stripCurrency:true}),-300.25);
  assert.equal(B.parseAmount('¥88.50',{stripCurrency:true}),88.5);
  assert.equal(B.parseAmount('KRW 12,000',{stripCurrency:true}),12000);
  assert.equal(B.parseAmount('₩1,200'),null);
  assert.equal(B.parseAmount('1,200'),1200);
  assert.equal(B.parseAmount(''),null);
  assert.equal(B.reconcile([{id:'A',money:'₩1,200'}],[{id:'A',money:1200}],cfg)[0].status,'金额无效');
  assert.equal(B.reconcile([{id:'A',money:'₩1,200'}],[{id:'A',money:1200}],{...cfg,stripCurrency:true})[0].status,'一致');
});
test("拆单按匹配值汇总",()=>{
  const agg={...cfg,aggregateDuplicates:true};
  const ok=B.reconcile([{id:'A1',money:100},{id:'A1',money:50}],[{id:'A1',money:150}],agg);
  assert.equal(ok[0].status,'一致');
  assert.equal(ok[0].leftCount,2);
  assert.equal(ok[0].rightCount,1);
  assert.equal(ok[0].difference,0);
  const diff=B.reconcile([{id:'A1',money:100},{id:'A1',money:50}],[{id:'A1',money:148}],agg);
  assert.equal(diff[0].status,'金额不同');
  assert.equal(diff[0].difference,2);
  assert.equal(B.reconcile([{id:'A1',money:100},{id:'A1',money:50}],[{id:'A1',money:150}],cfg)[0].status,'匹配值重复');
});
test("对账汇总不把无效金额当零",()=>{
  const rows=B.reconcile(
    [{id:'A',money:'₩1,200'},{id:'B',money:100},{id:'C',money:''}],
    [{id:'A',money:'₩1,200'},{id:'B',money:90},{id:'D',money:5}],
    {...cfg,stripCurrency:true},
  );
  const s=B.reconcileSummary(rows);
  assert.equal(s.total,4);
  assert.equal(s.ok,1);
  assert.equal(s.exceptions,3);
  assert.equal(s.sumLeft,1300);
  assert.equal(s.sumRight,1290);
  assert.equal(s.netDiff,10);
  assert.equal(s.absDiff,10);
  assert.equal(s.matchRate,25);
  assert.equal(s.amountGroups,2);
  const invalid=B.reconcileSummary(B.reconcile([{id:'A',money:''}],[{id:'A',money:0}],cfg));
  assert.equal(invalid.invalidAmounts,1);
  assert.equal(invalid.sumLeft,0);
  assert.equal(invalid.sumRight,0);
  assert.equal(invalid.amountGroups,0);
});
test("异常筛选与导出保留全部异常",()=>{
  const rows=B.reconcile(
    [{id:'A',money:100},{id:'B',money:50},{id:'B',money:20},{id:'D',money:9}],
    [{id:'A',money:100},{id:'C',money:3}],
    cfg,
  );
  const ex=B.exceptionResults(rows);
  assert.equal(ex.length,3);
  assert.ok(!ex.some(r=>r.status==='一致'));
  assert.deepEqual(ex.map(r=>r.status).sort(),['仅右表存在','匹配值重复','仅左表存在'].sort());
  const exported=B.exportRows(rows,{exceptionsOnly:true});
  assert.equal(exported.length,3);
  assert.ok(exported.every(r=>r.结果!=='一致'));
  assert.equal(B.exportRows(rows).length,rows.length);
  assert.ok(B.isException({status:'金额无效'}));
  assert.ok(!B.isException({status:'匹配成功'}));
});
test("中英韩表头自动识别金额列",()=>{
  assert.equal(B.detectAmountHeader(['주문번호','정산금액']),'정산금액');
  assert.equal(B.detectAmountHeader(['주문번호','결제금액','수량']),'결제금액');
  assert.equal(B.detectAmountHeader(['Order ID','Amount']),'Amount');
  assert.equal(B.detectAmountHeader(['订单号','金额']),'金额');
  assert.equal(B.detectAmountHeader(['订单号','数量']),'');
});

const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
test("个人与非商用授权、双语页脚及版本",()=>{
  assert.match(read("LICENSE"),/Personal & Non-Commercial License/);
  assert.ok(read("LICENSE").includes("tianchaodaxing@gmail.com"));
  assert.ok(read("ui.js").includes("个人与非商用免费 · 商用授权联系 "));
  assert.ok(read("ui.js").includes("mailto:tianchaodaxing@gmail.com"));
  assert.ok(read("i18n.js").includes("Free noncommercial use · Licensing"));
  assert.equal(JSON.parse(read("package.json")).version,"1.1.0");
});
test("离线熊猫与本地脚本",()=>{
  const html=read("index.html"),avatar=html.match(/data:image\/png;base64,([^"]+)/)[1];
  assert.equal(crypto.createHash("sha256").update(Buffer.from(avatar,"base64")).digest("hex"),"fd8d593e7527d7b0e12e492ad7e389a3257b41caca16b1ee7453a062fd3971b2");
  assert.doesNotMatch(html+read("app.js")+read("ui.js")+read("style.css"),/(?:src\s*[:=]\s*["']https?:|<link[^>]+href\s*=\s*["']https?:|url\(\s*["']?https?:|@import|fonts\.googleapis|cdn\.)/i);
  assert.match(read("style.css"),/@media print/);
  assert.match(read("style.css"),/#f6f7f9/i);
});
test("界面无演示数据徽标，编辑后来源标签更新",()=>{
  assert.equal(read("ui.js").includes('id: "demo-badge"'),false);
  assert.ok(read("ui.js").includes('id: "source"'));
  assert.ok(read("ui.js").includes("markEdited"));
  assert.ok(read("app.js").includes("isDemo: true"));
});
