/* 生成《随机过程_高中生也能看懂的一页纸开卷实战手册_图文版_附一页纸.pdf》（8页图文精讲 + 2页完整双面一页纸 = 10页A4）。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');

const root=path.join(__dirname,'dist');
const outPdfDist=path.join(root,'content','visual-openbook-guide.pdf');
const outPdfUser=path.join(__dirname,'..','output','pdf','随机过程_高中生也能看懂的一页纸开卷实战手册_图文版_附一页纸.pdf');
const verifyDir=path.join(__dirname,'verification','visual-guide');
fs.mkdirSync(path.dirname(outPdfUser),{recursive:true});
fs.mkdirSync(verifyDir,{recursive:true});

const html=String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>随机过程 · 高中生也能看懂的一页纸开卷实战手册（图文版 · 附双面一页纸）</title>
<link rel="stylesheet" href="vendor/katex/katex.min.css">
<style>
  @page { size: A4 portrait; margin: 9mm 10mm 11mm 10mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #172133;
    font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
    font-size: 9.1pt;
    line-height: 1.46;
    background: #fff;
  }
  .katex { font-size: .98em; }
  .pg {
    break-after: page;
    page-break-after: always;
    min-height: 268mm;
  }
  .pg:last-child { break-after: auto; page-break-after: auto; }

  /* Cover */
  .hero {
    background: linear-gradient(135deg, #102442 0%, #1d3c6a 60%, #245086 100%);
    color: #fff;
    border-radius: 3.5mm;
    padding: 6mm 6.5mm;
    margin-bottom: 4.5mm;
  }
  .hero-tag {
    display: inline-block;
    background: rgba(255,255,255,.16);
    border: .6pt solid rgba(255,255,255,.32);
    border-radius: 99px;
    padding: .8mm 3mm;
    font-size: 7.8pt;
    letter-spacing: .06em;
    margin-bottom: 2.5mm;
  }
  .hero h1 { margin: 0 0 2mm; font-size: 20pt; line-height: 1.24; font-weight: 700; }
  .hero p { margin: 0; font-size: 9.5pt; color: #dbeafe; line-height: 1.5; }

  .three-rules {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 3mm;
    margin-bottom: 4mm;
  }
  .rule-card {
    border: .8pt solid #d4dfee;
    border-radius: 2.5mm;
    padding: 2.8mm 3.2mm;
    background: #f8fbff;
  }
  .rule-card .rk { font-size: 7.5pt; font-weight: 700; color: #1d4ed8; margin-bottom: .6mm; }
  .rule-card h3 { margin: 0 0 1mm; font-size: 10pt; color: #10203a; }
  .rule-card p { margin: 0; font-size: 8.1pt; color: #475569; line-height: 1.42; }

  .svg-card {
    border: .8pt solid #d5e0ee;
    border-radius: 2.5mm;
    background: #fcfdff;
    padding: 2.6mm 3mm;
    margin-bottom: 3.6mm;
  }
  .svg-cap {
    font-size: 8.1pt;
    font-weight: 700;
    color: #1e3a5f;
    margin-bottom: 1.5mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 4mm;
  }
  .svg-cap .cap-sub { font-weight: 400; font-size: 7.5pt; color: #64748b; white-space: nowrap; }
  .svg-card > svg { width: 100%; height: auto; display: block; }

  /* Lookup table */
  .lut {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.1pt;
    margin-bottom: 3mm;
  }
  .lut th {
    background: #182c4b;
    color: #fff;
    padding: 1.7mm 2.2mm;
    text-align: left;
    font-weight: 600;
  }
  .lut td {
    padding: 1.55mm 2.2mm;
    border-bottom: .6pt solid #e2e8f0;
    vertical-align: middle;
  }
  .lut tr:nth-child(even) td { background: #f8fafc; }
  .pill {
    display: inline-block;
    background: #1e3a5f;
    color: #fff;
    font-size: 7.3pt;
    font-weight: 700;
    padding: .35mm 1.8mm;
    border-radius: 1.2mm;
    white-space: nowrap;
  }
  .pill.red { background: #b42318; }
  .pill.amber { background: #b54708; }
  .pill.green { background: #15803d; }

  /* Module header */
  .mod-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.6pt solid #182c4b;
    padding-bottom: 2mm;
    margin-bottom: 3.2mm;
  }
  .mod-num {
    display: inline-block;
    background: #182c4b;
    color: #fff;
    font-size: 8pt;
    font-weight: 700;
    padding: .6mm 2.2mm;
    border-radius: 1.2mm;
    margin-bottom: 1mm;
  }
  .mod-head h2 { margin: 0; font-size: 14.2pt; color: #0f1f38; }
  .mod-ref {
    text-align: right;
    font-size: 8pt;
    color: #334155;
  }
  .mod-ref .pill { font-size: 8pt; padding: .6mm 2.2mm; }

  .intuition {
    background: #eff6ff;
    border: .8pt solid #bfdbfe;
    border-left: 3pt solid #2563eb;
    border-radius: 2mm;
    padding: 2.6mm 3.4mm;
    margin-bottom: 3.4mm;
    font-size: 8.8pt;
  }
  .intuition b { color: #1e3a8a; }

  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 3.2mm; margin-bottom: 3.2mm; }
  .box {
    border: .8pt solid #d6e0ec;
    border-radius: 2.2mm;
    padding: 2.8mm 3.2mm;
    background: #fff;
  }
  .box h3 { margin: 0 0 1.4mm; font-size: 9.6pt; color: #10203a; }
  .box ul, .box ol { margin: 0; padding-left: 4.5mm; font-size: 8.4pt; line-height: 1.48; }
  .box li { margin-bottom: .9mm; }

  .demo {
    border: .9pt solid #cbd5e1;
    border-left: 3.2pt solid #0f766e;
    border-radius: 2.2mm;
    background: #f0fdfa;
    padding: 2.8mm 3.4mm;
    margin-bottom: 3mm;
  }
  .demo-title { font-size: 9pt; font-weight: 700; color: #115e59; margin-bottom: 1.2mm; }
  .demo p, .demo ol { margin: 0; font-size: 8.4pt; line-height: 1.48; color: #1e293b; }
  .demo ol { padding-left: 4.5mm; margin-top: 1mm; }
  .demo li { margin-bottom: .7mm; }

  .warn {
    border: .8pt solid #fecaca;
    border-left: 3pt solid #dc2626;
    border-radius: 2mm;
    background: #fef2f2;
    padding: 2.3mm 3.2mm;
    font-size: 8.3pt;
    color: #991b1b;
    margin-bottom: 2.5mm;
  }
  .warn b { color: #7f1d1d; }

  /* Page 8 traps & checklist */
  .trap-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.8mm;
    margin-bottom: 4mm;
  }
  .trap-card {
    border: .8pt solid #e2e8f0;
    border-radius: 2.2mm;
    padding: 2.5mm 3mm;
    background: #fff;
  }
  .trap-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1mm; }
  .trap-head strong { font-size: 8.8pt; color: #0f172a; }
  .trap-bad { font-size: 8pt; color: #b42318; margin-bottom: .8mm; }
  .trap-good { font-size: 8pt; color: #166534; }

  .check-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2mm;
    margin-bottom: 3.5mm;
  }
  .chk {
    border: .7pt solid #d8e1ed;
    border-radius: 1.8mm;
    padding: 1.7mm 2.2mm;
    background: #f8fafc;
    font-size: 7.8pt;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .chk-box {
    display: inline-block;
    width: 3.1mm;
    height: 3.1mm;
    border: 1pt solid #475569;
    border-radius: .5mm;
    margin-right: 1.5mm;
    vertical-align: -0.4mm;
    background: #fff;
  }
  .attach-banner {
    background: linear-gradient(90deg, #102442, #1e3a5f);
    color: #fff;
    border-radius: 2.4mm;
    padding: 3mm 4mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.6pt;
  }
  .attach-banner strong { font-size: 10pt; display: block; margin-bottom: .5mm; }
</style>
</head>
<body>

<!-- ==================== PAGE 1: 封面与5秒翻纸总图 ==================== -->
<section class="pg">
  <div class="hero">
    <div class="hero-tag">一页纸开卷专用 · 高中生零门槛图文版 · 附完整双面一页纸（第 9–10 页）</div>
    <h1>随机过程 · 一页纸开卷实战手册</h1>
    <p>不背长公式，只懂直觉与套路：用 <b>6 块生活化图解 + 真题手把手示范</b>，练到考场看题 5 秒翻准一页纸格子，照纸直接算对得分！</p>
  </div>

  <div class="three-rules">
    <div class="rule-card">
      <div class="rk">STEP 01 · 不背公式</div>
      <h3>公式全在纸上</h3>
      <p>密度、二元正态矩阵、泊松分流、导数相关、马氏链公式全印在第 9–10 页的双面一页纸上，不用硬背。</p>
    </div>
    <div class="rule-card">
      <div class="rk">STEP 02 · 5 秒翻格</div>
      <h3>先认题型再翻纸</h3>
      <p>拿到题先圈关键词（维纳 / 泊松 / 尖点 / 平稳 / 转移矩阵），立刻定位到【正01–反16】对应格。</p>
    </div>
    <div class="rule-card">
      <div class="rk">STEP 03 · 躲开 6 坑</div>
      <h3>稳拿计算与概念分</h3>
      <p>把高中代数、数轴重叠、积化和差、画箭头图练熟，过一遍第 8 页的 6 条一票否决避坑表。</p>
    </div>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>考场一页纸开卷作战流程图</div><span class="cap-sub">4 步闭环，每题照着走绝不发懵</span></div>
    <svg viewBox="0 0 760 112" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 z" fill="#1e3a5f"/>
        </marker>
      </defs>
      <rect x="8" y="16" width="160" height="78" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
      <text x="88" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">① 读题圈信号词</text>
      <text x="88" y="57" text-anchor="middle" font-size="10" fill="#334155">圈出：W(t) / N(t) / |τ|</text>
      <text x="88" y="73" text-anchor="middle" font-size="10" fill="#334155">cos(ωt+Θ) / 转移矩阵 P</text>
      <text x="88" y="88" text-anchor="middle" font-size="9" fill="#64748b">特别圈出 σ²、λ、区间端点</text>

      <line x1="168" y1="55" x2="202" y2="55" stroke="#1e3a5f" stroke-width="2" marker-end="url(#arr)"/>

      <rect x="206" y="16" width="160" height="78" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
      <text x="286" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">② 5 秒翻一页纸</text>
      <text x="286" y="57" text-anchor="middle" font-size="10" fill="#334155">正面 01–08：基础/维纳/泊松</text>
      <text x="286" y="73" text-anchor="middle" font-size="10" fill="#334155">反面 09–16：均方/平稳/马氏</text>
      <text x="286" y="88" text-anchor="middle" font-size="9" fill="#92400e">找到对应格子的现成公式</text>

      <line x1="366" y1="55" x2="400" y2="55" stroke="#1e3a5f" stroke-width="2" marker-end="url(#arr)"/>

      <rect x="404" y="16" width="160" height="78" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="1.8"/>
      <text x="484" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">③ 用高中工具代入</text>
      <text x="484" y="57" text-anchor="middle" font-size="10" fill="#334155">t 当常数 · 画数轴重叠</text>
      <text x="484" y="73" text-anchor="middle" font-size="10" fill="#334155">积化和差 · 箭头图找闭类</text>
      <text x="484" y="88" text-anchor="middle" font-size="9" fill="#047857">把已知参数原样代进式子</text>

      <line x1="564" y1="55" x2="598" y2="55" stroke="#1e3a5f" stroke-width="2" marker-end="url(#arr)"/>

      <rect x="602" y="16" width="150" height="78" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="1.8"/>
      <text x="677" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">④ 过反16避坑闸</text>
      <text x="677" y="57" text-anchor="middle" font-size="10" fill="#334155">查退化/独立/联合正态</text>
      <text x="677" y="73" text-anchor="middle" font-size="10" fill="#334155">查行和=1 / 瞬态非遍历</text>
      <text x="677" y="88" text-anchor="middle" font-size="9" fill="#b91c1c">验算符号与边界 → 稳拿分</text>
    </svg>
  </div>

  <table class="lut">
    <thead>
      <tr>
        <th style="width:28%">考场题干里看到什么词 / 式子</th>
        <th style="width:15%">翻一页纸哪格</th>
        <th style="width:45%">你立刻要做的第一步（高中生动作）</th>
        <th style="width:12%">详见本册</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>求 $m_X(t),R_X(s,t),C_X(s,t)$、单时刻密度</td><td><span class="pill">正03</span></td><td>把 $t$ 当常数提到 $E[\cdot]$ 外；检查系数是否为 $0$（退化）</td><td>第 2 页</td></tr>
      <tr><td>特征函数 $\varphi(u)$、联合正态、二维密度</td><td><span class="pill">正02</span></td><td>算均值向量与协方差阵；有独立增量优先连乘写密度</td><td>第 2 页</td></tr>
      <tr><td>维纳 $W(t)$、两段增量协方差、移时 vs 滑窗</td><td><span class="pill">正04</span> <span class="pill">正05</span></td><td>先圈出 $\sigma^2$！画数轴数两区间<b>重叠长度</b></td><td>第 3 页</td></tr>
      <tr><td>泊松 $N(t)$、已知总数求子区间、等待时间 $S_n$</td><td><span class="pill">正06–08</span></td><td>前看用独立增量泊松；回看/分流直接套高中<b>二项分布</b></td><td>第 4 页</td></tr>
      <tr><td>判断均方连续、均方可积、均方可导</td><td><span class="pill">反09</span> <span class="pill">反10</span></td><td>看 $R(\tau)$ 在 $0$ 点：带 $|\tau|$ 像倒 V 尖角 $\Rightarrow$ <b>不可导</b></td><td>第 5 页</td></tr>
      <tr><td>导数/积分过程相关函数、随机电报平均</td><td><span class="pill">反10</span> <span class="pill">正08</span></td><td>套 $R_{X'}=-R_X''$（带负号）或二重积分；维纳积分方差 $t^3/3$</td><td>第 5 页</td></tr>
      <tr><td>随机三角波、宽/严平稳、均值遍历</td><td><span class="pill">反11</span> <span class="pill">反12</span></td><td>积化和差消 $2\Theta$；看 $C(\tau)$ 归不归零（加随机常数不遍历）</td><td>第 6 页</td></tr>
      <tr><td>传球、换球、天气、转移矩阵 $P$、状态分解</td><td><span class="pill red">反14</span> <span class="pill red">反15</span></td><td>验行和 $=1$ → 画箭头图 → 找闭类与瞬态 → 算周期与 $\pi$</td><td>第 7 页</td></tr>
      <tr><td>选择题概念正误判断（选“正确/错误”项）</td><td><span class="pill amber">反16</span></td><td>逐条核对六条一票否决（差非泊松、周期非遍历、吸收链非全链遍历）</td><td>第 8 页</td></tr>
    </tbody>
  </table>

  <div class="attach-banner">
    <div>
      <strong>📎 本册最后附带完整《双面一页纸》原件（第 9–10 页）</strong>
      先花 30 分钟把第 2–8 页的图看懂，再把第 9–10 页双面打印出来放手边，照着刷 S 级 15 题即可直接上考场！
    </div>
    <span class="pill green" style="font-size:8.5pt;padding:1.2mm 2.8mm">全书 10 页 · 图文 + 考场纸</span>
  </div>
</section>

<!-- ==================== PAGE 2: 模块 1 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">模块 1 · 零基础起跑</div>
      <h2>什么是随机过程？均值、相关与特征函数</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill">正01</span> <span class="pill">正02</span> <span class="pill">正03</span></div>
  </div>

  <div class="intuition">
    <b>高中生一句话听懂：</b>普通函数 $f(t)=\cos t$ 是画死的一条线；<b>随机过程</b> $X(t)=A\cos t$ 就是“把系数换成抽签决定的随机变量 $A$”的一捆曲线。<b>把时间 $t$ 钉死，竖切一刀，它就变回高中最普通的随机变量！</b>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 1：确定函数 vs 随机过程（竖切一刀 = 高中随机变量）</div><span class="cap-sub">理解“一条路径”与“一个时刻”</span></div>
    <svg viewBox="0 0 760 195" xmlns="http://www.w3.org/2000/svg">
      <!-- Left panel -->
      <rect x="8" y="8" width="290" height="178" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="153" y="28" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">高中确定函数：y = cos(t)</text>
      <line x1="34" y1="108" x2="278" y2="108" stroke="#64748b" stroke-width="1.2"/>
      <line x1="56" y1="44" x2="56" y2="170" stroke="#64748b" stroke-width="1.2"/>
      <path d="M56,66 C95,66 105,150 144,150 C183,150 193,66 232,66 C250,66 262,88 272,108" fill="none" stroke="#2563eb" stroke-width="2.5"/>
      <text x="153" y="176" text-anchor="middle" font-size="9.5" fill="#475569">每次画出来都是同一条曲线</text>

      <!-- Arrow -->
      <text x="328" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#b42318">加上抽签</text>
      <line x1="305" y1="106" x2="352" y2="106" stroke="#b42318" stroke-width="2.2" marker-end="url(#arr)"/>

      <!-- Right panel -->
      <rect x="360" y="8" width="392" height="178" rx="8" fill="#fffdf7" stroke="#f59e0b"/>
      <text x="556" y="28" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">随机过程：X(t) = A·cos(t)（A 抽签取 2, 1, -1）</text>
      <line x1="384" y1="108" x2="730" y2="108" stroke="#64748b" stroke-width="1.2"/>
      <line x1="406" y1="42" x2="406" y2="170" stroke="#64748b" stroke-width="1.2"/>
      <!-- 3 sample paths -->
      <path d="M406,48 C455,48 470,168 520,168 C570,168 585,48 635,48 C665,48 688,82 710,108" fill="none" stroke="#dc2626" stroke-width="2.2"/>
      <path d="M406,78 C455,78 470,138 520,138 C570,138 585,78 635,78 C665,78 688,95 710,108" fill="none" stroke="#2563eb" stroke-width="2.2"/>
      <path d="M406,138 C455,138 470,78 520,78 C570,78 585,138 635,138 C665,138 688,121 710,108" fill="none" stroke="#059669" stroke-width="2.2"/>
      <text x="436" y="45" font-size="9" fill="#dc2626" font-weight="700">A=2</text>
      <text x="436" y="75" font-size="9" fill="#2563eb" font-weight="700">A=1</text>
      <text x="436" y="152" font-size="9" fill="#059669" font-weight="700">A=-1</text>
      <!-- Vertical slice at t0 -->
      <line x1="635" y1="36" x2="635" y2="168" stroke="#b42318" stroke-width="1.8" stroke-dasharray="5,4"/>
      <circle cx="635" cy="48" r="4.5" fill="#dc2626"/>
      <circle cx="635" cy="78" r="4.5" fill="#2563eb"/>
      <circle cx="635" cy="138" r="4.5" fill="#059669"/>
      <rect x="646" y="44" width="98" height="46" rx="5" fill="#fef2f2" stroke="#fca5a5"/>
      <text x="695" y="61" text-anchor="middle" font-size="9.2" font-weight="700" fill="#991b1b">钉死时刻 t₀</text>
      <text x="695" y="75" text-anchor="middle" font-size="8.6" fill="#7f1d1d">竖切得 3 个数</text>
      <text x="695" y="86" text-anchor="middle" font-size="8.6" fill="#7f1d1d">= 高中随机变量！</text>
    </svg>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 2：特征函数 $\varphi_X(u)=E[e^{iuX}]$ —— 随机变量的“唯一指纹照相机”</div><span class="cap-sub">为什么课本老爱考它？</span></div>
    <svg viewBox="0 0 760 118" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="16" width="175" height="84" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5"/>
      <text x="97" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">① 一一对应（唯一指纹）</text>
      <text x="97" y="58" text-anchor="middle" font-size="9.5" fill="#334155">哪怕退化写不出密度</text>
      <text x="97" y="74" text-anchor="middle" font-size="9.5" fill="#334155">特征函数 φ(u) 永远存在！</text>
      <text x="97" y="90" text-anchor="middle" font-size="9" fill="#1d4ed8">指纹一样 ⇔ 分布一样</text>

      <rect x="200" y="16" width="235" height="84" rx="8" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
      <text x="317" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">② 独立相加 → 指纹直接相乘！</text>
      <text x="317" y="59" text-anchor="middle" font-size="10.5" font-weight="700" fill="#047857">X ⊥ Y ⇒ φ_{X+Y}(u) = φ_X(u) · φ_Y(u)</text>
      <text x="317" y="77" text-anchor="middle" font-size="9.3" fill="#334155">不用算复杂卷积积分，指数一加就完事</text>
      <text x="317" y="92" text-anchor="middle" font-size="9" fill="#065f46">例：独立正态和仍是正态、独立泊松和仍是泊松</text>

      <rect x="450" y="16" width="300" height="84" rx="8" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5"/>
      <text x="600" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#9a3412">③ 考场正态万能指纹（直接抄正02）</text>
      <text x="600" y="59" text-anchor="middle" font-size="10.2" font-weight="700" fill="#c2410c">一维 N(m, σ²)：exp( ium − ½σ²u² )</text>
      <text x="600" y="77" text-anchor="middle" font-size="10.2" font-weight="700" fill="#c2410c">多维 N(m, C)：exp( iuᵀm − ½uᵀCu )</text>
      <text x="600" y="92" text-anchor="middle" font-size="9" fill="#7c2d12">看矩阵行列式 |C|=0 时无普通密度，但指纹照常写！</text>
    </svg>
  </div>

  <div class="two-col">
    <div class="box">
      <h3>照【正03】做数字特征的铁律</h3>
      <ul>
        <li><b>把时间 $s,t$ 当已知常数</b>，直接提到期望 $E[\cdot]$ 外面！</li>
        <li><b>线性公式</b>：$E[a\xi+b\eta]=aE[\xi]+bE[\eta]$。</li>
        <li><b>协方差矩阵秒算法</b>（习题一 5）：若 $X_t=\xi+\eta t$，则 $C_X(s,t)=[1,s]\,C\,[1,t]^T=C_{11}+C_{12}(s+t)+C_{22}st$。</li>
        <li><b>差分四项展开</b>（习题一 10）：$Y_t=X_{t+a}-X_t$ 时，直接乘开 $(X_{s+a}-X_s)(X_{t+a}-X_t)$ 得 $+,-,-,+$ 四项。</li>
      </ul>
    </div>
    <div class="box">
      <h3>单时刻密度怎么求？（2024/2025 填空 2）</h3>
      <ul>
        <li>固定 $t$，把 $X_t=a(t)\xi$ 看成高中线性缩放 $Y=a\xi$。</li>
        <li>若 $a(t)\neq 0$：套缩放公式 $f_Y(y)=\frac{1}{|a|}f_\xi(y/a)$（若 $\xi\sim N(0,1)$ 则直接 $Y\sim N(0,a^2)$）。</li>
        <li><b>一定要查 $a(t)=0$！</b>此时 $X_t\equiv 0$ 是常数（退化分布），<b>没有普通概率密度</b>，分布函数在 $0$ 处跳到 $1$！</li>
      </ul>
    </div>
  </div>

  <div class="demo">
    <div class="demo-title">手把手示范（习题一第 3 题 / 对应 2024 &amp; 2025 填空 2）：设 $X_t=\xi\cos\beta t$，$\xi\sim N(0,1)$，求一维密度和协方差</div>
    <ol>
      <li><b>翻到【正03】</b>：固定时刻 $t$，系数 $a=\cos\beta t$ 是常数。分两种情况：① 若 $\cos\beta t\neq 0$，则 $X_t\sim N(0,\cos^2\beta t)$，直接抄正态密度 $f_t(x)=\frac{1}{\sqrt{2\pi}|\cos\beta t|}\exp\!\left(-\frac{x^2}{2\cos^2\beta t}\right)$；② 若 $\cos\beta t=0$（即 $t=\frac{(2k+1)\pi}{2\beta}$），$X_t\equiv 0$ 退化，无普通密度。</li>
      <li><b>算协方差</b>：把 $\cos\beta s,\cos\beta t$ 提到外面：$C_X(s,t)=D(\xi)\cos\beta s\cos\beta t=1\cdot\cos\beta s\cos\beta t$。完事！</li>
    </ol>
  </div>
</section>

<!-- ==================== PAGE 3: 模块 2 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">模块 2 · 送分神技</div>
      <h2>维纳过程 $W(t)$ = 会抖动的随机折线</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill">正04</span> <span class="pill">正05</span></div>
  </div>

  <div class="intuition">
    <b>高中生一句话听懂：</b>维纳过程 $W(t)$ 就像从 $0$ 元起步的随机股价折线，每走一段路的涨跌都服从正态分布，且<b>不重叠的两段时间涨跌互不干涉</b>。算协方差的唯一绝招就是——<b>画数轴，数两段区间重叠了多长，再乘以 $\sigma^2$！</b>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 3：维纳过程路径与“方差喇叭口”（时间越长，抖动范围按 $\pm\sqrt{\sigma^2 t}$ 扩大）</div><span class="cap-sub">均值永远是 0，方差 = $\sigma^2 t$</span></div>
    <svg viewBox="0 0 760 165" xmlns="http://www.w3.org/2000/svg">
      <line x1="50" y1="88" x2="725" y2="88" stroke="#64748b" stroke-width="1.3"/>
      <line x1="50" y1="18" x2="50" y2="152" stroke="#64748b" stroke-width="1.3"/>
      <!-- Envelope +/- sqrt(t) -->
      <path d="M50,88 Q180,35 710,20 L710,152 Q180,140 50,88 Z" fill="#eff6ff" opacity=".8"/>
      <path d="M50,88 Q180,35 710,20" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="5,4"/>
      <path d="M50,88 Q180,140 710,152" fill="none" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="5,4"/>
      <!-- Jagged Brownian path -->
      <polyline points="50,88 72,78 92,94 115,69 138,76 162,56 185,72 212,61 238,83 265,68 292,50 318,64 345,44 374,62 402,52 430,78 458,64 490,42 522,55 554,36 588,58 620,46 655,66 690,40" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>
      <circle cx="50" cy="88" r="4.5" fill="#b42318"/>
      <text x="64" y="104" font-size="9.5" font-weight="700" fill="#b42318">W(0) = 0</text>
      <!-- Highlight two disjoint intervals -->
      <rect x="138" y="82" width="100" height="12" fill="#bbf7d0" opacity=".85"/>
      <rect x="374" y="82" width="116" height="12" fill="#fde68a" opacity=".85"/>
      <text x="188" y="112" text-anchor="middle" font-size="9.2" font-weight="700" fill="#166534">区间① 涨跌 Δ₁</text>
      <text x="432" y="112" text-anchor="middle" font-size="9.2" font-weight="700" fill="#92400e">区间② 涨跌 Δ₂</text>
      <text x="310" y="133" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">两段不重叠 ⇒ Δ₁ 与 Δ₂ 相互独立（协方差 = 0）！</text>
      <text x="625" y="16" font-size="9" fill="#2563eb" font-weight="700">+√(σ²t)</text>
      <text x="625" y="159" font-size="9" fill="#2563eb" font-weight="700">-√(σ²t)</text>
    </svg>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 4：数轴重叠法 &amp; 移时(2.10) vs 滑窗(2.11) 一眼分清</div><span class="cap-sub">2024/2025 选填最高频考点！</span></div>
    <svg viewBox="0 0 760 225" xmlns="http://www.w3.org/2000/svg">
      <!-- Top: Overlap example -->
      <rect x="8" y="6" width="744" height="94" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="22" y="25" font-size="10.5" font-weight="700" fill="#10203a">① 万能重叠法则：Cov( W(3)-W(1),  W(4)-W(2) )，已知 σ² = 4（习题二 第 9 题）</text>
      <line x1="56" y1="64" x2="430" y2="64" stroke="#475569" stroke-width="1.5"/>
      <g font-size="9.5" fill="#334155" text-anchor="middle">
        <line x1="80" y1="59" x2="80" y2="69" stroke="#475569"/><text x="80" y="82">0</text>
        <line x1="155" y1="59" x2="155" y2="69" stroke="#475569"/><text x="155" y="82">1</text>
        <line x1="230" y1="59" x2="230" y2="69" stroke="#475569"/><text x="230" y="82">2</text>
        <line x1="305" y1="59" x2="305" y2="69" stroke="#475569"/><text x="305" y="82">3</text>
        <line x1="380" y1="59" x2="380" y2="69" stroke="#475569"/><text x="380" y="82">4</text>
      </g>
      <!-- Interval [1,3] -->
      <rect x="155" y="42" width="150" height="10" rx="3" fill="#3b82f6" opacity=".8"/>
      <text x="192" y="39" font-size="8.8" fill="#1d4ed8" font-weight="700">X：[1, 3]</text>
      <!-- Interval [2,4] -->
      <rect x="230" y="54" width="150" height="10" rx="3" fill="#f97316" opacity=".8"/>
      <text x="342" y="51" font-size="8.8" fill="#c2410c" font-weight="700">Y：[2, 4]</text>
      <!-- Shaded overlap [2,3] -->
      <rect x="230" y="38" width="75" height="32" fill="#dc2626" opacity=".22" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3,2"/>
      <text x="267" y="93" text-anchor="middle" font-size="9" font-weight="700" fill="#b42318">重叠 [2, 3] 长度 = 1</text>
      <!-- Result box -->
      <rect x="458" y="34" width="278" height="54" rx="7" fill="#fef2f2" stroke="#fca5a5"/>
      <text x="597" y="55" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">Cov(X, Y) = σ² × 重叠长度 = 4 × 1 = 4</text>
      <text x="597" y="75" text-anchor="middle" font-size="9.2" fill="#7f1d1d">特例：Cov(W(s), W(t)) = σ²·|[0,s]∩[0,t]| = σ²·min(s,t)</text>

      <!-- Bottom Left: 2.10 Shift -->
      <rect x="8" y="110" width="362" height="108" rx="8" fill="#fff5f5" stroke="#fca5a5"/>
      <text x="20" y="130" font-size="10.2" font-weight="700" fill="#991b1b">② 固定左端（2.10）：X(t) = W(t+a) − W(a)</text>
      <line x1="28" y1="168" x2="345" y2="168" stroke="#64748b" stroke-width="1.2"/>
      <circle cx="88" cy="168" r="4" fill="#b42318"/>
      <text x="88" y="184" text-anchor="middle" font-size="9" fill="#b42318" font-weight="700">a（钉死！）</text>
      <rect x="88" y="148" width="110" height="8" rx="2" fill="#ef4444" opacity=".75"/>
      <rect x="88" y="158" width="185" height="8" rx="2" fill="#b91c1c" opacity=".55"/>
      <text x="202" y="145" font-size="8.5" fill="#991b1b">s+a</text>
      <text x="275" y="156" font-size="8.5" fill="#7f1d1d">t+a</text>
      <text x="188" y="206" text-anchor="middle" font-size="9.2" font-weight="700" fill="#991b1b">区间越拉越长 ⇒ Cov = σ²min(s,t)（还是维纳，非平稳！）</text>

      <!-- Bottom Right: 2.11 Sliding window -->
      <rect x="382" y="110" width="370" height="108" rx="8" fill="#f0fdf4" stroke="#86efac"/>
      <text x="394" y="130" font-size="10.2" font-weight="700" fill="#166534">③ 滑动窗口（2.11）：Y(t) = W(t+a) − W(t)</text>
      <line x1="400" y1="168" x2="600" y2="168" stroke="#64748b" stroke-width="1.2"/>
      <rect x="424" y="148" width="88" height="8" rx="2" fill="#16a34a" opacity=".8"/>
      <rect x="466" y="158" width="88" height="8" rx="2" fill="#0d9488" opacity=".8"/>
      <text x="468" y="145" text-anchor="middle" font-size="8.5" fill="#166534">[s, s+a] 宽 a</text>
      <text x="510" y="182" text-anchor="middle" font-size="8.5" fill="#0f766e">[t, t+a] 宽 a</text>
      <!-- Mini triangle curve -->
      <line x1="615" y1="176" x2="736" y2="176" stroke="#64748b" stroke-width="1"/>
      <line x1="675" y1="138" x2="675" y2="180" stroke="#64748b" stroke-width="1"/>
      <polyline points="625,176 645,176 675,142 705,176 725,176" fill="none" stroke="#15803d" stroke-width="2.2"/>
      <text x="675" y="191" text-anchor="middle" font-size="8" fill="#166534">三角形 R(τ)</text>
      <text x="567" y="206" text-anchor="middle" font-size="9.2" font-weight="700" fill="#166534">只看差值 ⇒ Cov = σ²max(0, a−|t−s|)（宽且严平稳！）</text>
    </svg>
  </div>

  <div class="demo">
    <div class="demo-title">手把手示范（习题二 第 8 题 / 对应 2024 填空 1）：$\sigma^2=4$ 的维纳过程，$X=W(2),\,Y=W(3)$，求协方差阵与二维密度</div>
    <ol>
      <li><b>翻【正04】先圈出 $\sigma^2=4$！</b>$D(X)=4\times 2=8$，$D(Y)=4\times 3=12$，$\mathrm{Cov}(X,Y)=4\min(2,3)=8$，于是 $C=\begin{bmatrix}8&amp;8\\8&amp;12\end{bmatrix}$。</li>
      <li><b>求二维密度别硬算逆矩阵，直接用独立增量连乘！</b>$X=W(2)\sim N(0,8)$ 与 $Y-X=W(3)-W(2)\sim N(0,4)$ 独立，立刻写出：
      $f(x,y)=f_{N(0,8)}(x)\cdot f_{N(0,4)}(y-x)=\frac{1}{2\pi\sqrt{8\cdot 4}}\exp\!\left(-\frac{x^2}{16}-\frac{(y-x)^2}{8}\right)$！</li>
    </ol>
  </div>
  <div class="warn"><b>⚠️ 2024 真题勘误提醒：</b>2024 填空 1 题干给了 $\sigma^2=4$，网传旧答案误按 $\sigma^2=1$ 算！考场只要看清题干给的 $\sigma^2$ 并圈出来，绝不丢这 4 分。</div>
</section>

<!-- ==================== PAGE 4: 模块 3 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">模块 3 · 计数与二项</div>
      <h2>泊松过程 $N(t)$ = 门口数顾客的阶梯曲线</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill">正06</span> <span class="pill">正07</span> <span class="pill">正08</span></div>
  </div>

  <div class="intuition">
    <b>高中生一句话听懂：</b>平均每分钟来 $\lambda$ 个顾客，$N(t)$ 就是到第 $t$ 分钟为止一共进了多少人——每来 1 个人，曲线往上跳 1 格！它永远只考 4 个开关：<b>前看用泊松、回看用二项、独立合并相加、等待与计数互换</b>。
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 5：泊松过程阶梯图 $N(t)$ 与等待时间 $S_n$ 的等价关系</div><span class="cap-sub">2025 填空 3 核心图解</span></div>
    <svg viewBox="0 0 760 165" xmlns="http://www.w3.org/2000/svg">
      <line x1="56" y1="130" x2="725" y2="130" stroke="#475569" stroke-width="1.5"/>
      <line x1="56" y1="18" x2="56" y2="130" stroke="#475569" stroke-width="1.5"/>
      <!-- Y ticks -->
      <g font-size="9.5" fill="#475569" text-anchor="end">
        <text x="48" y="133">0</text><text x="48" y="106">1</text><text x="48" y="79">2</text><text x="48" y="52">3</text>
      </g>
      <!-- Step function -->
      <line x1="56" y1="130" x2="175" y2="130" stroke="#2563eb" stroke-width="2.6"/>
      <line x1="175" y1="103" x2="310" y2="103" stroke="#2563eb" stroke-width="2.6"/>
      <line x1="310" y1="76" x2="460" y2="76" stroke="#2563eb" stroke-width="2.6"/>
      <line x1="460" y1="49" x2="660" y2="49" stroke="#2563eb" stroke-width="2.6"/>
      <!-- Dashed vertical jumps -->
      <line x1="175" y1="130" x2="175" y2="103" stroke="#93c5fd" stroke-width="1.4" stroke-dasharray="3,2"/>
      <line x1="310" y1="130" x2="310" y2="76" stroke="#93c5fd" stroke-width="1.4" stroke-dasharray="3,2"/>
      <line x1="460" y1="130" x2="460" y2="49" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,2"/>
      <circle cx="175" cy="103" r="4" fill="#2563eb"/><circle cx="310" cy="76" r="4" fill="#2563eb"/><circle cx="460" cy="49" r="4.5" fill="#dc2626"/>
      <!-- Labels S1, S2, S3, t -->
      <text x="175" y="146" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e40af">S₁</text>
      <text x="310" y="146" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e40af">S₂</text>
      <text x="460" y="146" text-anchor="middle" font-size="9.5" font-weight="700" fill="#dc2626">S₃（第3人到）</text>
      <line x1="560" y1="22" x2="560" y2="136" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>
      <text x="560" y="150" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">时刻 t</text>
      <!-- Interarrival braces -->
      <text x="115" y="122" text-anchor="middle" font-size="8.8" fill="#64748b">间隔 T₁ ~ Exp(λ)</text>
      <text x="242" y="122" text-anchor="middle" font-size="8.8" fill="#64748b">T₂ ~ Exp(λ)</text>
      <text x="385" y="122" text-anchor="middle" font-size="8.8" fill="#64748b">T₃ ~ Exp(λ)</text>
      <!-- Callout -->
      <rect x="578" y="24" width="166" height="58" rx="6" fill="#ecfdf5" stroke="#6ee7b7"/>
      <text x="661" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">黄金等价式（正07）</text>
      <text x="661" y="59" text-anchor="middle" font-size="10.2" font-weight="700" fill="#b42318">Sₙ ≤ t  ⇔  N(t) ≥ n</text>
      <text x="661" y="74" text-anchor="middle" font-size="8.4" fill="#047857">第3人在t前到 ⇔ t前至少到3人</text>
    </svg>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 6：泊松“前看 vs 回看”与“合并 / 稀疏 / 相减”一眼分辨</div><span class="cap-sub">2024 计算 3 + 2025 选择 5 全覆盖</span></div>
    <svg viewBox="0 0 760 198" xmlns="http://www.w3.org/2000/svg">
      <!-- Left: Forward vs Backward -->
      <rect x="8" y="6" width="388" height="186" rx="8" fill="#f8fbff" stroke="#bfdbfe"/>
      <text x="202" y="26" text-anchor="middle" font-size="10.8" font-weight="700" fill="#1e3a8a">① 条件概率两大方向：别搞反！</text>

      <!-- Forward -->
      <text x="22" y="49" font-size="9.2" font-weight="700" fill="#047857">A. 顺着往前看：已知小区间 [0, s]，问大区间 [0, t]</text>
      <line x1="30" y1="68" x2="365" y2="68" stroke="#64748b" stroke-width="1.4"/>
      <rect x="30" y="60" width="145" height="16" rx="3" fill="#dbeafe" stroke="#3b82f6"/>
      <rect x="175" y="60" width="175" height="16" rx="3" fill="#bbf7d0" stroke="#16a34a"/>
      <text x="102" y="72" text-anchor="middle" font-size="8.5" fill="#1e40af">已知 N(s) = i</text>
      <text x="262" y="72" text-anchor="middle" font-size="8.5" font-weight="700" fill="#166534">独立增量 ~ P(λ(t-s))</text>
      <text x="202" y="92" text-anchor="middle" font-size="8.8" fill="#065f46">⇒ 化为 P(N(t)−N(s) = j−i)，用泊松公式！(j &lt; i 时为 0)</text>

      <!-- Backward -->
      <text x="22" y="116" font-size="9.2" font-weight="700" fill="#b42318">B. 倒着往回看：已知大区间 [0, t] 共 n 人，问子区间 [0, s]</text>
      <line x1="30" y1="138" x2="365" y2="138" stroke="#64748b" stroke-width="1.4"/>
      <rect x="30" y="128" width="215" height="20" rx="3" fill="#fee2e2" stroke="#dc2626"/>
      <rect x="245" y="128" width="105" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/>
      <!-- 5 balls dropped randomly -->
      <circle cx="72" cy="138" r="5" fill="#dc2626"/><circle cx="135" cy="138" r="5" fill="#dc2626"/><circle cx="195" cy="138" r="5" fill="#dc2626"/>
      <circle cx="278" cy="138" r="5" fill="#64748b"/><circle cx="322" cy="138" r="5" fill="#64748b"/>
      <text x="137" y="164" text-anchor="middle" font-size="8.6" font-weight="700" fill="#991b1b">落进 [0, s] 的概率 p = s / t</text>
      <text x="202" y="182" text-anchor="middle" font-size="9.2" font-weight="700" fill="#b42318">⇒ 直接套高中二项分布 B(n, s/t)！与 λ 无关！</text>

      <!-- Right: Merge / Split / Subtract -->
      <rect x="408" y="6" width="344" height="186" rx="8" fill="#fffdf7" stroke="#fcd34d"/>
      <text x="580" y="26" text-anchor="middle" font-size="10.8" font-weight="700" fill="#92400e">② 叠加、稀疏与相减（正08）</text>

      <rect x="422" y="38" width="316" height="42" rx="6" fill="#ecfdf5" stroke="#6ee7b7"/>
      <text x="434" y="55" font-size="9.5" font-weight="700" fill="#065f46">✓ 独立合并：N₁(λ₁) + N₂(λ₂) ~ PP(λ₁ + λ₂)</text>
      <text x="434" y="72" font-size="8.5" fill="#047857">已知总数 n 时，N₂ 服从二项分布 B(n, λ₂/(λ₁+λ₂))</text>

      <rect x="422" y="88" width="316" height="42" rx="6" fill="#eff6ff" stroke="#93c5fd"/>
      <text x="434" y="105" font-size="9.5" font-weight="700" fill="#1e40af">✓ 独立稀疏（抽检）：以概率 p 保留 → PP(λp)</text>
      <text x="434" y="122" font-size="8.5" fill="#1d4ed8">留下的 PP(λp) 与丢弃的 PP(λ(1−p)) 居然相互独立！</text>

      <rect x="422" y="138" width="316" height="44" rx="6" fill="#fef2f2" stroke="#fca5a5"/>
      <text x="434" y="156" font-size="9.5" font-weight="700" fill="#b42318">✗ 相减 N₁ − N₂ 绝不是泊松过程！</text>
      <text x="434" y="173" font-size="8.5" fill="#991b1b">一票否决：可取负值且不单调；另外不独立相加也不是！</text>
    </svg>
  </div>

  <div class="demo">
    <div class="demo-title">手把手示范（习题二 第 13 题 / 对应 2024 计算 3）：寻呼台速率 $\lambda=2$ 次/分，求 (1) 2 分钟收 3 次概率；(2) 已知 $[0,3]$ 收 5 次，求 $[0,2]$ 收 3 次概率</div>
    <ol>
      <li><b>(1) 翻【正06】</b>：$\lambda t=2\times 2=4$，直接套 $P(N(2)=3)=\frac{4^3 e^{-4}}{3!}=\frac{32}{3}e^{-4}$。</li>
      <li><b>(2) 翻【正07】识别“大区间已知推小区间 = 回看”</b>：把 5 次呼叫扔进 $[0,3]$，落进 $[0,2]$ 的概率 $p=2/3$，套二项分布 $B(5,2/3)$ 得 $C_5^3(2/3)^3(1/3)^2=80/243$！（不用算 $\lambda$！）</li>
    </ol>
  </div>
  <div class="warn"><b>⚠️ 泊松自相关易错：</b>泊松过程均值是 $\lambda t\neq 0$！所以算相关函数 $E[N(s)N(t)]=\lambda\min(s,t)+\lambda^2 st$，千万别漏加后面的 $\lambda^2 st$！</div>
</section>

<!-- ==================== PAGE 5: 模块 4 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">模块 4 · 看图秒判</div>
      <h2>均方微积分 = 看 $R(\tau)$ 在 0 点有没有“尖角”</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill">反09</span> <span class="pill">反10</span></div>
  </div>

  <div class="intuition">
    <b>高中生一句话听懂：</b>做均方连续、均方可积、均方可导题，<b>根本不用写抽象极限证明</b>！直接看相关函数 $R(\tau)$ 在原点 $\tau=0$ 处的图像：<b>不断开 = 连续且可积；圆滑没尖角 = 可导；一旦带绝对值 $|\tau|$ 长成倒“V”尖角 = 一定不可导！</b>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 7：三种 $R(\tau)$ 图像在 $\tau=0$ 处的终极对照</div><span class="cap-sub">2020/2022/2024/2025 均方题一秒出答案</span></div>
    <svg viewBox="0 0 760 178" xmlns="http://www.w3.org/2000/svg">
      <!-- Curve 1: Sharp cusp -->
      <rect x="8" y="8" width="238" height="162" rx="8" fill="#fff5f5" stroke="#fca5a5"/>
      <text x="127" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b42318">① 尖角型：R(τ) = e^(−α|τ|)</text>
      <line x1="28" y1="115" x2="226" y2="115" stroke="#64748b" stroke-width="1.2"/>
      <line x1="127" y1="40" x2="127" y2="122" stroke="#64748b" stroke-width="1.2"/>
      <path d="M36,111 Q96,106 127,48 Q158,106 218,111" fill="none" stroke="#dc2626" stroke-width="2.5"/>
      <circle cx="127" cy="48" r="10" fill="none" stroke="#b42318" stroke-width="1.8" stroke-dasharray="3,2"/>
      <text x="178" y="54" font-size="8.6" font-weight="700" fill="#b42318">尖角！(不可导)</text>
      <text x="127" y="138" text-anchor="middle" font-size="9.5" font-weight="700" fill="#166534">连续 ✓  ·  可积 ✓</text>
      <text x="127" y="156" text-anchor="middle" font-size="9.8" font-weight="700" fill="#b42318">不可导 ✗（R'(0⁺) ≠ R'(0⁻)）</text>

      <!-- Curve 2: Smooth bell -->
      <rect x="261" y="8" width="238" height="162" rx="8" fill="#f0fdf4" stroke="#86efac"/>
      <text x="380" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166534">② 圆滑型：e^(−τ²) / 1/(a²+τ²)</text>
      <line x1="281" y1="115" x2="479" y2="115" stroke="#64748b" stroke-width="1.2"/>
      <line x1="380" y1="40" x2="380" y2="122" stroke="#64748b" stroke-width="1.2"/>
      <path d="M289,113 C325,113 345,48 380,48 C415,48 435,113 471,113" fill="none" stroke="#16a34a" stroke-width="2.5"/>
      <line x1="348" y1="48" x2="412" y2="48" stroke="#047857" stroke-width="1.8"/>
      <text x="435" y="52" font-size="8.6" font-weight="700" fill="#047857">圆滑切线</text>
      <text x="380" y="138" text-anchor="middle" font-size="9.5" font-weight="700" fill="#166534">连续 ✓  ·  可积 ✓  ·  可导 ✓</text>
      <text x="380" y="156" text-anchor="middle" font-size="8.8" fill="#065f46">R''(0) 有限存在且必为负！</text>

      <!-- Curve 3: Discontinuous -->
      <rect x="514" y="8" width="238" height="162" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="633" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">③ 断开型：在 τ=0 有跳跃</text>
      <line x1="534" y1="115" x2="732" y2="115" stroke="#64748b" stroke-width="1.2"/>
      <line x1="633" y1="40" x2="633" y2="122" stroke="#64748b" stroke-width="1.2"/>
      <path d="M542,102 Q588,92 630,84" fill="none" stroke="#64748b" stroke-width="2.3"/>
      <path d="M636,84 Q678,92 724,102" fill="none" stroke="#64748b" stroke-width="2.3"/>
      <circle cx="633" cy="84" r="4" fill="#fff" stroke="#64748b" stroke-width="2"/>
      <circle cx="633" cy="50" r="4.5" fill="#dc2626"/>
      <text x="680" y="54" font-size="8.6" font-weight="700" fill="#b42318">0 点跳起！</text>
      <text x="633" y="138" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b42318">不连续 ✗  ·  不可导 ✗</text>
      <text x="633" y="156" text-anchor="middle" font-size="8.8" fill="#475569">例如：纯独立白噪声序列</text>
    </svg>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 8：均方求导与均方积分快捷公式地图（直接照【反10】套用）</div><span class="cap-sub">记住负号、抵消与 $t^3/3$！</span></div>
    <svg viewBox="0 0 760 124" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="356" height="96" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5"/>
      <text x="188" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">均方求导 X'(t)（平稳过程三公式）</text>
      <text x="26" y="56" font-size="9.8" font-weight="700" fill="#b42318">① 导数自相关：R_{X'}(τ) = − R_X''(τ) （一定要带负号！）</text>
      <text x="26" y="76" font-size="9.4" fill="#1e293b">② 互相关：R_{XX'}(τ) = +R_X'(τ)，R_{X'X}(τ) = −R_X'(τ)</text>
      <text x="26" y="96" font-size="9.4" font-weight="700" fill="#047857">③ 神奇抵消：Y=X+X' 时，两互相关相加恒为 0！</text>

      <rect x="392" y="14" width="358" height="96" rx="8" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
      <text x="571" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">均方积分 ∫ X(u)du（两步 + 保高斯）</text>
      <text x="408" y="56" font-size="9.5" fill="#1e293b">① 均值直接交换：E[∫ X(u)du] = ∫ E[X(u)]du</text>
      <text x="408" y="76" font-size="9.5" fill="#1e293b">② 协方差写二重积分；维纳积分方差 = σ²t³ / 3</text>
      <text x="408" y="96" font-size="9.5" font-weight="700" fill="#1d4ed8">③ 高斯过程求导或积分后，永远还是高斯过程！</text>
    </svg>
  </div>

  <div class="two-col">
    <div class="demo" style="margin:0">
      <div class="demo-title">示范 A（习题四 14 / 2024 &amp; 2025 填空 6）</div>
      <p>已知平稳过程 $R_X(\tau)=e^{-\tau^2}$，令 $Y(t)=X(t)+X'(t)$，求 $R_Y(\tau)$：</p>
      <ol>
        <li>$e^{-\tau^2}$ 在 $0$ 点光滑 $\Rightarrow$ 连、积、可导。</li>
        <li>展开四项，中间两互相关正好抵消，只剩 $R_Y(\tau)=R_X(\tau)-R_X''(\tau)$！</li>
        <li>求导 $R_X''(\tau)=(4\tau^2-2)e^{-\tau^2}$，代入得 $R_Y(\tau)=(3-4\tau^2)e^{-\tau^2}$。</li>
      </ol>
    </div>
    <div class="demo" style="margin:0">
      <div class="demo-title">示范 B（习题三 9 / 2024 填空 4）</div>
      <p>标准维纳 $W(t)$ 的积分 $X(t)=\int_0^t W(u)du$，求一维分布：</p>
      <ol>
        <li>维纳是高斯过程 $\Rightarrow$ 均方积分 $X(t)$ <b>仍是高斯过程</b>！</li>
        <li>均值 $m_X(t)=\int_0^t 0\,du=0$。</li>
        <li>方差 $D_X(t)=\int_0^t\int_0^t\min(u,v)\,dudv=\frac{t^3}{3}\Rightarrow X(t)\sim N(0,\frac{t^3}{3})$！</li>
      </ol>
    </div>
  </div>
</section>

<!-- ==================== PAGE 6: 模块 5 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">模块 5 · 计算大题常客</div>
      <h2>平稳与遍历 = “规矩不变”与“私房钱直觉”</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill">反11</span> <span class="pill">反12</span> <span class="pill">反13</span></div>
  </div>

  <div class="intuition">
    <b>高中生一句话听懂：</b><b>宽平稳</b> = 均值固定 + 相关只看时间差 $\tau=t-s$；<b>均值遍历</b> = 盯着<b>一条样本看一辈子</b>的时间平均，能不能准确估出全体的真实均值！
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 9：宽平稳、严平稳与高斯过程的关系三角</div><span class="cap-sub">2022/2024 计算 4 必考逻辑链</span></div>
    <svg viewBox="0 0 760 140" xmlns="http://www.w3.org/2000/svg">
      <!-- Left: Stationary band -->
      <rect x="8" y="8" width="235" height="124" rx="8" fill="#f0fdf4" stroke="#86efac"/>
      <text x="125" y="26" text-anchor="middle" font-size="10.2" font-weight="700" fill="#166534">宽平稳 = 平行等宽轨道</text>
      <line x1="26" y1="50" x2="226" y2="50" stroke="#86efac" stroke-dasharray="4,3"/>
      <line x1="26" y1="74" x2="226" y2="74" stroke="#15803d" stroke-width="1.2" stroke-dasharray="2,2"/>
      <line x1="26" y1="98" x2="226" y2="98" stroke="#86efac" stroke-dasharray="4,3"/>
      <path d="M26,74 Q42,50 58,74 T90,74 T122,74 T154,74 T186,74 T218,74" fill="none" stroke="#16a34a" stroke-width="2.2"/>
      <text x="125" y="120" text-anchor="middle" font-size="8.8" fill="#166534">均值常数 + 相关只依赖 τ = t − s</text>

      <!-- Right: Triangle relationship -->
      <rect x="260" y="8" width="492" height="124" rx="8" fill="#f8fbff" stroke="#bfdbfe"/>
      <text x="506" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e3a8a">严平稳与宽平稳的 3 条铁律（记住就不丢概念分）</text>

      <rect x="278" y="42" width="128" height="36" rx="6" fill="#dbeafe" stroke="#2563eb"/>
      <text x="342" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="#1e40af">严平稳（+二阶矩）</text>

      <line x1="406" y1="54" x2="466" y2="54" stroke="#16a34a" stroke-width="2" marker-end="url(#arr)"/>
      <text x="436" y="49" text-anchor="middle" font-size="8.5" font-weight="700" fill="#166534">一定推</text>
      <line x1="466" y1="68" x2="406" y2="68" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="3,2" marker-end="url(#arr)"/>
      <text x="436" y="81" text-anchor="middle" font-size="8.5" font-weight="700" fill="#dc2626">一般不能</text>

      <rect x="470" y="42" width="96" height="36" rx="6" fill="#fef3c7" stroke="#d97706"/>
      <text x="518" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="#92400e">宽平稳</text>

      <rect x="582" y="38" width="158" height="44" rx="6" fill="#ecfdf5" stroke="#10b981"/>
      <text x="661" y="56" text-anchor="middle" font-size="9.3" font-weight="700" fill="#065f46">★ 联合高斯特权</text>
      <text x="661" y="73" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">宽平稳 ⇔ 严平稳！</text>

      <rect x="278" y="92" width="462" height="28" rx="5" fill="#fef2f2" stroke="#fca5a5"/>
      <text x="509" y="110" text-anchor="middle" font-size="9" font-weight="700" fill="#991b1b">⚠️ 勘误红线（习题四 2）：仅知“分别正态且不相关” ≠ 联合正态！必须补写联合正态或独立条件！</text>
    </svg>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 10：“私房钱”一秒看懂均值遍历性（对比 习题四 17 vs 2025 计算 4）</div><span class="cap-sub">为什么加个随机常数 $+C$ 就不遍历？</span></div>
    <svg viewBox="0 0 760 170" xmlns="http://www.w3.org/2000/svg">
      <!-- Left: Ergodic -->
      <rect x="8" y="8" width="364" height="154" rx="8" fill="#f0fdf4" stroke="#86efac"/>
      <text x="190" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166534">✓ 均值遍历：X(t) = ξ·cos(βt + η)（习题四 17）</text>
      <line x1="28" y1="86" x2="352" y2="86" stroke="#15803d" stroke-width="1.3" stroke-dasharray="4,3"/>
      <path d="M28,86 Q50,52 72,86 T116,86 T160,86 T204,86 T248,86 T292,86 T336,86" fill="none" stroke="#2563eb" stroke-width="2.1"/>
      <path d="M28,86 Q50,114 72,86 T116,86 T160,86 T204,86 T248,86 T292,86 T336,86" fill="none" stroke="#16a34a" stroke-width="1.9" opacity=".82"/>
      <text x="190" y="128" text-anchor="middle" font-size="9" fill="#065f46">每条曲线都在 0 上下对称摇摆，长时间平均 → 0 = 真实均值！</text>
      <text x="190" y="147" text-anchor="middle" font-size="9" font-weight="700" fill="#166534">公式验算：lim (1/T)∫₀ᵀ ½cos(βτ)dτ = lim sin(βT)/(2βT) = 0 ✓</text>

      <!-- Right: Not Ergodic -->
      <rect x="388" y="8" width="364" height="154" rx="8" fill="#fff5f5" stroke="#fca5a5"/>
      <text x="570" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b42318">✗ 不遍历：Y(t) = C + ξ·cos(βt + η)（2025 计算 4）</text>
      <line x1="408" y1="86" x2="732" y2="86" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
      <!-- Person A around +4 -->
      <line x1="408" y1="54" x2="732" y2="54" stroke="#dc2626" stroke-width="1" stroke-dasharray="2,2"/>
      <path d="M408,54 Q430,38 452,54 T496,54 T540,54 T584,54 T628,54 T672,54 T716,54" fill="none" stroke="#dc2626" stroke-width="2.1"/>
      <text x="692" y="44" font-size="8.6" font-weight="700" fill="#b42318">甲(C=+4)</text>
      <!-- Person B around -3 -->
      <line x1="408" y1="112" x2="732" y2="112" stroke="#9333ea" stroke-width="1" stroke-dasharray="2,2"/>
      <path d="M408,112 Q430,98 452,112 T496,112 T540,112 T584,112 T628,112 T672,112 T716,112" fill="none" stroke="#9333ea" stroke-width="2.1"/>
      <text x="692" y="102" font-size="8.6" font-weight="700" fill="#7e22ce">乙(C=-3)</text>
      <text x="570" y="136" text-anchor="middle" font-size="8.8" fill="#991b1b">每人攥着不变的随机私房钱 C，看一人一辈子算不出全班平均！</text>
      <text x="570" y="152" text-anchor="middle" font-size="8.9" font-weight="700" fill="#b42318">公式验算：C_Y(τ) 多出常数 D(C) &gt; 0，平均积分 → D(C) ≠ 0 ✗</text>
    </svg>
  </div>

  <div class="demo">
    <div class="demo-title">大题标准 3 步模板（翻【反12】+【反11】直接抄结构，通吃 2023 计算 5 &amp; 2025 计算 4）</div>
    <ol>
      <li><b>算均值</b>：$\eta\sim U(0,2\pi)$ 时 $E[\cos(\beta t+\eta)]=0$，若无随机常数则 $m_X(t)=0$（常数）。</li>
      <li><b>积化和差算相关</b>：$R_X(s,t)=E[\xi^2]\cdot\frac12 E[\cos\beta(t-s)+\cos(\beta(s+t)+2\eta)]=\frac12 E[\xi^2]\cos\beta(t-s)$，仅依赖 $\tau=t-s \Rightarrow$ <b>宽平稳</b>！</li>
      <li><b>判均值遍历</b>：① 若 $C(\tau)\to 0$ 直接得结论；② 若是余弦则用积分 $\lim_{T\to\infty}\frac1T\int_0^T C(\tau)d\tau=0$ 证遍历；③ 若含非常数随机直流项 $+C$，积分极限 $=D(C)>0 \Rightarrow$ <b>不遍历</b>！</li>
    </ol>
  </div>
  <div class="box" style="padding:2mm 3mm;font-size:8.2pt"><b>顺带一眼记【反13 功率谱】</b>：谱密度 $S(\omega)=\int_{-\infty}^\infty R(\tau)e^{-i\omega\tau}d\tau$（偶函数写 $2\int_0^\infty R(\tau)\cos\omega\tau\,d\tau$），算完验两条：<b>偶函数 + 恒非负 $S(\omega)\ge 0$</b>！</div>
</section>

<!-- ==================== PAGE 7: 模块 6 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">模块 6 · 20 分压轴大题</div>
      <h2>马尔可夫链 = 跳格子游戏与 4 步流水线</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill red">反14</span> <span class="pill red">反15</span></div>
  </div>

  <div class="intuition">
    <b>高中生一句话听懂：</b>马尔可夫链就是在几个编号格子间跳，<b>下一步跳哪只看你现在在哪格</b>。矩阵 $P$ 第 $i$ 行第 $j$ 列 = “从 $i$ 跳到 $j$ 的概率”，<b>每行之和必为 1</b>。压轴大题完全机械化：<b>① 画箭头图 → ② 圈闭类找瞬态 → ③ 数周期 $d$ → ④ 解 $\pi P=\pi$ 判遍历！</b>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 11：2020 &amp; 2025 压轴原题矩阵（习题五 第 24 题）完整有向状态图</div><span class="cap-sub">画完这张图，20 分直接到手！</span></div>
    <svg viewBox="0 0 760 185" xmlns="http://www.w3.org/2000/svg">
      <!-- Matrix on left -->
      <rect x="10" y="14" width="192" height="156" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="106" y="34" text-anchor="middle" font-size="10" font-weight="700" fill="#10203a">2025 压轴原矩阵 P</text>
      <text x="106" y="64" text-anchor="middle" font-size="11" font-family="Consolas,monospace" fill="#1e293b">1/3  2/3   0    0</text>
      <text x="106" y="88" text-anchor="middle" font-size="11" font-family="Consolas,monospace" fill="#1e293b">1/2   0   1/2   0</text>
      <text x="106" y="112" text-anchor="middle" font-size="11" font-family="Consolas,monospace" fill="#1e293b"> 0    0   3/4  1/4</text>
      <text x="106" y="136" text-anchor="middle" font-size="11" font-family="Consolas,monospace" fill="#15803d" font-weight="700"> 0    0    0    1</text>
      <text x="106" y="159" text-anchor="middle" font-size="8.6" fill="#64748b">每行和 = 1；第 4 行是吸收态！</text>

      <!-- Arrow to graph -->
      <line x1="205" y1="92" x2="232" y2="92" stroke="#1e3a5f" stroke-width="2" marker-end="url(#arr)"/>

      <!-- Dashed orange box for transient N={1,2,3} -->
      <rect x="242" y="14" width="352" height="156" rx="12" fill="#fff7ed" stroke="#f97316" stroke-width="1.8" stroke-dasharray="6,4"/>
      <text x="418" y="34" text-anchor="middle" font-size="10.2" font-weight="700" fill="#c2410c">过客区 · 瞬态（非常返） N = { 1, 2, 3 }</text>
      <text x="418" y="159" text-anchor="middle" font-size="8.8" fill="#9a3412">有路走向 4，但进 4 后永远回不来 ⇒ 全是瞬态！</text>

      <!-- Green box for closed absorbing class C1={4} -->
      <rect x="612" y="14" width="138" height="156" rx="12" fill="#ecfdf5" stroke="#16a34a" stroke-width="2"/>
      <text x="681" y="34" text-anchor="middle" font-size="10.2" font-weight="700" fill="#166534">黑洞闭类 C₁={4}</text>
      <text x="681" y="159" text-anchor="middle" font-size="8.8" fill="#166534">吸收·正常返·d=1</text>

      <!-- Nodes -->
      <circle cx="294" cy="96" r="22" fill="#fff" stroke="#ea580c" stroke-width="2.2"/>
      <text x="294" y="101" text-anchor="middle" font-size="14" font-weight="700" fill="#9a3412">1</text>
      <!-- Self loop on 1 -->
      <path d="M280,78 C264,46 324,46 308,78" fill="none" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="294" y="54" text-anchor="middle" font-size="8.8" fill="#9a3412">1/3</text>

      <circle cx="416" cy="96" r="22" fill="#fff" stroke="#ea580c" stroke-width="2.2"/>
      <text x="416" y="101" text-anchor="middle" font-size="14" font-weight="700" fill="#9a3412">2</text>

      <!-- 1 <-> 2 arrows -->
      <path d="M316,86 Q355,66 394,86" fill="none" stroke="#ea580c" stroke-width="1.7" marker-end="url(#arr)"/>
      <text x="355" y="72" text-anchor="middle" font-size="8.8" fill="#9a3412">2/3</text>
      <path d="M394,106 Q355,126 316,106" fill="none" stroke="#ea580c" stroke-width="1.7" marker-end="url(#arr)"/>
      <text x="355" y="128" text-anchor="middle" font-size="8.8" fill="#9a3412">1/2</text>

      <circle cx="538" cy="96" r="22" fill="#fff" stroke="#ea580c" stroke-width="2.2"/>
      <text x="538" y="101" text-anchor="middle" font-size="14" font-weight="700" fill="#9a3412">3</text>
      <!-- Self loop on 3 -->
      <path d="M524,78 C508,46 568,46 552,78" fill="none" stroke="#ea580c" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="538" y="54" text-anchor="middle" font-size="8.8" fill="#9a3412">3/4</text>

      <!-- 2 -> 3 -->
      <line x1="438" y1="96" x2="512" y2="96" stroke="#ea580c" stroke-width="1.9" marker-end="url(#arr)"/>
      <text x="475" y="88" text-anchor="middle" font-size="8.8" fill="#9a3412">1/2</text>

      <!-- 3 -> 4 (one-way!) -->
      <line x1="560" y1="96" x2="646" y2="96" stroke="#b42318" stroke-width="2.4" marker-end="url(#arr)"/>
      <text x="603" y="84" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b42318" paint-order="stroke" stroke="#fff" stroke-width="4">1/4 (单行!)</text>

      <!-- Node 4 double ring -->
      <circle cx="681" cy="96" r="24" fill="#dcfce7" stroke="#15803d" stroke-width="2.2"/>
      <circle cx="681" cy="96" r="19" fill="none" stroke="#15803d" stroke-width="1.2"/>
      <text x="681" y="101" text-anchor="middle" font-size="14" font-weight="700" fill="#14532d">4</text>
      <path d="M668,74 C654,44 708,44 694,74" fill="none" stroke="#15803d" stroke-width="1.8" marker-end="url(#arr)"/>
      <text x="681" y="52" text-anchor="middle" font-size="9.5" font-weight="700" fill="#15803d">1</text>
    </svg>
  </div>

  <div class="svg-card">
    <div class="svg-cap"><div>图 12：周期反例（习题五 5） vs 不可约遍历链（习题五 15 / 2024 换球原型）</div><span class="cap-sub">一眼懂周期 $d$ 与遍历性</span></div>
    <svg viewBox="0 0 760 116" xmlns="http://www.w3.org/2000/svg">
      <!-- Left: Periodic d=2 -->
      <rect x="8" y="6" width="320" height="104" rx="8" fill="#fff5f5" stroke="#fca5a5"/>
      <text x="168" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#991b1b">✗ 周期 2 链（2023 选择 10 原型）</text>
      <circle cx="106" cy="58" r="17" fill="#fff" stroke="#dc2626" stroke-width="2"/>
      <text x="106" y="63" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">1</text>
      <circle cx="230" cy="58" r="17" fill="#fff" stroke="#dc2626" stroke-width="2"/>
      <text x="230" y="63" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">2</text>
      <path d="M123,50 Q168,32 213,50" fill="none" stroke="#dc2626" stroke-width="1.7" marker-end="url(#arr)"/>
      <text x="168" y="40" text-anchor="middle" font-size="8.6" fill="#991b1b">1</text>
      <path d="M213,66 Q168,84 123,66" fill="none" stroke="#dc2626" stroke-width="1.7" marker-end="url(#arr)"/>
      <text x="168" y="83" text-anchor="middle" font-size="8.6" fill="#991b1b">1</text>
      <text x="168" y="101" text-anchor="middle" font-size="8.8" font-weight="700" fill="#b42318">只能 2,4,6 步返回 ⇒ d=2！有 π=(½,½) 但不遍历</text>

      <!-- Right: Ergodic 3-state ball swap -->
      <rect x="344" y="6" width="408" height="104" rx="8" fill="#f0fdf4" stroke="#86efac"/>
      <text x="548" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#166534">✓ 不可约 + 有自环 = 必遍历（2024 换球原型）</text>
      <circle cx="424" cy="60" r="17" fill="#fff" stroke="#16a34a" stroke-width="2"/>
      <text x="424" y="65" text-anchor="middle" font-size="12" font-weight="700" fill="#14532d">0</text>
      <circle cx="548" cy="60" r="17" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <text x="548" y="65" text-anchor="middle" font-size="12" font-weight="700" fill="#14532d">1</text>
      <circle cx="672" cy="60" r="17" fill="#fff" stroke="#16a34a" stroke-width="2"/>
      <text x="672" y="65" text-anchor="middle" font-size="12" font-weight="700" fill="#14532d">2</text>
      <!-- Self loop on 1 -->
      <path d="M538,44 C526,22 570,22 558,44" fill="none" stroke="#15803d" stroke-width="1.7" marker-end="url(#arr)"/>
      <text x="580" y="37" font-size="8.5" font-weight="700" fill="#15803d">自环 1/2 ⇒ d=1!</text>
      <path d="M441,53 Q486,40 531,53" fill="none" stroke="#16a34a" stroke-width="1.6" marker-end="url(#arr)"/>
      <path d="M531,67 Q486,80 441,67" fill="none" stroke="#16a34a" stroke-width="1.6" marker-end="url(#arr)"/>
      <path d="M565,53 Q610,40 655,53" fill="none" stroke="#16a34a" stroke-width="1.6" marker-end="url(#arr)"/>
      <path d="M655,67 Q610,80 565,67" fill="none" stroke="#16a34a" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="548" y="101" text-anchor="middle" font-size="8.8" font-weight="700" fill="#166534">全图单闭类（无瞬态）+ 有自环(d=1) ⇒ 遍历链！唯一 π=(1/6, 2/3, 1/6)</text>
    </svg>
  </div>

  <div class="two-col">
    <div class="box">
      <h3>两个绝不能算反的矩阵手算规则</h3>
      <ul>
        <li><b>分布推进（左乘！）</b>：已知初始行向量 $\alpha_0$，则 $n$ 步后分布 $\alpha_n=\alpha_0 P^n$（分步算 $\alpha_1=\alpha_0 P,\;\alpha_2=\alpha_1 P$ 更省力）。</li>
        <li><b>求平稳分布（按列列方程！）</b>：$\pi P=\pi$ 的第 $j$ 个方程，是把 $\pi$ 与 $P$ 的<b>第 $j$ 列</b>点乘等于 $\pi_j$，再配 $\sum \pi_i=1$！</li>
        <li><b>条件概率用马氏性截断</b>：$P(X_4=3\mid X_1=1,X_2=1)=p_{13}^{(2)}$（只看最近的 $X_2=1$！）。</li>
      </ul>
    </div>
    <div class="box">
      <h3>2025 压轴满分答题话术（直接照抄！）</h3>
      <ol>
        <li><b>画出状态转移图</b>（如上图 11）。</li>
        <li><b>状态分类</b>：状态 $1,2,3$ 可到达 $4$ 且无法返回，为<b>非常返态（瞬态）</b>；状态 $4$ 为吸收态，$p_{44}=1$，是<b>正常返态、周期 $d(4)=1$、遍历态</b>。</li>
        <li><b>分解与遍历判定</b>：$E=N\cup C_1=\{1,2,3\}\cup\{4\}$；平稳分布 $\pi=(0,0,0,1)$；按课件定义 5.2.6，因存在瞬态，<b>全链非遍历</b>！</li>
      </ol>
    </div>
  </div>
</section>

<!-- ==================== PAGE 8: 6条避坑 + S级15题打卡表 ==================== -->
<section class="pg">
  <div class="mod-head">
    <div>
      <div class="mod-num">考前最后 5 分钟 · 稳分闸门</div>
      <h2>6 条一票否决避坑表 + S 级 15 题打卡表</h2>
    </div>
    <div class="mod-ref">翻一页纸：<span class="pill amber">反16</span></div>
  </div>

  <div class="trap-grid">
    <div class="trap-card">
      <div class="trap-head"><strong>坑 1：独立泊松相减 / 不独立相加</strong><span class="pill red">2023/2025 选择5</span></div>
      <div class="trap-bad">✗ 误区：两个泊松相加是泊松，那相减也是泊松。</div>
      <div class="trap-good">✓ 真相：$N_1-N_2$ 可取负值且不单调，<b>绝不是泊松</b>；且叠加必须要求两者<b>相互独立</b>！</div>
    </div>
    <div class="trap-card">
      <div class="trap-head"><strong>坑 2：维纳移时 vs 滑窗混为一谈</strong><span class="pill red">2024/2025 填空9</span></div>
      <div class="trap-bad">✗ 误区：看见 $W(t+a)-W(a)$ 就以为是平稳滑窗。</div>
      <div class="trap-good">✓ 真相：看左端！左端是常数 $a$ → 仍是维纳（<b>非平稳</b>）；左端是 $t$ → 定宽滑窗（<b>平稳</b>）。</div>
    </div>
    <div class="trap-card">
      <div class="trap-head"><strong>坑 3：边缘正态 + 不相关 = 严平稳？</strong><span class="pill red">2022/2024 计算4</span></div>
      <div class="trap-bad">✗ 误区：$\xi,\eta$ 各自正态且不相关，直接写严平稳。</div>
      <div class="trap-good">✓ 真相：必须有<b>联合正态</b>（或相互独立）才能推高斯过程 $\Rightarrow$ 严平稳（习题四 2 勘误点）。</div>
    </div>
    <div class="trap-card">
      <div class="trap-head"><strong>坑 4：相关函数带绝对值 $|\tau|$ 可导？</strong><span class="pill red">2020/2022/2025</span></div>
      <div class="trap-bad">✗ 误区：把 $e^{-2|\tau|}$ 当普通指数直接求两阶导。</div>
      <div class="trap-good">✓ 真相：$|\tau|$ 在 $0$ 点有尖角，左右导数不等 $\Rightarrow$ <b>均方连续且可积，但不可导</b>！</div>
    </div>
    <div class="trap-card">
      <div class="trap-head"><strong>坑 5：有平稳分布 = 遍历 / 有极限？</strong><span class="pill red">2023 选择10</span></div>
      <div class="trap-bad">✗ 误区：算出唯一 $\pi$ 就认为链一定遍历。</div>
      <div class="trap-good">✓ 真相：反例 $P=\begin{pmatrix}0&amp;1\\1&amp;0\end{pmatrix}$ 有 $\pi=(\frac12,\frac12)$，但周期 $d=2$，$P^n$ 振荡不收敛，<b>不遍历</b>！</div>
    </div>
    <div class="trap-card">
      <div class="trap-head"><strong>坑 6：吸收链 $\lim P^n$ 收敛 = 遍历链？</strong><span class="pill red">2020/2025 压轴</span></div>
      <div class="trap-bad">✗ 误区：2025 压轴每行极限都是 $(0,0,0,1)$，写成遍历链。</div>
      <div class="trap-good">✓ 真相：按本课程 PPT 定义 5.2.6，存在瞬态 $\{1,2,3\}$，<b>全链不是遍历链</b>（只有态 4 是遍历态）！</div>
    </div>
  </div>

  <div class="box" style="margin-bottom:3.6mm">
    <h3>🔥 考前保底冲 75+ · S 级 15 道课后必磕原题/原型打卡表（照着第 9–10 页一页纸手算一遍！）</h3>
    <div class="check-grid">
      <div class="chk"><span><i class="chk-box"></i><b>2.7</b> 标准维纳二维正态</span><span class="pill">正04</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>2.8</b> 参数4维纳（防勘误）</span><span class="pill">正04</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>2.10</b> 移时维纳（非平稳）</span><span class="pill">正05</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>2.11</b> 滑窗维纳（平稳）</span><span class="pill">正05</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>2.13</b> 寻呼台条件二项</span><span class="pill">正07</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>3.2</b> 随机二次多项式均方</span><span class="pill">反09</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>3.7</b> 维纳滑动区间平均</span><span class="pill">反10</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>3.9</b> 积分维纳 $t^3/3$ 分布</span><span class="pill">反10</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>4.2</b> 随机三角宽/严平稳</span><span class="pill">反12</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>4.12</b> 随机电报平均（勘误）</span><span class="pill">正08</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>4.17</b> 高斯振幅波均值遍历</span><span class="pill">反12</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>5.8</b> 四人传球多步回初态</span><span class="pill red">反14</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>5.15</b> 两盒换球建模原型</span><span class="pill red">反14</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>5.23</b> 可约链闭类与瞬态</span><span class="pill red">反15</span></div>
      <div class="chk"><span><i class="chk-box"></i><b>5.24</b> 2025 压轴原题矩阵</span><span class="pill red">反15</span></div>
    </div>
    <p style="margin:0;font-size:7.9pt;color:#475569"><b>配套在线题库与详解：</b><code>https://gengmj.github.io/stochastic-review-site/</code>（进入「一页纸教学」可逐行高亮看公式代入；进入「作业原文与核对」可下载 34 页完整课后题原书合订本）。</p>
  </div>

  <div class="attach-banner">
    <div>
      <strong>👇 下一页（第 9–10 页）即为完整《双面一页纸》原件（A4 版）</strong>
      正面 01–08 格（预备、数字特征、维纳与泊松）+ 反面 09–16 格（均方、平稳遍历、功率谱与马氏链）。<br>
      打印建议：只打印本文件第 9–10 页并选“双面打印（长边翻转）”；若考场要求 <b>ISO B5 规格</b>，请直接打印同目录下的 <code>随机过程_最基本一页纸_双面B5.pdf</code>。
    </div>
    <span class="pill amber" style="font-size:8.5pt;padding:1.2mm 2.8mm">第 9–10 页 · 直接打印</span>
  </div>
</section>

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

function startServer(){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
    if(pathname==='__visual_guide__.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return;}
    const file=path.resolve(root,pathname||'index.html');
    if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
    fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
  });
  return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve({server,url:`http://127.0.0.1:${server.address().port}/`}));});
}

(async()=>{
  const srv=await startServer();
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  try{
    const page=await browser.newPage({viewport:{width:1240,height:1754}});
    await page.goto(srv.url+'__visual_guide__.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.__DONE__===true);
    await page.evaluate(()=>document.fonts.ready);
    const katexErrors=await page.evaluate(()=>[...document.querySelectorAll('.katex-error')].map(e=>e.textContent));
    assert.equal(katexErrors.length,0,'KaTeX errors: '+JSON.stringify(katexErrors));

    const bodyPdf=path.join(verifyDir,'guide-8pages.pdf');
    await page.pdf({
      path:bodyPdf,
      format:'A4',
      printBackground:true,
      displayHeaderFooter:true,
      headerTemplate:'<div></div>',
      footerTemplate:`<div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 10mm;display:flex;justify-content:space-between;font-family:'Microsoft YaHei',sans-serif;">
        <span>随机过程 · 高中生也能看懂的一页纸开卷实战手册（图文版）</span>
        <span>第 <span class="pageNumber"></span> 页 / 正文 8 页（后附双面一页纸 2 页）</span>
      </div>`,
      margin:{top:'9mm',right:'10mm',bottom:'12mm',left:'10mm'},
    });

    // Merge 8-page illustrated guide + 2-page exam-core-a4.pdf (16-block double-sided one-page sheet)
    const sheetPdf=path.join(root,'content','exam-core-a4.pdf');
    const mergeInfo=execFileSync('python',['-c',`
import json
from pypdf import PdfReader, PdfWriter
r1 = PdfReader(r"${bodyPdf}")
r2 = PdfReader(r"${sheetPdf}")
w = PdfWriter()
for p in r1.pages: w.add_page(p)
for p in r2.pages: w.add_page(p)
w.add_metadata({'/Title': '随机过程 高中生也能看懂的一页纸开卷实战手册（图文版 附双面一页纸）'})
for out in [r"${outPdfDist}", r"${outPdfUser}"]:
    with open(out, 'wb') as f: w.write(f)
print(json.dumps({'guidePages': len(r1.pages), 'sheetPages': len(r2.pages), 'totalPages': len(r1.pages)+len(r2.pages)}))
`],{encoding:'utf8'}).trim();

    // Render all pages to PNG for thorough visual inspection!
    execFileSync('pdftoppm',['-png','-r','130',outPdfDist,path.join(verifyDir,'page')]);
    const info=JSON.parse(mergeInfo);
    console.log(JSON.stringify({ok:true,...info,katexErrors:0,bytes:fs.statSync(outPdfDist).size,userPdf:outPdfUser},null,2));
  }finally{
    await browser.close();
    srv.server.close();
  }
})();
