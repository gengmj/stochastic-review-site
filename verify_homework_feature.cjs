/* 验证课后划题分级、一页纸做题方法卡片与 34 页合订本 PDF 链接。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist');

function startServer(){
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.md':'text/markdown; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
  const file=path.resolve(root,pathname||'index.html');
  if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
  fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
 });
 return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve({server,url:`http://127.0.0.1:${server.address().port}/`}));});
}

(async()=>{
 const srv=await startServer();
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text());});

  // 1. #sprint homework banner -> jump to hw-s in #questions
  await page.goto(srv.url+'#sprint');
  await page.waitForSelector('.hw-banner');
  await page.locator('[data-open-hw-filter="hw-s"]').click();
  await page.waitForSelector('.hw-callout');
  const sCount=await page.locator('#question-tree-list .tree-item').count();
  assert.equal(sCount,15,'hw-s should list exactly 15 S-tier homework questions');
  const mathErr1=await page.locator('.katex-error').count();
  assert.equal(mathErr1,0,'0 katex errors in #questions hw-s');

  // 2. Click "翻到「一页纸教学」对应格" from hwMethodCallout
  await page.locator('.hw-callout [data-open-teach]').click();
  await page.waitForSelector('.sheet-card');
  const activeView=await page.evaluate(()=>document.body.dataset.currentView);
  assert.equal(activeView,'teach','should navigate to #teach');

  // 3. Open #exams -> homework tab and verify all 65 cards, tier filters, textbook modal & PDF link
  await page.evaluate(()=>window.reviewStudio.openHomeworkTab());
  await page.waitForSelector('.hw-card');
  const allCards=await page.locator('.hw-card').count();
  assert.equal(allCards,65,'homework tab should render all 65 items (61 core + 4 extended)');
  await page.locator('[data-hw-tier="S"]').click();
  assert.equal(await page.locator('.hw-card').count(),15,'S filter should show 15 cards');
  await page.locator('[data-hw-tier="all"]').click();
  await page.selectOption('#hw-ch-select','5');
  assert.equal(await page.locator('.hw-card').count(),12,'Ch5 filter should show 8 core + 4 extended = 12 cards');
  const mathErr2=await page.locator('.katex-error').count();
  assert.equal(mathErr2,0,'0 katex errors in #exams homework tab');

  // 4. Verify PDF & MD assets return HTTP 200
  const pdfResp=await page.request.get(srv.url+'content/homework-priority-book.pdf');
  assert.equal(pdfResp.status(),200,'PDF should be HTTP 200');
  const pdfBuf=await pdfResp.body();
  assert.ok(pdfBuf.subarray(0,5).toString()==='%PDF-','valid PDF header');
  const mdResp=await page.request.get(srv.url+'content/homework-one-sheet-methods.md');
  assert.equal(mdResp.status(),200,'MD should be HTTP 200');

  assert.equal(errors.length,0,'runtime errors: '+errors.join('; '));
  console.log(JSON.stringify({ok:true,sCount,allCards,pdfBytes:pdfBuf.length,katexErrors:0,runtimeErrors:0}));
 }finally{
  await browser.close();
  srv.server.close();
 }
})();
