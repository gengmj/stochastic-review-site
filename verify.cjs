const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 const context=await browser.newContext({viewport:{width:1512,height:1050},acceptDownloads:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=process.env.REVIEW_URL||'file:///F:/sjgc/stochastic-review/dist/index.html';
 const out=path.join(__dirname,'verification');fs.mkdirSync(out,{recursive:true});
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('.paper').count(),2);assert.equal(await page.locator('.paper-block').count(),0);
 await page.screenshot({path:path.join(out,'desktop-blank.png'),fullPage:true});
 await page.pdf({path:path.join(out,'blank-b5.pdf'),preferCSSPageSize:true,printBackground:true});
 await page.locator('[data-add="moments"]').click();
 assert.equal(await page.locator('#paper-0 .paper-block').count(),1);
 await page.locator('[data-select-side="1"]').click();
 await page.locator('[data-add="conditional"]').click();
 assert.equal(await page.locator('#paper-1 .paper-block').count(),1);
 await page.locator('#paper-0 .paper-block').click();
 await page.locator('#edit-title').fill('均值方差 · 已编辑');await page.locator('#block-form [type=submit]').click();
 assert.equal(await page.locator('#paper-0 h3').textContent(),'均值方差 · 已编辑');
 // 同面编辑不改变原有顺序；换面、前后移动、删除与撤销。
 await page.locator('[data-select-side="0"]').click();await page.locator('[data-add="space"]').click();
 let second=await page.locator('#paper-0 .paper-block').nth(1).getAttribute('data-block');
 await page.locator(`[data-block="${second}"]`).hover(); await page.locator(`[data-move="${second}"][data-dir="-1"]`).click({force:true});
 assert.equal(await page.locator('#paper-0 .paper-block').first().getAttribute('data-block'),second);
 await page.locator(`[data-block="${second}"]`).hover(); await page.locator(`[data-flip="${second}"]`).click({force:true});
 assert.equal(await page.locator('#paper-1 .paper-block').count(),2);
 await page.locator(`[data-block="${second}"]`).hover(); await page.locator(`[data-remove="${second}"]`).click({force:true});
 assert.equal(await page.locator('#paper-1 .paper-block').count(),1);
 await page.locator('#undo-btn').click();assert.equal(await page.locator('#paper-1 .paper-block').count(),2);
 await page.reload();assert.equal(await page.locator('.paper-block').count(),3);
 // 备份下载与有效导入。
 const download=await Promise.all([page.waitForEvent('download'),page.locator('#export-btn').click()]);
 await download[0].saveAs(path.join(out,'backup.json'));
 const backup=JSON.parse(fs.readFileSync(path.join(out,'backup.json'),'utf8'));assert.equal(backup.pages.flat().length,3);
 page.on('dialog',d=>d.accept());
 await page.locator('#import-file').setInputFiles(path.join(out,'backup.json'));
 await page.waitForTimeout(100);assert.equal(await page.locator('.paper-block').count(),3);
 // 不信任导入内容；HTML只作为文字。
 let unsafe=structuredClone(backup);unsafe.pages[0][0].body='<img src=x onerror="alert(1)">';
 fs.writeFileSync(path.join(out,'unsafe.json'),JSON.stringify(unsafe));await page.locator('#import-file').setInputFiles(path.join(out,'unsafe.json'));
 await page.waitForTimeout(100);assert.equal(await page.locator('.block-body img').count(),0);
 await page.locator('#import-file').setInputFiles(path.join(out,'backup.json'));await page.waitForTimeout(100);
 // 所有页面及所有知识点/题目打开都不报错。
 for(const v of ['learn','graph','exams','audio']){await page.locator(`[data-view="${v}"]`).click();await page.screenshot({path:path.join(out,v+'.png'),fullPage:true});}
 await page.locator('[data-view="exams"]').click();
 await page.locator('[data-question="ch5-24"]').click();
 await page.locator('#detail-dialog details summary').click();await page.screenshot({path:path.join(out,'ch5-detail.png'),fullPage:true});
 assert.ok((await page.locator('#detail-dialog .original-image').count())>0);await page.locator('#detail-dialog .dialog-close').click();
 let mathErrors=[];
 for(const id of await page.evaluate(()=>STUDY.knowledge.map(k=>k.id))){await page.evaluate(id=>showItem(id),id);mathErrors.push(...await page.locator('#detail-dialog .katex-error').allTextContents());await page.locator('#detail-dialog .dialog-close').click();}
 // 所有资源真实存在（包括原文图片、数学字体、PDF）。
 const broken=[];await page.locator('[data-view="exams"]').click();await page.locator('[data-exam-tab="homework"]').click();
 for(const ch of [1,2,3,4]){await page.locator(`[data-homework="${ch}"]`).click();await page.locator('#detail-dialog .original-image').last().scrollIntoViewIfNeeded();await page.waitForTimeout(100);broken.push(...await page.locator('#detail-dialog img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)));await page.locator('#detail-dialog .dialog-close').click();}
 assert.deepEqual(broken,[]);
 // 代表性填充方案打印；临时QA内容不作为用户默认方案。
 await page.locator('[data-view="paper"]').click();
 await page.evaluate(()=>{state=defaults();activeSide=0;for(let id of ['moments','conditional','space','process-moments','characteristic','wiener','poisson','arrival'])addItem(id,0);for(let id of ['ms-continuity','ms-integral','stationarity','ergodic','psd','markov-model','classes','limits'])addItem(id,1);renderPapers();});
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(200);
 const overflow=await page.evaluate(()=>checkOverflow());
 await page.screenshot({path:path.join(out,'desktop-filled.png'),fullPage:true});
 await page.pdf({path:path.join(out,'filled-b5.pdf'),preferCSSPageSize:true,printBackground:true});
 // 明显越界会阻止应用打印。
 await page.evaluate(()=>{state.pages[0][0].body='测试越界\n'.repeat(500);renderPapers();});await page.waitForTimeout(100);await page.locator('#print-btn').click();assert.equal(await page.locator('#detail-dialog h2').textContent(),'先调整越界内容');await page.locator('#detail-dialog .dialog-close').click();
 await page.evaluate(()=>{state=defaults();save();renderEditor();});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'mobile-blank.png'),fullPage:true});
 const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 assert.equal(horizontal,false,'移动端页面横向越界');
 assert.deepEqual(errors,[]);assert.deepEqual(mathErrors,[]);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({uiErrors:errors,mathErrors,brokenImages:broken,representativeOverflow:overflow,mobileHorizontalOverflow:horizontal,emptyPages:2,backupBlocks:backup.pages.flat().length},null,2));
 console.log(JSON.stringify({success:true,representativeOverflow:overflow,uiErrors:errors,mathErrors}));
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
