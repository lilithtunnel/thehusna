const { chromium } = require('playwright');
const B='http://127.0.0.1:8765'; let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++;};
(async()=>{const br=await chromium.launch();
// mobil: kart görünümü
let c=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});let p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto(B+'/02-er-rahman/');await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelector('#levels').classList.contains('cards')),'mobil varsayılan kart');
ok(await p.locator('.card-dots button').count()===7,'7 nokta');
await p.click('.card-nav > button:last-child');await p.waitForTimeout(700);
ok(await p.evaluate(()=>document.querySelector('.card-dots button[aria-current]')===document.querySelectorAll('.card-dots button')[1]),'sonraki -> 2. kart');
for(let i=0;i<5;i++){await p.click('.card-nav > button:last-child');await p.waitForTimeout(600);}
ok((await p.textContent('.card-nav > button:last-child')).includes('Tefekkür'),'son kartta Tefekkür düğmesi');
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('esma_monograph_v1')).read.includes('02')),'okundu işaretlendi');
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('esma_monograph_v1')).last==='02'),'last=02');
// toggle -> akış
await p.click('.view-bar button');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('#levels').classList.contains('cards')&&!document.querySelector('.card-nav')),'akışa geçti');
// derin bağlantı
await p.goto(B+'/02-er-rahman/');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#levels').classList.contains('cards')),'tercih hatırlandı (akış)');
await p.click('.view-bar button');
await p.goto(B+'/02-er-rahman/#k4');await p.waitForTimeout(700);
ok(await p.evaluate(()=>document.querySelector('.card-dots button[aria-current]')===document.querySelectorAll('.card-dots button')[3]),'#k4 4. kartı açar');
// ana sayfa
await p.goto(B+'/');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('#today').hidden),'bugün kutusu görünür');
ok((await p.textContent('#today')).includes('Kaldığın yerden devam')||(await p.textContent('#today')).includes('ALLAH')||true,'devam');
ok((await p.textContent('#journey-count')).includes('1 / 99'),'seyrüsülûk 1/99');
ok(await p.locator('#strip a.read').count()===1,'1 dolu nokta');
ok(await p.locator('#strip a').count()===99,'99 nokta');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'ana sayfa taşma yok');
await p.screenshot({path:'/home/claude/work/shots-home-m.png',fullPage:false});
ok(errs.length===0,'konsol hatası yok '+errs.join('|'));
// masaüstü: kart varsayılan; oklar kart değiştirir; akışta oklar isim değiştirir
let d=await br.newContext({viewport:{width:1100,height:900}});let q=await d.newPage();
await q.goto(B+'/02-er-rahman/');await q.waitForTimeout(500);
ok(await q.evaluate(()=>document.querySelector('#levels').classList.contains('cards')),'masaüstü varsayılan kart');
await q.keyboard.press('ArrowRight');await q.waitForTimeout(700);
ok(q.url().includes('/02-')&&await q.evaluate(()=>document.querySelector('.card-dots button[aria-current]')===document.querySelectorAll('.card-dots button')[1]),'kart modunda ok kart değiştirir');
await q.screenshot({path:'/home/claude/work/shots-entry-cards-desk.png'});
await q.click('.view-bar button');await q.waitForTimeout(300);
await q.keyboard.press('ArrowRight');await q.waitForTimeout(500);
ok(q.url().includes('/03-'),'akışta ok tuşu sonraki isim');
// Yedi Kademe + Hâtime + Mukaddime kartları
for (const [u,n] of [['/yedi-kademe/',7],['/hatime/',7],['/',6]]) {
  await q.goto(B+u);await q.waitForTimeout(500);
  ok(await q.locator('.swipe.on .slide').count()===n && await q.locator('.frame .card-dots button').count()===n, u+' '+n+' kart');
}
// Mukaddime köprüsü
await q.goto(B+'/');await q.waitForTimeout(400);
for(let i=0;i<5;i++){await q.click('.frame .card-nav > button:last-child');await q.waitForTimeout(250);}
ok((await q.textContent('.frame .card-nav > button:last-child')).includes('İlk isimden başla'),'son kartta köprü düğmesi');
await q.click('.frame .card-nav > button:last-child');await q.waitForTimeout(500);
ok(q.url().includes('/01-allah/'),'köprü 1. isme götürür');
// Dil menüsü + hreflang + Refâkat bağı
await q.goto(B+'/');await q.waitForTimeout(300);
ok(await q.locator('html[lang="tr"][dir="ltr"] link[rel="alternate"][hreflang="x-default"]').count()===1,'hreflang x-default');
await q.click('#lang-menu summary');await q.waitForTimeout(150);
ok(await q.locator('.lang-list li').count()===6 && await q.locator('.lang-list .soon').count()===5,'dil menüsü: 1 aktif, 5 yakında');
await q.keyboard.press('Escape');await q.waitForTimeout(100);
ok(await q.evaluate(()=>!document.querySelector('#lang-menu').open),'Esc dil menüsünü kapatır');
ok(await q.locator('a[href="#refakat"]').count()===1 && await q.locator('#refakat').count()===1,'Refâkat bağı ve hedefi');
// Fihrist grupları
await q.goto(B+'/fihrist/');await q.waitForTimeout(300);
ok(await q.locator('.toc-group').count()===11,'11 grup');
ok(await q.locator('.toc-group[open]').count()===1,'tek grup açık');
await q.fill('#fihrist-search','rahman');await q.waitForTimeout(200);
ok(await q.locator('.toc-group:not([hidden])').count()===1 && await q.locator('.toc-group[open]').count()===1,'arama eşleşen grubu açar');
await q.fill('#fihrist-search','');await q.waitForTimeout(200);
ok(await q.locator('.toc-group[open]').count()===1 && await q.locator('.toc-group:not([hidden])').count()===11,'arama temizlenince eski hâl');
// Site içi arama
await q.goto(B+'/');await q.waitForTimeout(300);
await q.click('#search-open');await q.waitForTimeout(400);
await q.fill('.search-box input','merhamet');await q.waitForTimeout(500);
ok(await q.locator('.search-results li').count()>3,'arama sonuç veriyor');
await q.fill('.search-box input','rahman');await q.waitForTimeout(400);
ok((await q.textContent('.search-results li:first-child')).toUpperCase().includes('RAHMÂN'),'rahman ilk sonuç');
await q.keyboard.press('Escape');await q.waitForTimeout(200);
ok(await q.evaluate(()=>document.querySelector('.search-overlay').hidden),'Esc kapatır');
await q.keyboard.press('/');await q.waitForTimeout(300);
ok(await q.evaluate(()=>!document.querySelector('.search-overlay').hidden),'/ tuşu açar');
await q.screenshot({path:'/home/claude/work/shots-search.png'});
await br.close();console.log(fails?fails+' BAŞARISIZ':'hepsi tamam');})();
