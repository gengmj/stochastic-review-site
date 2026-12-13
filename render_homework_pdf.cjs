/* 生成《随机过程_课后划题分级与一页纸做题方法合订本.pdf》（A4，含 S/A/B/C 分级 + 一页纸做题方法 + 全 18 页教材原文扫描）。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');

const root=path.join(__dirname,'dist');
const outPdfDist=path.join(root,'content','homework-priority-book.pdf');
const outPdfUser=path.join(__dirname,'..','output','pdf','随机过程_课后划题分级与一页纸做题方法合订本.pdf');
const verifyDir=path.join(__dirname,'verification','homework-pdf');
fs.mkdirSync(path.dirname(outPdfUser),{recursive:true});
fs.mkdirSync(verifyDir,{recursive:true});

const guide=JSON.parse(fs.readFileSync(path.join(root,'content','homework-guide.json'),'utf8'));

function esc(s){
  return String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
}

function rich(s){
  return esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
}

function fmtNums(arr){
  return arr&&arr.length?arr.join('、'):'—';
}

function tierBadge(t,ext){
  const map={
    S:{cls:'tier-s',txt:'S 级'},
    A:{cls:'tier-a',txt:'A 级'},
    B:{cls:'tier-b',txt:'B 级'},
    C:{cls:'tier-c',txt:'C 级'},
  }[t]||{cls:'tier-c',txt:t};
  return `<span class="badge ${map.cls}">${map.txt}</span>${ext?'<span class="badge tier-ext">跨年扩展</span>':''}`;
}

function buildHtml(pageNumbersMap){
  const frontBlocks=guide.blocks.filter(b=>b.code.startsWith('正'));
  const backBlocks=guide.blocks.filter(b=>b.code.startsWith('反'));

  const coverRows=guide.chapters.map(ch=>{
    const pStart=pageNumbersMap?.[`ch-${ch.chapter}`]||'—';
    const extTxt=ch.extendedNumbers.length?`<div class="mini-sub">另附 2020–2023 扩展：${ch.extendedNumbers.join('、')}</div>`:'';
    return `<tr>
      <td><strong>习题 ${ch.chapter}</strong><div class="mini-sub">${esc(ch.scopeKind)}</div></td>
      <td class="col-s">${fmtNums(ch.byTier.S)}</td>
      <td class="col-a">${fmtNums(ch.byTier.A)}${extTxt}</td>
      <td>${fmtNums(ch.byTier.B)}</td>
      <td>${fmtNums(ch.byTier.C)}</td>
      <td class="num-cell">P${esc(ch.printed)}</td>
      <td class="num-cell">${pStart}</td>
    </tr>`;
  }).join('');

  const chapterSections=guide.chapters.map(ch=>{
    const items=guide.items.filter(x=>x.chapter===ch.chapter);
    const rows=items.map(x=>{
      const rowCls=x.tier==='S'?'row-s':x.tier==='A'?'row-a':'';
      const stepsHtml=x.oneSheetSteps.map((s,i)=>`<li><span class="step-idx">${i+1}.</span> ${rich(s)}</li>`).join('');
      const pitHtml=x.pitfall?`<div class="pit-line"><b>避坑/勘误：</b>${rich(x.pitfall)}</div>`:'';
      const codexNote=x.codexTier==='A'?'<span class="codex-tag">Codex原A</span>':'';
      return `<tr class="${rowCls}">
        <td class="cell-num">
          <div class="q-no">${ch.chapter}.${x.number}</div>
          <div class="badges">${tierBadge(x.tier,x.extended)}${codexNote}</div>
          <div class="pg-mini">书P${esc(x.printedPage)}</div>
        </td>
        <td class="cell-meta">
          <div class="q-title">${esc(x.title)}</div>
          <div class="q-match"><b>对应真题：</b>${rich(x.examMatch)}</div>
        </td>
        <td class="cell-method">
          <div class="sheet-head">
            <span class="sheet-pill">${esc(x.sheetBlockLabel)}</span>
          </div>
          <div class="formula-line">${rich(x.sheetFormula)}</div>
          <ol class="step-list">${stepsHtml}</ol>
          ${pitHtml}
        </td>
      </tr>`;
    }).join('');

    const scanPages=ch.pageMarks.map(pm=>{
      const parts=[];
      if(pm.S.length)parts.push(`<span class="banner-pill pill-s">S 级必磕：${pm.S.join('、')}</span>`);
      if(pm.A.length)parts.push(`<span class="banner-pill pill-a">A 级优先：${pm.A.join('、')}</span>`);
      if(pm.extended.length)parts.push(`<span class="banner-pill pill-ext">跨年加练：${pm.extended.join('、')}</span>`);
      const blockStr=pm.sheetBlocks.length?`<span class="banner-pill pill-sheet">一页纸速查：${pm.sheetBlocks.join(' / ')}</span>`:'';
      const bannerHtml=parts.length
        ?`<div class="scan-banner has-focus">${parts.join('')}${blockStr}</div>`
        :`<div class="scan-banner quiet"><span>本页无 S/A 级题；按章前 B/C 清单与一页纸方法完成，范围外题目不新增为作业。</span>${blockStr}</div>`;
      const kindLabel=ch.chapter===5?'补充精选':'原作业';
      return `<section class="scan-page" data-anchor="scan-${pm.pdfPage}">
        <div class="scan-top">
          <span>习题${ch.chapter} / ${kindLabel}</span>
          <span class="sep">|</span>
          <span>教材第 ${pm.printedPage} 页</span>
          <span class="sep">|</span>
          <span>原 PDF 第 ${pm.pdfPage} 页</span>
        </div>
        ${bannerHtml}
        <div class="scan-frame">
          <img src="__jpg__/p${pm.pdfPage}.jpg" alt="教材第${pm.printedPage}页原文">
        </div>
        <div class="scan-foot">重点题号与对应一页纸格子见上方红/橙框；原始题干、图表和跨页条件完整保留。</div>
      </section>`;
    }).join('');

    return `<section class="chapter-guide" data-anchor="ch-${ch.chapter}">
      <div class="ch-head">
        <div>
          <div class="eyebrow">CHAPTER ${ch.chapter} · ${esc(ch.scopeKind)}</div>
          <h2>${esc(ch.title)}</h2>
        </div>
        <div class="ch-page-tag">教材 P${esc(ch.printed)} · 原 PDF ${ch.pages.join('、')} 页</div>
      </div>
      <p class="ch-scope">${esc(ch.scopeNote)}</p>
      <div class="tier-strip">
        <div class="ts-item ts-s"><b>S 级必磕（${ch.byTier.S.length}）</b><span>${fmtNums(ch.byTier.S)}</span></div>
        <div class="ts-item ts-a"><b>A 级必刷（${ch.byTier.A.length}）</b><span>${fmtNums(ch.byTier.A)}</span></div>
        <div class="ts-item ts-b"><b>B 级巩固（${ch.byTier.B.length}）</b><span>${fmtNums(ch.byTier.B)}</span></div>
        <div class="ts-item ts-c"><b>C 级补充（${ch.byTier.C.length}）</b><span>${fmtNums(ch.byTier.C)}</span></div>
        ${ch.extendedNumbers.length?`<div class="ts-item ts-ext"><b>2020–2023 扩展（${ch.extendedNumbers.length}）</b><span>${fmtNums(ch.extendedNumbers)}</span></div>`:''}
      </div>
      <table class="method-table">
        <thead>
          <tr>
            <th style="width:13%">题号 / 分级</th>
            <th style="width:27%">题目要点与真题对应</th>
            <th style="width:60%">用双面一页纸怎么解（格子 → 公式 → 步骤 → 避坑）</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="ch-notes">
        <strong>本章做题与原题勘误提醒</strong>
        <ul>${ch.notes.map(n=>`<li>${rich(n)}</li>`).join('')}</ul>
      </div>
    </section>
    ${scanPages}`;
  }).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${esc(guide.title)}</title>
<link rel="stylesheet" href="vendor/katex/katex.min.css">
<style>
  @page {
    size: A4 portrait;
    margin: 10mm 11mm 12mm 11mm;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #172133;
    font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
    font-size: 9.2pt;
    line-height: 1.44;
    background: #fff;
  }
  .katex { font-size: 1.0em; }
  .cover-page {
    break-after: page;
    page-break-after: always;
  }
  .cover-eyebrow {
    font-size: 8.5pt;
    letter-spacing: .12em;
    color: #5b6b84;
    text-transform: uppercase;
    margin-bottom: 4mm;
  }
  h1 {
    font-size: 21pt;
    line-height: 1.22;
    margin: 0 0 2.5mm;
    color: #10203a;
    font-weight: 700;
  }
  .cover-sub {
    font-size: 10pt;
    color: #42546e;
    margin: 0 0 5mm;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 2.5mm;
    margin-bottom: 5mm;
  }
  .kpi {
    border: 1px solid #d7e0ec;
    border-radius: 2mm;
    padding: 2.4mm 2.8mm;
    background: #f8fafc;
  }
  .kpi b { display: block; font-size: 13pt; line-height: 1.15; margin-bottom: .6mm; }
  .kpi span { font-size: 7.6pt; color: #52627a; }
  .kpi.k-s { border-color: #f3b5b0; background: #fef3f2; }
  .kpi.k-s b { color: #b42318; }
  .kpi.k-a { border-color: #f6cfa0; background: #fffaeb; }
  .kpi.k-a b { color: #b54708; }
  .kpi.k-b { border-color: #bfdbfe; background: #eff6ff; }
  .kpi.k-b b { color: #1d4ed8; }
  .kpi.k-c { border-color: #d5dce6; background: #f8fafc; }
  .kpi.k-c b { color: #475467; }
  .kpi.k-e { border-color: #b2ddff; background: #f0f9ff; }
  .kpi.k-e b { color: #0369a1; }

  .summary-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 4.5mm;
    font-size: 8.4pt;
  }
  .summary-table th {
    background: #edf2f8;
    color: #1d2e4a;
    text-align: left;
    padding: 2mm 2.2mm;
    border-bottom: 1.2pt solid #c4d0e0;
    font-weight: 700;
  }
  .summary-table td {
    padding: 2mm 2.2mm;
    border-bottom: .6pt solid #dfe6f0;
    vertical-align: top;
  }
  .mini-sub { font-size: 7.3pt; color: #64748b; margin-top: .5mm; }
  .col-s { color: #b42318; font-weight: 700; }
  .col-a { color: #b54708; font-weight: 600; }
  .num-cell { white-space: nowrap; text-align: center; color: #334155; }

  .two-col {
    display: grid;
    grid-template-columns: 1.05fr 1fr;
    gap: 4mm;
    margin-bottom: 4mm;
  }
  .info-box {
    border: .8pt solid #d8e1ed;
    border-radius: 2mm;
    padding: 3mm 3.4mm;
    background: #fafcff;
  }
  .info-box h3 {
    margin: 0 0 1.8mm;
    font-size: 9.6pt;
    color: #122645;
  }
  .info-box ol, .info-box ul {
    margin: 0;
    padding-left: 4.5mm;
    font-size: 8.2pt;
    line-height: 1.48;
  }
  .info-box li { margin-bottom: .9mm; }

  .sheet-map {
    border: .8pt solid #cbd5e1;
    border-radius: 2mm;
    padding: 2.8mm 3.4mm;
    background: #f8fafc;
  }
  .sheet-map h3 { margin: 0 0 1.8mm; font-size: 9.5pt; color: #122645; }
  .map-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; font-size: 7.7pt; line-height: 1.45; }
  .map-side-title { font-weight: 700; color: #1e3a5f; margin-bottom: 1mm; }
  .map-item { color: #334155; }
  .basis-note {
    margin-top: 3.5mm;
    font-size: 7.8pt;
    color: #475569;
    line-height: 1.48;
    border-top: .6pt solid #e2e8f0;
    padding-top: 2.5mm;
  }

  /* Chapter guide */
  .chapter-guide {
    break-before: page;
    page-break-before: always;
  }
  .ch-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 1.4pt solid #182c4b;
    padding-bottom: 2mm;
    margin-bottom: 2.2mm;
  }
  .eyebrow { font-size: 7.6pt; color: #64748b; letter-spacing: .08em; }
  .ch-head h2 { margin: .5mm 0 0; font-size: 14.5pt; color: #10203a; }
  .ch-page-tag { font-size: 8.2pt; color: #334155; background: #eef3f9; padding: 1mm 2.2mm; border-radius: 1.5mm; white-space: nowrap; }
  .ch-scope { margin: 0 0 2.5mm; font-size: 8.4pt; color: #334155; }

  .tier-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 1.8mm;
    margin-bottom: 3mm;
  }
  .ts-item {
    border-radius: 1.5mm;
    padding: 1.2mm 2.2mm;
    font-size: 8pt;
    border: .6pt solid #d5dce6;
  }
  .ts-item b { margin-right: 1.5mm; }
  .ts-s { background: #fef3f2; border-color: #f3b5b0; color: #912018; }
  .ts-a { background: #fffaeb; border-color: #f6cfa0; color: #93370d; }
  .ts-b { background: #eff6ff; border-color: #bfdbfe; color: #1e40af; }
  .ts-c { background: #f8fafc; border-color: #cbd5e1; color: #475569; }
  .ts-ext { background: #f0f9ff; border-color: #7dd3fc; color: #0369a1; }

  .method-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.0pt;
    line-height: 1.38;
  }
  .method-table thead { display: table-header-group; }
  .method-table th {
    background: #182c4b;
    color: #fff;
    padding: 1.7mm 2mm;
    text-align: left;
    font-weight: 600;
    font-size: 8pt;
  }
  .method-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .method-table td {
    padding: 1.8mm 2mm;
    border-bottom: .6pt solid #dce3ee;
    vertical-align: top;
  }
  .method-table tr.row-s td:first-child { border-left: 2.4pt solid #b42318; background: #fff8f7; }
  .method-table tr.row-s td { background: #fffbfa; }
  .method-table tr.row-a td:first-child { border-left: 2.4pt solid #d97706; background: #fffdf5; }
  .method-table tr.row-a td { background: #fffefb; }

  .q-no { font-size: 9.8pt; font-weight: 700; color: #10203a; margin-bottom: .8mm; }
  .badges { display: flex; flex-wrap: wrap; gap: 1mm; margin-bottom: .8mm; }
  .badge {
    display: inline-block;
    padding: .35mm 1.5mm;
    border-radius: 1mm;
    font-size: 7pt;
    font-weight: 700;
    line-height: 1.25;
  }
  .tier-s { background: #b42318; color: #fff; }
  .tier-a { background: #d97706; color: #fff; }
  .tier-b { background: #e0edff; color: #1d4ed8; }
  .tier-c { background: #edf1f7; color: #475467; }
  .tier-ext { background: #0284c7; color: #fff; }
  .codex-tag {
    display: inline-block;
    padding: .25mm 1.2mm;
    border-radius: 1mm;
    font-size: 6.4pt;
    background: #fee4e2;
    color: #912018;
    border: .4pt solid #f3b5b0;
  }
  .pg-mini { font-size: 7pt; color: #64748b; }

  .q-title { font-weight: 700; color: #10203a; margin-bottom: 1mm; font-size: 8.3pt; }
  .q-match { font-size: 7.5pt; color: #475569; }
  .sheet-head { margin-bottom: 1mm; }
  .sheet-pill {
    display: inline-block;
    background: #1e3a5f;
    color: #fff;
    font-size: 7.2pt;
    font-weight: 600;
    padding: .4mm 1.8mm;
    border-radius: 1mm;
  }
  .formula-line {
    background: #f1f5f9;
    border-left: 2pt solid #3b82f6;
    padding: .9mm 1.8mm;
    margin-bottom: 1mm;
    font-size: 7.8pt;
    color: #0f172a;
  }
  .step-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .step-list li {
    margin-bottom: .55mm;
    color: #1e293b;
  }
  .step-idx { font-weight: 700; color: #1d4ed8; }
  .pit-line {
    margin-top: .9mm;
    padding: .7mm 1.5mm;
    background: #fef2f2;
    border: .5pt solid #fecaca;
    border-radius: 1mm;
    color: #991b1b;
    font-size: 7.3pt;
  }

  .ch-notes {
    margin-top: 3mm;
    padding: 2.5mm 3mm;
    border: .8pt solid #cbd5e1;
    border-left: 2.8pt solid #182c4b;
    background: #f8fafc;
    border-radius: 1.5mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .ch-notes strong { display: block; font-size: 8.6pt; color: #10203a; margin-bottom: 1mm; }
  .ch-notes ul { margin: 0; padding-left: 4.5mm; font-size: 7.9pt; color: #334155; }
  .ch-notes li { margin-bottom: .7mm; }

  /* Original textbook scan pages */
  .scan-page {
    break-before: page;
    page-break-before: always;
    height: 273mm;
    display: flex;
    flex-direction: column;
  }
  .scan-top {
    font-size: 8.6pt;
    color: #334155;
    margin-bottom: 1.6mm;
    display: flex;
    align-items: center;
    gap: 2mm;
    font-weight: 600;
  }
  .scan-top .sep { color: #94a3b8; font-weight: 400; }
  .scan-banner {
    border-radius: 1.8mm;
    padding: 1.6mm 2.6mm;
    margin-bottom: 2mm;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2mm;
    font-size: 8.3pt;
  }
  .scan-banner.has-focus {
    border: 1pt solid #b42318;
    background: #fff8f7;
  }
  .scan-banner.quiet {
    border: .8pt solid #cbd5e1;
    background: #f8fafc;
    color: #475569;
    justify-content: space-between;
  }
  .banner-pill {
    display: inline-block;
    padding: .45mm 2mm;
    border-radius: 1.2mm;
    font-weight: 700;
    font-size: 8.2pt;
  }
  .pill-s { background: #b42318; color: #fff; }
  .pill-a { background: #fef3c7; color: #92400e; border: .6pt solid #f59e0b; }
  .pill-ext { background: #e0f2fe; color: #0369a1; border: .6pt solid #38bdf8; }
  .pill-sheet { background: #1e3a5f; color: #fff; font-weight: 600; margin-left: auto; }
  .scan-frame {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: .7pt solid #d8e1ed;
    background: #fff;
    padding: 1.5mm;
    overflow: hidden;
  }
  .scan-frame img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    display: block;
  }
  .scan-foot {
    margin-top: 1.6mm;
    font-size: 7.4pt;
    color: #64748b;
  }
</style>
</head>
<body>
  <section class="cover-page">
    <div class="cover-eyebrow">UESTC STOCHASTIC PROCESSES · 2020–2025 真题驱动与一页纸实战合订本</div>
    <h1>课后划题 · 真题分级与一页纸做题方法合订本</h1>
    <p class="cover-sub">${esc(guide.subtitle)}</p>

    <div class="kpi-grid">
      <div class="kpi k-s"><b>S 级 ${guide.tierCounts.S} 题</b><span>真题原题 / 压轴原型</span></div>
      <div class="kpi k-a"><b>A 级 ${guide.tierCounts.A} 题</b><span>高频必刷 / 同型迁移</span></div>
      <div class="kpi k-b"><b>B 级 ${guide.tierCounts.B} 题</b><span>第二轮巩固 / 辨析</span></div>
      <div class="kpi k-c"><b>C 级 ${guide.tierCounts.C} 题</b><span>作业补充 / 低频</span></div>
      <div class="kpi k-e"><b>+${guide.extendedCount} 扩展</b><span>2020–2023 第五章加练</span></div>
    </div>

    <table class="summary-table">
      <thead>
        <tr>
          <th style="width:18%">章节 / 范围</th>
          <th style="width:20%">S 级（必磕原题原型）</th>
          <th style="width:26%">A 级（高频必刷）</th>
          <th style="width:16%">B 级（巩固）</th>
          <th style="width:8%">C 级</th>
          <th style="width:6%;text-align:center">教材</th>
          <th style="width:6%;text-align:center">本册页</th>
        </tr>
      </thead>
      <tbody>${coverRows}</tbody>
    </table>

    <div class="two-col">
      <div class="info-box">
        <h3>怎么用这份合订本（配合双面 B5 一页纸）</h3>
        <ol>
          <li><b>先刷红色 S 级 15 题，再刷橙色 A 级 21 题</b>：已 100% 涵盖 Codex 原版全部 24 道 A 类题，并补齐 2020–2023 真题直接原型（如 2.7、3.7、3.9、5.23）。</li>
          <li><b>边做边翻双面一页纸</b>：每道题都标出了对应的 <b>【正01–正08 / 反09–反16】</b> 格子、套用公式与 3 步做法，练到看到题干就条件反射翻到对应格。</li>
          <li><b>先独立手算，再看勘误避坑</b>：对原教材/真题答案里的 6 处已知勘误（2.8、2.17、4.1、4.2、4.12、5.24）已直接标红提醒。</li>
          <li><b>原文整页保留</b>：每章导读后附完整未裁切教材扫描页，跨页条件绝不缺失；同页范围外题目不新增为作业。</li>
        </ol>
      </div>
      <div class="info-box">
        <h3>考前两轮省时刷题路线</h3>
        <ul>
          <li><b>第一轮（保底 75+ · S 级 15 题）</b>：<br><code>2.7 → 2.8 → 2.10 → 2.11 → 2.13 → 3.2 → 3.7 → 3.9 → 4.2 → 4.12 → 4.17 → 5.8 → 5.15 → 5.23 → 5.24</code></li>
          <li><b>第二轮（冲 85+ · A 级 21 题）</b>：<br>第 1 章 <code>3,4,5,10,11</code> → 第 2 章 <code>2,9,15,16,17,18,20,22</code> → 第 3 章 <code>3,4</code> → 第 4 章 <code>6,13,14</code> → 第 5 章 <code>5,6,19</code>（外加跨年扩展 <code>5.9,5.25,5.27</code>）。</li>
          <li><b>在线联动</b>：在 <code>gengmj.github.io/stochastic-review-site/</code> 的「作业原文与核对」「题目驱动」「一页纸教学」中可直接点开每题完整解答与原卷图片。</li>
        </ul>
      </div>
    </div>

    <div class="sheet-map">
      <h3>双面一页纸 16 格编号速查地图（与本册每题深蓝徽章一一对应）</h3>
      <div class="map-cols">
        <div>
          <div class="map-side-title">正面（01–08 格 · 预备、数字特征、维纳与泊松）</div>
          ${frontBlocks.map(b=>`<div class="map-item">${esc(b.label)}</div>`).join('')}
        </div>
        <div>
          <div class="map-side-title">反面（09–16 格 · 均方、平稳遍历、功率谱与马氏链）</div>
          ${backBlocks.map(b=>`<div class="map-item">${esc(b.label)}</div>`).join('')}
        </div>
      </div>
    </div>

    <div class="basis-note">
      <b>分级依据与严谨声明：</b>综合 2020–2025 五年电子科大随机过程期末真题、39 分 18 秒考前讲题录音，并完整保留 Codex 原版合订本的 53 道原作业 + 第五章 8 道补充精选边界（S/A/B/C 仅为练习优先级，不改变老师原作业范围；第 5 章单列为真题补充）。注：均方收敛定义、全期望公式等考题仍需配合历年原卷一起练习。
    </div>
  </section>

  ${chapterSections}

  <script src="vendor/katex/katex.min.js"></script>
  <script src="vendor/katex/contrib/auto-render.min.js"></script>
  <script>
    window.__RENDER_DONE__ = false;
    window.addEventListener('DOMContentLoaded', () => {
      renderMathInElement(document.body, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false}
        ],
        throwOnError: false
      });
      window.__RENDER_DONE__ = true;
    });
  </script>
</body>
</html>`;
}

function startServer(htmlGetter){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
    if(pathname==='__homework_book__.html'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
      res.end(htmlGetter());
      return;
    }
    if(pathname.startsWith('__jpg__/')){
      const jpgFile=path.join(verifyDir,'jpg',path.basename(pathname));
      if(fs.existsSync(jpgFile)){res.writeHead(200,{'Content-Type':'image/jpeg'});fs.createReadStream(jpgFile).pipe(res);return;}
    }
    const file=path.resolve(root,pathname||'index.html');
    if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
    fs.stat(file,(err,st)=>{
      if(err||!st.isFile()){res.writeHead(404);res.end();return;}
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',()=>resolve({server,url:`http://127.0.0.1:${server.address().port}/`}));
  });
}

(async()=>{
  const {execFileSync}=require('node:child_process');
  const jpgDir=path.join(verifyDir,'jpg');
  fs.mkdirSync(jpgDir,{recursive:true});
  execFileSync('python',['-c',`
import pathlib
from PIL import Image
src = pathlib.Path(r"${path.join(root,'content','homework')}")
dst = pathlib.Path(r"${jpgDir}")
for p in src.glob('p*.webp'):
    im = Image.open(p).convert('RGB')
    im.thumbnail((1350, 1950))
    im.save(dst / (p.stem + '.jpg'), quality=82, optimize=True)
`]);
  let currentHtml=buildHtml(null);
  const srv=await startServer(()=>currentHtml);
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  try{
    const page=await browser.newPage({viewport:{width:1240,height:1754}});
    const footerTemplate=`<div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 11mm;display:flex;justify-content:space-between;font-family:'Microsoft YaHei',sans-serif;">
      <span>随机过程 · 课后划题分级与一页纸做题方法合订本</span>
      <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
    </div>`;

    // Pass 1: render to measure exact chapter start pages
    await page.goto(srv.url+'__homework_book__.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.__RENDER_DONE__===true);
    await page.evaluate(()=>document.fonts.ready);
    const katexErrors=await page.evaluate(()=>[...document.querySelectorAll('.katex-error')].map(e=>e.textContent));
    assert.equal(katexErrors.length,0,'KaTeX render errors: '+JSON.stringify(katexErrors.slice(0,5)));

    const tmpPdf=path.join(verifyDir,'pass1.pdf');
    await page.pdf({
      path:tmpPdf,
      format:'A4',
      printBackground:true,
      displayHeaderFooter:true,
      headerTemplate:'<div></div>',
      footerTemplate,
      margin:{top:'10mm',right:'11mm',bottom:'13mm',left:'11mm'},
    });

    // Extract chapter start page numbers from pass1 PDF via python/pypdf
    const pageMapJson=execFileSync('python',['-c',`
import json
from pypdf import PdfReader
r = PdfReader(r"${tmpPdf}")
m = {}
for idx, p in enumerate(r.pages, start=1):
    t = p.extract_text() or ''
    for ch in range(1, 6):
        key = f'ch-{ch}'
        if key not in m and f'CHAPTER {ch}' in t:
            m[key] = idx
print(json.dumps({'pages': len(r.pages), 'map': m}))
`],{encoding:'utf8'}).trim();
    const pass1Info=JSON.parse(pageMapJson);

    // Pass 2: rebuild HTML with exact chapter page numbers on cover table
    currentHtml=buildHtml(pass1Info.map);
    await page.goto(srv.url+'__homework_book__.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.__RENDER_DONE__===true);
    await page.evaluate(()=>document.fonts.ready);

    await page.pdf({
      path:outPdfDist,
      format:'A4',
      printBackground:true,
      displayHeaderFooter:true,
      headerTemplate:'<div></div>',
      footerTemplate,
      margin:{top:'10mm',right:'11mm',bottom:'13mm',left:'11mm'},
    });
    fs.copyFileSync(outPdfDist,outPdfUser);

    // Render sample pages to PNG for visual inspection
    execFileSync('pdftoppm',['-png','-r','130','-f','1','-l','3',outPdfDist,path.join(verifyDir,'preview-front')]);
    const ch5Page=pass1Info.map['ch-5']||pass1Info.pages-6;
    execFileSync('pdftoppm',['-png','-r','130','-f',String(ch5Page),'-l',String(Math.min(ch5Page+3,pass1Info.pages)),outPdfDist,path.join(verifyDir,'preview-ch5')]);

    console.log(JSON.stringify({
      ok:true,
      totalPages:pass1Info.pages,
      chapterStartPages:pass1Info.map,
      katexErrors:0,
      distPdfBytes:fs.statSync(outPdfDist).size,
      userPdf:outPdfUser,
    },null,2));
  }finally{
    await browser.close();
    srv.server.close();
  }
})();
