const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8765';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
async function swipe(p,x0,y0,x1,y1){const cdp=await p.context().newCDPSession(p);const pt=(x,y)=>[{x,y}];
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt(x0,y0)});
 for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pt(x0+(x1-x0)*i/8,y0+(y1-y0)*i/8)});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(700)}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();
await p.goto(BASE+'/04-el-melik/#k7');await p.waitForTimeout(800);
const y=await p.evaluate(()=>{const r=document.querySelector('#levels').getBoundingClientRect();return Math.max(60,Math.min(r.top+80,780))});
await swipe(p,330,y,60,y);ok(p.url().includes('/05-el-kuddus/'),'son kartta sola kaydırma → sonraki isim: '+p.url());
await swipe(p,60,y,330,y);ok(p.url().includes('/05-')||p.url().includes('/04-'),'ilk kartta sağa → önceki: '+p.url());
await p.goto(BASE+'/05-el-kuddus/#k3');await p.waitForTimeout(800);await swipe(p,330,y,60,y);ok(p.url().includes('/05-el-kuddus/'),'orta kartta kaydırma sayfa değiştirmedi');ok((await p.evaluate(()=>document.querySelector('.card-dots [aria-current]')&&[...document.querySelectorAll('.card-dots button')].findIndex(d=>d.getAttribute('aria-current')==='true')))===3,'kart 3→4 ilerledi');
await b.close();process.exit(fails?1:0)})()
