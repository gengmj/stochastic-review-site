const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const context=await browser.newContext(),page=await context.newPage();
  await page.goto('http://127.0.0.1:4029');
  await page.locator('[data-detail="moments"]').click();await page.locator('#mastery-toggle').click();await page.locator('#detail-dialog .dialog-close').click();
  await page.locator('.library [data-add="moments"]').click();
  await page.locator('#preset-btn').click();page.once('dialog',d=>d.dismiss());await page.locator('#load-preset').click();
  assert.equal(await page.locator('.paper-block').count(),1,'取消载入不能改变现有内容');
  page.once('dialog',d=>d.accept());await page.locator('#load-preset').click();assert.equal(await page.locator('.paper-block').count(),18);
  await page.locator('[data-detail="moments"]').click();assert.equal(await page.locator('#mastery-toggle').textContent(),'已掌握 · 标为待复习');await page.locator('#detail-dialog .dialog-close').click();
  await page.locator('#undo-btn').click();assert.equal(await page.locator('.paper-block').count(),1,'载入预排版可撤销回原方案');
  // 独立JSON可直接导入，导入后仍是18个可编辑块。
  page.once('dialog',d=>d.accept());await page.locator('#import-file').setInputFiles('F:/sjgc/output/随机过程_双面B5_真题重点_可编辑.json');
  await page.waitForTimeout(100);assert.equal(await page.locator('.paper-block').count(),18);
  await page.locator('#paper-1 .paper-block').last().click();await page.locator('#edit-title').fill('吸收链：继续修改测试');await page.locator('#block-form [type=submit]').click();
  assert.equal(await page.locator('#paper-1 h3').last().textContent(),'吸收链：继续修改测试');
  const pdf=await context.request.get('http://127.0.0.1:4029/content/exam-core-b5.pdf');assert.equal(pdf.status(),200);
  console.log(JSON.stringify({cancelPreservesContent:true,presetPreservesMastery:true,presetUndoRestoresContent:true,jsonImportEditable:true,pdfLinkStatus:pdf.status()}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
