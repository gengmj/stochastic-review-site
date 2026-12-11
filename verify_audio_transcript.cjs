/* 全文覆盖、搜索/切换、真实本地音频定位、下载、file://离线及SW缓存。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {monitor}=require('./verification_helpers.cjs');
const data=JSON.parse(fs.readFileSync('dist/content/audio-transcript.json','utf8'));
const nav=page=>page.locator('[data-view="audio"]').first().click();
const noOverflow=async page=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const context=await browser.newContext({viewport:{width:1512,height:1050},acceptDownloads:true}),page=await context.newPage(),clean=await monitor(page);
  let rawRequests=0;page.on('request',r=>{if(r.url().endsWith('/content/audio-transcript-raw.txt'))rawRequests++;});
  await page.goto(process.env.REVIEW_URL);await page.waitForFunction(()=>!!window.reviewStudio);await nav(page);
  assert.equal(await page.locator('[data-transcript-section]:visible').count(),data.sections.length);
  assert.equal(await page.locator('[data-transcript-section]').first().getAttribute('id'),'sec-01');
  assert.ok((await page.locator('[data-transcript-section]').last().textContent()).includes('39:18'));
  assert.deepEqual(await page.locator('[data-transcript-section] [data-seek]').evaluateAll(es=>es.map(e=>Number(e.dataset.seek))),data.sections.map(s=>s.start));
  await noOverflow(page);
  const search=page.locator('#transcript-search'),raw=page.locator('[data-transcript-mode="raw"]'),proof=page.locator('[data-transcript-mode="proofread"]');
  await search.fill('小论文');assert.ok(await page.locator('[data-transcript-section]:visible').count()>0);assert.ok(await page.locator('[data-transcript-section]:visible').count()<data.sections.length);
  await search.fill('没有这个词-xyz');assert.equal(await page.locator('[data-transcript-section]:visible').count(),0);assert.ok(await page.locator('#transcript-empty').isVisible());
  await search.fill('');await raw.click();await page.waitForFunction(()=>document.querySelectorAll('.transcript-raw-line').length===941);
  assert.ok(rawRequests>0);assert.equal(await raw.getAttribute('aria-pressed'),'true');
  const rawTexts=await page.locator('.transcript-raw-line').evaluateAll(es=>es.map(e=>e.querySelector('span').textContent));
  assert.deepEqual(rawTexts,data.rawSegments.map(s=>s.text));
  await search.fill('书记');assert.equal(await page.locator('.transcript-raw-line').count(),data.rawSegments.filter(s=>s.text.includes('书记')).length);
  await search.fill('');await proof.click();assert.equal(await page.locator('[data-transcript-section]:visible').count(),data.sections.length);
  // 没有加载音频时提示并聚焦本地文件控件。
  await page.locator('[data-transcript-section] [data-seek]').first().click();assert.equal(await page.locator('#local-audio').evaluate(e=>e===document.activeElement),true);
  // 内存内生成40分钟有效PCM WAV，不读取或上传用户m4a。
  await page.evaluate(()=>{
   const n=2400*8000,bytes=new Uint8Array(44+n),v=new DataView(bytes.buffer),str=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
   str(0,'RIFF');v.setUint32(4,36+n,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);str(36,'data');v.setUint32(40,n,true);bytes.fill(128,44);
   const dt=new DataTransfer();dt.items.add(new File([bytes],'seek-check.wav',{type:'audio/wav'}));const input=document.querySelector('#local-audio');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await page.waitForFunction(()=>document.querySelector('#audio-player').duration===2400);
  const last=data.sections.at(-1).start;await page.locator('[data-transcript-section] [data-seek]').last().click();await page.waitForFunction(t=>Math.abs(document.querySelector('#audio-player').currentTime-t)<2,last);await page.locator('#audio-player').evaluate(e=>e.pause());
  await raw.click();await page.locator('.transcript-raw-line [data-seek]').last().click();await page.waitForFunction(t=>Math.abs(document.querySelector('#audio-player').currentTime-t)<2,data.rawSegments.at(-1).start);await page.locator('#audio-player').evaluate(e=>e.pause());
  for(const width of [1512,390]){
   await page.setViewportSize({width,height:844});await noOverflow(page);await proof.click();await noOverflow(page);await raw.click();await noOverflow(page);
  }
  const files=['audio-transcript.md','audio-transcript-raw.txt','audio-transcript.json'];
  for(const file of files){const response=await context.request.get(new URL('content/'+file,process.env.REVIEW_URL).href);assert.equal(response.status(),200);assert.deepEqual(await response.body(),fs.readFileSync('dist/content/'+file));}
  for(const file of files.slice(0,2)){const [d]=await Promise.all([page.waitForEvent('download'),page.locator(`.audio-transcript a[href="content/${file}"]`).click()]);assert.equal(await d.failure(),null);assert.deepEqual(fs.readFileSync(await d.path()),fs.readFileSync('dist/content/'+file));}
  const result={...await clean(),sections:data.sections.length,segments:941,coverage:'00:00–39:18',mobileOverflow:0,desktopOverflow:0,downloadHttp200:3,downloadsMatch:2,search:true,rawToggle:true,realLocalAudioSeek:true};
  // 成功HTTP但内容不一致时，自动回退到内置的原始941段。
  const fallback=await browser.newContext({serviceWorkers:'block'}),fp=await fallback.newPage(),fallbackClean=await monitor(fp);
  await fp.route('**/content/audio-transcript-raw.txt',r=>r.fulfill({status:200,body:'incomplete response'}));await fp.goto(process.env.REVIEW_URL);await nav(fp);await fp.locator('[data-transcript-mode="raw"]').click();await fp.waitForFunction(()=>document.querySelectorAll('.transcript-raw-line').length===941);assert.ok((await fp.locator('#transcript-status').textContent()).includes('自动回退'));
  // 慢请求尚未结束就离开音频页，完成回调不可操作已经卸载的查看器。
  await fp.unroute('**/content/audio-transcript-raw.txt');let release;
  await fp.route('**/content/audio-transcript-raw.txt',async r=>{await new Promise(resolve=>release=resolve);await r.fulfill({status:200,body:'incomplete response'});});
  await fp.reload();await nav(fp);await Promise.all([fp.waitForRequest('**/content/audio-transcript-raw.txt'),fp.locator('[data-transcript-mode="raw"]').click()]);await fp.locator('[data-view="graph"]').first().click();
  const completed=fp.waitForResponse('**/content/audio-transcript-raw.txt');release();await completed;await fp.evaluate(()=>new Promise(r=>setTimeout(r,100)));await fallbackClean();await fallback.close();
  // 双击HTML打开也可使用原始稿，不依赖fetch(file://)。
  const offline=await browser.newContext(),op=await offline.newPage(),offlineClean=await monitor(op);
  await op.goto(pathToFileURL(path.join(__dirname,'dist/index.html')).href);await nav(op);await op.locator('[data-transcript-mode="raw"]').click();assert.equal(await op.locator('.transcript-raw-line').count(),941);assert.ok((await op.locator('#transcript-status').textContent()).includes('离线内置原文'));await offlineClean();await offline.close();
  // SW安装完成后，离线重新载入并下载三个文本资源。
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);await page.reload();await nav(page);await page.locator('[data-transcript-mode="raw"]').click();await page.waitForFunction(()=>document.querySelectorAll('.transcript-raw-line').length===941);
  for(const file of files)assert.equal(await page.evaluate(async name=>(await fetch('content/'+name)).status,file),200);
  await noOverflow(page);await clean();Object.assign(result,{bundledFallback:true,fileProtocolOffline:true,serviceWorkerOffline:true});
  fs.mkdirSync('verification/audio-transcript',{recursive:true});await page.screenshot({path:'verification/audio-transcript/mobile-raw.png'});await proof.click();await page.screenshot({path:'verification/audio-transcript/mobile-proofread.png'});
  fs.writeFileSync('verification/audio-transcript/results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
