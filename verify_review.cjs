const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {monitor}=require('./verification_helpers.cjs');
(async()=>{
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const ctx=await browser.newContext({viewport:{width:1512,height:1050},acceptDownloads:true}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const clean=await monitor(page);
 const base=process.env.REVIEW_URL||'http://127.0.0.1:1312',out=path.join(__dirname,'verification/reference-v2');fs.mkdirSync(out,{recursive:true});
 await page.clock.install();const response=await page.goto(base);assert.equal(response.status(),200);await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('.network-node').count(),33);assert.equal(await page.locator('.review-nav button.active').textContent(),'知识网络');
 await page.screenshot({path:path.join(out,'network.png'),fullPage:true});
 // 图谱拖动、保存和缩放。
 let node=page.locator('[data-node="moments"]'),box=await node.boundingBox();
 await page.mouse.move(box.x+40,box.y+25);await page.mouse.down();await page.mouse.move(box.x+75,box.y+47,{steps:5});await page.mouse.up();
 const pos=await node.evaluate(e=>[e.style.left,e.style.top]);await page.reload();assert.deepEqual(await page.locator('[data-node="moments"]').evaluate(e=>[e.style.left,e.style.top]),pos);
 await page.locator('#graph-in').click();assert.notEqual(await page.locator('#graph-zoom').textContent(),'100%');
 await page.locator('[data-node="moments"]').click();assert.equal(await page.locator('.studio-triple').count(),1);
 assert.ok((await page.locator('.reading').textContent()).includes('期望、二阶矩与方差'));
 await page.locator('#mask-formula').click();assert.ok(await page.locator('#knowledge-formula').evaluate(e=>e.classList.contains('masked')));await page.locator('#mask-formula').click();
 await page.locator('#knowledge-mastery').click();assert.equal(await page.locator('#review-progress').textContent(),'1 / 33 已掌握');
 await page.locator('#knowledge-add').click();
 await page.locator('[data-collapse="left"]').click();assert.ok(await page.locator('.studio-triple').evaluate(e=>e.classList.contains('left-collapsed')));await page.locator('[data-collapse="left"]').click();
 let split=await page.locator('[data-split="right"]').boundingBox();await page.mouse.move(split.x+3,split.y+80);await page.mouse.down();await page.mouse.move(split.x-60,split.y+80,{steps:5});await page.mouse.up();
 assert.equal(await page.locator('.studio-triple').evaluate(e=>parseFloat(e.style.getPropertyValue('--right'))),453);
 await page.screenshot({path:path.join(out,'knowledge.png'),fullPage:true});
 // 题目驱动：按来源筛选，教材原文、分步解与关联知识。
 await page.locator('.review-nav [data-view="questions"]').click();await page.locator('#question-source').selectOption('exam2025');assert.equal(await page.locator('#question-tree-list .tree-item').count(),23);
 await page.locator('#question-source').selectOption('book');await page.locator('#question-search').fill('吸收');await page.locator('[data-open-q="ch5-24"]').first().click();
 await page.locator('.reading .source-fold summary').click();assert.ok((await page.locator('.reading').textContent()).includes('全链非遍历'));assert.ok(await page.locator('.studio-source .original-image').count());
 await page.screenshot({path:path.join(out,'questions.png'),fullPage:true});
 await page.locator('.reading [data-open-k="classes"]').click();assert.ok((await page.locator('.reading h1').textContent()).includes('状态分类'));
 // 全局搜索直达。
 await page.locator('#global-search').fill('均方积分');await page.locator('#global-results [data-open-k="ms-integral"]').click();assert.ok((await page.locator('.reading h1').textContent()).includes('均方积分'));
 // 可选BYOK：只用路由模拟，绝不真实调用付费服务；密钥不进入B5备份。
 await page.locator('#ai-settings-btn').click();await page.locator('#ai-url').fill('https://example.test');await page.locator('#ai-model').fill('mock-model');await page.locator('#ai-key').fill('test-only-not-a-real-key');await page.locator('#ai-config [type=submit]').click();
 let requestBody;
 await page.route('https://example.test/chat/completions',async route=>{requestBody=route.request().postDataJSON();await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'测试回答：$EX=2$。'}}]})});});
 await page.locator('#toggle-ai').click();await page.locator('#ai-question').fill('解释均方积分');await page.locator('#ai-send').click();await page.locator('#ai-response').getByText('测试回答：',{exact:false}).waitFor();assert.ok(requestBody.messages[0].content.includes('均方积分'));
 await page.locator('.review-nav [data-view="paper"]').click();assert.equal(await page.locator('.paper-block').count(),1);
 const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#export-btn').click()]);await dl.saveAs(path.join(out,'paper-backup.json'));assert.ok(!fs.readFileSync(path.join(out,'paper-backup.json'),'utf8').includes('test-only-not-a-real-key'));
  // B5原方案与16项预排版继续可载入、编辑和打印。
  await page.locator('#preset-btn').click();page.once('dialog',d=>d.accept());await page.locator('#load-preset').click();assert.equal(await page.locator('.paper-block').count(),16);await page.evaluate(()=>document.fonts.ready);assert.deepEqual(await page.evaluate(()=>checkOverflow()),[]);
 await page.pdf({path:path.join(out,'b5-regression.pdf'),preferCSSPageSize:true,printBackground:true});
 // 重点路线与旧资料入口。
 await page.locator('.review-nav [data-view="sprint"]').click();assert.equal(await page.locator('.sprint-module').count(),6);await page.screenshot({path:path.join(out,'sprint.png'),fullPage:true});
 // 练习草稿持久化，交卷自评、错题筛选。
 await page.locator('.review-nav [data-view="practice"]').click();await page.locator('#practice-minutes').selectOption('15');await page.locator('[data-start="warm"]').click();await page.locator('#quiz-answer').fill('EY=3，Var(Y)=12');await page.reload();assert.equal(await page.locator('#quiz-answer').inputValue(),'EY=3，Var(Y)=12');
 await page.screenshot({path:path.join(out,'practice.png'),fullPage:true});
 page.once('dialog',d=>d.accept());await page.locator('#quiz-submit').click();assert.ok((await page.locator('.quiz-feedback').textContent()).includes('12'));await page.locator('[data-rating="0"]').click();
 await page.locator('.review-nav [data-view="questions"]').click();await page.locator('#question-search').fill('');await page.locator('#question-source').selectOption('wrong');assert.equal(await page.locator('#question-tree-list .tree-item').count(),1);
 // 倒计时到期自动交卷，不丢失草稿。
 await page.locator('.review-nav [data-view="practice"]').click();page.once('dialog',d=>d.accept());await page.locator('#quiz-submit').click();await page.locator('#practice-minutes').selectOption('15');await page.locator('[data-start="exam2024"]').click();await page.clock.fastForward(15*60*1000+1100);assert.equal(await page.locator('#practice-clock').textContent(),'已交卷');
 // 移动端三栏切换与页面宽度。
 await page.setViewportSize({width:390,height:844});await page.locator('.review-nav [data-view="knowledge"]').click();await page.locator('[data-mobile="right"]').click();assert.ok(await page.locator('[data-pane="right"]').isVisible());await page.locator('[data-mobile="center"]').click();assert.ok(await page.locator('[data-pane="center"]').isVisible());
 await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 assert.deepEqual(errors,[]);
  const counts=await page.evaluate(()=>({questions:reviewStudio.questions.length,papers:EXAMS.papers.length,examQuestions:EXAMS.papers.reduce((n,p)=>n+p.questions.length,0)}));
  assert.equal(counts.questions,193);assert.equal(counts.examQuestions,104);assert.equal(counts.papers,5);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({errors,...await clean(),...counts,networkNodes:33,knowledge:33,presetBlocks:16,practiceSaved:true,timerAutoSubmit:true,byokMockOnly:true,mobilePanes:true,b5Overflow:[]},null,2));
 console.log('reference-v2 checks passed');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
