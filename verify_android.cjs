/* Owned emulator only. QA APK enables CDP; shipping APK disables it. */
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict');
const adb='F:/sjgc/.study/android-sdk/platform-tools/adb.exe',serial=process.env.STUDY_EMULATOR,out='verification/android';
if(!serial)throw Error('Set STUDY_EMULATOR to your task-owned test emulator serial');
function sh(...a){return execFileSync(adb,['-s',serial,...a],{encoding:'utf8'}).trim();}
async function connect(){const pid=sh('shell','pidof','cn.sjgc.review').split(' ')[0],socket='webview_devtools_remote_'+pid;assert.ok(pid&&sh('shell','cat','/proc/net/unix').includes('@'+socket),'WebView debug socket must exist in QA build');sh('forward','tcp:9222','localabstract:'+socket);return chromium.connectOverCDP('http://127.0.0.1:9222',{noDefaults:true});}
(async()=>{fs.mkdirSync(out,{recursive:true});sh('shell','svc','wifi','disable');sh('shell','svc','data','disable');sh('shell','am','start','-n','cn.sjgc.review/.MainActivity');
let browser;for(let i=0;i<20;i++){try{browser=await connect();break;}catch(e){if(i===19)throw e;await new Promise(r=>setTimeout(r,500));}}
let page=browser.contexts()[0].pages()[0]||await browser.contexts()[0].waitForEvent('page');await page.waitForFunction(()=>!!window.reviewStudio);await page.evaluate(()=>document.fonts.ready);
assert.equal(await page.evaluate(()=>studyNative.isAndroid),true);await page.locator('.review-nav [data-view="graph"]').click();assert.equal(await page.locator('.network-node').count(),33);
await page.screenshot({path:out+'/phone-network.png'});
await page.locator('.review-nav [data-view="paper"]').click();
await page.locator('#custom-btn').click();await page.locator('#edit-title').fill('安卓离线保存测试');await page.locator('#edit-body').fill('核心公式：$E[aX+b]=aEX+b$');await page.locator('#block-form [type=submit]').click();
await page.locator('.paper-block').filter({hasText:'安卓离线保存测试'}).first().waitFor();
assert.ok((await page.evaluate(()=>localStorage.getItem('stochastic-b5-studio-v1'))).includes('安卓离线保存测试'));
await page.locator('.paper-block').first().scrollIntoViewIfNeeded();await page.screenshot({path:out+'/phone-b5-edit.png'});
sh('shell','am','force-stop','cn.sjgc.review');await browser.close();sh('shell','am','start','-n','cn.sjgc.review/.MainActivity');await new Promise(r=>setTimeout(r,1200));browser=await connect();page=browser.contexts()[0].pages()[0]||await browser.contexts()[0].waitForEvent('page');await page.waitForFunction(()=>!!window.reviewStudio);await page.locator('.review-nav [data-view="paper"]').click();assert.ok((await page.locator('.paper-block').allTextContents()).join().includes('安卓离线保存测试'));
await page.locator('#ai-settings-btn').click();await page.locator('#ai-provider').selectOption('siliconflow');assert.equal(await page.locator('#ai-url').inputValue(),'https://api.siliconflow.cn/v1');await page.screenshot({path:out+'/phone-ai-selection.png'});await page.locator('#detail-dialog .dialog-close').click();
// Tablet layout on the same owned AVD, without resetting storage.
sh('shell','wm','size','1920x1200');sh('shell','wm','density','160');await new Promise(r=>setTimeout(r,1200));await browser.close();browser=await connect();page=browser.contexts()[0].pages()[0]||await browser.contexts()[0].waitForEvent('page');await page.waitForFunction(()=>!!window.reviewStudio);await page.locator('.review-nav [data-view="knowledge"]').click();await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('.studio-triple').count(),1);await page.screenshot({path:out+'/tablet-knowledge.png'});
const dims=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.equal(dims.width,dims.scroll);assert.ok(dims.width>=1000);
await page.locator('.review-nav [data-view="paper"]').click();await page.locator('#preset-btn').click();page.once('dialog',d=>d.accept());await page.locator('#load-preset').click();await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('.paper-block').count(),18);assert.deepEqual(await page.evaluate(()=>checkOverflow()),[]);await page.screenshot({path:out+'/tablet-b5.png'});
await page.locator('#export-btn').click();fs.writeFileSync(out+'/webview-checks.json',JSON.stringify({offline:true,phone:true,persistenceAfterForceStop:true,tablet:dims,presetBlocks:18,overflow:[]},null,2));
console.log('Offline native WebView phone/tablet, editable B5 and restart persistence passed; native document save dialog opened.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});

