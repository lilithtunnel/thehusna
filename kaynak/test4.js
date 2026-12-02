const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const w of [360,390,1000]){const p=await b.newPage({viewport:{width:w,height:800}});await p.goto(BASE+'/');await p.waitForTimeout(500);
 const m=await p.evaluate(()=>[...document.querySelectorAll('.tagline span')].map(s=>{const r=document.createRange();r.selectNodeContents(s);return r.getClientRects().length}));
 ok(m.every(x=>x===1),w+' alt başlık iki satır, her biri tek satır '+m);
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' taşma yok');
 ok((await p.textContent('.journey h2')).includes('Seyrüsülûk'),w+' Seyrüsülûk başlığı');await p.close()}
const p=await b.newPage({viewport:{width:390,height:800}});await p.goto(BASE+'/');await p.waitForTimeout(600);
const snap=()=>p.evaluate(()=>({nm:document.querySelector('#today .nm').textContent,label:document.querySelector('#today .label').textContent,h:document.querySelector('#today').offsetHeight,dot:document.querySelector('.today-dot')?.getAttribute('data-id')}));
const a=await snap();await p.waitForTimeout(11000);const c=await snap();
ok(a.nm!==c.nm,'9 sn sonra isim değişti: '+a.nm+' → '+c.nm);ok(a.h===c.h,'kutu yüksekliği sabit '+a.h+'/'+c.h);ok(c.label.startsWith('İsim ·'),'etiket: '+c.label);
ok(a.dot!==c.dot,'strip işareti isimle birlikte taşındı');
await p.hover('#today');await p.waitForTimeout(10000);const d=await snap();ok(d.nm===c.nm,'üzerinde durunca değişmedi');
await p.mouse.move(0,0);await p.click('#today .rot');await p.waitForTimeout(10500);const e=await snap();ok(e.nm===c.nm,'durdur çalıştı');
await b.close();process.exit(fails?1:0)})()
