/* 浏览器本地应用：不连接AI、不上传笔记或录音。 */
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const textHTML=s=>esc(s).replace(/\n/g,'<br>');
const richHTML=s=>textHTML(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
const D=window.STUDY,E=window.EXAMS||{papers:[],chapter5Selection:[],patterns:[],corrections:[]},A=window.AUDIO||{status:'pending',highlights:[]},HW=window.HOMEWORK_GUIDE||{chapters:[],items:[],tierCounts:{S:0,A:0,B:0,C:0}};
const KEY='stochastic-b5-studio-v1';
const defaults=()=>({version:1,pages:[[],[]],settings:{font:10,columns:2,margin:8},mastered:[],updated:null});
let state=defaults(),history=[],activeSide=0,display='both',view='paper',search='',filter='all',chapter='all',examTab='chapter5',hwTierFilter='all',hwChFilter='all',editId=null,saveError=false,audioURL=null;
const VALID_FONTS=[6.5,7,7.5,8,9,10,11,12],VALID_COLS=[1,2,3,4],VALID_MARGINS=[3,4,5,6,8,10,12],VALID_LAYOUTS=['columns','pack','flow'],VALID_SPANS=[0,4,6,8,12];
function validState(x){
 if(!x||x.version!==1||!Array.isArray(x.pages)||x.pages.length!==2)throw Error('不是本工具的双面 B5 备份文件');
 if(!x.pages.every(p=>Array.isArray(p)&&p.length<=160&&p.every(b=>b&&typeof b.id==='string'&&typeof b.title==='string'&&b.title.length<=100&&typeof b.body==='string'&&b.body.length<=16000&&(!b.size||VALID_FONTS.includes(Number(b.size)))&&(!b.span||VALID_SPANS.includes(Number(b.span))))))throw Error('内容格式不合法或超出大小限制');
 const s=x.settings||{},layout=s.layout||'columns',compact=!!s.compact;
 if(!VALID_FONTS.includes(Number(s.font))||!VALID_COLS.includes(Number(s.columns))||!VALID_MARGINS.includes(Number(s.margin))||!VALID_LAYOUTS.includes(layout))throw Error('排版参数不合法');
 const settings={font:Number(s.font),columns:Number(s.columns),margin:Number(s.margin)};
 if(layout!=='columns')settings.layout=layout;
 if(compact)settings.compact=true;
 return {version:1,pages:x.pages.map(p=>p.map(b=>{const o={id:b.id,title:b.title,body:b.body,size:Number(b.size)||0,sourceId:String(b.sourceId||'')};if(Number(b.span))o.span=Number(b.span);return o;})),settings,mastered:Array.isArray(x.mastered)?x.mastered.filter(i=>D.knowledge.some(k=>k.id===i)):[],updated:x.updated||null};
}
try{let saved=localStorage.getItem(KEY);if(saved)state=validState(JSON.parse(saved));}catch(e){saveError=true;}
function save(){state.updated=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(state));$('#save-state').textContent='已在本机保存';saveError=false;}catch(e){$('#save-state').textContent='保存失败，请导出备份';saveError=true;toast('本机存储不可用，请点击“备份方案”保存文件');}}
function commit(fn){history.push(JSON.stringify(state));if(history.length>30)history.shift();fn();save();}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function math(root=document){if(window.renderMathInElement)renderMathInElement(root,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false}],throwOnError:false,trust:false,strict:false});}
const uid=()=>globalThis.crypto?.randomUUID?.()||'b'+Date.now().toString(36)+Math.random().toString(36).slice(2);
const presetChapterMap={'core-expect':0,'core-normal':0,'core-moments':1,'core-wiener':2,'core-window':2,'core-poisson':2,'core-arrivals':2,'core-mixture':2,'core-ms':3,'core-calculus':3,'core-stationary':4,'core-trig':4,'core-spectrum':4,'core-markov':5,'core-classification':5,'core-traps':4};
const presetTemplates=(window.B5_PRESET?.pages?.flat()||[]).map(b=>({id:b.id,type:'template',chapter:presetChapterMap[b.id]??0,title:b.title,summary:'2020–2025 真题高频题型模板（来自最基本一页纸，可直接加入）',compact:b.body}));
const templates=[
 ...presetTemplates,
 {id:'tpl-moments',type:'template',chapter:1,title:'随机系数过程：数字特征模板',summary:'先算随机系数的矩，再提出确定时间因子。',compact:String.raw`$X_t=Af(t)+Bg(t)$：$m(t)=EAf(t)+EBg(t)$。
$C(s,t)=\operatorname{Var}A f(s)f(t)+\operatorname{Var}B g(s)g(t)+\operatorname{Cov}(A,B)[f(s)g(t)+g(s)f(t)]$。
$R=C+m(s)m(t)$，$D(t)=C(t,t)$。`},
 {id:'tpl-wiener',type:'template',chapter:2,title:'维纳计算：分布与协方差模板',summary:'线性组合仍正态；四项min或画共享区间。',compact:D.knowledge.find(k=>k.id==='overlap').compact+'\n'+D.knowledge.find(k=>k.id==='wiener').compact},
 {id:'tpl-ms',type:'template',chapter:3,title:'均方判断：连续／导数／积分',summary:'均方性质看平方差与相关函数，不凭过程名称判断。',compact:D.knowledge.find(k=>k.id==='ms-continuity').compact+'\n'+D.knowledge.find(k=>k.id==='ms-integral').compact},
 {id:'tpl-stationary',type:'template',chapter:4,title:'平稳与遍历：判定步骤',summary:'均值→相关只依赖时差→时间平均方差。',compact:D.knowledge.find(k=>k.id==='stationarity').compact+'\n'+D.knowledge.find(k=>k.id==='ergodic').compact},
 {id:'tpl-model',type:'template',chapter:5,title:'换球／传球：建模步骤',summary:'定义状态，列下一步变化，检查每行和为1。',compact:D.knowledge.find(k=>k.id==='markov-model').compact+'\n'+D.knowledge.find(k=>k.id==='transition').compact},
 {id:'tpl-chain',type:'template',chapter:5,title:'矩阵综合：图→分类→π→极限',summary:'2025压轴同型；先分闭类，最后写遍历结论。',compact:String.raw`矩阵综合顺序：①画状态图，分互通类；②找闭类/暂态；③返回步数gcd求周期；④解πP=π、Σπ=1；⑤按初始分布/吸收概率求极限；⑥对照课程遍历定义（所有πj>0）。
有限闭不可约类正常返；自环⇒周期1；平稳分布存在不保证Pⁿ收敛。`}
];
const selection=E.chapter5Selection.map(q=>({...q,type:'exercise',chapter:5,summary:q.examMatch?.[0]||q.priority}));
const audioCards=(A.highlights||[]).map(h=>({id:h.id,type:'audio',chapter:h.chapter??(h.exam_reference?.includes('计算')?5:0),title:h.title,summary:h.summary,compact:h.compact||[h.summary,h.formula?'$'+h.formula+'$':''].filter(Boolean).join('\n'),audio:h}));
const library=[...D.knowledge,...templates,...selection,...audioCards];
function addItem(id,side=activeSide){let item=library.find(x=>x.id===id);if(!item)return;commit(()=>state.pages[side].push({id:uid(),sourceId:id,title:item.title,body:item.compact||item.summary,size:0}));if(view==='paper')renderPapers();toast(`已加入${side===0?'正面':'反面'}；可点击纸上内容编辑`);}
function heading(eyebrow,title,sub,right=''){return `<div class="page-heading screen-only"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="subtitle">${sub}</p></div>${right}</div>`;}
function setView(v){if(!['paper','learn','graph','exams','audio'].includes(v))v='paper';view=v;$$('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===v);b.setAttribute('aria-current',b.dataset.view===v?'page':'false');});$('#view-name').textContent={paper:'双面 B5 编辑器',learn:'十小时学习路线',graph:'知识脉络',exams:'真题与课后题',audio:'讲题音频精华'}[v];location.hash=v;render();}
function render(){({paper:renderEditor,learn:renderLearn,graph:renderGraph,exams:renderExams,audio:renderAudio})[view]();math($('#main'));}
function renderEditor(){
 const total=state.pages.flat().length;
 $('#main').innerHTML=heading('ONE SHEET · TWO SIDES','双面 B5 编辑器','从空白开始，把需要带进考场的知识点与题型留在纸上。',`<div class="heading-stat"><div><b>${total.toString().padStart(2,'0')}</b><span>已放入的内容</span></div><div><b>B5</b><span>176 × 250 mm · 双面</span></div></div>`)+`
 <div class="editor-layout"><aside class="library screen-only"><div class="library-head"><div class="section-heading"><h3>内容资料库</h3><span id="library-count"></span></div><div class="search-wrap"><span>⌕</span><input class="search" id="library-search" placeholder="搜索知识点、题型、题号…" aria-label="搜索资料库" value="${esc(search)}"></div><div class="filter-row">${[['all','全部'],['knowledge','知识点'],['template','题型'],['exercise','第五章'],['audio','音频']].map(([v,t])=>`<button class="filter ${filter===v?'active':''}" data-filter="${v}">${t}</button>`).join('')}</div><select class="chapter-select" id="chapter-filter" aria-label="按章节筛选"><option value="all">所有章节</option>${[0,1,2,3,4,5].map(c=>`<option value="${c}" ${chapter==c?'selected':''}>${c===0?'预备知识':'第'+c+'章'}</option>`).join('')}</select><div class="library-batch-bar"><button class="btn soft" id="batch-add-btn" title="保持当前栏数/字号/边距，把筛选出的全部条目加入纸上（自动去重，正面装满再顺延反面）">＋ 批量加入当前筛选（按当前排版）</button></div></div><div class="library-list" id="library-list"></div><div class="library-footer">先定好右侧栏数/字号/边距，再点单条 ＋ 或上方批量加入。<br>加入的是速记短版，可在纸上继续修改。</div></aside>
 <section class="canvas-area"><div class="canvas-toolbar screen-only"><div class="segmented" aria-label="预览范围">${[['both','双面总览'],['front','正面'],['back','反面']].map(([v,t])=>`<button data-display="${v}" class="${display===v?'active':''}">${t}</button>`).join('')}</div><div class="canvas-actions"><button class="btn soft" id="pack-all-btn" title="一键载入全书33个知识点的自由密排版">全书 33 知识点</button><button class="btn soft" id="auto-pack-btn" title="优先装满正面（1面装得下就不拆两面），且优先保留当前字号和边距">智能省空间重排</button><button class="btn" id="undo-btn" ${history.length?'':'disabled'} title="撤销最近一次纸张或掌握状态修改">撤销</button><button class="btn" id="custom-btn">＋ 自定义</button><button class="btn" id="import-btn">导入</button><button class="btn" id="clear-btn">清空当前面</button></div></div><div class="canvas-settings screen-only"><label>排版<select id="layout-setting">${[['columns','标准分栏'],['pack','自由密排（无侧边留白）'],['flow','连续流式（不断块）']].map(([v,t])=>`<option ${(state.settings.layout||'columns')===v?'selected':''} value="${v}">${t}</option>`).join('')}</select></label><label id="columns-wrap"><span id="columns-label">${(state.settings.layout||'columns')==='pack'?'密度':'分栏'}</span><select id="columns-setting">${VALID_COLS.map(n=>`<option ${state.settings.columns===n?'selected':''} value="${n}">${(state.settings.layout||'columns')==='pack'?({1:'1 格/行',2:'2 格/行',3:'2–3 格/行',4:'3–4 格/行'}[n]):n+' 栏'}</option>`).join('')}</select></label><label>字号<select id="font-setting">${VALID_FONTS.map(n=>`<option ${state.settings.font===n?'selected':''} value="${n}">${n} pt</option>`).join('')}</select></label><label>边距<select id="margin-setting">${VALID_MARGINS.map(n=>`<option ${state.settings.margin===n?'selected':''} value="${n}">${n} mm</option>`).join('')}</select></label><label class="compact-toggle"><input type="checkbox" id="compact-setting" ${state.settings.compact?'checked':''}>紧凑行距</label><span id="target-side">加入到：${activeSide===0?'正面':'反面'}</span></div><div id="paper-stage" class="paper-stage"></div><div class="canvas-footnote screen-only">可先选好排版、栏数/密度、字号和边距，再从左侧批量加入知识点或所有题型；自由密排会自动撑满整行无侧边留白。</div></section></div>`;
 $('#library-search').addEventListener('input',e=>{search=e.target.value;renderLibrary();});$('#chapter-filter').addEventListener('change',e=>{chapter=e.target.value;renderLibrary();});
 $$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(c=>c.classList.toggle('active',c===b));renderLibrary();});
 $$('[data-display]').forEach(b=>b.onclick=()=>{display=b.dataset.display;if(display!=='both')activeSide=display==='front'?0:1;renderPapers();$$('[data-display]').forEach(c=>c.classList.toggle('active',c===b));});
 $('#layout-setting').onchange=e=>{commit(()=>{if(e.target.value==='columns')delete state.settings.layout;else state.settings.layout=e.target.value;});renderEditor();};
 $('#compact-setting').onchange=e=>{commit(()=>{if(e.target.checked)state.settings.compact=true;else delete state.settings.compact;});renderPapers();};
 for(const [id,key] of [['columns','columns'],['font','font'],['margin','margin']])$('#'+id+'-setting').onchange=e=>{commit(()=>state.settings[key]=Number(e.target.value));renderPapers();};
 $('#batch-add-btn').onclick=batchAddFiltered;
 $('#pack-all-btn').onclick=loadAllKnowledgePreset;
 $('#auto-pack-btn').onclick=autoPackCurrent;
 $('#custom-btn').onclick=()=>editBlock(null);$('#import-btn').onclick=()=>$('#import-file').click();$('#clear-btn').onclick=clearSide;
 $('#undo-btn').onclick=()=>{if(history.length){state=validState(JSON.parse(history.pop()));save();renderEditor();toast('已撤销');}};
 renderLibrary();renderPapers();
}
function filteredLibraryItems(){return library.filter(k=>(filter==='all'||k.type===filter)&&(chapter==='all'||k.chapter==chapter)&&(!search||[k.title,k.summary,k.compact,k.number&&'第'+k.number+'题'].join(' ').toLowerCase().includes(search.toLowerCase())));}
function renderLibrary(){let list=filteredLibraryItems();$('#library-count').textContent=list.length+' 项';const bb=$('#batch-add-btn');if(bb){bb.textContent=`＋ 批量加入当前 ${list.length} 项（按当前排版）`;bb.disabled=!list.length;}$('#library-list').innerHTML=list.map(k=>`<article class="library-card"><div class="library-meta"><span class="mini-tag ${k.type==='exercise'?'green':''}">${{knowledge:'知识点',template:'题型模板',exercise:'习题五 '+k.number,audio:'音频重点'}[k.type]}</span><span>${k.chapter===0?'预备知识':'第'+k.chapter+'章'}</span></div><button class="library-title" data-detail="${esc(k.id)}">${esc(k.title)}</button><p class="library-summary">${esc(k.summary)}</p><button class="add-btn" data-add="${esc(k.id)}" aria-label="将${esc(k.title)}加入${activeSide===0?'正面':'反面'}" title="加入${activeSide===0?'正面':'反面'}">＋</button></article>`).join('')||'<div class="empty-results">没有匹配的内容。换个关键词，或选择“全部”。</div>';bindContent($('#library-list'));}
function batchAddFiltered(){
 const list=filteredLibraryItems();if(!list.length)return;
 const existing=new Set(state.pages.flat().map(b=>b.sourceId).filter(Boolean));
 const toAdd=list.filter(k=>!existing.has(k.id));
 if(!toAdd.length){toast('当前筛选出的内容都已经放在纸上了');return;}
 // 保持用户当前设定的排版/分栏/字号/边距，优先放入当前选中面，装满则自动顺延到另一面
 const prev=JSON.stringify(state);
 history.push(prev);if(history.length>30)history.shift();
 const firstSide=activeSide,otherSide=1-activeSide;
 let addedFirst=0,addedOther=0;
 for(const k of toAdd){
  const blk={id:uid(),sourceId:k.id,title:k.title,body:k.compact||k.summary,size:0};
  state.pages[firstSide].push(blk);
  renderPapers();packPapers();
  const ov=checkOverflow().some(o=>o.side===firstSide);
  if(ov&&addedFirst>0){
   state.pages[firstSide].pop();
   state.pages[otherSide].push(blk);
   addedOther++;
  }else{
   addedFirst++;
  }
 }
 save();renderPapers();packPapers();const finalOv=checkOverflow();
 toast(addedOther?`已按当前排版加入 ${toAdd.length} 项（${firstSide?'反面':'正面'} ${addedFirst} 项，顺延${otherSide?'反面':'正面'} ${addedOther} 项）${finalOv.length?'；当前仍有越界可调字号或点智能重排':''}`:`已按当前排版将 ${addedFirst} 项全部加入${firstSide?'反面':'正面'}${finalOv.length?'（有越界可调字号/边距或点智能重排）':''}`);
}
function teachIdForBlock(b){const blocks=window.SHEET_GUIDE?.blocks||[];return blocks.find(x=>x.blockId===b.id||(b.sourceId&&x.sourceId===b.sourceId))?.blockId||'';}
function visibleWeight(b){
 const visible=String(b.body||'').replace(/\\[a-zA-Z]+/g,'x').replace(/[{}$^_]/g,'').trim();
 const lines=visible?visible.split('\n'):[];
 return Math.max(45,visible.length+lines.length*14+(String(b.title||'').length*1.5));
}
function packPapers(){
 const s=state.settings;if((s.layout||'columns')!=='pack')return;
 const pxPerMm=96/25.4,contentW=(176-2*s.margin)*pxPerMm,gapX=(s.compact?1.1:1.3)*pxPerMm;
 const targetCols=Math.max(1,Number(s.columns)||2);
 $$('.paper.layout-pack').forEach(p=>{
  const blocks=[...p.querySelectorAll('.paper-block')];
  if(!blocks.length)return;
  const zoom=p.getBoundingClientRect().width/(176*pxPerMm)||1;
  // 按内容面积动态分配 flex-grow，并按每卡最长公式真实宽度设最小基准，保证每行 100% 撑满、零右侧留白、同行等高
  const weights=blocks.map(el=>Number(el.dataset.weight||100));
  const avgW=weights.reduce((a,b)=>a+b,0)/weights.length||100;
  blocks.forEach((el,i)=>{
   const fixed=Number(el.dataset.fixedSpan||0);
   if(fixed){
    const pct=fixed===12?100:fixed===8?65:fixed===6?48:31;
    el.style.flex=`${fixed===12?'0 0 100%':`${fixed} 1 ${pct}%`}`;
    return;
   }
   if(targetCols===1){el.style.flex='1 1 100%';return;}
   const maxFormula=Math.max(0,...[...el.querySelectorAll('.katex-html')].map(k=>k.getBoundingClientRect().width/zoom));
   const padPx=(s.compact?3.2:3.8)*pxPerMm;
   const ratio=Math.max(.62,Math.min(1.55,weights[i]/avgW));
   const slotW=(contentW-gapX*(targetCols-1))/targetCols;
   const basis=Math.min(contentW,Math.max(slotW*ratio*.88,maxFormula+padPx,36*pxPerMm));
   const grow=Math.max(40,Math.round(weights[i]));
   el.style.flex=`${grow} 1 ${basis.toFixed(1)}px`;
  });
  // 二次校验：若某卡渲染后内部公式仍超宽，适当放大 flex-basis 防裁切
  blocks.forEach(el=>{
   const r=el.getBoundingClientRect();
   const maxK=Math.max(0,...[...el.querySelectorAll('.katex-html')].map(k=>k.getBoundingClientRect().right-r.left));
   if(maxK>r.width-1){
    const need=Math.min(contentW,(maxK/zoom)+4*pxPerMm);
    el.style.flex=`${Math.max(80,Math.round(Number(el.dataset.weight||100)))} 1 ${need.toFixed(1)}px`;
   }
  });
 });
}
function loadAllKnowledgePreset(){
 if(!window.B5_ALL_KNOWLEDGE_PRESET){toast('全书33知识点预设尚未加载');return;}
 if(state.pages.flat().length&&!confirm('载入“全书 33 知识点自由密排版”将替换当前两面内容（可撤销）。建议先“备份方案”。继续载入？'))return;
 const next=validState(structuredClone(window.B5_ALL_KNOWLEDGE_PRESET));
 commit(()=>{state.pages=next.pages;state.settings=next.settings;});
 activeSide=0;display='both';if($('#detail-dialog')?.open)$('#detail-dialog').close();
 renderEditor();toast('已载入全书 33 个知识点（无侧边留白自由密排，可继续编辑与打印）');
}
function splitFrontFirst(all){
 // 先尝试全部装入正面（1面装得下就不拆两面）
 state.pages=[all.slice(),[]];
 renderPapers();packPapers();
 if(!checkOverflow().length)return {sides:1,fitted:true};
 // 正面装不下全部时，二分找正面最多能装下多少项，剩余顺延到反面
 let lo=1,hi=all.length-1,best=1;
 while(lo<=hi){
  const mid=(lo+hi)>>1;
  state.pages=[all.slice(0,mid),[]];
  renderPapers();packPapers();
  if(!checkOverflow().length){best=mid;lo=mid+1;}else hi=mid-1;
 }
 state.pages=[all.slice(0,best),all.slice(best)];
 renderPapers();packPapers();
 return {sides:2,fitted:!checkOverflow().length};
}
function autoPackCurrent(){
 const all=state.pages.flat();
 if(!all.length){loadAllKnowledgePreset();return;}
 history.push(JSON.stringify(state));if(history.length>30)history.shift();
 display='both';
 const curFont=state.settings.font,curMargin=state.settings.margin,curCols=state.settings.columns;
 // 1. 优先尊重用户当前字号与边距，切自由密排+紧凑行距，并优先装满单面（正面）
 state.settings.layout='pack';state.settings.compact=true;
 let res=splitFrontFirst(all);
 // 2. 若当前字号/边距双面仍装不下，才依次尝试：提高每行密度 → 缩小边距 → 逐步微调字号
 if(!res.fitted){
  const colTries=[curCols,3,2].filter((v,i,a)=>VALID_COLS.includes(v)&&a.indexOf(v)===i);
  const marginTries=[curMargin,4,3].filter((v,i,a)=>VALID_MARGINS.includes(v)&&v<=curMargin&&a.indexOf(v)===i);
  const fontTries=[curFont,9,8,7.5,7,6.5].filter((v,i,a)=>VALID_FONTS.includes(v)&&v<=curFont&&a.indexOf(v)===i);
  outer:for(const f of fontTries){
   for(const m of marginTries){
    for(const c of colTries){
     state.settings.font=f;state.settings.margin=m;state.settings.columns=c;
     res=splitFrontFirst(all);
     if(res.fitted)break outer;
    }
   }
  }
 }
 if(!res.fitted){
  state.settings.layout='flow';state.settings.columns=3;
  res=splitFrontFirst(all);
 }
 save();renderEditor();
 const modeName=state.settings.layout==='pack'?'自由密排':'连续流式';
 toast(res.fitted?`已智能省空间重排：仅用${res.sides===1?'正面 1 面（反面留白）':'正反 2 面（正面优先装满）'} · ${modeName} · ${state.settings.font}pt · ${state.settings.margin}mm，0 越界`:'已调至最密排版；当前内容仍超双面容量，请删减少量条目或精简文案');
}
function renderPapers(){
 if(view!=='paper')return;
 let s=state.settings,layout=s.layout||'columns',cls=`paper-layout layout-${layout}${s.compact?' compact-density':''}`;
 $('#paper-stage').innerHTML=state.pages.map((blocks,i)=>`<section class="paper-unit" data-side="${i}" ${display!=='both'&&display!==(i?'back':'front')?'hidden':''} style="--paper-size:${s.font}pt;--cols:${s.columns};--margin:${s.margin}mm"><div class="paper-label screen-only"><button class="side-picker ${activeSide===i?'active':''}" data-select-side="${i}"><i></i>${i?'反面':'正面'} <small>${i?'BACK':'FRONT'}</small></button><small>B5 / ${i+1}</small></div><div class="paper-wrap"><div class="paper ${cls} ${activeSide===i?'active':''}" id="paper-${i}"><div class="paper-content">${blocks.map(b=>{const tid=teachIdForBlock(b),w=layout==='pack'?Math.round(visibleWeight(b)):0;return `<article class="paper-block" draggable="true" data-block="${esc(b.id)}" data-side="${i}" ${w?`data-weight="${w}"`:''} ${b.span?`data-fixed-span="${b.span}"`:''} ${b.size?`style="font-size:${b.size}pt"`:''}><h3>${esc(b.title)}</h3><div class="block-body">${textHTML(b.body)}</div><div class="block-controls screen-only">${tid?`<button data-teach="${esc(tid)}" title="看这段一页纸对应哪几题、怎么套用">教学</button>`:''}<button data-edit="${esc(b.id)}" title="编辑">编辑</button><button data-move="${esc(b.id)}" data-dir="-1" title="前移一项">↑</button><button data-move="${esc(b.id)}" data-dir="1" title="后移一项">↓</button><button data-flip="${esc(b.id)}" title="移到另一面">换面</button><button data-remove="${esc(b.id)}" title="移除此项">×</button></div></article>`;}).join('')}</div>${!blocks.length?`<div class="empty-paper screen-only"><span class="empty-symbol">＋</span><strong>这一面还是空白的</strong><small>从左侧资料库加入，或创建自定义内容</small></div>`:''}</div></div><div class="paper-info screen-only" id="paper-info-${i}"><span>${blocks.length} 项</span><div class="meter"><i style="width:0"></i></div><span class="usage">0% 已使用</span></div></section>`).join('');
 $$('[data-select-side]').forEach(b=>b.onclick=()=>{activeSide=Number(b.dataset.selectSide);renderPapers();renderLibrary();});
 const target=$('#target-side');if(target)target.textContent='加入到：'+(activeSide?'反面':'正面');
 $$('[data-block]').forEach(b=>{b.onclick=e=>{if(!e.target.closest('.block-controls'))editBlock(b.dataset.block);};b.ondragstart=e=>{e.dataTransfer.setData('text/plain',b.dataset.block);e.dataTransfer.effectAllowed='move';};b.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='move';};b.ondrop=e=>{e.preventDefault();e.stopPropagation();reorder(e.dataTransfer.getData('text/plain'),b.dataset.block);};});
 $$('.paper').forEach(p=>{p.ondragover=e=>e.preventDefault();p.ondrop=e=>{e.preventDefault();let id=e.dataTransfer.getData('text/plain');let side=Number(p.id.slice(-1));if(findBlock(id)){commit(()=>{let b=removeFromState(id);state.pages[side].push(b);});renderPapers();}};});
 $$('[data-edit]').forEach(b=>b.onclick=e=>{e.stopPropagation();editBlock(b.dataset.edit);});
 $$('[data-teach]').forEach(b=>b.onclick=e=>{e.stopPropagation();window.reviewStudio?.openTeach(b.dataset.teach);});
 $$('[data-remove]').forEach(b=>b.onclick=e=>{e.stopPropagation();removeBlock(b.dataset.remove);});
 $$('[data-move]').forEach(b=>b.onclick=e=>{e.stopPropagation();moveBlock(b.dataset.move,Number(b.dataset.dir));});
 $$('[data-flip]').forEach(b=>b.onclick=e=>{e.stopPropagation();let f=findBlock(b.dataset.flip);commit(()=>{let item=removeFromState(b.dataset.flip);state.pages[1-f.side].push(item);});renderPapers();toast('已移到另一面');});
 math($('#paper-stage'));fitPapers();packPapers();
 const settle=()=>{packPapers();checkOverflow();};
 document.fonts?.ready.then(settle);requestAnimationFrame(settle);setTimeout(settle,120);
 if($('#undo-btn'))$('#undo-btn').disabled=!history.length;
 const b=$('.heading-stat b');if(b)b.textContent=state.pages.flat().length.toString().padStart(2,'0');
}
function fitPapers(){let stage=$('#paper-stage');if(!stage)return;let visible=$$('.paper-unit').filter(p=>!p.hidden);let available=stage.clientWidth-46,zoom=Math.max(.18,Math.min(.9,(available-(visible.length-1)*23)/(visible.length*176*96/25.4)));$$('.paper-unit').forEach(p=>p.style.setProperty('--zoom',zoom));}
function checkOverflow(){let out=[],layout=state.settings.layout||'columns';$$('.paper').forEach(p=>{let side=Number(p.id.slice(-1)),content=p.querySelector('.paper-content'),cr=content.getBoundingClientRect(),zoom=p.getBoundingClientRect().width/(176*96/25.4);if(!zoom)return;let max=0,area=0,maxBottom=0,bad=[];p.querySelectorAll('.paper-block').forEach(b=>{let r=b.getBoundingClientRect(),horizontal=r.right>cr.right+1,vertical=r.bottom>cr.bottom+1; // 同时检查公式/长行子元素的实际边界
 let formulaBad=[...b.querySelectorAll('.katex-html')].some(k=>k.getBoundingClientRect().right>Math.min(cr.right,r.right)+1);
 if(horizontal||vertical||formulaBad)bad.push(b.dataset.block);
 if(layout==='pack'){area+=r.width*r.height;maxBottom=Math.max(maxBottom,r.bottom-cr.top);}
 else{let col=Math.max(0,Math.round((r.left-cr.left)/(cr.width/state.settings.columns)));let colHeight=cr.height;max=Math.max(max,col*colHeight+r.bottom-cr.top);}});
 let ratio=0;
 if(content.querySelector('.paper-block')){
  ratio=layout==='pack'?Math.max(1,Math.round(Math.max(area/(cr.width*cr.height),maxBottom/cr.height*.92)*100)):Math.max(1,Math.round(max/(cr.height*state.settings.columns)*100));
 }
 if(bad.length)out.push({side,ids:bad});let info=$('#paper-info-'+side);if(info){info.classList.toggle('overflow',!!bad.length);info.querySelector('.usage').textContent=bad.length?`${bad.length} 项越界，请调整`:`约 ${Math.min(100,ratio)}% 已使用`;info.querySelector('.meter i').style.width=(bad.length?100:Math.min(100,ratio))+'%';}p.dataset.overflow=bad.length?'true':'false';});return out;}
function findBlock(id){for(let side=0;side<2;side++){let index=state.pages[side].findIndex(b=>b.id===id);if(index>=0)return {side,index,block:state.pages[side][index]};}return null;}
function removeFromState(id){let f=findBlock(id);return state.pages[f.side].splice(f.index,1)[0];}
function removeBlock(id){if(!findBlock(id))return;commit(()=>removeFromState(id));renderPapers();toast('已移除，可撤销');}
function moveBlock(id,d){let f=findBlock(id),j=f.index+d;if(j<0||j>=state.pages[f.side].length)return;commit(()=>{let arr=state.pages[f.side];[arr[f.index],arr[j]]=[arr[j],arr[f.index]];});renderPapers();}
function reorder(id,target){if(id===target||!findBlock(id)||!findBlock(target))return;commit(()=>{let b=removeFromState(id),t=findBlock(target);state.pages[t.side].splice(t.index,0,b);});renderPapers();}
function clearSide(){if(!state.pages[activeSide].length){toast('当前面已经是空白');return;}if(confirm(`清空${activeSide?'反面':'正面'}上的 ${state.pages[activeSide].length} 项内容？可用“撤销”恢复。`)){commit(()=>state.pages[activeSide]=[]);renderPapers();}}
function editBlock(id){let f=id?findBlock(id):null;editId=id;$('#edit-title').value=f?.block.title||'';$('#edit-body').value=f?.block.body||'';$('#edit-side').value=f?.side??activeSide;$('#edit-size').value=f?.block.size||0;if($('#edit-span'))$('#edit-span').value=f?.block.span||0;$('#delete-block').hidden=!f;updateEditPreview();$('#edit-dialog').showModal();}
function updateEditPreview(){$('#edit-preview').innerHTML=textHTML($('#edit-body').value)||'公式预览';math($('#edit-preview'));}
$('#edit-body').addEventListener('input',updateEditPreview);
$('#block-form').onsubmit=e=>{e.preventDefault();let title=$('#edit-title').value.trim(),body=$('#edit-body').value.trim();if(!title||!body)return;let side=Number($('#edit-side').value),size=Number($('#edit-size').value),span=Number($('#edit-span')?.value||0);commit(()=>{if(editId){let old=findBlock(editId),b=removeFromState(editId);Object.assign(b,{title,body,size});if(span)b.span=span;else delete b.span;if(old.side===side)state.pages[side].splice(old.index,0,b);else state.pages[side].push(b);
 }else{const item={id:uid(),title,body,size,sourceId:'custom'};if(span)item.span=span;state.pages[side].push(item);}});$('#edit-dialog').close();activeSide=side;if(view==='paper')renderPapers();toast('已保存到'+(side?'反面':'正面'));};
$('#delete-block').onclick=()=>{if(editId){removeBlock(editId);$('#edit-dialog').close();}};
function bindContent(root){root.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>showItem(b.dataset.detail));root.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addItem(b.dataset.add));root.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>showLesson(Number(b.dataset.lesson)));root.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>showQuestion(b.dataset.question));root.querySelectorAll('[data-audio-filter]').forEach(b=>b.onclick=()=>window.reviewStudio.openAudioBank(b.dataset.audioFilter));root.querySelectorAll('[data-audio-start]').forEach(b=>b.onclick=()=>window.reviewStudio.startAudioQuiz(b.dataset.audioStart==='P0'?'P0':null,null,Number($('#practice-minutes')?.value||120)));root.querySelectorAll('[data-audio-module-quiz]').forEach(b=>b.onclick=()=>window.reviewStudio.startAudioQuiz(null,b.dataset.audioModuleQuiz));root.querySelectorAll('[data-open-teach]').forEach(b=>b.onclick=()=>window.reviewStudio?.openTeach(b.dataset.openTeach,b.dataset.teachCase||null));}
function modal(html){$('#detail-content').innerHTML=html;math($('#detail-content'));bindContent($('#detail-content'));$('#detail-dialog').showModal();$('#detail-dialog').scrollTop=0;}
function originalImages(images,source='原文'){return images?.length?`<div class="article-heading">${esc(source)}</div>${images.map(src=>`<a href="${esc(src)}" target="_blank" rel="noopener" title="打开原图查看"><img class="original-image" loading="lazy" src="${esc(src)}" alt="${esc(source)}"></a>`).join('')}`:'';}
function showItem(id){let item=library.find(x=>x.id===id);if(!item)return;if(item.type==='exercise'){showQuestion(id);return;}let mastered=state.mastered.includes(id);modal(`<div class="eyebrow">${item.chapter?'第'+item.chapter+'章':'预备知识'} · ${{knowledge:'知识点精读',template:'题型模板',audio:'音频重点'}[item.type]}</div><h2>${esc(item.title)}</h2><div class="article-body">${item.body?`<p>${textHTML(item.body)}</p>`:`<p>${textHTML(item.summary)}</p>`}${item.prereq?.length?`<div class="source-label">先修：${item.prereq.map(id=>D.knowledge.find(k=>k.id===id)?.title||id).join(' · ')}</div>`:''}<div class="article-heading">带进纸上的短版</div><div class="formula-box">${textHTML(item.compact)}</div>${item.pitfall?`<div class="pitfall"><b>易错点</b><br>${textHTML(item.pitfall)}</div>`:''}${item.example?`<div class="article-heading">学完再做 · 一道小练习</div><p>${textHTML(item.example.prompt)}</p><details><summary class="text-btn">查看步骤与答案</summary><ol class="steps">${item.example.steps.map(s=>`<li>${textHTML(s)}</li>`).join('')}</ol><div class="answer-box">${textHTML(item.example.answer)}</div></details>${originalImages(item.example.images,item.example.source||'原题图')}`:''}${item.audio?`<div class="source-label">音频 ${esc(item.audio.timestamp)} · ${esc(item.audio.exam_reference||'')}</div>${item.audio.review_note?`<p>${textHTML(item.audio.review_note)}</p>`:''}`:''}</div><div class="article-actions"><button class="btn primary" data-add="${esc(id)}">加入${activeSide?'反面':'正面'}</button>${item.type==='knowledge'?`<button class="btn ${mastered?'soft':''}" id="mastery-toggle">${mastered?'已掌握 · 标为待复习':'标为已掌握'}</button>`:''}<button class="btn" id="goto-paper">去纸上调整</button></div>`);if($('#mastery-toggle'))$('#mastery-toggle').onclick=()=>{commit(()=>{state.mastered=mastered?state.mastered.filter(x=>x!==id):[...state.mastered,id];});$('#detail-dialog').close();if(view!=='paper')render();showItem(id);};$('#goto-paper').onclick=()=>{$('#detail-dialog').close();setView('paper');};}
function renderLearn(){let learned=state.mastered.length,total=D.knowledge.length;$('#main').innerHTML=heading('LEARN IN ORDER','十小时，从基础到真题','按先修关系推进；整道练习所需的知识学全后，再做课后题。')+`<div class="content-page"><div class="route-banner"><p>先讲清“为什么”，再压缩成考场模板。每节包括知识点精读、热身与对应作业；十节合计 600 分钟，包含练习时间。已掌握标记由你决定，不代表自动测评。<br><a href="content/lessons-01-02.pdf" target="_blank">打开已有第1、2节完整讲义 PDF（31页）</a></p><div class="progress-circle">${learned}<small>/ ${total} 个知识点已掌握</small></div></div><div class="lesson-grid">${D.lessons.map(l=>{let ks=D.knowledge.filter(k=>k.lesson===l.id),done=ks.filter(k=>state.mastered.includes(k.id)).length;return `<article class="lesson-card"><div class="lesson-card-head"><span class="lesson-num">${String(l.id).padStart(2,'0')}</span><div><h3>${esc(l.title)}</h3><small>${l.time} 分钟 · ${ks.length} 个知识块</small></div></div><div class="lesson-body"><p>${esc(l.goal)}</p><div class="lesson-topics">${ks.map(k=>`<button class="topic-link ${state.mastered.includes(k.id)?'mastered':''}" data-detail="${k.id}">${esc(k.title.split('：')[0])}</button>`).join('')}</div></div><div class="lesson-footer"><span>${done}/${ks.length} 已掌握</span><button class="text-btn" data-lesson="${l.id}">进入本节与练习</button></div></article>`;}).join('')}</div></div>`;bindContent($('#main'));}
function showLesson(id){let l=D.lessons.find(l=>l.id===id),ks=D.knowledge.filter(k=>k.lesson===id),qs=D.practice.filter(q=>q.lesson===id);modal(`<div class="eyebrow">第${id}节 · ${l.time}分钟</div><h2>${esc(l.title)}</h2><p class="subtitle">${esc(l.goal)}</p><div class="article-heading">先讲知识点，按这个顺序</div><div class="lesson-topics">${ks.map(k=>`<button class="topic-link" data-detail="${k.id}">${esc(k.title)}</button>`).join('')}</div><div class="article-heading">本节课后题范围</div><p class="article-body">${esc(l.homework)}</p>${qs.length?`<div class="article-heading">由浅入深的小练习（解答后置）</div>${qs.map(q=>`<article class="exercise-card"><span class="chip">${q.level}</span><h3>${esc(q.title)}</h3><button class="text-btn" data-question="${q.id}">打开题目与原文</button></article>`).join('')}`:''}<div class="article-actions"><button class="btn primary" id="lesson-exercises">查看真题与课后题</button></div>`);$('#lesson-exercises').onclick=()=>{$('#detail-dialog').close();examTab=id>=9?'chapter5':'homework';setView('exams');};}
function renderGraph(){$('#main').innerHTML=heading('DEPENDENCIES FIRST','知识脉络','沿先修关系阅读。节点可打开讲解，学会后再选入 B5。')+`<div class="content-page"><div class="notice">主线：分布与平均 → 联合与条件 → 随机过程 → 具体模型 → 均方运算 → 平稳与谱；马尔科夫链从条件概率另起一条分支。点击节点可查看具体先修。</div><div class="graph-lanes">${D.lessons.map(l=>`<section class="graph-lane"><h3>第${l.id}节<small>${l.time}分钟</small></h3><div class="graph-nodes">${D.knowledge.filter(k=>k.lesson===l.id).map(k=>`<button class="graph-node ${state.mastered.includes(k.id)?'mastered':''}" data-detail="${k.id}">${esc(k.title.split('：')[0])}<small>${k.prereq.length?'先修：'+k.prereq.map(id=>D.knowledge.find(x=>x.id===id)?.title.split('：')[0]).join('、'):'从这里开始'}${state.mastered.includes(k.id)?' · 已掌握':''}</small></button>`).join('')}</div></section>`).join('')}</div></div>`;bindContent($('#main'));}
function renderExams(){
 $('#main').innerHTML=heading('SOURCE → METHOD → PRACTICE','真题与课后题',`${E.papers.length}组真题资料 · ${E.papers.reduce((n,p)=>n+p.questions.length,0)}道去重真题；相同来源的答案副本不重复计频。`)+`<div class="content-page"><div class="exercise-filters">${[['chapter5',`第五章精选 · ${selection.length}题`],['selected',`精选习题集 · 去重 ${(E.selectedExercises||[]).length}题`],['papers',E.papers.map(p=>(p.years||[p.date]).join('–')).join(' / ')+' 真题'],['practice','基础与过渡'],['homework','已指定作业原文'],['corrections','资料核对说明']].map(([v,t])=>`<button class="btn ${examTab===v?'primary':''}" data-exam-tab="${v}">${esc(t)}</button>`).join('')}</div><div id="exercise-content"></div></div>`;
 $$('[data-exam-tab]').forEach(b=>b.onclick=()=>{examTab=b.dataset.examTab;renderExams();});
 const target=$('#exercise-content');
 if(examTab==='chapter5')target.innerHTML=`<div class="notice">推荐顺序：<b>6 → 8 → 15 → 5 → 19 → 20 → 23 → 24</b>。6、8先练建模与转移；15对应换球大题；5区分平稳与极限；19、20练矩阵与分布；23、24做综合。第24题与2025压轴矩阵相同。</div>${selection.map(q=>`<article class="exercise-card"><header><div class="tags"><span class="mini-tag green">习题五 ${q.number}</span><span class="chip">${esc(q.level)}</span><span class="chip">${esc(q.priority)}</span></div><button class="btn soft" data-add="${q.id}">加入纸上模板</button></header><h3>${esc(q.title)}</h3><p>${esc(q.examMatch.join('；'))}</p><div class="source-label">教材印刷${q.source.printedPages.join('、')}页 / PDF ${q.source.pdfPages.join('、')}页</div><button class="text-btn" data-question="${q.id}">原题 · 分步解析 · 答案</button></article>`).join('')}`;
 if(examTab==='practice')target.innerHTML=D.practice.map(q=>`<article class="exercise-card"><div class="tags"><span class="chip">第${q.lesson}节</span><span class="mini-tag">${q.level}</span></div><h3>${esc(q.title)}</h3><p>${esc(q.source)}</p><button class="text-btn" data-question="${q.id}">打开练习（答案后置）</button></article>`).join('');
 if(examTab==='selected')target.innerHTML=`<div class="notice">精选集共${E.selectedExercisesMeta?.pdfTotal||0}题，其中${selection.length}道第五章题沿用原入口；这里新增${(E.selectedExercises||[]).length}题。可按章节查看，原书题号与勘误均保留。</div>${[1,2,3,4,5].map(ch=>`<section><h2>第${ch}章 · ${(E.selectedExercises||[]).filter(q=>q.chapter===ch).length}题</h2>${(E.selectedExercises||[]).filter(q=>q.chapter===ch).map(q=>`<article class="exercise-card"><span class="mini-tag">习题${ch} · ${q.number}</span><h3>${esc(q.title)}</h3><p>${esc(q.focus)}</p><button class="text-btn" data-question="${esc(q.id)}">题干 · 解析 · 原文</button></article>`).join('')}</section>`).join('')}`;
 if(examTab==='papers')target.innerHTML=`${E.dedupSummary?`<div class="notice"><span class="chip">去重核验：${E.dedupSummary.uploadedPDFs}份PDF → ${E.dedupSummary.uniqueFiles}个唯一文件 / ${E.dedupSummary.uniqueWorks}部资料</span> · ${E.dedupSummary.uniqueExamQuestions}道真题 · 排除${E.dedupSummary.review2022RepeatsExcluded}道课件2022重现题，${E.dedupSummary.reviewCrossPaperDuplicatesRemoved}道跨卷原矩阵重复以年份引用。</div>`:''}<div class="paper-summary-grid">${E.papers.map(p=>`<article class="exam-summary"><div class="eyebrow">PAST PAPER · ${p.questions.length}题</div><h3>${esc(p.title)}</h3><p>${esc(p.structure)}</p>${p.dedupNote?`<p class="source-label">${esc(p.dedupNote)}</p>`:''}<button class="btn" data-paper="${p.id}">看来源原文</button>${(p.duplicateReferences||[]).map(r=>`<button class="text-btn" data-question="${esc(r.duplicateOf)}">${r.year} ${esc(r.type)}${r.number} · 已有同题</button>`).join('')}</article>`).join('')}</div><div class="section-title"><h2>历年题型主线</h2><span class="chip">按已见年份/题号记录；课件摘题非完整试卷</span></div><div class="pattern-list">${E.patterns.map(p=>`<div class="pattern-box"><span class="mini-tag">${esc(p.frequency)}</span><h3>${esc(p.title)}</h3><div>${esc(p.route)}</div><p class="source-label">${esc(p.action)}</p></div>`).join('')}</div><div class="section-title"><h2>按原卷题号练习</h2><select id="paper-filter" aria-label="选择真题卷">${E.papers.map(p=>`<option value="${p.id}">${esc(p.title)}</option>`).join('')}</select></div><div id="paper-question-list"></div>`;
 if(examTab==='homework'){
  const hwItems=HW.items||[],hwChs=HW.chapters||[];
  const filtered=hwItems.filter(x=>(hwTierFilter==='all'||(hwTierFilter==='SA'?(x.tier==='S'||x.tier==='A'):hwTierFilter==='ext'?x.extended:x.tier===hwTierFilter))&&(hwChFilter==='all'||String(x.chapter)===String(hwChFilter)));
  const chList=hwChs.length?hwChs:D.homework.map(h=>({chapter:h.chapter,title:h.title,scopeNote:`题号：${h.numbers.join('、')}。${h.note}`,printed:h.printed,pages:h.pages,byTier:{S:[],A:[],B:[],C:[]},extendedNumbers:[]}));
  target.innerHTML=`<section class="hw-banner">
    <h2>📘 课后划题分级与一页纸做题方法合订本</h2>
    <p>${esc(HW.subtitle||'53 道原作业（第 1–4 章）+ 第五章 8 道核心精选（共 61 题）+ 2020–2023 跨年扩展 4 题')}。不改变老师原作业范围，第五章单列为真题补充；每题均标出对应双面一页纸格子、公式、3 步做法与原题勘误。</p>
    <div class="hw-kpi-row">
      <span class="hw-kpi-pill">🔥 S 级必磕 ${HW.tierCounts?.S||0} 题（真题原题/原型）</span>
      <span class="hw-kpi-pill">⭐ A 级必刷 ${HW.tierCounts?.A||0} 题（高频同型）</span>
      <span class="hw-kpi-pill">📘 B 级巩固 ${HW.tierCounts?.B||0} 题</span>
      <span class="hw-kpi-pill">📎 C 级补充 ${HW.tierCounts?.C||0} 题</span>
      <span class="hw-kpi-pill">➕ 跨年扩展 ${HW.extendedCount||0} 题</span>
    </div>
    <div class="article-actions">
      <a class="btn primary" href="content/sab-tiered-workbook.pdf" target="_blank" rel="noopener">🔥 下载按 S-A-B 分级刷题精讲本 PDF（题目+一页纸讲解+答案）</a>
      <a class="btn" href="${esc(HW.pdfFile||'content/homework-priority-book.pdf')}" target="_blank" rel="noopener">📄 34 页教材原页合订本 PDF</a>
      <a class="btn" href="${esc(HW.mdFile||'content/homework-one-sheet-methods.md')}" download="随机过程_课后划题分级与一页纸做题方法.md">📝 下载做题方法讲义 (.md)</a>
      <button class="btn soft" data-open-hw-filter="hw-s">在「题目驱动」刷 S 级 15 题 →</button>
    </div>
  </section>
  <div class="section-title"><h2>按章查看完整教材原文页（含第 5 章）</h2><span class="chip">原页未裁切，跨页条件完整保留</span></div>
  <div class="paper-summary-grid">${chList.map(h=>`<article class="exam-summary"><div class="eyebrow">第 ${h.chapter} 章 · 教材 P${esc(h.printed)}</div><h3>${esc(h.title)}</h3><p>${esc(h.scopeNote||'')}</p>${h.byTier?`<p class="source-label"><b>S级：</b>${h.byTier.S.join('、')||'—'} ｜ <b>A级：</b>${h.byTier.A.join('、')||'—'}${h.extendedNumbers?.length?` ｜ <b>跨年扩展：</b>${h.extendedNumbers.join('、')}`:''}</p>`:''}<button class="btn" data-homework-ch="${h.chapter}">查看本章完整教材原页（${h.pages.length}页）</button></article>`).join('')}</div>
  <div class="section-title"><h2>逐题等级分类与一页纸做题方法（当前显示 ${filtered.length} / ${hwItems.length} 题）</h2></div>
  <div class="hw-filter-bar">
    ${[['all','全部级别'],['S','🔥 S 级必磕'],['SA','⭐ S + A 必刷'],['A','A 级高频'],['B','B 级巩固'],['C','C 级补充'],['ext','跨年扩展']].map(([v,t])=>`<button class="btn ${hwTierFilter===v?'primary':''}" data-hw-tier="${v}">${t}</button>`).join('')}
    <select id="hw-ch-select" aria-label="按章节筛选课后题">${[['all','全部 5 章'],[1,'第 1 章'],[2,'第 2 章'],[3,'第 3 章'],[4,'第 4 章'],[5,'第 5 章']].map(([v,t])=>`<option value="${v}" ${String(hwChFilter)===String(v)?'selected':''}>${t}</option>`).join('')}</select>
  </div>
  ${filtered.map(x=>`<article class="hw-card is-${esc(x.tier)}">
    <div class="hw-card-top">
      <div><span class="hw-tier hw-tier-${esc(x.tier)}">${esc(x.tier)} 级</span>${x.extended?' <span class="hw-tier hw-tier-ext">2020–2023扩展</span>':''} <strong>${esc(x.label)}</strong> · <span class="source-label">教材 P${esc(x.printedPage)} / PDF ${x.pdfPage} 页</span></div>
      <span class="hw-sheet-pill">${esc(x.sheetBlockLabel)}</span>
    </div>
    <h3>${esc(x.title)}</h3>
    <p class="source-label"><b>对应真题：</b>${richHTML(x.examMatch)}</p>
    <div class="hw-formula">${richHTML(x.sheetFormula)}</div>
    <ol class="hw-steps">${x.oneSheetSteps.map(s=>`<li>${richHTML(s)}</li>`).join('')}</ol>
    ${x.pitfall?`<div class="pitfall"><b>避坑 / 勘误：</b>${richHTML(x.pitfall)}</div>`:''}
    <div class="article-actions">
      <button class="btn soft" data-hw-page="${x.pdfPage}" data-hw-label="${esc(x.label)} · 教材 P${esc(x.printedPage)}">看本题教材原页</button>
      <button class="btn" data-open-teach="${esc(x.sheetBlockId)}">翻到「一页纸教学」对应格 →</button>
      ${x.questionId!=='hw-ch4-23'?`<button class="btn primary" data-question="${esc(x.questionId)}">打开题目与完整解析</button>`:''}
    </div>
  </article>`).join('')||'<div class="empty-results">当前筛选下没有匹配的课后题。</div>'}`;
 }
 if(examTab==='corrections')target.innerHTML=`<div class="notice warning">题目原文保留；有条件缺失或解答冲突时，把核对结论放在旁边，不悄悄改题。遍历性采用本课程原PPT定义。</div>${E.corrections.map((c,i)=>`<article class="exercise-card"><h3>${esc(c.title)}</h3><p>${esc(c.detail)}</p>${c.evidence?.length?`<button class="text-btn" data-correction="${i}">查看依据原图</button>`:''}</article>`).join('')}<article class="exercise-card"><h3>参考软件与数据来源</h3><p>参考仓库的“学习路线—知识脉络—题目驱动”组织方式，前端独立实现；未复制其最优化课程或AI配置。公式由本地 KaTeX 渲染，不依赖在线数学服务。</p><a href="https://github.com/4lhya/optimization-review-site" target="_blank" rel="noopener">查看参考仓库</a></article>`;
 bindContent(target);
 $$('[data-paper]').forEach(b=>b.onclick=()=>{let p=E.papers.find(p=>p.id===b.dataset.paper);modal(`<div class="eyebrow">原卷完整原文</div><h2>${esc(p.title)}</h2><p class="source-label">${esc(p.structure)}</p>${originalImages(p.originalImages,p.title+' · 原卷页')}`);});
 $$('[data-homework]').forEach(b=>b.onclick=()=>{let h=D.homework.find(h=>h.chapter==b.dataset.homework);modal(`<h2>${h.title}</h2><p class="source-label">教材印刷${h.printed}页；PDF ${h.pages.join('、')}页。仅指定题号为作业。</p>${originalImages(h.pages.map(p=>'content/homework/p'+p+'.webp'),'教材原文整页')}`);});
 $$('[data-homework-ch]').forEach(b=>b.onclick=()=>{let ch=Number(b.dataset.homeworkCh),h=(HW.chapters||[]).find(x=>x.chapter===ch)||D.homework.find(x=>x.chapter===ch);if(!h)return;modal(`<h2>${esc(h.title)}</h2><p class="source-label">教材印刷 P${esc(h.printed)}；原 PDF ${h.pages.join('、')} 页。${esc(h.scopeNote||'')}</p>${originalImages(h.pages.map(p=>'content/homework/p'+p+'.webp'),'教材原文整页')}`);});
 $$('[data-hw-page]').forEach(b=>b.onclick=()=>modal(`<h2>${esc(b.dataset.hwLabel)}</h2>${originalImages(['content/homework/p'+b.dataset.hwPage+'.webp'],b.dataset.hwLabel)}`));
 $$('[data-hw-tier]').forEach(b=>b.onclick=()=>{hwTierFilter=b.dataset.hwTier;renderExams();});
 if($('#hw-ch-select'))$('#hw-ch-select').onchange=e=>{hwChFilter=e.target.value;renderExams();};
 $$('[data-open-teach]').forEach(b=>b.onclick=()=>{if(window.reviewStudio?.openTeach)window.reviewStudio.openTeach(b.dataset.openTeach);});
 $$('[data-open-hw-filter]').forEach(b=>b.onclick=()=>{if(window.reviewStudio?.openHomeworkBank)window.reviewStudio.openHomeworkBank(b.dataset.openHwFilter);});
 $$('[data-correction]').forEach(b=>b.onclick=()=>{let c=E.corrections[Number(b.dataset.correction)];modal(`<h2>${esc(c.title)}</h2><p class="article-body">${esc(c.detail)}</p>${originalImages(c.evidence,'核对依据')}`);});
 if($('#paper-filter')){$('#paper-filter').onchange=e=>renderPaperQuestions(e.target.value);renderPaperQuestions(E.papers[0]?.id);}
 math(target);
}
function renderPaperQuestions(id){let p=E.papers.find(p=>p.id===id);$('#paper-question-list').innerHTML=p.questions.map(q=>`<article class="exercise-card"><div class="tags"><span class="mini-tag">${esc(q.type)} ${q.number}</span><span class="chip">${q.chapter?'第'+q.chapter+'章':'预备知识'}</span></div><h3>${esc(q.title)}</h3><p>${esc(q.focus)}</p><button class="text-btn" data-question="${esc(q.id)}">原文与核对答案</button></article>`).join('');bindContent($('#paper-question-list'));}
function showQuestion(id){let q=selection.find(x=>x.id===id)||(E.selectedExercises||[]).find(x=>x.id===id)||D.practice.find(x=>x.id===id),paper;
 if(!q){for(const p of E.papers){q=p.questions.find(q=>q.id===id);if(q){paper=p;break;}}}
 if(!q)return;
 const images=q.originalImages||q.images;let source=typeof q.source==='object'?`《${q.source.file}》教材${q.source.textbookPrintedRange||q.source.printedPages?.join('、')||''}页 / PDF ${q.source.pdfPages.join('、')}页`:q.source||`${paper?.title} · ${q.type}${q.number} · PDF ${q.pdfPages?.join('、')}页`;
 modal(`<div class="eyebrow">${paper?'历年真题':q.type==='exercise'?'教材习题五 '+q.number:'随堂练习'} · ${esc(q.level||q.type||'')}</div><h2>${esc(q.title)}</h2><div class="source-label">${esc(source)}</div><div class="article-body">${q.statement?`<div class="article-heading">题意${images?.length?'（完整原文见下图）':''}</div><p>${textHTML(q.statement)}</p>`:''}${originalImages(images,'资料原文 · '+source)}${q.examMatch?`<div class="notice">对应真题：${esc(q.examMatch.join('；'))}</div>`:''}<details><summary class="btn soft">${q.steps?'查看分步解析与答案':'查看题型与核对答案'}</summary>${q.steps?`<ol class="steps">${q.steps.map(s=>`<li>${textHTML(s)}</li>`).join('')}</ol>`:`<p>${textHTML(q.focus||'')}</p>`}<div class="answer-box">${textHTML(q.answer)}</div>${q.note?`<div class="pitfall">${textHTML(q.note)}</div>`:''}</details></div><div class="article-actions">${q.compact?`<button class="btn primary" data-add="${q.id}">将解题模板加入${activeSide?'反面':'正面'}</button>`:''}${(q.knowledge||[]).filter(k=>D.knowledge.some(x=>x.id===k)).map(k=>`<button class="btn" data-detail="${k}">回到知识点</button>`).join('')}</div>`);
}
function renderAudio(){
 $('#main').innerHTML=heading('LISTEN → DISTILL → VERIFY','讲题音频精华','提炼教师的解题入口与易错点，按真题校正数学符号。')+`<div class="content-page"><section class="audio-bank-banner"><h2>🎙️ 按录音重点题库 · ${E.audioPriorityBank.items.length}题</h2><p>${esc(E.audioPriorityBank.summary)}</p><div class="article-actions"><button class="btn primary" data-audio-filter="audio-core">打开完整录音重点题库</button><button class="btn" data-audio-start="P0">录音 P0 专项自测 · ${E.audioPriorityBank.items.filter(i=>i.tier==='P0').length}题</button><a class="btn" href="${E.audioPriorityBank.guide}" download="随机过程_按录音重点题库.md">下载复习清单</a></div></section><div class="audio-controls"><div class="section-heading"><h3>本地音频 · ${esc(A.display_duration||'39分18秒')}</h3><span>录音不会上传</span></div><p class="source-label">${esc(A.matched_exam||'对应卷待处理确认')}。${esc(A.transcription_note||'音频重点处理中，尚未把未核对的内容加入资料库。')}</p><label class="source-label">选择原始 m4a 文件可按时间定位播放：<input id="local-audio" type="file" accept="audio/*"></label><audio id="audio-player" controls ${audioURL?`src="${audioURL}"`:''}></audio></div>${(A.highlights||[]).map(h=>`<section class="audio-note" data-audio-id="${esc(h.id)}"><button class="text-btn timestamp" data-seek="${h.start}">${esc(h.timestamp||formatTime(h.start))} · 定位播放</button><h3>${esc(h.title)}</h3><p>${textHTML(h.summary)}</p>${h.formula?`<div class="formula-box">${textHTML('$'+h.formula+'$')}</div>`:''}${h.review_note?`<p class="source-label">核对：${textHTML(h.review_note)}</p>`:''}<div class="source-label">${esc(h.exam_reference||'')}</div><div class="audio-related-questions" aria-label="本段关联题目">${(h.relatedQuestionIds||[]).map(id=>{const q=window.reviewStudio?.questions.find(q=>q.id===id),item=E.audioPriorityBank.items.find(i=>i.questionId===id);return `<button data-question="${esc(id)}">${esc(item.tier)} · ${esc(q?.label||id)}</button>`;}).join('')}</div><button class="text-btn" data-add="${esc(h.id)}">加入纸上重点</button></section>`).join('')||'<div class="notice">音频尚未完成提炼；不以机器猜测代替实际讲解。</div>'}</div>`;
 $('#local-audio').onchange=e=>{let file=e.target.files[0];if(!file)return;if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(file);$('#audio-player').src=audioURL;toast('已载入本地音频，不会上传');};
 $('#main .content-page').insertAdjacentHTML('beforeend',transcriptPanel());
 bindTranscript();
 $('#main').onclick=e=>{const b=e.target.closest('[data-seek]');if(!b)return;let audio=$('#audio-player');if(!audioURL){toast('请先选择原始音频文件');$('#local-audio').focus();return;}audio.currentTime=Number(b.dataset.seek);audio.play().catch(()=>toast('请点击播放器的播放按钮'));};bindContent($('#main'));math($('#main'));
}
function transcriptPanel(){
 const t=window.AUDIO_TRANSCRIPT;
 if(!t)return '<div class="notice">完整文字稿暂不可用。</div>';
 return `<section class="audio-transcript" aria-labelledby="transcript-title"><h2 id="transcript-title">完整录音文字稿（39分18秒 · 全程校对）</h2><p class="source-label">${esc(t.note)}</p><div class="article-actions"><a class="btn" href="content/audio-transcript.md" download="随机过程_39分18秒讲题录音完整文字稿.md">下载校对完整版 Markdown</a><a class="btn" href="content/audio-transcript-raw.txt" download="随机过程_原始机转941段.txt">下载原始机转 941 段</a></div><div class="transcript-modes" role="group" aria-label="文字稿版本"><button class="btn" data-transcript-mode="proofread" aria-pressed="true">校对可读版（按题分段）</button><button class="btn" data-transcript-mode="raw" aria-pressed="false">原始机转逐行版（对照查错）</button></div><label class="transcript-search-label" for="transcript-search">搜索录音文字稿</label><input id="transcript-search" type="search" placeholder="搜索录音文字稿关键词…" autocomplete="off"><p id="transcript-status" class="source-label" role="status" aria-live="polite"></p><div id="transcript-sections">${t.sections.map(s=>`<article class="transcript-section" id="${esc(s.id)}" data-transcript-section="${esc(s.id)}"><button class="text-btn timestamp" data-seek="${s.start}">[${esc(s.timestamp.split('–')[0])}] 定位播放</button><span class="source-label"> → ${esc(s.timestamp.split('–')[1])} · 原始段 ${s.rawStartIdx+1}–${s.rawEndIdx+1}</span><h3>${esc(s.title)}</h3><p class="source-label">${esc(s.examRef)}</p>${s.text.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}${s.annotation?`<aside class="transcript-annotation"><strong>校注（非教师引语）</strong><p>${esc(s.annotation)}</p></aside>`:''}</article>`).join('')}</div><div id="transcript-raw" hidden></div><p id="transcript-empty" class="notice" hidden>没有匹配的文字，请换个关键词。</p></section>`;
}
function bindTranscript(){
 const t=window.AUDIO_TRANSCRIPT;if(!t)return;
 const panel=$('.audio-transcript'),search=$('#transcript-search'),status=$('#transcript-status');
 let mode='proofread',rawLines=null,loading=null,rawSource='';
 const bundledRaw=()=>t.rawSegments.map(s=>`[${String(Math.floor(s.start/60)).padStart(2,'0')}:${String(Math.floor(s.start%60)).padStart(2,'0')}] ${s.text}`);
 const filter=()=>{
  if(!panel.isConnected)return;
  const query=search.value.trim().toLocaleLowerCase(),isRaw=mode==='raw';
  $('#transcript-sections').hidden=isRaw;$('#transcript-raw').hidden=!isRaw;
  panel.querySelectorAll('[data-transcript-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.transcriptMode===mode)));
  let count=0;
  if(isRaw){
   if(!rawLines){status.textContent='正在载入原始机转…';return;}
   $('#transcript-raw').innerHTML=rawLines.map((line,i)=>({line,i})).filter(({line})=>line.toLocaleLowerCase().includes(query)).map(({line,i})=>{count++;return `<p class="transcript-raw-line" data-raw-index="${i}"><button class="text-btn timestamp" data-seek="${t.rawSegments[i].start}">${esc(line.slice(0,7))}</button><span>${esc(line.slice(8))}</span></p>`;}).join('');
  }else{
   panel.querySelectorAll('[data-transcript-section]').forEach((el,i)=>{const s=t.sections[i];el.hidden=![s.title,s.examRef,s.timestamp,s.text,s.annotation].join(' ').toLocaleLowerCase().includes(query);if(!el.hidden)count++;});
  }
  $('#transcript-empty').hidden=count>0;
  status.textContent=isRaw?`原始机转：${count} / ${t.segmentCount} 段 · ${rawSource}`:`校对可读版：${count} / ${t.sections.length} 节 · 全程 00:00–39:18`;
 };
 const loadRaw=async()=>{
  if(rawLines)return;
  if(!loading)loading=(async()=>{
   const fallback=bundledRaw();
   if(location.protocol==='file:'){rawLines=fallback;rawSource='离线内置原文';return;}
   try{
    const response=await fetch('content/audio-transcript-raw.txt');if(!response.ok)throw Error('HTTP '+response.status);
    const text=await response.text(),lines=text.replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n');
    if(lines.length!==t.segmentCount||lines.some((line,i)=>line!==fallback[i]))throw Error('原文不一致');
    rawLines=lines;rawSource='原始文本文件';
   }catch{rawLines=fallback;rawSource='离线内置原文（文件不可用，已自动回退）';}
  })();
  await loading;
 };
 search.oninput=filter;
 panel.querySelectorAll('[data-transcript-mode]').forEach(b=>b.onclick=async()=>{mode=b.dataset.transcriptMode;filter();if(mode==='raw'){await loadRaw();filter();}});
 filter();
}
function formatTime(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
function showHelp(){modal(`<div class="eyebrow">快速上手 · 考前四步与打印</div><h2>这个复习网站怎么用？</h2><div class="article-body"><div class="article-heading">推荐考前四步复习路线</div><ol class="steps"><li><b>先看「一页纸教学」（16 格逐题示范）</b>：按正面 01–08 格 → 反面 09–16 格顺序看。先记绿色「考场翻页信号」，再点「遮住代入演算自测」模拟开卷查纸做题，学完直接点「用这一格自测这 N 题」。</li><li><b>按录音权重刷透 P0 必刷原题</b>：在「考前重点突击」或「练习与模考」先刷 <b>🎙️ 录音 P0 必刷核心专项（25 题）</b>；卡壳时在「题目驱动」点顶部录音定位或「📄 一页纸第 XX 格」双向跳转。</li><li><b>限时模拟整卷</b>：在「练习与模考」选 120 分钟模考 2024/2025（加练 2022/2023），作答中可点「打开 B5 速查」练查纸速度；交卷自评后用「自评待复习题」二刷错题。</li><li><b>定稿并打印双面一页纸</b>：进「双面 B5」→「真题重点预排版」载入 16 格可编辑方案（悬停卡片可点「教学」复查用法），或直接下载 <b>A4 考场预备纸 PDF</b>。</li></ol><div class="article-heading">打印、存档与搜索提示</div><ol class="steps"><li>打印务必选 <b>100% 实际大小、关闭页眉页脚、双面长边翻转</b>（B5 选 <b>ISO B5 176×250 mm</b>，勿选 JIS B5；A4 选 <b>ISO A4 210×297 mm</b>）。越界时先调整排版再打印。</li><li>「音频重点」含 16 条时间戳要点与 <b>39 分 18 秒全程校对文字稿</b>（支持搜关键词、切换 941 段原始机转）；「作业原文与核对」汇总 <b>38 条原解答勘误</b>。</li><li>右上角全局搜索可一次搜 <b>知识点 + 一页纸 16 格 + 全部 193 道题</b>；离线使用无需 AI，配置 AI Key 仅保留在当前会话。</li><li>笔记、掌握进度与草稿保存在本机浏览器，清缓存或换设备前请点 <b>「备份方案」</b> 导出 JSON，换设备后点「导入」恢复。</li></ol><div class="notice warning">历史卷面写的是“一张专用的 A4 开卷考试预备纸”；网站同时提供 B5 与 A4 双面 PDF，本次是否必须使用专用纸仍以教师通知为准。</div><div class="article-actions"><button class="btn primary" id="help-goto-teach">马上进入「一页纸教学」</button><button class="btn" id="help-goto-sprint">去刷录音 P0 必刷题</button><a class="btn" href="https://github.com/gengmj/stochastic-review-site" target="_blank" rel="noopener">查看 GitHub 仓库教程</a></div></div>`);$('#help-goto-teach').onclick=()=>{$('#detail-dialog').close();window.reviewStudio?.openTeach();};$('#help-goto-sprint').onclick=()=>{$('#detail-dialog').close();setView('sprint');};}
function download(name,body,type='application/json'){if(window.studyNative?.isAndroid){window.studyNative.saveText(name,body,type);return;}let url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function showPreset(){modal(`<div class="eyebrow">双面一页纸 · 两套可编辑预排版</div><h2>按需选用：16 格考点版 / 33 知识点满页密排版</h2><div class="article-body"><div class="article-heading">方案一：最基本的一页纸（16 格 · 10pt 宽松易读）</div><p><b>正面：</b>预备概率与条件期望、特征函数与正态、数字特征、维纳与滑窗、泊松计数与等待、分流混合与随机电报。<br><b>反面：</b>均方收敛与微积分、平稳遍历、随机三角大题、功率谱、马氏建模与压轴五步、六条正误陷阱。</p><p>B5（176×250 mm，10 pt、双栏、6 mm边距）与 A4（210×297 mm，10 pt、双栏、8 mm边距）两版可选。</p><div class="article-actions" style="margin-top:10px;padding-top:12px"><button class="btn primary" id="load-preset">载入并继续编辑</button><button class="btn soft" id="preset-teach">先学怎么用这16格（一页纸教学）</button><a class="btn" href="content/exam-core-b5.pdf" target="_blank" rel="noopener">B5 打印 PDF</a><a class="btn" href="content/exam-core-a4.pdf" target="_blank" rel="noopener">A4 考场预备纸 PDF</a><a class="btn" href="content/exam-core-b5.json" download="随机过程_双面B5_真题重点_可编辑.json">下载可编辑 JSON</a></div><div class="article-heading">方案二：全书 33 知识点 · 自由密排满页版（不规整拼图）</div><p>覆盖全书 <b>第 0–5 章全部 33 个知识点</b>，采用 12 轨不规整自由密排（短卡 1/3 宽、中卡 1/2 宽、宽公式 2/3 或整行）＋紧凑行距，把原本放不下的全部知识点完整塞进一张双面 B5，0 越界、仍可逐卡编辑和手动调宽。</p><div class="article-actions" style="margin-top:10px;padding-top:12px"><button class="btn primary" id="load-all-preset">载入全部 33 知识点（密排）</button><a class="btn" href="content/all-knowledge-b5.pdf" target="_blank" rel="noopener">全书 33 知识点 B5 PDF</a><a class="btn" href="content/all-knowledge-b5.json" download="随机过程_全书33知识点_密排B5_可编辑.json">下载 33 知识点 JSON</a></div></div>`);$('#preset-teach').onclick=()=>{$('#detail-dialog').close();window.reviewStudio?.openTeach();};$('#load-all-preset').onclick=loadAllKnowledgePreset;$('#load-preset').onclick=()=>{if(state.pages.flat().length&&!confirm('载入将替换当前两面的内容（可撤销）。需要保留当前方案时，请先点击“备份方案”。继续载入？'))return;const next=validState(structuredClone(window.B5_PRESET));commit(()=>{state.pages=next.pages;state.settings=next.settings;});activeSide=0;display='both';$('#detail-dialog').close();setView('paper');toast('已载入最基本的一页纸，可点击任一内容继续修改');};}
$('#preset-btn').onclick=showPreset;
window.b5Editor={snapshot:()=>structuredClone(state),showPreset,
 applyDraft(draft){const next=validState(structuredClone(draft));commit(()=>{state.pages=next.pages;state.settings=next.settings;});activeSide=0;display='both';if(window.reviewStudio?.openPaper)window.reviewStudio.openPaper();else setView('paper');}
};
$('#export-btn').onclick=()=>download('随机过程_B5双面备份_'+new Date().toLocaleDateString('sv-SE')+'.json',JSON.stringify(state,null,2));
$('#import-file').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>2e6)throw Error('备份文件过大（上限2MB）');let next=validState(JSON.parse(await file.text()));if(state.pages.flat().length&&!confirm('导入将替换当前两面的内容和掌握标记。当前方案已备份了吗？（仍可撤销）'))return;commit(()=>state=next);setView('paper');toast('已导入，内容仍可编辑');}catch(err){toast('无法导入：'+err.message);}};
$('#print-btn').onclick=async()=>{if(view!=='paper')setView('paper');let old=display;display='both';renderEditor();await document.fonts.ready;packPapers();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));packPapers();let overflow=checkOverflow();if(overflow.length){modal(`<h2>先调整越界内容</h2><div class="notice warning">${overflow.map(o=>(o.side?'反面':'正面')+'有 '+o.ids.length+' 项超出可打印范围').join('；')}。当前不会打印，以免截掉公式或自动缩小纸张。</div><p class="article-body">你可以直接点击工具栏的 <b>「智能省空间重排」</b> 切换为不规整自由密排＋紧凑行距，或者减少内容、调小字号/边距后再打印。</p>`);return;}window.print();};
$('#help-btn').onclick=showHelp;
$$('.dialog-close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
$$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
window.addEventListener('resize',()=>{fitPapers();requestAnimationFrame(checkOverflow);});
window.addEventListener('hashchange',()=>{let v=location.hash.slice(1);if(v!==view)setView(v);});
window.addEventListener('beforeprint',()=>{if(view!=='paper')setView('paper');packPapers();});
if(!document.body.classList.contains('reference-layout')){
 setView(location.hash.slice(1)||'paper');
 if(new URLSearchParams(location.search).get('preset')==='exam-core')showPreset();
}
if(saveError){$('#save-state').textContent='未载入旧方案，请检查备份';toast('原本机数据未载入；请先检查已有备份，避免覆盖');}
if(!window.studyNative?.isAndroid&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
