const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const sharp = require('sharp');
const ROOT = process.argv[2];            // site dir
const DATA = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const FONTS = path.join(ROOT, 'assets/fonts');
const f = n => 'file://' + path.join(FONTS, n);
const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:N;font-weight:400;src:url(${f('newsreader-latin-400-normal.woff2')})}
@font-face{font-family:N;font-weight:400;src:url(${f('newsreader-latin-ext-400-normal.woff2')});unicode-range:U+0100-02FF}
@font-face{font-family:N;font-style:italic;font-weight:400;src:url(${f('newsreader-latin-400-italic.woff2')})}
@font-face{font-family:N;font-style:italic;font-weight:400;src:url(${f('newsreader-latin-ext-400-italic.woff2')});unicode-range:U+0100-02FF}
@font-face{font-family:A;font-weight:400;src:url(${f('amiri-arabic-400-normal.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#F1EBDF;color:#2A2621;font-family:N,Georgia,serif;position:relative;overflow:hidden}
.frame{position:absolute;inset:28px;border:1px solid #DDD4C2}
.top{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:#6A6355}
.mid{position:absolute;left:60px;right:60px;top:118px;text-align:center}
#ar{font-family:A,serif;line-height:1.5;white-space:nowrap;display:inline-block}
#nm{margin-top:6px;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;display:inline-block}
#sub{margin:18px auto 0;max-width:900px;font-style:italic;font-size:27px;line-height:1.45;color:#6A6355}
.orn{width:48px;height:1px;background:#7A3E2E;margin:26px auto 0}
.bot{position:absolute;left:72px;right:72px;bottom:62px;display:flex;justify-content:space-between;align-items:baseline;font-size:21px;color:#6A6355;letter-spacing:.06em}
.bot b{font-weight:400;color:#7A3E2E}
</style><div class=frame></div>
<div class=top><span>THE HUSNA</span><span id=num></span></div>
<div class=mid><div><span id=ar></span></div><div><span id=nm></span></div><p id=sub></p><div class=orn></div></div>
<div class=bot><span>thehusna.com</span><b>Zâhirden Bâtına · Yedi Kademeli Tefekkür</b></div>`;
(async () => {
  fs.mkdirSync(path.join(ROOT, 'og'), { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const items = [{ slug: 'default', num: '', name: 'THE HUSNA', arabic: 'الأسماء الحسنى',
                   subtitle: 'Zâhirden Bâtına Yedi Kademeli Tefekkür ve Seyrüsülûk Rehberi' }].concat(DATA);
  for (const it of items) {
    await page.evaluate(async (it) => {
      const $ = id => document.getElementById(id);
      $('num').textContent = it.num ? it.num + ' / 99' : '';
      $('ar').textContent = it.arabic; $('nm').textContent = it.name; $('sub').textContent = it.subtitle;
      const fit = (el, size, max) => { el.style.fontSize = size + 'px'; while (el.scrollWidth > max && size > 20) { size -= 4; el.style.fontSize = size + 'px'; } };
      fit($('ar'), 190, 1000); fit($('nm'), 46, 1000);
      await document.fonts.ready;
    }, it);
    const buf = await page.screenshot({ type: 'png' });
    await sharp(buf).png({ palette: true, quality: 82, compressionLevel: 9, effort: 8 }).toFile(path.join(ROOT, 'og', it.slug + '.png'));
  }
  await browser.close();
  await sharp(path.join(ROOT, 'favicon.svg'), { density: 300 }).resize(180, 180).png().toFile(path.join(ROOT, 'apple-touch-icon.png'));
  for (const s of [192, 512]) await sharp(path.join(ROOT, 'favicon.svg'), { density: 400 }).resize(s, s).png().toFile(path.join(ROOT, 'icon-' + s + '.png'));
  console.log('og ok', items.length);
})().catch(e => { console.error(e); process.exit(1); });
