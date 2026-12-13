/* 全部浏览器验收共用真实Pages子路径；无论成功失败均关闭服务器。 */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.join(__dirname,'dist'),prefix='/stochastic-review-site/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8','.txt':'text/plain; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
const scripts=['render_preset.cjs','render_all_knowledge_b5.cjs','verify_review.cjs','verify_preset_loading.cjs','verify_review_sources.cjs','verify_review_print.cjs','verify_ai.cjs','verify_b5_ai.cjs','verify_audio_bank.cjs','verify_audio_transcript.cjs','verify_sheet_teach.cjs'];
const run=(file,url)=>new Promise((resolve,reject)=>{const c=spawn(process.execPath,[file],{cwd:__dirname,env:{...process.env,REVIEW_URL:url},stdio:'inherit'});c.once('error',reject);c.once('exit',code=>code===0?resolve():reject(Error(file+' failed: '+code)));});
(async()=>{
 const server=http.createServer((req,res)=>{try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!pathname.startsWith(prefix)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return;}
  const file=path.resolve(root,pathname.slice(prefix.length)||'index.html');
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);});
 }catch{res.writeHead(400);res.end();}});
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const url=`http://127.0.0.1:${server.address().port}${prefix}`;
  const selected=process.argv.includes('--teach-only')?['verify_sheet_teach.cjs']:process.argv.includes('--transcript-only')?['verify_audio_transcript.cjs']:process.argv.includes('--audio-only')?['verify_audio_bank.cjs','verify_audio_transcript.cjs']:scripts;
  for(const file of selected)await run(file,url);
  console.log(JSON.stringify({scriptsPassed:selected.length,scriptsFailed:0,hostingPrefix:prefix}));
 }finally{await new Promise(r=>server.close(r));console.log('Local subpath server stopped.');}
})().catch(e=>{console.error(e);process.exitCode=1;});
