const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();await p.goto(BASE+'/');await p.waitForTimeout(600);
const a=p.locator('#strip a').nth(4);const h=await a.boundingBox();ok(h.height>=24,'şerit dokunma yüksekliği '+h.height);
await a.tap();await p.waitForTimeout(200);ok(await p.evaluate(()=>document.querySelector('.tip').classList.contains('on')),'dokununca isim ipucu açıldı');ok(p.url()===BASE+'/','ilk dokunuş sayfayı açmadı');
await Promise.all([p.waitForURL('**/05-*/'),a.tap()]);ok(true,'ikinci dokunuş isme gitti');
const d=await b.newContext({viewport:{width:1000,height:800}});const q=await d.newPage();await q.goto(BASE+'/');await q.waitForTimeout(600);
const ar=await q.locator('#today .ar').boundingBox();
await q.mouse.move(ar.x+ar.width/2-30,ar.y+ar.height/2);await q.mouse.down();await q.mouse.move(ar.x+ar.width/2+30,ar.y+ar.height/2,{steps:6});await q.mouse.up();await q.waitForTimeout(500);
ok(q.url()===BASE+'/','metin sürükleyip seçince çerçeve gitmedi');
ok((await q.getAttribute('#today','aria-label'))===(await q.textContent('#today .label')),'aria-label görünen etiketle aynı');
await q.evaluate(()=>getSelection().removeAllRanges());const nm=await q.locator('#today .nm').boundingBox();
await q.mouse.dblclick(nm.x+nm.width/2,nm.y+nm.height/2);await q.waitForTimeout(600);ok(q.url()===BASE+'/','çift tıklama (kelime seçme) gitmedi');
await q.evaluate(()=>getSelection().removeAllRanges());await Promise.all([q.waitForURL(/\/\d\d-/),q.mouse.click(nm.x+nm.width/2,nm.y+nm.height/2)]);ok(true,'tek tıklama isme gider');
await b.close();process.exit(fails?1:0)})()
