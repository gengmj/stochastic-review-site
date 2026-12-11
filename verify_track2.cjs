/* 在真实仓库子路径运行；finally关闭服务，失败也不遗留端口。 */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.join(__dirname,'dist'),prefix='/stochastic-review-site/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'};
const run=(exe,args,url)=>new Promise((resolve,reject)=>{const c=spawn(exe,args,{cwd:__dirname,env:{...process.env,REVIEW_URL:url},stdio:'inherit'});c.once('error',reject);c.once('exit',n=>n===0?resolve():reject(Error(args.join(' ')+' failed: '+n)));});
(async()=>{const server=http.createServer((req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(!pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
 const relative=pathname.slice(prefix.length)||'index.html',file=path.resolve(root,relative);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
}catch{res.writeHead(400);res.end();}});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}${prefix}`;
 await run(process.execPath,['render_preset.cjs'],url);
 if(process.argv.includes('--layout-only'))return;
 await run('E:/anaconda/python.exe',['finalize_preset.py'],url);
 await run('E:/anaconda/python.exe',['prepare.py'],url);
 await run('E:/anaconda/python.exe',['package_offline.py'],url);
 await run('E:/anaconda/python.exe',['audit_static.py'],url);
 for(const file of ['verify_review.cjs','verify_preset_loading.cjs','verify_review_sources.cjs','verify_b5_ai.cjs'])await run(process.execPath,[file],url);
 console.log(JSON.stringify({scriptsPassed:5,scriptsFailed:0,hostingPrefix:prefix,serverStoppedOnExit:true}));
}finally{await new Promise(r=>server.close(r));console.log('Local static server stopped.');}
})().catch(e=>{console.error(e);process.exitCode=1;});
