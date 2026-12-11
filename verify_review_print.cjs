const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {monitor}=require('./verification_helpers.cjs');
(async()=>{const browser=await chromium.launch({headless:true,channel:'msedge'});try{
const page=await browser.newPage({viewport:{width:390,height:844}}),clean=await monitor(page);await page.goto((process.env.REVIEW_URL||'http://127.0.0.1:1312').replace(/\/$/,'')+'/#knowledge');
await page.evaluate(()=>{window.scrollTo(0,10000);});assert.equal(await page.evaluate(()=>scrollY),0,'三栏模式不应让外层页面滚到多余留白');
await page.screenshot({path:'verification/reference-v2/mobile-viewport.png'});
await page.setViewportSize({width:1512,height:1050});await page.locator('.review-nav [data-view="paper"]').click();await page.locator('#preset-btn').click();await page.locator('#load-preset').click();await page.evaluate(()=>document.fonts.ready);
await page.locator('.review-nav [data-view="graph"]').click();
await page.pdf({path:'verification/reference-v2/final-b5-regression.pdf',preferCSSPageSize:true,printBackground:true});
assert.equal(await page.locator('body').getAttribute('data-current-view'),'paper');assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('studio-fixed')),false);assert.deepEqual(await page.evaluate(()=>checkOverflow()),[]);
const broken=[];for(const k of ['moments','conditional','wiener','ms-integral','stationarity','classes']){await page.evaluate(id=>reviewStudio.openKnowledge(id),k);await page.evaluate(()=>document.fonts.ready);broken.push(...await page.locator('.katex-error').allTextContents());}
assert.deepEqual(broken,[]);await clean();console.log('viewport, source formulas and B5 print routing passed');
fs.writeFileSync('verification/reference-v2/print-validation.json',JSON.stringify({outerScrollBlocked:true,b5PrintRestoresNormalLayout:true,b5Overflow:[],mathErrors:broken},null,2));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
