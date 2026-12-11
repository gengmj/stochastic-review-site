const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const base=(process.env.REVIEW_URL||'http://127.0.0.1:1312/').replace(/\/?$/,'/');
  const ctx=await browser.newContext({viewport:{width:1512,height:1050}}),page=await ctx.newPage();
  const pageErrors=[],consoleErrors=[],httpErrors=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)httpErrors.push(r.status()+' '+r.url());});

  // 1. Open #teach directly and verify all 16 blocks + 46 cases + 0 KaTeX errors
  const resp=await page.goto(base+'#teach');assert.equal(resp.status(),200);
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('[data-select-sheet]').count(),16,'all 16 sheet blocks listed');
  let totalCasesChecked=0,totalKatexErrors=0,imagesChecked=0;
  const blockIds=await page.locator('[data-select-sheet]').evaluateAll(els=>els.map(e=>e.dataset.selectSheet));
  for(const bid of blockIds){
   await page.locator(`[data-select-sheet="${bid}"]`).click();
   const tabCount=await page.locator('[data-sheet-case]').filter({hasNotText:'下一道对应题'}).count();
   assert.ok(tabCount>=2,`block ${bid} should have >=2 worked cases`);
   for(let ci=0;ci<tabCount;ci++){
    await page.locator(`[role="tab"][data-sheet-case="${ci}"]`).click();
    assert.ok(await page.locator('.sheet-line.used').count()>=1,`block ${bid} case ${ci} highlights used sheet lines`);
    assert.ok(await page.locator('.sheet-step-card').count()>=1,`block ${bid} case ${ci} renders walkthrough steps`);
    totalKatexErrors+=await page.locator('.katex-error').count();
    totalCasesChecked++;
   }
  }
  assert.equal(totalCasesChecked,46,'all 46 worked cases visited');
  assert.equal(totalKatexErrors,0,'zero KaTeX rendering errors across all 16 blocks and 46 cases');

  // 2. Verify active-recall mask toggle, side filter, search, and right-pane original image loading
  await page.locator('[data-select-sheet="core-arrivals"]').click();
  await page.locator('#sheet-mask-toggle').click();
  assert.ok(await page.locator('.sheet-case-panel').evaluate(e=>e.classList.contains('sheet-masked')));
  await page.locator('#sheet-mask-toggle').click();
  assert.ok(!await page.locator('.sheet-case-panel').evaluate(e=>e.classList.contains('sheet-masked')));
  const imgState=await page.locator('.studio-source .original-image').first().evaluate(img=>img.complete?img.naturalWidth:new Promise(r=>{img.onload=()=>r(img.naturalWidth);img.onerror=()=>r(0);}));
  assert.ok(imgState>0,'right-pane original exam image loaded');
  imagesChecked++;

  await page.locator('#sheet-side').selectOption('1');
  assert.equal(await page.locator('[data-select-sheet]').count(),8,'side 1 has 8 blocks');
  await page.locator('#sheet-side').selectOption('all');
  await page.locator('#sheet-search').fill('灯泡');
  assert.ok(await page.locator('[data-select-sheet]').count()>=1,'search finds bulb block');
  await page.locator('#sheet-search').fill('');

  // 3. Verify block quiz launch from #teach
  await page.locator('[data-select-sheet="core-classification"]').click();
  await page.locator('#teach-block-quiz').click();
  assert.ok((await page.locator('.practice-toolbar h1').textContent()).includes('15 马氏压轴'));
  await page.locator('.review-nav [data-view="questions"]').click();

  // 4. Verify bi-directional link: Questions -> #teach exact block & case
  await page.evaluate(()=>window.reviewStudio.openQuestion('exam2024-计算-5'));
  await page.locator('.sheet-callout [data-open-teach="core-markov"]').click();
  assert.equal(await page.evaluate(()=>location.hash),'#teach');
  assert.equal(await page.locator('.sheet-case-panel').getAttribute('data-active-case'),'exam2024-计算-5');

  // 5. Verify bi-directional link: B5 preset block "教学" button -> #teach exact block
  await page.locator('.review-nav [data-view="paper"]').click();
  await page.locator('#preset-btn').click();
  await page.locator('#load-preset').click();
  await page.locator('[data-block="core-trig"]').hover();
  await page.locator('[data-block="core-trig"] [data-teach="core-trig"]').click();
  assert.equal(await page.evaluate(()=>location.hash),'#teach');
  assert.ok((await page.locator('.reading h1').textContent()).includes('12 随机三角'));

  // 6. Verify downloadable guide & JSON endpoints HTTP 200
  for(const p of ['content/sheet-guide.json','content/sheet-teaching-guide.md']){
   const r=await page.request.get(base+p);
   assert.equal(r.status(),200,p);
  }

  // 7. Verify desktop & mobile overflow = 0
  const desktopOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  assert.equal(desktopOverflow,false,'zero desktop horizontal overflow');
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-select-sheet="core-trig"]').click().catch(()=>{});
  await page.locator('[data-mobile="center"]').click();
  await page.evaluate(()=>document.fonts.ready);
  const mobileOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  assert.equal(mobileOverflow,false,'zero mobile horizontal overflow');
  const outDir=path.join(__dirname,'verification/sheet-teach');fs.mkdirSync(outDir,{recursive:true});
  await page.screenshot({path:path.join(outDir,'mobile-teach.png'),fullPage:true});
  await page.setViewportSize({width:1512,height:1050});
  await page.screenshot({path:path.join(outDir,'desktop-teach.png'),fullPage:true});

  assert.deepEqual(pageErrors,[],'no page errors');
  assert.deepEqual(consoleErrors,[],'no console errors');
  assert.deepEqual(httpErrors,[],'no HTTP errors');
  const summary={blocks:blockIds.length,casesChecked:totalCasesChecked,katexErrors:totalKatexErrors,imagesChecked,desktopOverflow,mobileOverflow,pageErrors:0,consoleErrors:0,httpErrors:0};
  fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(summary,null,2));
  console.log(JSON.stringify(summary));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
