const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {monitor,layout}=require('./verification_helpers.cjs');
(async()=>{const browser=await chromium.launch({headless:true,channel:'msedge'});try{
 const page=await browser.newPage({viewport:{width:1512,height:1050}}),clean=await monitor(page);
 const out=path.join(__dirname,'verification/preset');fs.mkdirSync(out,{recursive:true});
 const base=(process.env.REVIEW_URL||'http://127.0.0.1:4029').replace(/\/$/,'');
 assert.equal((await page.goto(base+'/?preset=exam-core#paper')).status(),200);
 assert.equal(await page.locator('.paper-block').count(),0);
 await page.locator('#load-preset').click();await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('.paper-block').count(),16);
 assert.deepEqual(await page.evaluate(()=>b5Editor.snapshot().settings),{font:10,columns:2,margin:6});
 const result={editableBlocks:16};
 for(const [name,w,h,margin] of [['b5',176,250,6],['a4',210,297,8]]){
  let style;
  if(name==='a4')style=await page.addStyleTag({content:`@page{size:${w}mm ${h}mm;margin:0}.paper-unit{--margin:${margin}mm!important}.paper{width:${w}mm!important;height:${h}mm!important}@media print{html,body,.editor-layout,.canvas-area,.paper-stage,.paper-unit,.paper-wrap{width:${w}mm!important}}`});
  result[name]={};
  for(const media of ['screen','print']){
   await page.emulateMedia({media});await page.evaluate(()=>document.fonts.ready);
   const metrics=await layout(page);result[name][media]=metrics;
   assert.equal(metrics.fontPt,10);assert.deepEqual(metrics.mathErrors,[]);
   for(let i=0;i<2;i++)await page.locator('#paper-'+i).screenshot({path:path.join(out,`${name}-${media}-side-${i+1}.png`)});
  }
  await page.pdf({path:path.join(out,`candidate-${name}.pdf`),preferCSSPageSize:true,printBackground:true});
  if(style)await style.evaluate(e=>e.remove());
 }
 await page.emulateMedia({media:'screen'});
 if(!process.env.LAYOUT_ONLY){
  await page.locator('#paper-0 .paper-block').first().click();const title=await page.locator('#edit-title').inputValue();
  await page.locator('#edit-title').fill(title+'（编辑测试）');await page.locator('#block-form [type=submit]').click();
  assert.ok((await page.locator('#paper-0 h3').first().textContent()).includes('编辑测试'));
  await page.locator('#undo-btn').click();assert.equal(await page.locator('#paper-0 h3').first().textContent(),title);
  await page.locator('[data-add="moments"]').click();assert.equal(await page.locator('.paper-block').count(),17);await page.locator('#undo-btn').click();
  const id=await page.locator('#paper-0 .paper-block').first().getAttribute('data-block');await page.locator(`[data-block="${id}"]`).hover();await page.locator(`[data-remove="${id}"]`).click();assert.equal(await page.locator('.paper-block').count(),15);await page.locator('#undo-btn').click();
  await page.locator('#preset-btn').click();page.once('dialog',d=>d.dismiss());await page.locator('#load-preset').click();assert.equal(await page.locator('#detail-dialog').isVisible(),true);await page.locator('#detail-dialog .dialog-close').click();
  await page.reload();await page.locator('#detail-dialog .dialog-close').click();assert.equal(await page.locator('.paper-block').count(),16);
 }
 result.errors=await clean();fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 for(const name of ['b5','a4'])for(const media of ['screen','print'])assert.deepEqual(result[name][media].overflow,[],`${name} ${media} overflow`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
