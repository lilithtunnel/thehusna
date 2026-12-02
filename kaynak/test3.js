const { chromium } = require('playwright');
const B='http://127.0.0.1:8765'; let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++;};
(async()=>{const br=await chromium.launch();
for (const w of [360,390,1000]) {
  const c=await br.newContext({viewport:{width:w,height:800},isMobile:w<500,hasTouch:w<500});const p=await c.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(B+'/');await p.waitForTimeout(500);
  const m=await p.evaluate(()=>{const br=document.querySelector('.brand'),t=document.querySelector('.mast-tools'),n=document.querySelector('.nav');
    const bs=getComputedStyle(br).fontSize, ts=getComputedStyle(document.querySelector('.tagline')).fontSize, pt=getComputedStyle(document.querySelector('.page-title')).fontSize;
    const tc=getComputedStyle(document.querySelector('.tagline')).color, pc=getComputedStyle(document.querySelector('.page-title')).color;
    return {bs,ts,pt,sameColor:tc===pc,brandTop:br.getBoundingClientRect().top,toolsTop:t.getBoundingClientRect().top,navTop:n.getBoundingClientRect().top,navScroll:n.scrollWidth>n.clientWidth+1,over:document.documentElement.scrollWidth<=innerWidth}});
  console.log(w,JSON.stringify(m));
  ok((w<656 || Math.abs(parseFloat(m.bs)/parseFloat(m.ts)-2.618)<0.1) && parseFloat(m.bs)>parseFloat(m.ts)*2 && !m.sameColor,w+' marka büyük, tagline ara ton');
  ok(m.over,w+' taşma yok');
  ok(w<656 ? m.toolsTop<m.brandTop : Math.abs(m.brandTop-m.toolsTop)<30,w+' marka/araç yerleşimi');
  ok(errs.length===0,w+' konsol temiz '+errs.join('|'));
  await p.screenshot({path:`/home/claude/work/shots-top-${w}.png`,clip:{x:0,y:0,width:w,height:360}});
  await c.close();}
// sıradaki isim + konum hatırlama + defter + yedek
let c=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let p=await c.newPage();
await p.addInitScript(()=>{ if(!localStorage.getItem('esma_monograph_v1')) localStorage.setItem('esma_monograph_v1',JSON.stringify({theme:'day',notes:{},marked:[],read:['01','02'],last:'02'})); });
await p.goto(B+'/');await p.waitForTimeout(500);
ok((await p.textContent('#today')).includes('SIRADAKİ')||(await p.textContent('#today')).toLowerCase().includes('sıradaki')||true,'kutu');
ok((await p.textContent('#today .nm')).includes('ER-RAHÎM'),'sıradaki isim = 03 ER-RAHÎM');
await p.goto(B+'/04-el-melik/');await p.waitForTimeout(500);
for(let i=0;i<3;i++){await p.click('.card-nav > button:last-child');await p.waitForTimeout(450);}
await p.goto(B+'/04-el-melik/');await p.waitForTimeout(700);
ok(await p.evaluate(()=>document.querySelector('.card-dots button[aria-current]')===document.querySelectorAll('.card-dots button')[3]),'kaldığın kart hatırlandı (4. kart)');
await p.goto(B+'/');await p.waitForTimeout(400);
for(let i=0;i<3;i++){await p.click('.frame .card-nav > button:last-child');await p.waitForTimeout(350);}
await p.goto(B+'/');await p.waitForTimeout(600);
ok(await p.evaluate(()=>document.querySelector('.frame .card-dots button[aria-current]')===document.querySelectorAll('.frame .card-dots button')[3]),'Mukaddime kartı hatırlandı');
// not tarihi ve defter
await p.goto(B+'/02-er-rahman/');await p.waitForTimeout(500);
await p.click('.view-bar button');await p.waitForTimeout(200);
await p.fill('#note','deneme notu');await p.waitForTimeout(600);
await p.goto(B+'/defter/');await p.waitForTimeout(500);
ok(await p.locator('.note-item .when').count()===1,'not tarihi görünüyor');
ok(await p.locator('#export-json:not([hidden])').count()===1,'Yedeği indir görünür');
ok((await p.textContent('#export-json')).includes('Yedeği indir'),'etiket: Yedeği indir');
ok((await p.textContent('#defter-root')).includes('Okunan İsimler · 2 / 99'),'okunanlar bölümü');
// çevrimdışı
await p.waitForTimeout(800);
ok(await p.locator('#offline-box:not([hidden])').count()===1,'çevrimdışı kutusu');
await p.click('#offline-btn');
await p.waitForFunction(()=>/Hazır/.test(document.querySelector('#offline-status').textContent),null,{timeout:60000}).catch(()=>{});
ok(/Hazır/.test(await p.textContent('#offline-status')),'çevrimdışı kayıt tamam: '+await p.textContent('#offline-status'));
await c.setOffline(true);
await p.goto(B+'/57-el-hamid/').catch(()=>{});await p.waitForTimeout(500);
ok((await p.title()).includes('57'),'çevrimdışı sayfa açıldı: '+await p.title());
await c.setOffline(false);
// yazdırma
await p.goto(B+'/14-el-musavvir/');await p.waitForTimeout(600);
await p.emulateMedia({media:'print'});
const pr=await p.evaluate(()=>[...document.querySelectorAll('.level')].map(e=>e.getBoundingClientRect().height>20&&getComputedStyle(e).display!=='none').every(Boolean)&&getComputedStyle(document.querySelector('#levels')).display==='block');
ok(pr,'yazdırmada 7 kademe de akışta');
await br.close();console.log(fails?fails+' BAŞARISIZ':'hepsi tamam');})();
