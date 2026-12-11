const assert=require('node:assert/strict');
exports.monitor=async page=>{
 const errors=[],mathErrors=[];
 page.on('pageerror',e=>errors.push('page: '+e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text());});
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+': '+r.url());});
 await page.exposeFunction('__mathFailure',text=>mathErrors.push(text));
 await page.addInitScript(()=>new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){const es=[...(n.matches('.katex-error')?[n]:[]),...n.querySelectorAll('.katex-error')];for(const e of es)window.__mathFailure(e.textContent);}}).observe(document,{subtree:true,childList:true}));
 return async()=>{assert.deepEqual(await page.locator('.katex-error').allTextContents(),[]);assert.deepEqual(errors,[]);assert.deepEqual(mathErrors,[]);return {pageErrors:0,consoleErrors:0,httpErrors:0,katexErrors:0};};
};
exports.layout=async page=>page.evaluate(()=>{
 const overflow=[];
 for(const paper of document.querySelectorAll('.paper')){
  const content=paper.querySelector('.paper-content'),r=content.getBoundingClientRect();
  for(const b of content.children){const q=b.getBoundingClientRect();
   if(q.left<r.left-1||q.top<r.top-1||q.right>r.right+1||q.bottom>r.bottom+1||[...b.querySelectorAll('.katex-html')].some(k=>{const x=k.getBoundingClientRect();return x.left<q.left-1||x.right>Math.min(q.right,r.right)+1;}))overflow.push(b.dataset.block);
  }
 }
 return {overflow,mathErrors:[...document.querySelectorAll('.katex-error')].map(e=>e.textContent),fontPt:Math.round(parseFloat(getComputedStyle(document.querySelector('.paper-block')).fontSize)*72/96*1000)/1000,usage:[...document.querySelectorAll('.usage')].map(e=>e.textContent)};
});
