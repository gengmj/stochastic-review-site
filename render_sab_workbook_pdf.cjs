/* 生成《随机过程_按S-A-B分级刷题精讲本_题目+一页纸讲解+答案.pdf》（按 S → A → B → C 排序，每题含完整题干 + 一页纸讲解 + 完整答案，末附双面一页纸 2 页）。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');

const root=path.join(__dirname,'dist');
const outPdfDist=path.join(root,'content','sab-tiered-workbook.pdf');
const outPdfUser=path.join(__dirname,'..','output','pdf','随机过程_按S-A-B分级刷题精讲本_题目+一页纸讲解+答案.pdf');
const verifyDir=path.join(__dirname,'verification','sab-workbook');
fs.mkdirSync(path.dirname(outPdfUser),{recursive:true});
fs.mkdirSync(verifyDir,{recursive:true});

const guide=JSON.parse(fs.readFileSync(path.join(root,'content','homework-guide.json'),'utf8'));
const exams=JSON.parse(fs.readFileSync(path.join(root,'content','exams.json'),'utf8'));
const qMap=new Map([...(exams.chapter5Selection||[]),...(exams.selectedExercises||[])].map(q=>[q.id,q]));

// 补充仅在教材原页未入精选习题集的 4.23 题干与完整解答
const FALLBACK_Q={
  'hw-ch4-23':{
    statement:'已知平稳过程 $\\{X(t),\\,t\\in\\mathbf{R}\\}$ 的相关函数为 $R(\\tau)=\\begin{cases}1-|\\tau|,&|\\tau|\\le 1,\\\\0,&\\text{其他},\\end{cases}$ 求其功率谱密度 $S(\\omega)$。',
    steps:[
      '因 $R(\\tau)$ 为偶函数且支集为 $[-1,1]$，由维纳–辛钦公式得 $S(\\omega)=\\int_{-1}^{1}(1-|\\tau|)e^{-i\\omega\\tau}\\,d\\tau=2\\int_0^1 (1-\\tau)\\cos(\\omega\\tau)\\,d\\tau$。',
      '当 $\\omega\\neq 0$ 时分部积分：$S(\\omega)=2\\left[\\frac{(1-\\tau)\\sin(\\omega\\tau)}{\\omega}\\right]_0^1+\\frac{2}{\\omega}\\int_0^1\\sin(\\omega\\tau)\\,d\\tau=\\frac{2(1-\\cos\\omega)}{\\omega^2}=\\left(\\frac{\\sin(\\omega/2)}{\\omega/2}\\right)^2$。',
      '当 $\\omega=0$ 时直接积分 $S(0)=2\\int_0^1(1-\\tau)\\,d\\tau=1$，与 $\\lim_{\\omega\\to 0}S(\\omega)=1$ 连续吻合，且恒非负 $S(\\omega)\\ge 0$。',
    ],
    answer:'$S(\\omega)=\\frac{2(1-\\cos\\omega)}{\\omega^2}=\\left(\\frac{\\sin(\\omega/2)}{\\omega/2}\\right)^2$（$\\omega\\neq 0$），且 $S(0)=1$。',
    note:'2020–2025 真题未见功率谱大题，作第二轮拓展练习；检验结果必查“偶函数 + 恒非负”。',
  }
};

function esc(s){
  return String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
}

function rich(s){
  return esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
}

const TIER_SECTIONS=[
  {
    tier:'S',
    code:'PART I · S 级',
    title:'S 级 · 真题原题 / 压轴直接原型',
    subtitle:'考前第一轮必死磕！几乎原矩阵或原结构直接上考卷，手算过这 15 题直接稳拿核心大题与高分填空。',
    cls:'sec-s',
  },
  {
    tier:'A',
    code:'PART II · A 级',
    title:'A 级 · 高频必刷 / 真题同型迁移',
    subtitle:'覆盖全部 6 大常考题型主线与 Codex 全部原 A 类题（含第 5 章 3 道 2020–2023 跨年扩展题），刷完 S+A 冲刺 85+。',
    cls:'sec-a',
  },
  {
    tier:'B',
    code:'PART III · B 级',
    title:'B 级 · 第二轮巩固 / 概念与基础计算',
    subtitle:'巩固数字特征、独立增量、均方积分与分布推进熟练度，防选择/填空偏题与边界勘误（含第 5 章 1 道跨年扩展题）。',
    cls:'sec-b',
  },
  {
    tier:'C',
    code:'PART IV · C 级',
    title:'C 级 · 原作业补充 / 低频选做',
    subtitle:'原作业范围内但近五年真题较少直接考察，考前时间紧张可放最后略看思路。',
    cls:'sec-c',
  },
];

// 每个等级内部按「非扩展在前、章节与题号升序」排列
function tierItems(tier){
  return guide.items
    .filter(x=>x.tier===tier)
    .sort((a,b)=>(Number(!!a.extended)-Number(!!b.extended))||(a.chapter-b.chapter)||(a.number-b.number));
}

function buildHtml(pageMap){
  const frontBlocks=guide.blocks.filter(b=>b.code.startsWith('正'));
  const backBlocks=guide.blocks.filter(b=>b.code.startsWith('反'));

  const overviewRows=TIER_SECTIONS.map(sec=>{
    const list=tierItems(sec.tier);
    const coreList=list.filter(x=>!x.extended);
    const extList=list.filter(x=>x.extended);
    const numStr=coreList.map(x=>`${x.chapter}.${x.number}`).join('、');
    const extStr=extList.length?`<div class="mini-ext">＋ 2020–2023 跨年扩展：${extList.map(x=>`${x.chapter}.${x.number}`).join('、')}</div>`:'';
    const pg=pageMap?.[`tier-${sec.tier}`]||'—';
    return `<tr>
      <td><span class="tier-pill pill-${sec.tier}">${sec.tier} 级</span><div class="cnt-sub">共 ${list.length} 题</div></td>
      <td><strong>${esc(sec.title.replace(/^.+·\s*/,''))}</strong><div class="desc-sub">${esc(sec.subtitle)}</div></td>
      <td class="num-list">${numStr}${extStr}</td>
      <td class="pg-cell">第 ${pg} 页起</td>
    </tr>`;
  }).join('');

  const sectionsHtml=TIER_SECTIONS.map(sec=>{
    const list=tierItems(sec.tier);
    const cards=list.map((x,idx)=>{
      const q=qMap.get(x.questionId)||FALLBACK_Q[x.questionId]||{};
      const stmt=q.statement||x.title;
      const steps=Array.isArray(q.steps)?q.steps:[];
      const answer=q.answer||'';
      const noteParts=[];
      if(x.pitfall)noteParts.push(x.pitfall);
      if(q.note && (!x.pitfall || !x.pitfall.includes(q.note.slice(0,12))))noteParts.push(q.note);
      const pitHtml=noteParts.length?`<div class="pit-box"><b>⚠️ 避坑 / 勘误核对：</b>${noteParts.map(p=>rich(p)).join('<br>')}</div>`:'';
      const extTag=x.extended?'<span class="mini-pill ext">2020–2023扩展</span>':'';
      const codexTag=x.codexTier==='A'?'<span class="mini-pill codex">Codex原A</span>':'';
      return `<article class="q-card card-${sec.tier}">
        <div class="q-head">
          <div class="q-head-left">
            <span class="idx-tag tag-${sec.tier}">${sec.tier}-${String(idx+1).padStart(2,'0')}</span>
            <span class="q-label">${esc(x.label)}</span>
            <strong class="q-title">${esc(x.title)}</strong>
            ${extTag}${codexTag}
          </div>
          <div class="q-head-right">
            <span class="book-pg">书 P${esc(x.printedPage)}</span>
            <span class="sheet-pill">${esc(x.sheetBlockLabel)}</span>
          </div>
        </div>

        <div class="q-block q-stmt">
          <div class="blk-tag">① 题目</div>
          <div class="blk-body">
            <div class="stmt-text">${rich(stmt)}</div>
            <div class="match-line"><b>真题对应：</b>${rich(x.examMatch)}</div>
          </div>
        </div>

        <div class="q-block q-sheet">
          <div class="blk-tag">② 一页纸讲解</div>
          <div class="blk-body">
            <div class="sheet-formula"><span class="f-lbl">套用一页纸【${esc(x.sheetBlockCode)}】：</span>${rich(x.sheetFormula)}</div>
            <ol class="sheet-steps">${x.oneSheetSteps.map(s=>`<li>${rich(s)}</li>`).join('')}</ol>
          </div>
        </div>

        <div class="q-block q-ans">
          <div class="blk-tag">③ 解析与答案</div>
          <div class="blk-body">
            ${steps.length?`<ul class="sol-steps">${steps.map(s=>`<li>${rich(s)}</li>`).join('')}</ul>`:''}
            <div class="final-ans"><b>最终答案：</b>${rich(answer)}</div>
            ${pitHtml}
          </div>
        </div>
      </article>`;
    }).join('');

    return `<section class="tier-section ${sec.cls}">
      <div class="sec-banner banner-${sec.tier}">
        <div class="sec-code">${esc(sec.code)} · 共 ${list.length} 题</div>
        <h2>${esc(sec.title)}</h2>
        <p>${esc(sec.subtitle)}</p>
      </div>
      ${cards}
    </section>`;
  }).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>随机过程 · 按 S-A-B 分级刷题精讲本（题目 + 一页纸讲解 + 完整答案）</title>
<link rel="stylesheet" href="vendor/katex/katex.min.css">
<style>
  @page { size: A4 portrait; margin: 9.5mm 10.5mm 12mm 10.5mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #172133;
    font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
    font-size: 8.6pt;
    line-height: 1.43;
    background: #fff;
  }
  .katex { font-size: .98em; }

  /* Cover */
  .cover {
    break-after: page;
    page-break-after: always;
  }
  .hero {
    background: linear-gradient(135deg, #102442 0%, #1b365d 60%, #7c2d12 100%);
    color: #fff;
    border-radius: 3mm;
    padding: 5.5mm 6mm;
    margin-bottom: 4.5mm;
  }
  .hero-kicker {
    display: inline-block;
    background: rgba(255,255,255,.16);
    border: .6pt solid rgba(255,255,255,.32);
    border-radius: 99px;
    padding: .6mm 2.8mm;
    font-size: 7.6pt;
    margin-bottom: 2mm;
  }
  .hero h1 { margin: 0 0 1.8mm; font-size: 19pt; line-height: 1.24; }
  .hero p { margin: 0; font-size: 9.2pt; color: #e2e8f0; }

  .how-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2.8mm;
    margin-bottom: 4.5mm;
  }
  .how-card {
    border: .8pt solid #d5e0ee;
    border-radius: 2.2mm;
    padding: 2.5mm 3mm;
    background: #f8fbff;
  }
  .how-card b { display: block; font-size: 9pt; color: #10203a; margin-bottom: .8mm; }
  .how-card span { font-size: 7.9pt; color: #475569; }

  .ov-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 4.5mm;
    font-size: 8.2pt;
  }
  .ov-table th {
    background: #182c4b;
    color: #fff;
    padding: 1.9mm 2.2mm;
    text-align: left;
    font-weight: 600;
  }
  .ov-table td {
    padding: 2.1mm 2.2mm;
    border-bottom: .7pt solid #dce4ef;
    vertical-align: top;
  }
  .tier-pill {
    display: inline-block;
    padding: .5mm 2.2mm;
    border-radius: 1.3mm;
    font-weight: 700;
    font-size: 8.4pt;
    color: #fff;
  }
  .pill-S { background: #b42318; }
  .pill-A { background: #d97706; }
  .pill-B { background: #1d4ed8; }
  .pill-C { background: #475467; }
  .cnt-sub { font-size: 7.4pt; color: #475569; margin-top: .8mm; }
  .desc-sub { font-size: 7.4pt; color: #64748b; margin-top: .6mm; line-height: 1.38; }
  .num-list { font-family: "Microsoft YaHei", sans-serif; font-weight: 600; color: #0f172a; line-height: 1.5; }
  .mini-ext { font-size: 7.4pt; color: #0369a1; margin-top: .8mm; font-weight: 600; }
  .pg-cell { white-space: nowrap; font-weight: 700; color: #1e3a5f; text-align: center; }

  .map-box {
    border: .8pt solid #cbd5e1;
    border-radius: 2.2mm;
    padding: 3mm 3.6mm;
    background: #f8fafc;
    margin-bottom: 4mm;
  }
  .map-box h3 { margin: 0 0 1.8mm; font-size: 9.4pt; color: #10203a; }
  .map-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; font-size: 7.8pt; line-height: 1.48; }
  .map-head { font-weight: 700; color: #1e3a5f; margin-bottom: .8mm; }

  .attach-note {
    background: #eff6ff;
    border: .8pt solid #bfdbfe;
    border-left: 3pt solid #1d4ed8;
    border-radius: 2mm;
    padding: 2.6mm 3.4mm;
    font-size: 8.1pt;
    color: #1e3a8a;
  }

  /* Tier sections */
  .tier-section {
    break-before: page;
    page-break-before: always;
  }
  .sec-banner {
    border-radius: 2.5mm;
    padding: 3.4mm 4.2mm;
    margin-bottom: 3.4mm;
    color: #fff;
  }
  .banner-S { background: linear-gradient(90deg, #991b1b, #b42318); }
  .banner-A { background: linear-gradient(90deg, #9a3412, #d97706); }
  .banner-B { background: linear-gradient(90deg, #1e3a8a, #2563eb); }
  .banner-C { background: linear-gradient(90deg, #334155, #475569); }
  .sec-code { font-size: 7.6pt; opacity: .88; letter-spacing: .08em; margin-bottom: .6mm; }
  .sec-banner h2 { margin: 0 0 1mm; font-size: 13.8pt; }
  .sec-banner p { margin: 0; font-size: 8.2pt; opacity: .94; }

  /* Question card */
  .q-card {
    border: .85pt solid #d4deec;
    border-radius: 2.3mm;
    margin-bottom: 3.2mm;
    background: #fff;
    overflow: hidden;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .card-S { border-left: 3.2pt solid #b42318; }
  .card-A { border-left: 3.2pt solid #d97706; }
  .card-B { border-left: 3.2pt solid #2563eb; }
  .card-C { border-left: 3.2pt solid #64748b; }

  .q-head {
    background: #f8fafc;
    border-bottom: .7pt solid #e2e8f0;
    padding: 1.7mm 2.8mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2mm;
  }
  .q-head-left { display: flex; flex-wrap: wrap; align-items: center; gap: 1.6mm; }
  .q-head-right { display: flex; align-items: center; gap: 1.6mm; flex-shrink: 0; }
  .idx-tag {
    display: inline-block;
    padding: .35mm 1.7mm;
    border-radius: 1mm;
    font-size: 7.6pt;
    font-weight: 700;
    color: #fff;
  }
  .tag-S { background: #b42318; }
  .tag-A { background: #d97706; }
  .tag-B { background: #1d4ed8; }
  .tag-C { background: #475467; }
  .q-label { font-weight: 700; color: #1e3a5f; font-size: 8.6pt; }
  .q-title { font-size: 8.9pt; color: #0f172a; }
  .mini-pill {
    display: inline-block;
    padding: .2mm 1.3mm;
    border-radius: .9mm;
    font-size: 6.8pt;
    font-weight: 700;
  }
  .mini-pill.ext { background: #e0f2fe; color: #0369a1; }
  .mini-pill.codex { background: #fee4e2; color: #912018; }
  .book-pg { font-size: 7.3pt; color: #64748b; white-space: nowrap; }
  .sheet-pill {
    display: inline-block;
    background: #1e3a5f;
    color: #fff;
    font-size: 7.2pt;
    font-weight: 600;
    padding: .35mm 1.8mm;
    border-radius: 1mm;
    white-space: nowrap;
  }

  .q-block {
    display: grid;
    grid-template-columns: 24mm 1fr;
    border-bottom: .55pt solid #e8eef6;
  }
  .q-block:last-child { border-bottom: 0; }
  .blk-tag {
    padding: 1.8mm 2mm;
    font-size: 7.5pt;
    font-weight: 700;
    text-align: center;
    border-right: .55pt solid #e8eef6;
  }
  .blk-body { padding: 1.7mm 2.6mm; }

  .q-stmt .blk-tag { background: #f8fafc; color: #334155; }
  .stmt-text { font-size: 8.5pt; color: #0f172a; font-weight: 500; margin-bottom: .9mm; }
  .match-line { font-size: 7.5pt; color: #475569; }

  .q-sheet { background: #f9fbff; }
  .q-sheet .blk-tag { background: #eef4fc; color: #1e3a8a; }
  .sheet-formula {
    background: #edf4ff;
    border-left: 2pt solid #2563eb;
    padding: .8mm 1.8mm;
    margin-bottom: 1.1mm;
    font-size: 8.0pt;
    color: #0f172a;
  }
  .f-lbl { font-weight: 700; color: #1e3a8a; }
  .sheet-steps { margin: 0; padding-left: 4.2mm; font-size: 8.0pt; color: #1e293b; }
  .sheet-steps li { margin-bottom: .45mm; }

  .q-ans .blk-tag { background: #ecfdf5; color: #065f46; }
  .sol-steps { margin: 0 0 1.2mm; padding-left: 4.2mm; font-size: 7.9pt; color: #334155; }
  .sol-steps li { margin-bottom: .4mm; }
  .final-ans {
    background: #f0fdf4;
    border: .6pt solid #bbf7d0;
    border-left: 2.2pt solid #16a34a;
    border-radius: 1.2mm;
    padding: 1mm 2mm;
    font-size: 8.1pt;
    color: #14532d;
  }
  .pit-box {
    margin-top: 1.1mm;
    background: #fef2f2;
    border: .55pt solid #fecaca;
    border-radius: 1.2mm;
    padding: .9mm 1.8mm;
    font-size: 7.5pt;
    color: #991b1b;
  }
</style>
</head>
<body>
  <section class="cover">
    <div class="hero">
      <div class="hero-kicker">UESTC 随机过程 · 按 S → A → B → C 优先级刷题精讲本（末附双面一页纸）</div>
      <h1>课后题分级精讲本：题目 ＋ 一页纸讲解 ＋ 完整答案</h1>
      <p>完全按 <b>2020–2025 真题命中优先级（S → A → B → C）</b> 重排全部 65 题（53 道原作业 ＋ 第五章 8 道核心精选 ＋ 4 道跨年扩展）。每道题一卡三段：<b>① 完整题目 → ② 翻一页纸哪格怎么代入 → ③ 分步解析与核对答案</b>。</p>
    </div>

    <div class="how-grid">
      <div class="how-card">
        <b>🔥 第一轮：只刷 S 级 15 题</b>
        <span>全是 2020–2025 真题原矩阵或直接大题/高分填空原型。遮住③答案栏，照着书末一页纸独立手算，保底 75+！</span>
      </div>
      <div class="how-card">
        <b>⭐ 第二轮：攻克 A 级 24 题</b>
        <span>涵盖 Codex 全部优先 A 类题与 6 大真题主线（含第 5 章多闭类/周期/吸收扩展），刷完 S+A 稳冲 85+！</span>
      </div>
      <div class="how-card">
        <b>📘 第三轮：B 级 22 题查漏补缺</b>
        <span>补齐计算熟练度与边界勘误；C 级 4 题放最后选做。末附完整双面一页纸原件，一册到底不用来回翻书！</span>
      </div>
    </div>

    <table class="ov-table">
      <thead>
        <tr>
          <th style="width:12%">优先级</th>
          <th style="width:32%">定位与目标</th>
          <th style="width:44%">包含题号（章.题号）</th>
          <th style="width:12%;text-align:center">起始页</th>
        </tr>
      </thead>
      <tbody>${overviewRows}</tbody>
    </table>

    <div class="map-box">
      <h3>双面一页纸 16 格速查地图（每道题右上角深蓝徽章与书末第 ${pageMap?.sheetStart||'—'}–${pageMap?.totalPages||'—'} 页一一对应）</h3>
      <div class="map-cols">
        <div>
          <div class="map-head">正面（正01–正08 · 预备、数字特征、维纳与泊松）</div>
          ${frontBlocks.map(b=>`<div>${esc(b.label)}</div>`).join('')}
        </div>
        <div>
          <div class="map-head">反面（反09–反16 · 均方、平稳遍历、功率谱与马氏链）</div>
          ${backBlocks.map(b=>`<div>${esc(b.label)}</div>`).join('')}
        </div>
      </div>
    </div>

    <div class="attach-note">
      <b>📎 使用贴士：</b>① 书末最后 2 页附完整《双面一页纸》（A4 版，可直接单打最后 2 页双面带入考场；若考场需 ISO B5 纸请打印同目录 B5 版）；② 原题/网传答案已知的 6 处勘误（2.8、2.17、4.1、4.2、4.12、5.24）已在各题红框标明，复习时绝不踩坑！
    </div>
  </section>

  ${sectionsHtml}

  <script src="vendor/katex/katex.min.js"></script>
  <script src="vendor/katex/contrib/auto-render.min.js"></script>
  <script>
    window.__DONE__ = false;
    window.addEventListener('DOMContentLoaded', () => {
      renderMathInElement(document.body, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false}
        ],
        throwOnError: false
      });
      window.__DONE__ = true;
    });
  </script>
</body>
</html>`;
}

function startServer(getHtml){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
    if(pathname==='__sab_workbook__.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(getHtml());return;}
    const file=path.resolve(root,pathname||'index.html');
    if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
    fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
  });
  return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve({server,url:`http://127.0.0.1:${server.address().port}/`}));});
}

(async()=>{
  let currentHtml=buildHtml(null);
  const srv=await startServer(()=>currentHtml);
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  try{
    const page=await browser.newPage({viewport:{width:1240,height:1754}});
    const footerTemplate=`<div style="width:100%;font-size:7.4pt;color:#64748b;padding:0 10.5mm;display:flex;justify-content:space-between;font-family:'Microsoft YaHei',sans-serif;">
      <span>随机过程 · 按 S → A → B → C 分级刷题精讲本（题目 + 一页纸讲解 + 答案）</span>
      <span>第 <span class="pageNumber"></span> 页 / 正文 <span class="totalPages"></span> 页（末附双面一页纸 2 页）</span>
    </div>`;

    // Pass 1: measure exact start pages for S, A, B, C
    await page.goto(srv.url+'__sab_workbook__.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.__DONE__===true);
    await page.evaluate(()=>document.fonts.ready);
    const katexErrors=await page.evaluate(()=>[...document.querySelectorAll('.katex-error')].map(e=>e.textContent));
    assert.equal(katexErrors.length,0,'KaTeX errors: '+JSON.stringify(katexErrors.slice(0,5)));

    const pass1Pdf=path.join(verifyDir,'pass1.pdf');
    await page.pdf({
      path:pass1Pdf,format:'A4',printBackground:true,
      displayHeaderFooter:true,headerTemplate:'<div></div>',footerTemplate,
      margin:{top:'9.5mm',right:'10.5mm',bottom:'12mm',left:'10.5mm'},
    });

    const pInfo=JSON.parse(execFileSync('python',['-c',`
import json
from pypdf import PdfReader
r = PdfReader(r"${pass1Pdf}")
m = {}
for idx, p in enumerate(r.pages, start=1):
    t = p.extract_text() or ''
    for code, tier in [('PART I', 'S'), ('PART II', 'A'), ('PART III', 'B'), ('PART IV', 'C')]:
        key = f'tier-{tier}'
        if key not in m and (code + ' · ' + tier) in t:
            m[key] = idx
m['sheetStart'] = len(r.pages) + 1
m['totalPages'] = len(r.pages) + 2
print(json.dumps({'bodyPages': len(r.pages), 'map': m}))
`],{encoding:'utf8'}).trim());

    // Pass 2: rebuild with exact cover page numbers and append 2-page one-page cheat sheet
    currentHtml=buildHtml(pInfo.map);
    await page.goto(srv.url+'__sab_workbook__.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.__DONE__===true);
    await page.evaluate(()=>document.fonts.ready);

    const bodyPdf=path.join(verifyDir,'body.pdf');
    await page.pdf({
      path:bodyPdf,format:'A4',printBackground:true,
      displayHeaderFooter:true,headerTemplate:'<div></div>',footerTemplate,
      margin:{top:'9.5mm',right:'10.5mm',bottom:'12mm',left:'10.5mm'},
    });

    const sheetPdf=path.join(root,'content','exam-core-a4.pdf');
    const merged=JSON.parse(execFileSync('python',['-c',`
import json
from pypdf import PdfReader, PdfWriter
r1 = PdfReader(r"${bodyPdf}")
r2 = PdfReader(r"${sheetPdf}")
w = PdfWriter()
for p in r1.pages: w.add_page(p)
for p in r2.pages: w.add_page(p)
w.add_metadata({'/Title': '随机过程 按S-A-B分级刷题精讲本（题目+一页纸讲解+答案）'})
for out in [r"${outPdfDist}", r"${outPdfUser}"]:
    with open(out, 'wb') as f: w.write(f)
print(json.dumps({'bodyPages': len(r1.pages), 'sheetPages': len(r2.pages), 'totalPages': len(r1.pages)+len(r2.pages)}))
`],{encoding:'utf8'}).trim());

    // Render sample pages to PNG for visual inspection
    execFileSync('pdftoppm',['-png','-r','130','-f','1','-l','3',outPdfDist,path.join(verifyDir,'p')]);
    const aStart=pInfo.map['tier-A']||8;
    const bStart=pInfo.map['tier-B']||16;
    execFileSync('pdftoppm',['-png','-r','130','-f',String(aStart),'-l',String(aStart),outPdfDist,path.join(verifyDir,'pA')]);
    execFileSync('pdftoppm',['-png','-r','130','-f',String(bStart),'-l',String(bStart),outPdfDist,path.join(verifyDir,'pB')]);

    console.log(JSON.stringify({
      ok:true,
      ...merged,
      tierStartPages:pInfo.map,
      katexErrors:0,
      bytes:fs.statSync(outPdfDist).size,
      userPdf:outPdfUser,
    },null,2));
  }finally{
    await browser.close();
    srv.server.close();
  }
})();
