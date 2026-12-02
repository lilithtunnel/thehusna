const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({viewport:{width:1100,height:900}});await p.goto(BASE+'/fihrist/');await p.waitForTimeout(800);
const ids=async q=>{await p.fill('#fihrist-search',q);await p.waitForTimeout(300);return p.evaluate(()=>[...document.querySelectorAll('.toc-row')].filter(r=>!r.hidden&&!r.closest('[hidden]')).map(r=>r.dataset.id).join(','))};
ok(await ids('r-h-m')==='02,03','r-h-m → 02,03');
ok(await ids('rhm')==='02,03','rhm → 02,03');
ok(await ids('r h m')==='02,03','r h m → 02,03');
ok(await ids('h-k-m')==='29,47','h-k-m → 29,47');
ok(await ids('ş-k-r')==='36','ş-k-r → 36');
ok((await ids('c-l-l')).split(',').includes('42')&&(await ids('c-l-l')).split(',').includes('85'),'c-l-l → 42 ve 85 (ZÜ’L-CELÂL kökü dahil)');
ok((await ids('ر ح م'))==='02,03','Arapça ر ح م → 02,03');
ok((await ids('rahman'))==='02','isim araması bozulmadı');
await b.close();process.exit(fails?1:0)})()
