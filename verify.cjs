/* 总验收入口：临时回环HTTP服务使新版图谱、来源图片与BYOK模拟测试可复现。 */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.join(__dirname,'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
const run=(file,url)=>new Promise((resolve,reject)=>{const child=spawn(process.execPath,[path.join(__dirname,file)],{cwd:__dirname,env:{...process.env,REVIEW_URL:url},stdio:'inherit'});child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(Error(file+' failed: '+code)));});
(async()=>{let server,url=process.env.REVIEW_URL;
try{
 if(!url){server=http.createServer((req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(root+path.sep)||!['GET','HEAD'].includes(req.method)){res.writeHead(403);res.end();return;}fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);});}catch{res.writeHead(400);res.end();}});await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});url='http://127.0.0.1:'+server.address().port;}
 for(const file of ['verify_review.cjs','verify_review_sources.cjs','verify_review_print.cjs','verify_ai.cjs','verify_b5_ai.cjs'])await run(file,url);
 console.log('All review-system checks passed.');
}finally{if(server)await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
