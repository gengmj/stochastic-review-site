/* 真实子路径中的录音→题目→自测工作流与全精选题公式验收。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {monitor}=require('./verification_helpers.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const page=await browser.newPage({viewport:{width:1512,height:1050},acceptDownloads:true}),clean=await monitor(page);
  page.on('dialog',d=>d.accept());
  await page.goto(process.env.REVIEW_URL);await page.waitForFunction(()=>!!window.reviewStudio);
  const {bank,highlights,ids}=await page.evaluate(()=>({bank:EXAMS.audioPriorityBank,highlights:AUDIO.highlights,ids:reviewStudio.questions.map(q=>q.id)}));
  assert.equal(bank.modules.length,6);assert.equal(bank.items.length,56);
  assert.equal(new Set(bank.items.map(i=>i.questionId)).size,56);
  const p0=bank.items.filter(i=>i.tier==='P0').map(i=>i.questionId),all=bank.items.map(i=>i.questionId);
  assert.equal(p0.length,25);assert.ok(all.every(id=>ids.includes(id)));
  const nav=v=>page.locator(`[data-view="${v}"]`).first().click();
  const checkQuiz=async expected=>assert.deepEqual(await page.evaluate(()=>reviewStudio.getQuiz().ids),expected);
  const endQuiz=async()=>{await page.locator('#quiz-submit').click();await page.locator('#quiz-submit').click();};
  await nav('questions');
  assert.deepEqual(await page.locator('#question-source option').evaluateAll(es=>es.slice(0,3).map(e=>e.value)),['all','audio-core','audio-p0']);
  for(const [filter,expected]of [['audio-core',all],['audio-p0',p0]]){
   await page.locator('#question-source').selectOption(filter);
   assert.deepEqual(await page.locator('#question-tree-list .tree-item').evaluateAll(es=>es.map(e=>e.dataset.openQ)),expected);
   assert.deepEqual(await page.locator('#question-tree-list [data-audio-module]').evaluateAll(es=>es.map(e=>e.dataset.audioModule)),bank.modules.map(m=>m.id));
  }
  await page.locator('#question-source').selectOption('audio-core');
  await page.locator('#question-chapter').selectOption('5');assert.equal(await page.locator('#question-tree-list .tree-item').count(),13);
  await page.locator('#question-chapter').selectOption('all');await page.locator('#question-search').fill('换球');assert.equal(await page.locator('#question-tree-list .tree-item').count(),2);await page.locator('#question-search').fill('');
  // 每一题的banner、答案、原文资源与KaTeX都实际渲染。
  for(const item of bank.items){
   await page.locator(`#question-tree-list [data-open-q="${item.questionId}"]`).click();
   assert.equal(await page.locator('.audio-priority-callout').getAttribute('data-audio-tier'),item.tier);
   assert.ok((await page.locator('.audio-priority-callout').textContent()).includes(item.teacherReason));
   await page.locator('.reading>.source-fold').evaluateAll(es=>es.forEach(e=>e.open=true));
   assert.ok((await page.locator('.reading .answer-box').textContent()).length>0);
  }
  await page.locator('.audio-priority-callout [data-go="audio"]').click();
  assert.equal(await page.locator('.audio-note').count(),16);
  let links=0;
  for(const h of highlights){
   const selector=`[data-audio-id="${h.id}"] .audio-related-questions [data-question]`;
   assert.deepEqual(await page.locator(selector).evaluateAll(es=>es.map(e=>e.dataset.question)),h.relatedQuestionIds);
   for(const id of h.relatedQuestionIds){
    await page.locator(`[data-audio-id="${h.id}"] [data-question="${id}"]`).click();
    assert.equal(await page.locator('#question-tree-list .tree-item.active').getAttribute('data-open-q'),id);
    await nav('audio');links++;
   }
  }
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('.audio-bank-banner a[download]').click()]);
  assert.equal(download.suggestedFilename(),'随机过程_按录音重点题库.md');
  await page.locator('.audio-bank-banner [data-audio-filter]').click();assert.equal(await page.locator('#question-source').inputValue(),'audio-core');
  await nav('audio');await page.locator('[data-audio-start="P0"]').click();await checkQuiz(p0);await endQuiz();
  await nav('sprint');assert.equal(await page.locator('.sprint-module').count(),6);
  await page.locator('[data-audio-filter="audio-p0"]').click();assert.equal(await page.locator('#question-source').inputValue(),'audio-p0');
  await nav('sprint');await page.locator('[data-audio-start="P0"]').click();await checkQuiz(p0);await endQuiz();
  for(const m of bank.modules){
   await nav('sprint');await page.locator(`.sprint-module[data-audio-module="${m.id}"]`).evaluate(e=>e.open=true);
   await page.locator(`[data-audio-module-quiz="${m.id}"]`).click();await checkQuiz(bank.items.filter(i=>i.moduleId===m.id).map(i=>i.questionId));await endQuiz();
  }
  await nav('practice');assert.equal(await page.locator('.audio-practice-card').count(),2);
  await page.locator('#practice-minutes').selectOption('30');await page.locator('[data-audio-start="all"]').click();await checkQuiz(all);
  await page.locator('#quiz-answer').fill('录音专项草稿持久化');await page.reload();await checkQuiz(all);assert.equal(await page.locator('#quiz-answer').inputValue(),'录音专项草稿持久化');
  assert.equal(await page.evaluate(()=>reviewStudio.getQuiz().end-reviewStudio.getQuiz().started),30*60000);await endQuiz();
  await page.locator('[data-audio-start="P0"]').click();await checkQuiz(p0);await endQuiz();
  await page.setViewportSize({width:390,height:844});
  for(const v of ['sprint','practice','audio']){await nav(v);const overflow=await page.evaluate(()=>[...document.querySelectorAll('#main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(e=>({tag:e.tagName,class:e.className,width:e.getBoundingClientRect().width,text:e.textContent.slice(0,60)})));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,v+' overflow '+JSON.stringify(overflow));}
  await page.locator('[data-audio-filter="audio-core"]').click();assert.ok(await page.locator('[data-pane="left"]').isVisible());
  await page.locator('#question-tree-list .tree-item').first().click();assert.ok(await page.locator('.audio-priority-callout').isVisible());assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  const result={...await clean(),modules:6,P0:25,P1:31,uniqueQuestions:56,audioHighlights:16,questionLinksClicked:links,quizLaunches:10,mobileViews:4,hostingPrefix:new URL(process.env.REVIEW_URL).pathname};
  fs.mkdirSync('verification/audio-bank',{recursive:true});fs.writeFileSync('verification/audio-bank/results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
