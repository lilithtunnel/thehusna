// Paylaş düğmesi ve okuma ayarları: işlev, kalıcılık, bozuk veri dayanıklılığı (8765 portunda site sunulurken çalışır)
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const vw of [1000, 390]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + '/02-er-rahman/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const fs0 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.level p')).fontSize));
    const ar0 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.entry-head .ar')).fontSize));
    const lh0 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.level p')).lineHeight));
    ok(await p.$('#read-menu') !== null, `[${vw}] Aa menüsü var`);
    await p.click('#read-menu summary');
    ok(await p.evaluate(() => document.querySelector('#read-menu').open), `[${vw}] panel açıldı`);
    // yazı boyutu +2
    const rows = await p.$$('.rrow');
    await rows[0].$('[data-dir="1"]').then(x => x.click()); await rows[0].$('[data-dir="1"]').then(x => x.click());
    await p.waitForTimeout(250);
    const fs1 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.level p')).fontSize));
    ok(fs1 > fs0 * 1.2 && fs1 < fs0 * 1.3, `[${vw}] yazı boyutu ${fs0} → ${fs1} (≈×1,25)`);
    ok(await p.evaluate(() => document.documentElement.dataset.rs) === '3', `[${vw}] data-rs=3`);
    ok((await p.textContent('.rrow:nth-child(1) .rval')) === 'daha büyük', `[${vw}] etiket "daha büyük"`);
    // satır aralığı +1, Arapça +2
    await rows[1].$('[data-dir="1"]').then(x => x.click());
    await rows[2].$('[data-dir="1"]').then(x => x.click()); await rows[2].$('[data-dir="1"]').then(x => x.click());
    await p.waitForTimeout(250);
    const lh1 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.level p')).lineHeight));
    const ar1 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.entry-head .ar')).fontSize));
    ok(lh1 / fs1 > 1.78 && lh1 / fs1 < 1.84, `[${vw}] satır aralığı oranı ${(lh1 / fs1).toFixed(2)} (≈1,81)`);
    ok(ar1 > ar0 * 1.35, `[${vw}] Arapça ${ar0} → ${ar1}`);
    // kartlar: yükseklik en uzun karta uyuyor, metin kırpılmıyor
    const fit = await p.evaluate(() => { const lv = document.querySelector('#levels'); const cs = [...lv.querySelectorAll('.level')]; return { h: lv.offsetHeight, max: Math.max(...cs.map(c => c.offsetHeight)), ov: cs.some(c => c.scrollHeight > c.clientHeight + 1) }; });
    ok(fit.h >= fit.max && !fit.ov, `[${vw}] kart yüksekliği yeniden ölçüldü (${fit.h} ≥ ${fit.max})`);
    await p.screenshot({ path: `/tmp/check/set-${vw}.png` });
    // kalıcılık: yenile → panel kapalı ama ayarlar sürüyor, ilk boyamadan önce uygulanmış
    await p.reload(); 
    const early = await p.evaluate(() => document.documentElement.dataset.rs + document.documentElement.dataset.rl + document.documentElement.dataset.ra);
    ok(early === '323', `[${vw}] yenilemeden sonra ayar sürüyor (${early})`);
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('esma_monograph_v1')));
    ok(JSON.stringify(st.reading) === '{"rs":3,"rl":2,"ra":3}', `[${vw}] localStorage: ${JSON.stringify(st.reading)}`);
    // diğer sayfa: Mukaddime metni de büyüyor, notlar etkilenmedi
    await p.goto(BASE + '/'); await p.waitForTimeout(300);
    const pr = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.swipe.prose .slide p')).fontSize));
    ok(pr > 20, `[${vw}] Mukaddime metni büyük (${pr})`);
    const swh = await p.evaluate(() => { const sw = document.querySelector('.swipe'); const ss = [...sw.querySelectorAll('.slide')]; return sw.offsetHeight >= Math.max(...ss.map(s => s.offsetHeight)); });
    ok(swh, `[${vw}] Mukaddime kart yüksekliği uyuyor`);
    // Esc kapatır, dışarı tık kapatır
    await p.click('#read-menu summary'); await p.keyboard.press('Escape');
    ok(await p.evaluate(() => !document.querySelector('#read-menu').open), `[${vw}] Esc paneli kapatır`);
    await p.click('#read-menu summary'); await p.click('h1'); 
    ok(await p.evaluate(() => !document.querySelector('#read-menu').open), `[${vw}] dışarı tıklama kapatır`);
    // sıfırla
    await p.click('#read-menu summary'); await p.click('.rreset'); await p.waitForTimeout(200);
    const reset = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('esma_monograph_v1')).reading) + document.documentElement.dataset.rs);
    ok(reset === '{"rs":1,"rl":1,"ra":1}1', `[${vw}] varsayılana dön (${reset})`);
    // bozuk değer dayanıklılığı
    await p.evaluate(() => localStorage.setItem('esma_monograph_v1', JSON.stringify({ reading: { rs: 99, rl: 'x', ra: -3 }, notes: { '02': 'kalsın' } })));
    await p.goto(BASE + '/02-er-rahman/');
    ok(await p.evaluate(() => document.documentElement.dataset.rs + document.documentElement.dataset.ra) === '1' + '1', `[${vw}] bozuk ayar varsayılana düşer`);
    ok((await p.inputValue('#note')) === 'kalsın', `[${vw}] not bozuk ayardan etkilenmedi`);

    // ---- Paylaş
    await p.goto(BASE + '/02-er-rahman/'); await p.waitForTimeout(300);
    ok((await p.textContent('.view-bar button:nth-of-type(2)')) === 'Paylaş', `[${vw}] Paylaş düğmesi var`);
    ok((await p.textContent('.view-bar button:nth-of-type(1)')).includes('görünüm'), `[${vw}] görünüm düğmesi hâlâ ilk`);
    await p.evaluate(() => { window.__sh = null; Object.defineProperty(navigator, 'share', { configurable: true, value: d => { window.__sh = d; return Promise.resolve(); } }); });
    await p.click('.view-bar button:nth-of-type(2)');
    const sh = await p.evaluate(() => window.__sh);
    ok(sh && sh.url === 'https://thehusna.com/02-er-rahman/' && /ER-RAHMÂN/.test(sh.title) && sh.text.length > 10, `[${vw}] share() doğru veriyle çağrıldı: ${JSON.stringify(sh)}`);
    // paylaşım iptal → hata/kopyalama yok
    await p.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })) }); });
    await p.click('.view-bar button:nth-of-type(2)'); await p.waitForTimeout(200);
    ok(!(await p.evaluate(() => document.querySelector('.share-note').classList.contains('visible'))), `[${vw}] iptalde mesaj yok`);
    // share yok → panoya kopyala
    await p.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }); });
    await p.click('.view-bar button:nth-of-type(2)'); await p.waitForTimeout(250);
    ok((await p.textContent('.share-note')) === 'Bağlantı kopyalandı', `[${vw}] kopyalandı mesajı`);
    ok((await p.evaluate(() => navigator.clipboard.readText())) === 'https://thehusna.com/02-er-rahman/', `[${vw}] pano = kanonik adres`);
    await p.screenshot({ path: `/tmp/check/share-${vw}.png`, clip: { x: 0, y: 0, width: vw, height: 700 } });
    // kart görünümü düğmesi çalışmaya devam ediyor
    await p.click('.view-bar button:nth-of-type(1)'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => !document.querySelector('#levels').classList.contains('cards')), `[${vw}] görünüm düğmesi çalışıyor`);
    ok(errs.length === 0, `[${vw}] konsol hatası yok ${errs.join(';')}`);
    await ctx.close();
  }
  console.log(fails ? `\n${fails} BAŞARISIZ` : '\nhepsi geçti'); await b.close(); process.exit(fails ? 1 : 0);
})();
