const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const context=await browser.newContext({viewport:{width:1512,height:1050},acceptDownloads:true}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const out=path.join(__dirname,'verification/preset');fs.mkdirSync(out,{recursive:true});
 const base=process.env.REVIEW_URL||'http://127.0.0.1:4029';
 const response=await page.goto(base+'/?preset=exam-core#paper');assert.equal(response.status(),200);
 assert.equal(await page.locator('.paper-block').count(),0,'原有空白默认应保留');
 await page.locator('#load-preset').click();await page.evaluate(()=>document.fonts.ready);
 const count=await page.locator('.paper-block').count();assert.equal(count,18);
 const metrics=await page.evaluate(()=>({overflow:checkOverflow(),usage:[...document.querySelectorAll('.usage')].map(e=>e.textContent),blocks:[...document.querySelectorAll('.paper-block')].map(e=>({title:e.querySelector('h3').textContent,font:getComputedStyle(e).fontSize,rect:{x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}})),mathErrors:[...document.querySelectorAll('.katex-error')].map(e=>e.textContent)}));
 await page.screenshot({path:path.join(out,'editor.png'),fullPage:true});
 await page.emulateMedia({media:'print'});await page.evaluate(()=>document.fonts.ready);
 const printOverflow=await page.evaluate(()=>checkOverflow());
 for(let i=0;i<2;i++)await page.locator('#paper-'+i).screenshot({path:path.join(out,'side-'+(i+1)+'.png')});
 await page.pdf({path:path.join(out,'candidate.pdf'),preferCSSPageSize:true,printBackground:true});
 await page.emulateMedia({media:'screen'});
 // 编辑、增删、撤销、重新载入前取消确认、保持掌握标记。
 if(!process.env.LAYOUT_ONLY){
 await page.locator('#paper-0 .paper-block').first().click();let oldTitle=await page.locator('#edit-title').inputValue();
 await page.locator('#edit-title').fill(oldTitle+'（可编辑测试）');await page.locator('#block-form [type=submit]').click();
 assert.ok((await page.locator('#paper-0 h3').first().textContent()).includes('可编辑测试'));
 await page.locator('#undo-btn').click();assert.equal(await page.locator('#paper-0 h3').first().textContent(),oldTitle);
 await page.locator('[data-add="moments"]').click();assert.equal(await page.locator('.paper-block').count(),19);await page.locator('#undo-btn').click();
 const removal=await page.locator('#paper-0 .paper-block').first().getAttribute('data-block');await page.locator(`[data-block="${removal}"]`).hover();await page.locator(`[data-remove="${removal}"]`).click();assert.equal(await page.locator('.paper-block').count(),17);await page.locator('#undo-btn').click();
 await page.locator('#preset-btn').click();page.once('dialog',d=>d.dismiss());await page.locator('#load-preset').click();assert.equal(await page.locator('#detail-dialog').isVisible(),true);await page.locator('#detail-dialog .dialog-close').click();
 await page.reload();await page.locator('#detail-dialog .dialog-close').click();assert.equal(await page.locator('.paper-block').count(),18);
 }
 const result={...metrics,printOverflow,uiErrors:errors,editableBlocks:count};
 fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(metrics.mathErrors,[]);
 if(metrics.overflow.length||printOverflow.length)process.exitCode=2;
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
