/* 在真实双面 B5 DOM 上测试全书 33 个知识点自由密排，导出精确 2 页 ISO B5 PDF 与截图。 */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist'),outDir=path.join(__dirname,'verification/all-knowledge');
fs.mkdirSync(outDir,{recursive:true});

function startServer(){
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
  const file=path.resolve(root,pathname||'index.html');
  if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
  fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
 });
 return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve({server,url:`http://127.0.0.1:${server.address().port}/`}));});
}

(async()=>{
 const externalUrl=process.env.REVIEW_URL;
 const srv=externalUrl?null:await startServer();
 const base=(externalUrl||srv.url).replace(/\/?$/,'/');
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const ctx=await browser.newContext({viewport:{width:1512,height:1050}}),page=await ctx.newPage();
  const pageErrors=[],consoleErrors=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});

  await page.goto(base+'#paper');
  await page.evaluate(()=>document.fonts.ready);
  await page.locator('#pack-all-btn').click();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(250);

  const count=await page.locator('.paper-block').count();
  assert.equal(count,33,'all 33 knowledge blocks rendered on B5');
  const screenMetrics=await page.evaluate(()=>{
   packPapers();
   const overflow=checkOverflow();
   const usage=[...document.querySelectorAll('.usage')].map(e=>e.textContent);
   const mathErrors=[...document.querySelectorAll('.katex-error')].map(e=>e.textContent);
   const spans=[0,1].map(i=>[...document.querySelectorAll(`#paper-${i} .paper-block`)].map(el=>({id:el.dataset.block,span:Number(el.dataset.span),row:el.style.gridRowEnd})));
   const sides=[0,1].map(i=>document.querySelectorAll(`#paper-${i} .paper-block`).length);
   return {overflow,usage,mathErrors,sides,spans};
  });

  await page.emulateMedia({media:'print'});
  await page.evaluate(()=>{packPapers();return document.fonts.ready;});
  await page.waitForTimeout(150);
  const printOverflow=await page.evaluate(()=>{packPapers();return checkOverflow();});
  for(let i=0;i<2;i++)await page.locator('#paper-'+i).screenshot({path:path.join(outDir,`side-${i+1}.png`)});
  const pdfPath=path.join(outDir,'candidate-all-knowledge-b5.pdf');
  await page.pdf({path:pdfPath,preferCSSPageSize:true,printBackground:true});
  await page.emulateMedia({media:'screen'});

  // 也测试「智能省空间重排」在用户手动溢出时的自动收容能力
  await page.evaluate(()=>{
   state.settings.layout='columns';state.settings.columns=2;state.settings.font=10;state.settings.margin=8;state.settings.compact=false;
   renderEditor();
  });
  await page.waitForTimeout(150);
  const beforeAutoOverflow=await page.evaluate(()=>checkOverflow().length);
  assert.ok(beforeAutoOverflow>0,'standard 2-col 10pt overflows with all 33 topics');
  await page.locator('#auto-pack-btn').click();
  await page.waitForTimeout(250);
  const afterAuto=await page.evaluate(()=>{packPapers();return {overflow:checkOverflow(),settings:state.settings,count:document.querySelectorAll('.paper-block').length};});
  assert.equal(afterAuto.count,33,'auto-pack keeps all 33 topics');
  assert.deepEqual(afterAuto.overflow,[],'auto-pack eliminates overflow');

  assert.deepEqual(pageErrors,[]);
  assert.deepEqual(consoleErrors,[]);
  assert.deepEqual(screenMetrics.mathErrors,[]);
  const report={
   blocks:count,
   sides:screenMetrics.sides,
   usage:screenMetrics.usage,
   screenOverflow:screenMetrics.overflow,
   printOverflow,
   beforeAutoOverflow,
   afterAutoSettings:afterAuto.settings,
   katexErrors:screenMetrics.mathErrors.length,
   pageErrors:pageErrors.length,
   consoleErrors:consoleErrors.length
  };
  fs.writeFileSync(path.join(outDir,'layout.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
  if(screenMetrics.overflow.length||printOverflow.length)process.exitCode=2;
 }finally{
  await browser.close();
  if(srv)await new Promise(r=>srv.server.close(r));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
