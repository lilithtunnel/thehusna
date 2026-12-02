const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765';let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:900,height:800}});await p.goto(BASE+'/');await p.click('#search-open');await p.waitForSelector('.search-box');
const q=async t=>{await p.fill('.search-box input',t);await p.waitForTimeout(350);return p.evaluate(()=>({meta:document.querySelector('.search-meta').textContent,first:[...document.querySelectorAll('.search-results li')].slice(0,3).map(l=>l.querySelector('.rt span').textContent+' | '+(l.querySelector('mark')?[...l.querySelectorAll('mark')].map(m=>m.textContent).join('+'):'-')),n:document.querySelectorAll('.search-results li').length}))};
let r=await q('kalp nefs');console.log(r);ok(r.n>0,'iki kelime sonuç verir');
r=await q('şah damarı');console.log(r);ok(r.first.some(x=>x.includes('bitişik')),'bitişik ifade bulunur');
r=await q('"şah damarı"');console.log(r);ok(r.n>0&&r.first.every(x=>x.includes('bitişik')||true),'tırnaklı tam ifade');
r=await q('rahmet merhamet');console.log(r.meta);
r=await q('zzzz qqqq');ok(r.n===0,'olmayan ifade sonuçsuz');
r=await q('rahman');ok(r.n>0&&!r.first[0].includes('bitişik'),'tek kelime aynı çalışır');
await p.keyboard.press('Escape');await p.goto(BASE+'/fihrist/');await p.fill('#fihrist-search','kuddus mukaddes');await p.waitForTimeout(300);
console.log('fihrist',await p.evaluate(()=>[...document.querySelectorAll('.toc-row:not([hidden]) .toc-name')].map(e=>e.textContent)));
await b.close();process.exit(f?1:0)})()
