const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const {monitor}=require('./verification_helpers.cjs');
(async()=>{const browser=await chromium.launch({headless:true,channel:'msedge'});try{
 const context=await browser.newContext(),page=await context.newPage(),clean=await monitor(page);
 const base=(process.env.REVIEW_URL||'http://127.0.0.1:4029').replace(/\/$/,'');
 await page.goto(base+'/#knowledge');await page.locator('#knowledge-mastery').click();
 await page.locator('.review-nav [data-view="paper"]').click();await page.locator('.library [data-add="moments"]').click();
 await page.locator('#preset-btn').click();page.once('dialog',d=>d.dismiss());await page.locator('#load-preset').click();assert.equal(await page.locator('.paper-block').count(),1);
 page.once('dialog',d=>d.accept());await page.locator('#load-preset').click();assert.equal(await page.locator('.paper-block').count(),16);
 assert.ok((await page.evaluate(()=>b5Editor.snapshot().mastered)).includes('moments'));
 await page.locator('#undo-btn').click();assert.equal(await page.locator('.paper-block').count(),1);
 page.once('dialog',d=>d.accept());await page.locator('#import-file').setInputFiles(path.join(__dirname,'dist/content/exam-core-b5.json'));
 await page.waitForFunction(()=>document.querySelectorAll('.paper-block').length===16);
 await page.locator('#paper-1 .paper-block').last().click();await page.locator('#edit-title').fill('正误陷阱：继续编辑测试');await page.locator('#block-form [type=submit]').click();
 assert.equal(await page.locator('#paper-1 h3').last().textContent(),'正误陷阱：继续编辑测试');
 await page.locator('#preset-btn').click();
 for(const file of ['exam-core-b5.pdf','exam-core-a4.pdf','exam-core-b5.json']){
  const href=await page.locator(`#detail-dialog a[href="content/${file}"]`).getAttribute('href');
  const response=await context.request.get(base+'/'+href);assert.equal(response.status(),200);assert.ok((await response.body()).length>100);
 }
 console.log(JSON.stringify({script:'verify_preset_loading',cancelPreservesContent:true,presetPreservesMastery:true,presetUndoRestoresContent:true,jsonImportEditable:true,pdfLinks:2,...await clean()}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
