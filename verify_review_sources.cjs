const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,channel:'msedge'});try{
const page=await browser.newPage({viewport:{width:1512,height:1050}}),out=path.join(__dirname,'verification/reference-v2');
await page.goto((process.env.REVIEW_URL||'http://127.0.0.1:1312')+'/#knowledge');
await page.locator('#handout-page').selectOption('4');await page.locator('.studio-source .original-image').waitFor();
await page.waitForFunction(()=>document.querySelector('.studio-source img')?.naturalWidth>0);
assert.equal(await page.locator('#handout-page').inputValue(),'4');assert.equal(await page.locator('.studio-source iframe').count(),0);
await page.locator('[data-pdf-step="1"]').click();assert.equal(await page.locator('#handout-page').inputValue(),'5');
await page.locator('[data-pdf-step="-1"]').click();assert.equal(await page.locator('#handout-page').inputValue(),'4');
await page.screenshot({path:path.join(out,'knowledge-final.png'),fullPage:true});
await page.locator('.review-nav [data-view="questions"]').click();await page.locator('#question-source').selectOption('book');await page.locator('#question-search').fill('吸收');await page.locator('[data-open-q="ch5-24"]').first().click();
assert.equal(await page.locator('.reading [data-open-k="ergodic"]').count(),0,'链遍历不应错接均值遍历');
await page.locator('.reading .source-fold summary').click();await page.screenshot({path:path.join(out,'questions-final.png'),fullPage:true});
await page.locator('.review-nav [data-view="graph"]').click();await page.screenshot({path:path.join(out,'network-final.png'),fullPage:true});
const nodeRects=await page.locator('.network-node').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};}));
for(let i=0;i<nodeRects.length;i++)for(let j=i+1;j<nodeRects.length;j++){const a=nodeRects[i],b=nodeRects[j];assert.ok(!(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top),'默认图谱节点不应相互重叠');}
await page.setViewportSize({width:390,height:844});await page.locator('.review-nav [data-view="knowledge"]').click();await page.screenshot({path:path.join(out,'mobile-final.png'),fullPage:true});
const mobile=await page.evaluate(()=>({viewport:innerHeight,scrollHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth,width:innerWidth,main:document.querySelector('#main').getBoundingClientRect().toJSON(),triple:document.querySelector('.studio-triple').getBoundingClientRect().toJSON()}));
console.log(JSON.stringify({sourceGallery:true,pageNavigation:true,chainTopicLinksCorrect:true,nodeOverlap:false,mobile}));
fs.writeFileSync(path.join(out,'source-validation.json'),JSON.stringify({sourceGallery:true,pageNavigation:true,chainTopicLinksCorrect:true,nodeOverlap:false,mobile},null,2));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
