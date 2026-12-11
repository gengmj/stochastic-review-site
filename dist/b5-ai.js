/* AI 负责选题和优先级；正文来自核对过的资料库，排版由真实 B5 DOM 测量。 */
(() => {
'use strict';
const DRAFT_KEY='stochastic-b5-ai-draft-v1',BACKUP_KEY='stochastic-b5-before-ai-v1';
const refs=new Map((window.B5_SOURCES?.sources||[]).map(x=>[x.id,x.references]));
const catalog=[
 ...window.B5_PRESET.pages.flat().map(x=>({...x,kind:'真题综合模板',refs:refs.get(x.id)||[]})),
 ...window.STUDY.knowledge.map(x=>({id:x.id,title:x.title,body:x.compact||x.summary,kind:'知识点',refs:[...new Set(window.reviewStudio.questions.filter(q=>q.kind==='past'&&q.topicIds.includes(x.id)).map(q=>q.label))].slice(0,8)})),
 ...window.EXAMS.chapter5Selection.map(x=>({id:x.id,title:x.title,body:x.compact,kind:'第五章题型',refs:['习题五 '+x.number,...(x.examMatch||[])]})),
 ...window.AUDIO.highlights.map(x=>({id:x.id,title:x.title,body:x.compact||[x.summary,x.formula?'$'+x.formula+'$':''].filter(Boolean).join('\n'),kind:'音频重点',refs:[x.exam_reference,'音频 '+x.timestamp].filter(Boolean)}))
].filter(x=>typeof x.body==='string'&&x.body);
const byId=new Map(catalog.map(x=>[x.id,x]));
const dialog=document.createElement('dialog');dialog.id='b5-ai-dialog';dialog.setAttribute('aria-label','AI 选编双面 B5');document.body.append(dialog);
let draft=null,busy=false,error='',revision=0,plan=null;
const prefDefaults={goal:'均衡覆盖2020–2025真题',note:'',keep:false};
let prefs={...prefDefaults};
try{const v=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');if(v?.version===1){draft=validate(v.result);prefs={...prefs,...v.prefs};}}catch{}

function validate(value){
 if(!value||typeof value.summary!=='string'||value.summary.length>1200||!Array.isArray(value.selection)||!value.selection.length||value.selection.length>22)throw Error('模型结果格式不完整：需要选编说明和 1–22 项候选');
 const seen=new Set();
 const selection=value.selection.map(x=>{
  if(!x||!byId.has(x.id)||seen.has(x.id)||![0,1].includes(x.side)||typeof x.reason!=='string'||!x.reason.trim()||x.reason.length>400)throw Error('模型返回了未知、重复或格式错误的条目；当前纸张未改动，请重试');
  seen.add(x.id);return {id:x.id,side:x.side,reason:x.reason.trim(),checked:x.checked!==false};
 });
 return {summary:value.summary,selection,base:typeof value.base==='string'?value.base:'',locked:value.locked?validState(value.locked):null};
}
function persist(){try{if(draft)localStorage.setItem(DRAFT_KEY,JSON.stringify({version:1,result:draft,prefs}));}catch{toast('草稿未能保存在本机；请应用后导出 JSON 备份');}}
function readPrefs(){prefs={goal:dialog.querySelector('#b5-ai-goal').value,note:dialog.querySelector('#b5-ai-note').value.trim(),keep:dialog.querySelector('#b5-ai-keep').checked};}
function currentSignature(){const s=window.b5Editor.snapshot();return JSON.stringify({pages:s.pages,settings:s.settings});}
function evidence(){return {
 papers:window.EXAMS.papers.map(p=>({id:p.id,title:p.title,questions:p.questions.map(q=>({type:q.type,number:q.number,title:q.title,focus:q.focus,statement:q.statement?.slice(0,1200),steps:q.steps,answer:q.answer,note:q.note}))})),
 corrections:window.EXAMS.corrections,
 audio:{matchedExam:window.AUDIO.matched_exam,note:window.AUDIO.transcription_note,highlights:window.AUDIO.highlights.map(h=>({title:h.title,timestamp:h.timestamp,summary:h.summary,formula:h.formula,exam:h.exam_reference,correction:h.review_note}))},
 catalog:catalog.map(c=>({id:c.id,title:c.title,kind:c.kind,references:c.refs,body:c.body}))
};}
function open(){error='';render();if(!dialog.open)dialog.showModal();if(draft)layout();}
function close(){revision++;dialog.close();dialog.innerHTML='';}
function render(){
 const count=window.b5Editor.snapshot().pages.flat().length;
 dialog.innerHTML=`<button class="dialog-close" id="b5-ai-close" aria-label="关闭 AI 选编">×</button><div class="eyebrow">2020–2025真题 × 音频重点</div><h2>让 AI 选重点，排成双面 B5</h2><p class="b5-ai-intro">从已核对的知识点与题型中筛选，保留核心公式、解题步骤和易错条件。先预览，再应用；正文仍可逐项修改。</p>
 <div class="b5-ai-setup"><label>选编侧重<select id="b5-ai-goal">${['均衡覆盖2020–2025真题','计算大题与解题步骤优先','基础公式与易错条件优先'].map(x=>`<option ${prefs.goal===x?'selected':''}>${x}</option>`).join('')}</select></label><label>补充要求（可不填）<textarea id="b5-ai-note" rows="2" maxlength="600" placeholder="例如：我对马氏链和均方不熟，少放基础期望，保留换球与吸收链步骤。">${esc(prefs.note)}</textarea></label><label class="b5-lock"><input id="b5-ai-keep" type="checkbox" ${prefs.keep?'checked':''}>锁定当前纸上 ${count} 项，AI 只补充剩余空间</label></div>
 <div class="b5-ai-start"><button class="btn primary" id="b5-ai-generate" ${busy?'disabled':''}>${busy?'正在选编…':'根据真题与音频生成'}</button><button class="btn" id="b5-ai-config">${window.studyAI.ready()?'AI 接口设置':'先配置 AI 接口'}</button><button class="text-btn" id="b5-ai-offline">使用离线预排版</button></div>
 <p class="source-label b5-ai-privacy">生成会联网发送5组多年真题摘要、已核对音频重点和候选正文；2020–2021仅课件摘题。锁定时另发送当前条目标题。原卷图片、录音、API Key 不进入方案备份。模型服务按你的账户计费。离线预排版无需 AI。</p>
 <div id="b5-ai-status" role="status" aria-live="polite">${busy?'模型正在选题，完成后会保留为草稿，不会自动覆盖纸张。':''}</div><div id="b5-ai-error" class="notice warning" ${error?'':'hidden'}>${esc(error)}</div>
 <div id="b5-ai-result">${draft?resultHTML():''}</div>
 <div class="b5-ai-footer"><button class="text-btn" id="b5-ai-restore" ${localStorage.getItem(BACKUP_KEY)?'':'hidden'}>恢复上次应用前的方案</button><span class="source-label">生成与取消预览均不改动当前复习纸。</span></div>`;
 dialog.querySelector('#b5-ai-close').onclick=close;
 dialog.querySelector('#b5-ai-config').onclick=()=>{readPrefs();close();window.studyAI.settings(open);};
 dialog.querySelector('#b5-ai-offline').onclick=()=>{close();window.b5Editor.showPreset();};
 dialog.querySelector('#b5-ai-generate').onclick=generate;
 dialog.querySelector('#b5-ai-restore').onclick=()=>{try{const s=JSON.parse(localStorage.getItem(BACKUP_KEY));if(!confirm('恢复上次 AI 应用前的两面内容和排版？当前修改可撤销。'))return;window.b5Editor.applyDraft(s);close();toast('已恢复 AI 应用前的方案');}catch(e){showError('无法恢复：'+e.message);}};
 if(draft)bindResult();
}
function resultHTML(){return `<section class="b5-ai-result-head"><h3>选编草稿</h3><p>${textHTML(draft.summary)}</p><div class="notice">正文10 pt、双栏、6 mm边距；锁定当前内容时沿用原排版。程序实测每项尺寸，不通过缩小字号硬塞。勾选、取消或换面后会重新检查。</div></section><div class="b5-ai-apply-row"><button class="btn primary" id="b5-ai-apply" disabled>检查版面中…</button><button class="btn" id="b5-ai-draft-export" disabled>备份预览 JSON</button><span class="source-label">应用前保留自动备份，应用后可继续编辑、增删、排序、换面与导出 PDF。</span></div><div class="b5-ai-workspace"><section><div class="b5-ai-list-title"><h3>入选理由与出处</h3><span class="source-label">按 AI 给出的优先级排列</span></div><div id="b5-ai-choices">${draft.selection.map((s,i)=>{const c=byId.get(s.id);return `<article class="b5-ai-choice" data-choice="${esc(s.id)}"><div class="b5-choice-title"><label><input type="checkbox" data-b5-check="${esc(s.id)}" ${s.checked?'checked':''}><b>${i+1}. ${esc(c.title)}</b></label><select data-b5-side="${esc(s.id)}" aria-label="${esc(c.title)}优先放在"><option value="0" ${s.side===0?'selected':''}>正面</option><option value="1" ${s.side===1?'selected':''}>反面</option></select></div><p>${esc(s.reason)}</p><div class="source-label">${esc(c.kind)} · ${esc(c.refs.join('；')||'课程知识补充')}</div><span class="b5-choice-fit" data-fit="${esc(s.id)}"></span><details><summary>查看公式与步骤</summary><div class="b5-candidate-body">${textHTML(c.body)}</div></details></article>`;}).join('')}</div><label class="b5-add-label">还想补充一项？<select id="b5-ai-add"><option value="">从资料库选择</option>${catalog.filter(c=>!draft.selection.some(s=>s.id===c.id)).map(c=>`<option value="${esc(c.id)}">${esc(c.kind)} · ${esc(c.title)}</option>`).join('')}</select></label></section><section class="b5-ai-preview-pane"><h3>实际纸面预览</h3><div id="b5-ai-fit-summary" role="status"></div><div id="b5-ai-preview"></div></section></div>`;}
function bindResult(){
 dialog.querySelectorAll('[data-b5-check]').forEach(e=>e.onchange=()=>{draft.selection.find(s=>s.id===e.dataset.b5Check).checked=e.checked;persist();layout();});
 dialog.querySelectorAll('[data-b5-side]').forEach(e=>e.onchange=()=>{draft.selection.find(s=>s.id===e.dataset.b5Side).side=Number(e.value);persist();layout();});
 dialog.querySelector('#b5-ai-add').onchange=e=>{if(!e.target.value)return;if(draft.selection.length>=22)draft.selection=draft.selection.filter(s=>s.checked);if(draft.selection.length>=22){toast('草稿最多22项，请先取消一项再补充，或应用后在编辑器添加');return;}draft.selection.push({id:e.target.value,side:0,reason:'手动补充',checked:true});persist();dialog.querySelector('#b5-ai-result').innerHTML=resultHTML();bindResult();};
 dialog.querySelector('#b5-ai-apply').onclick=apply;
 dialog.querySelector('#b5-ai-draft-export').onclick=()=>{if(plan&&!plan.overflow)download('随机过程_AI选编_B5预览.json',JSON.stringify(plan.state,null,2));};
 math(dialog.querySelector('#b5-ai-choices'));layout();
}
function showError(message){error=message;const e=dialog.querySelector('#b5-ai-error');if(e){e.hidden=false;e.textContent=message;}else toast(message);}
async function generate(){
 if(busy)return;readPrefs();if(!window.studyAI.ready()){showError('先配置自己的 AI 接口，再点击生成。也可直接使用离线预排版。');return;}
 busy=true;error='';const snapshot=window.b5Editor.snapshot(),base=currentSignature();
 const preferences={goal:prefs.goal,note:prefs.note,keep:prefs.keep,locked:prefs.keep?snapshot.pages.flat().map(x=>({title:x.title,sourceId:x.sourceId})):[],paper:'ISO B5 正反两面，10pt正文，双栏，6mm边距；最多22项，宁少勿重复'};
 render();
 try{
  let raw=await window.studyAI.selectB5(evidence(),preferences);
  raw=raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  let value;try{value=JSON.parse(raw);}catch{throw Error('模型未返回完整 JSON，当前复习纸未改动；请重试。');}
  const result=validate(value);result.base=base;result.locked=prefs.keep?snapshot:null;draft=result;persist();
 }catch(e){error=e.message||'生成失败，请检查网络与服务配置';}
 finally{busy=false;if(dialog.open)render();else toast(error||'AI 选编草稿已生成，打开“AI 选编 B5”查看');}
}
function blockHTML(b){return `<article class="paper-block" ${b.size?`style="font-size:${b.size}pt"`:''}><h3>${esc(b.title)}</h3><div class="block-body">${textHTML(b.body)}</div></article>`;}
function fits(sheet){const c=sheet.querySelector('.paper-content'),cr=c.getBoundingClientRect();return [...c.children].every(b=>{const r=b.getBoundingClientRect();return r.right<=cr.right+.7&&r.bottom<=cr.bottom+.7&&[...b.querySelectorAll('.katex-html')].every(k=>k.getBoundingClientRect().right<=Math.min(cr.right,r.right)+.7);});}
async function layout(){
 const run=++revision;if(!draft||!dialog.open)return;
 const target=dialog.querySelector('#b5-ai-preview'),applyButton=dialog.querySelector('#b5-ai-apply');if(!target)return;
 applyButton.disabled=true;
 const snapshot=window.b5Editor.snapshot(),base=draft.locked||{...snapshot,pages:[[],[]],settings:{font:10,columns:2,margin:6}},settings=base.settings;
 const pages=structuredClone(base.pages),lockedIDs=new Set(pages.flat().map(b=>b.sourceId).filter(Boolean));
 const selections=draft.selection.filter(s=>s.checked&&!lockedIDs.has(s.id));
 target.innerHTML=[0,1].map(i=>`<div class="b5-preview-unit"><div class="b5-preview-label">${i?'反面':'正面'}</div><div class="b5-preview-frame"><div class="b5-preview-sheet" style="--paper-size:${settings.font}pt;--margin:${settings.margin}mm;--cols:${settings.columns}"><div class="paper-content"></div></div></div></div>`).join('');
 const zoom=Math.min(.68,(target.clientWidth-12)/(176*96/25.4));target.style.setProperty('--draft-zoom',Math.max(.2,zoom));
 const sheets=[...target.querySelectorAll('.b5-preview-sheet')];
 function paint(side){sheets[side].firstElementChild.innerHTML=pages[side].map(blockHTML).join('');math(sheets[side]);}
 // 先渲染候选以载入所需公式字体，再做容量测量。
 for(let i=0;i<2;i++){sheets[i].firstElementChild.innerHTML=[...pages[i],...selections.filter(s=>s.side===i).map(s=>byId.get(s.id))].map(blockHTML).join('');math(sheets[i]);}
 await document.fonts.ready;if(run!==revision||!dialog.open)return;
 paint(0);paint(1);const overflow=!sheets.every(fits),placed=new Map(),omitted=[];
 if(!overflow)for(const s of selections){const c=byId.get(s.id),b={id:'ai-'+s.id,sourceId:s.id,title:c.title,body:c.body,size:0};let side=null;
  for(const i of [s.side,1-s.side]){pages[i].push(b);paint(i);if(fits(sheets[i])){side=i;break;}pages[i].pop();paint(i);}
  if(side===null)omitted.push(s.id);else placed.set(s.id,side);
 }
 for(const s of draft.selection){const label=dialog.querySelector(`[data-fit="${CSS.escape(s.id)}"]`);label.classList.remove('does-not-fit');
  if(!s.checked)label.textContent='已取消';else if(lockedIDs.has(s.id))label.textContent='已在锁定内容中保留';else if(overflow){label.textContent='锁定内容已有越界，尚未补充';label.classList.add('does-not-fit');}else if(placed.has(s.id))label.textContent='已排入'+(placed.get(s.id)?'反面':'正面')+(placed.get(s.id)!==s.side?'（按剩余空间调整）':'');else{label.textContent='未排入：两面剩余空间不足，或公式过宽；可取消其他项后重排';label.classList.add('does-not-fit');}}
 const total=pages.flat().length,lockedCount=base.pages.flat().length;
 const status=dialog.querySelector('#b5-ai-fit-summary');status.textContent=overflow?'锁定的原内容已有越界。请先调整原纸，或取消锁定后重新生成。':`已保留 ${lockedCount} 项，新增 ${placed.size} 项；正面 ${pages[0].length} 项，反面 ${pages[1].length} 项。${omitted.length?'另有 '+omitted.length+' 项未排入，见左侧标记。':'两面均无越界。'}`;
 status.className=overflow||omitted.length?'notice warning':'notice';
 plan={state:{...snapshot,pages,settings},overflow,total,omitted};
 applyButton.disabled=overflow||!total;applyButton.textContent=overflow?'先解决锁定内容的越界':`应用 ${total} 项到双面 B5${omitted.length?'（'+omitted.length+'项未排入）':''}`;
 dialog.querySelector('#b5-ai-draft-export').disabled=overflow||!total;
}
function apply(){
 if(!plan||plan.overflow||!plan.total)return;
 const current=window.b5Editor.snapshot(),changed=draft.base&&draft.base!==currentSignature();
 const warning=(changed?'生成后原纸已有新修改。':'')+(current.pages.flat().length?'将用预览替换当前两面；会保留应用前自动备份，也可撤销。':'将把预览放入当前两面。')+(plan.omitted.length?'有 '+plan.omitted.length+' 项因容量未排入。':'')+'确认应用？';
 if(!confirm(warning))return;
 try{localStorage.setItem(BACKUP_KEY,JSON.stringify(current));window.b5Editor.applyDraft(plan.state);close();toast('已应用 AI 选编，可点击纸上内容继续修改');}catch(e){showError('应用失败，请先备份当前方案：'+e.message);}
}
document.querySelector('#b5-ai-btn').onclick=open;
document.querySelectorAll('[data-b5-ai]').forEach(b=>b.onclick=open);
dialog.addEventListener('close',()=>{revision++;if(!dialog.open)dialog.innerHTML='';});
window.addEventListener('resize',()=>{if(dialog.open&&draft)layout();});
})();
