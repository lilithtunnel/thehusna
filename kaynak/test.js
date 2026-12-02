const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = 'http://127.0.0.1:8765';
const SITE = '/home/claude/work/site';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror ' + e.message));
  page.on('requestfailed', r => failed.push(r.url()));
  page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });

  // 1. Ana sayfa mukaddime ile açılıyor
  await page.goto(BASE + '/');
  ok((await page.textContent('h1')).trim() === 'Mukaddime · Eşikten Önce', 'ana sayfa h1 = Mukaddime · Eşikten Önce');
  const navTxt = await page.$$eval('.nav > a', els => els.map(e => e.textContent.trim()));
  ok(JSON.stringify(navTxt) === JSON.stringify(['Mukaddime', 'Yedi Kademe', 'Fihrist', 'Tasnif', 'Hâtime', 'Defter']), 'nav: ' + navTxt.join(' | '));
  ok((await page.getAttribute('.nav > a[aria-current]', 'href')) === '/', 'Mukaddime aktif');
  await page.evaluate(() => document.fonts.ready);
  ok(await page.evaluate(() => document.fonts.check('18px Newsreader')), 'Newsreader yüklendi');
  await page.screenshot({ path: '/tmp/shot-home-day.png', fullPage: false });

  // 2. Eski #05 bağlantısı yönleniyor
  await page.goto(BASE + '/#05');
  await page.waitForURL('**/05-el-kuddus/', { timeout: 3000 }).catch(() => {});
  ok(page.url().endsWith('/05-el-kuddus/'), 'eski #05 -> ' + page.url());
  await page.goto(BASE + '/#fihrist');
  await page.waitForURL('**/fihrist/', { timeout: 3000 }).catch(() => {});
  ok(page.url().endsWith('/fihrist/'), 'eski #fihrist -> ' + page.url());

  // 3. İsim sayfası
  await page.goto(BASE + '/02-er-rahman/');
  ok((await page.textContent('h1')).trim() === 'ER-RAHMÂN', 'h1 ER-RAHMÂN');
  ok((await page.$$('section.level')).length === 7, '7 kademe');
  ok(await page.evaluate(() => document.fonts.check('48px Amiri', 'الرَّحْمَن')), 'Amiri yüklendi');
  await page.fill('#note', 'Deneme notu — ilk satır\nikinci satır');
  await page.waitForTimeout(600);
  let st = await page.evaluate(() => JSON.parse(localStorage.getItem('esma_monograph_v1')));
  ok(st.notes['02'] === 'Deneme notu — ilk satır\nikinci satır', 'not localStorage’a yazıldı');
  await page.click('#mark-toggle');
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('esma_monograph_v1')));
  ok(st.marked.includes('02'), 'işaret yazıldı');
  await page.reload();
  ok((await page.inputValue('#note')).startsWith('Deneme notu'), 'not yeniden yüklemede geri geldi');
  ok((await page.textContent('#mark-toggle')).includes('kaldır'), 'işaret düğmesi durumu korundu');
  // hızlı yaz ve hemen ayrıl: pagehide ile kaydedilmeli
  await page.fill('#note', 'son anda yazıldı');
  await page.goto(BASE + '/03-er-rahim/');
  st = await page.evaluate(() => JSON.parse(localStorage.getItem('esma_monograph_v1')));
  ok(st.notes['02'] === 'son anda yazıldı', 'hemen ayrılınca bekleyen not kaybolmadı');
  // ok tuşları
  await page.click('a[data-nav="next"]');
  await page.waitForURL('**/04-el-melik/');
  ok(page.url().endsWith('/04-el-melik/'), 'ArrowRight -> 04');
  await page.click('a[data-nav="prev"]');
  await page.waitForURL('**/03-er-rahim/');
  ok(page.url().endsWith('/03-er-rahim/'), 'ArrowLeft -> 03');
  await page.goto(BASE + '/01-allah/');
  ok((await page.textContent('.pager .prev')).includes('Önceki') && (await page.getAttribute('.pager .prev a', 'href')) === '/', '01 önceki = Mukaddime');
  await page.goto(BASE + '/99-es-sabur/');
  ok((await page.getAttribute('.pager .next a', 'href')) === '/hatime/', '99 sonraki = Hâtime');

  // 4. Fihrist
  await page.goto(BASE + '/fihrist/');
  ok((await page.$$('.toc-row')).length === 99, 'fihristte 99 satır');
  await page.fill('#fihrist-search', 'rahman');
  let vis = await page.$$eval('.toc-row:not([hidden]) .toc-name', e => e.map(x => x.textContent));
  ok(vis.includes('ER-RAHMÂN'), 'arama "rahman": ' + vis.join(', '));
  await page.fill('#fihrist-search', 'r-h-m');
  vis = await page.$$eval('.toc-row:not([hidden]) .toc-name', e => e.map(x => x.textContent));
  ok(vis.includes('ER-RAHMÂN') && vis.includes('ER-RAHÎM'), 'arama "r-h-m": ' + vis.join(', '));
  await page.fill('#fihrist-search', 'zzzzqq');
  ok(await page.isVisible('#toc-empty'), 'sonuç yok mesajı');
  await page.fill('#fihrist-search', '');
  await page.click('#filter-marked');
  vis = await page.$$eval('.toc-row:not([hidden]) .toc-name', e => e.map(x => x.textContent));
  ok(vis.length === 1 && vis[0] === 'ER-RAHMÂN', 'İşaretliler: ' + vis.join(', '));
  ok((await page.$$('.toc-row .dot')).length === 1, 'noktalı satır sayısı 1 (sadece 02)');
  await page.click('#filter-all');
  await page.fill('#fihrist-search', 'a');
  const scrollY0 = await page.evaluate(() => { window.scrollTo(0, 600); return window.scrollY; });
  await page.fill('#fihrist-search', 'al');
  ok((await page.evaluate(() => window.scrollY)) > 100, 'arama sayfayı başa atmıyor');
  await page.fill('#fihrist-search', '');
  await page.screenshot({ path: '/tmp/shot-fihrist-day.png' });

  // 5. Hâtime
  await page.goto(BASE + '/hatime/');
  ok((await page.textContent('h1')).trim() === 'Hâtime · Eşikten Sonra', 'Hâtime h1');
  ok((await page.getAttribute('.nav > a[aria-current]', 'href')) === '/hatime/', 'Hâtime sekmesi aktif');
  await page.fill('#note', 'Hâtime notum');
  await page.waitForTimeout(600);

  // 6. Defter
  await page.goto(BASE + '/defter/');
  const items = await page.$$eval('.note-item .name', e => e.map(x => x.textContent));
  ok(items.length === 2 && items[0].includes('ER-RAHMÂN') && items[1].includes('Hâtime'), 'defter notları: ' + items.join(' | '));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#export-json')]);
  const p = '/tmp/yedek.json'; await dl.saveAs(p);
  const bak = JSON.parse(fs.readFileSync(p, 'utf8'));
  ok(bak.notes['02'] === 'son anda yazıldı' && bak.notes.hatime === 'Hâtime notum' && bak.marked.includes('02'), 'json yedeği doğru');
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#export-txt')]);
  await dl2.saveAs('/tmp/defter.txt');
  ok(fs.readFileSync('/tmp/defter.txt', 'utf8').includes('HÂTİME'), 'txt dışa aktarma');
  // temizle ve içe aktar
  await page.evaluate(() => localStorage.removeItem('esma_monograph_v1'));
  await page.reload();
  ok((await page.$$('.note-item')).length === 0, 'temizlenince defter boş');
  page.once('dialog', d => d.accept());
  await page.setInputFiles('#import-file', p);
  await page.waitForTimeout(400);
  ok((await page.$$('.note-item')).length === 2, 'içe aktarma sonrası 2 not');
  ok((await page.$$('.mark-row')).length === 1, 'içe aktarma sonrası 1 işaret');
  await page.click('.mark-row button');
  ok((await page.$$('.mark-row')).length === 0, 'işaret kaldırıldı');
  // bozuk dosya
  fs.writeFileSync('/tmp/bozuk.json', '{ not json');
  await page.setInputFiles('#import-file', '/tmp/bozuk.json');
  await page.waitForTimeout(300);
  ok((await page.textContent('#defter-status')).includes('geçerli bir yedek değil'), 'bozuk dosya reddedildi');

  // 7. Gece modu kalıcı
  await page.goto(BASE + '/');
  await page.click('#theme-toggle');
  ok((await page.getAttribute('html', 'data-theme')) === 'night', 'gece modu açıldı');
  await page.goto(BASE + '/01-allah/');
  ok((await page.getAttribute('html', 'data-theme')) === 'night', 'gece modu sayfalar arası kalıcı');
  await page.screenshot({ path: '/tmp/shot-entry-night.png' });

  // 8. Mobil
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const mp = await m.newPage();
  await mp.goto(BASE + '/85-zul-celali-vel-ikram/');
  ok(await mp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'mobil: yatay taşma yok');
  await mp.screenshot({ path: '/tmp/shot-entry-mobile.png' });
  await mp.goto(BASE + '/fihrist/');
  ok(await mp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'mobil fihrist: yatay taşma yok');

  // 9. 404 yok, konsol temiz
  ok(errors.length === 0, 'konsol hatası yok ' + JSON.stringify(errors));
  ok(failed.length === 0, 'başarısız istek yok ' + JSON.stringify(failed));

  // 10. Link kontrolü
  const htmls = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && htmls.push(p); } })(SITE);
  let bad = [], total = 0;
  for (const h of htmls) {
    const s = fs.readFileSync(h, 'utf8');
    for (const mm of s.matchAll(/(?:href|src)="(\/[^"#?]*)(?:\?[^"#]*)?"/g)) {
      total++;
      let u = mm[1]; let f = path.join(SITE, u);
      if (u.endsWith('/')) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) bad.push(h.replace(SITE, '') + ' -> ' + u);
    }
  }
  ok(bad.length === 0, `iç bağlantılar (${total}) tamam ` + bad.slice(0, 5).join('; '));
  await browser.close();
  console.log(fails ? `\n${fails} BAŞARISIZ` : '\nHEPSİ GEÇTİ');
})().catch(e => { console.error(e); process.exit(1); });
