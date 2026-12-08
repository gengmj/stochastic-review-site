/* 安卓桥仅存在于APK内置页面；普通网页继续使用浏览器能力。 */
(() => {
const bridge=window.AndroidBridge;
const pending=new Map();let requestIndex=0;
window.studyNative={isAndroid:!!bridge,
 request(url,options={}){
  if(!bridge)return fetch(url,options);
  return new Promise((resolve,reject)=>{const id='r'+(++requestIndex),timer=setTimeout(()=>{pending.delete(id);reject(Error('网络请求超时'));},100000);pending.set(id,{resolve,reject,timer});bridge.request(id,url,options.method||'GET',JSON.stringify(options.headers||{}),options.body||'');});
 },
 _onRequest(id,status,text){const p=pending.get(id);if(!p)return;clearTimeout(p.timer);pending.delete(id);if(status===0){p.reject(Error(text));return;}p.resolve({ok:status>=200&&status<300,status,json:async()=>JSON.parse(text),text:async()=>text});},
 saveText(name,body,type){if(bridge)bridge.saveText(name,type,body);},
 printB5(){if(bridge)bridge.printB5();}
};
if(!bridge)return;
document.documentElement.classList.add('native-android');
if(!window.structuredClone)window.structuredClone=value=>JSON.parse(JSON.stringify(value));
window.print=()=>bridge.printB5();
document.addEventListener('click',event=>{const a=event.target.closest('a[href]');if(!a)return;const url=new URL(a.href,location.href);if(url.origin===location.origin&&url.pathname.startsWith('/assets/site/')&&!url.pathname.endsWith('index.html')){
 event.preventDefault();event.stopPropagation();const name=a.download||url.pathname.split('/').pop();let mime=url.pathname.endsWith('.pdf')?'application/pdf':url.pathname.endsWith('.json')?'application/json':'application/octet-stream';
 if(a.hasAttribute('download'))bridge.saveAsset(url.href,name,mime);else bridge.openAsset(url.href);
 }else if(url.origin!==location.origin&&['https:','http:'].includes(url.protocol)){event.preventDefault();event.stopPropagation();bridge.openLink(url.href);}},true);
})();
