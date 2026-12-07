#!/usr/bin/env python3
"""thehusna.com — statik site üreticisi.
Kullanım:  python3 -I build.py <book.json> <src_dir> <out_dir>
book.json docx'ten parse.py ile çıkarılır. Çıktı: her isim için ayrı sayfa."""
import hashlib, json, os, re, shutil, sys
from html import escape

BOOK, SRC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
def _h(n): return hashlib.md5(open(os.path.join(SRC, n), 'rb').read()).hexdigest()[:8]
V_CSS, V_JS = _h('style.css'), _h('app.js')
SITE = 'https://thehusna.com'
TODAY = '2026-12-02'
SITE_NAME = 'Esmâü’l-Hüsnâ'
TAGLINE = 'Zâhirden Bâtına Yedi Kademeli Tefekkür ve Seyrüsülûk Rehberi'
INTRO = ('THE HUSNA, Allah’ın 99 ismini Tirmizî’nin rivayet ettiği tertiple bir araya getiren; '
         'Esmâü’l-Hüsnâ’yı zâhirden bâtına yedi kademede tefekkür etme niyetiyle hazırlanmış bir seyrüsülûk rehberidir. '
         'Tamamen ücretsizdir. Defter özelliğiyle yalnızca senin erişebileceğin notlar alabilir, cihazına indirip çevrimdışı kullanabilirsin.')

book = json.load(open(BOOK, encoding='utf-8'))
E = book['entries']

LEVELS = [
    ('I', 'Kök ve Lügat', 'Lügavî Zâhir'),
    ('II', 'Zâhirî Çerçeve', 'Nass ve Kelâm'),
    ('III', 'Kevnî Ayna', 'Âfâk ve Kâinat'),
    ('IV', 'Ahlâk', 'Tahalluk'),
    ('V', 'Kalp ve Nefis', 'Enfüs'),
    ('VI', 'İrfânî Makam', 'Seyrüsülûk'),
    ('VII', 'Bâtınî Çerçeve', 'Hakikat Sırrı'),
]

# ----------------------------------------------------------------- yardımcılar
SLUG_MAP = str.maketrans({'â': 'a', 'Â': 'a', 'î': 'i', 'Î': 'i', 'û': 'u', 'Û': 'u', 'ü': 'u', 'Ü': 'u',
                          'ö': 'o', 'Ö': 'o', 'ş': 's', 'Ş': 's', 'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g',
                          'ı': 'i', 'İ': 'i'})

def slugify(s):
    s = s.translate(SLUG_MAP).lower()
    s = re.sub(r"[’‘'`´]", '', s)
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s

def fold(s):
    s = s.translate(SLUG_MAP)
    s = re.sub(r"[’‘'`´]", '', s)
    s = re.sub(r'[ً-ٰٟ]', '', s)
    s = s.replace('-', ' ').lower()
    return re.sub(r'\s+', ' ', s).strip()

def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')

def attr(s): return escape(s, quote=True)

for e in E:
    e['slug'] = f"{e['num']}-{slugify(e['name'])}"
slugs = [e['slug'] for e in E]
assert len(set(slugs)) == 99, 'slug çakışması'

def url_of(e): return f"/{e['slug']}/"

# ------------------------------------------------------------ ortak şablon
# ---- Çok dillilik iskeleti ------------------------------------------------
# Türkçe kökte durur; yeni diller /en/, /ar/ … altında aynı yapıyla yayınlanır.
LANG = 'tr'
LANGS = [  # (kod, kendi adı, kısa etiket, yönü, yayında mı)
    ('tr', 'Türkçe', 'TR', 'ltr', True),
    ('en', 'English', 'EN', 'ltr', False),
    ('az', 'Azərbaycanca', 'AZ', 'ltr', False),
    ('ku', 'Kurdî', 'KU', 'ltr', False),
    ('fa', 'فارسی', 'FA', 'rtl', False),
    ('ar', 'العربية', 'AR', 'rtl', False),
]
UI = {'tr': {
    'og_locale': 'tr_TR', 'skip': 'İçeriğe geç', 'brand_aria': 'The Husna — ana sayfa', 'nav_aria': 'Ana gezinti',
    'nav': {'home': 'Mukaddime', 'kademe': 'Yedi Kademe', 'fihrist': 'Fihrist', 'tasnif': 'Tasnif', 'hatime': 'Hâtime', 'defter': 'Defter'},
    'search': 'Ara', 'search_aria': 'Sitede ara', 'night': 'Gece', 'night_aria': 'Gece görünümüne geç',
    'lang_aria': 'Dil seçimi', 'lang_soon': 'yakında',
    'footer': 'Notların ve işaretlerin yalnızca bu tarayıcıda saklanır; hiçbir sunucuya gönderilmez. Tarayıcı verisini silersen kaybolur — Defter’den yedek alabilirsin.',
}}
T = UI[LANG]
ICON_SEARCH = '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2 20 20"/></svg>'
ICON_THEME = '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="7.4"/><path d="M12 4.6a7.4 7.4 0 0 1 0 14.8z" fill="currentColor" stroke="none"/></svg>'
LANG_DIR = next(l[3] for l in LANGS if l[0] == LANG)
NAV = [('/', 'home'), ('/yedi-kademe/', 'kademe'), ('/fihrist/', 'fihrist'), ('/tasnif/', 'tasnif'), ('/hatime/', 'hatime'), ('/defter/', 'defter')]

THEME_BOOT = ("(function(){try{var s=JSON.parse(localStorage.getItem('esma_monograph_v1')||'{}');"
              "var t=s&&s.theme;if(t!=='night'&&t!=='day'){t=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'night':'day'}"
              "document.documentElement.setAttribute('data-theme',t);"
              "var r=s&&s.reading;if(r&&typeof r==='object'){['rs','rl','ra'].forEach(function(k){var v=r[k];if(typeof v==='number'&&v>=0&&v<=4&&v%1===0)document.documentElement.setAttribute('data-'+k,String(v))})}"
              "var m=document.querySelector('meta[name=\"theme-color\"]');if(m)m.setAttribute('content',t==='night'?'#211F1C':'#F1EBDF')}catch(e){}})();")

def page(*, title, desc, path, body, active=None, tagline=False, og_image='/og/default.png', og_type='website',
         prev=None, next_=None, extra_head='', scripts=''):
    canon = SITE + path
    tagline_html = (f'<p class="tagline lede">{escape(INTRO)}</p>' if tagline else '')
    nav = ''.join(
        f'<a href="{href}" class="plain-link"' + (' aria-current="page"' if key == active else '') + f'>{T["nav"][key]}</a>'
        for href, key in NAV)
    lang_items = ''.join(
        (f'<li><a href="{path}" hreflang="{c}" lang="{c}" aria-current="true">{name}</a></li>' if c == LANG else
         f'<li><span class="soon" lang="{c}" aria-disabled="true">{name} <small>{T["lang_soon"]}</small></span></li>')
        for c, name, _lab, _d, _live in LANGS)
    lang_menu = (f'<details class="lang" id="lang-menu"><summary aria-label="{T["lang_aria"]}">{LANG.upper()}</summary>'
                 f'<ul class="lang-list">{lang_items}</ul></details>')
    alternates = ''.join(f'<link rel="alternate" hreflang="{c}" href="{SITE}{path}">\n' for c, _n, _l, _d, live in LANGS if live)
    alternates += f'<link rel="alternate" hreflang="x-default" href="{SITE}{path}">\n'
    links = ''
    if prev: links += f'<link rel="prev" href="{SITE}{prev}">\n'
    if next_: links += f'<link rel="next" href="{SITE}{next_}">\n'
    return f'''<!DOCTYPE html>
<html lang="{LANG}" dir="{LANG_DIR}" data-theme="day">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{attr(desc)}">
<link rel="canonical" href="{canon}">
{alternates}{links}<meta name="theme-color" content="#F1EBDF">
<meta name="mobile-web-app-capable" content="yes">
<meta name="color-scheme" content="light dark">
<meta property="og:site_name" content="THE HUSNA">
<meta property="og:locale" content="{T["og_locale"]}">
<meta property="og:type" content="{og_type}">
<meta property="og:title" content="{attr(title)}">
<meta property="og:description" content="{attr(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{attr(title)}">
<meta name="twitter:description" content="{attr(desc)}">
<meta name="twitter:image" content="{SITE}{og_image}">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/newsreader-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/newsreader-latin-ext-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/amiri-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>{THEME_BOOT}</script>
<link rel="stylesheet" href="/assets/style.css?v={V_CSS}">
{extra_head}</head>
<body>
<a class="skip" href="#metin">{T["skip"]}</a>
<div class="wrap">
<header class="masthead">
<a href="/" class="ink-link brand" aria-label="{T["brand_aria"]}">THE HUSNA</a>
<div class="mast-tools"><button type="button" id="search-open" class="icon-btn" aria-haspopup="dialog" aria-label="{T["search_aria"]}" title="{T["search"]} ( / )">{ICON_SEARCH}<span class="lbl">{T["search"]}</span></button><button type="button" id="theme-toggle" class="icon-btn" aria-label="{T["night_aria"]}" title="{T["night"]}">{ICON_THEME}<span class="lbl">{T["night"]}</span></button>{lang_menu}</div>
{tagline_html}
<nav class="nav" aria-label="{T["nav_aria"]}">{nav}</nav>
</header>
<main id="metin" tabindex="-1">
{body}
</main>
<footer class="footer">{T["footer"]}</footer>
</div>
{scripts}<script src="/assets/app.js?v={V_JS}" defer></script>
</body>
</html>
'''

def write(path, content):
    full = os.path.join(OUT, path.lstrip('/'))
    if path.endswith('/'): full = os.path.join(full, 'index.html')
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(content)

def pager(prev, nxt, mid=('/fihrist/', 'Fihrist')):
    def side(item, rel, arrow_l):
        if not item:
            return f'<span class="dim">{"← Önceki" if rel == "prev" else "Sonraki →"}</span>'
        href, name = item
        if rel == 'prev':
            return f'<a href="{href}" rel="prev" data-nav="prev" class="plain-link">← Önceki<span class="pager-name">{escape(name)}</span></a>'
        return f'<a href="{href}" rel="next" data-nav="next" class="plain-link">Sonraki →<span class="pager-name">{escape(name)}</span></a>'
    return (f'<nav class="pager" aria-label="Sayfa gezintisi"><div class="prev">{side(prev, "prev", True)}</div>'
            f'<div class="mid"><a href="{mid[0]}" class="plain-link">{mid[1]}</a></div>'
            f'<div class="next">{side(nxt, "next", False)}</div></nav>')

# --------------------------------------------------------- 1) Mukaddime (/)
mk = book['mukaddime']
def mk_para(p):
    # “Üç kelime…” paragrafında üç terimi vurgula
    p = p.replace('aşağıdaki kısa okuma düzenine', '<a href="#refakat" class="underlined-link">aşağıdaki kısa okuma düzenine</a>')
    if p.startswith('Üç kelime'):
        for w in ('Tecellî', 'Tahalluk', 'Tenzîh'):
            p = p.replace(w, f'<em>{w}</em>', 1)
    return p
mk_html = ''.join(f'<p>{mk_para(p)}</p>' for p in mk['paras'])
refakat_title = re.sub(r'^✦\s*', '', re.sub(r'\s+', ' ', book['refakat']['title'])).strip()
refakat_head, _, refakat_sub = refakat_title.partition('·')
refakat_p = strip_tags(book['refakat']['paras'][0])
colophon_raw = strip_tags(book['refakat']['paras'][1])
col_label, _, col_text = colophon_raw.partition(':')
def _bold(t):
    t = re.sub(r'</?(?!strong\b)[a-z]+[^>]*>', '', t)
    return escape(t.replace('<strong>', '\x01').replace('</strong>', '\x02')).replace('\x01', '<strong>').replace('\x02', '</strong>')
_raw = book['refakat']['paras'][1]
_m = re.match(r'\s*<strong>.*?</strong>', _raw)
_rest = _raw[_m.end():].strip() if _m else _raw
_p1, _sep, _p2 = _rest.partition(' Klasik şerh geleneğinden')
col_html = _bold(_p1) + (f'</p><p class="col-p">{_bold("Klasik şerh geleneğinden" + _p2)}' if _sep else '')
steps_html = ''.join(
    f'<li><span class="roman">{r}</span><div><span class="label">{escape(lab)}.</span> '
    f'<span class="desc">{escape(book["steps"][i]["desc"])}</span></div></li>'
    for i, (r, lab, _s) in enumerate(LEVELS))
first = E[0]
strip_html = ''.join(f'<a href="{url_of(e)}" data-id="{e["num"]}" aria-label="{e["num"]} {escape(e["name"])}"><i></i></a>' for e in E)
slides = ''.join('<div class="slide">' + ''.join(f'<p>{mk_para(p)}</p>' for p in mk['paras'][i:i + 2]) + '</div>' for i in range(0, len(mk['paras']), 2))
home_body = f'''
<div class="home-top">
<section class="journey" aria-labelledby="seyrusuluk"><h2 class="section-title" id="seyrusuluk">Seyrüsülûk <span id="journey-count" class="tnum"></span></h2>
<div class="strip" id="strip">{strip_html}</div></section>
<aside class="today" id="today" hidden aria-label="İsim"></aside>
</div>
<article>
<section class="frame mk" aria-labelledby="mk-title">
<h1 class="page-title hd" id="mk-title"><span class="hd-a">Mukaddime</span> <span class="hd-sep">·</span> <span class="hd-b">{escape(strip_tags(mk['title']))}</span></h1>
<p class="lead">{escape(strip_tags(mk['lead']))}</p>
<div class="swipe prose" data-label="Mukaddime" data-next-href="{url_of(first)}" data-next-label="İlk isimden başla →">{slides}</div>
</section>

<section class="frame" aria-labelledby="refakat">
<h2 class="section-title hd" id="refakat"><span class="hd-a">{escape(refakat_head.strip())}</span> <span class="hd-sep">·</span> <span class="hd-b">{escape(refakat_sub.strip())}</span></h2>
<p class="ink-soft">{escape(refakat_p)}</p>
</section>

<section class="frame colophon" aria-label="{escape(col_label.strip())}"><span class="label">{escape(col_label.strip())}</span><p class="col-p first">{col_html}</p></section>

<p class="cta" style="display:flex;flex-wrap:wrap;gap:8px 28px"><a href="/yedi-kademe/" class="underlined-link">Yedi kademeyi gör →</a><a href="{url_of(first)}" class="underlined-link">İlk sayfadan başla: {first['num']}. {escape(first['name'])} →</a></p>
</article>'''
write('/index.html', page(
    title='THE HUSNA — Esmâü’l-Hüsnâ: Zâhirden Bâtına Yedi Kademeli Tefekkür ve Seyrüsülûk Rehberi',
    tagline=True,
    desc='Doksan dokuz ismin her biri için lügat, nass, kâinat, ahlâk, kalp ve irfân boyunca yedi kademeli tefekkür. Ücretsiz, çevrimdışı okunabilir.',
    path='/', body=home_body, active='home',
    scripts='<script src="/assets/names.js"></script>\n'))

# ------------------------------------------------------------ 1b) Yedi Kademe
def first_sentence(t):
    t = strip_tags(t)
    m = re.match(r'(.+?(?:[!?…]|(?<!\d)\.|(?<=\d)\.(?=\s+[A-ZÇĞİÖŞÜÂÎÛ]|$)))(\s|$)', t)
    return (m.group(1) if m else t)[:240]
rungs = ''
RUNG_NAMES = [1, 11, 22, 33, 44, 55, 66]   # her kademenin örnek verildiği isim (sıra numarası)
for k, (r, lab, sub) in enumerate(LEVELS):
    en = E[RUNG_NAMES[k] - 1]
    ex = first_sentence(en['levels'][k])
    rungs += (f'<div class="slide rung"><div class="rung-head"><span class="roman">{r}</span><h2>{escape(lab)}</h2><span class="sub">{escape(sub)}</span></div>'
              f'<p class="rung-desc">{escape(book["steps"][k]["desc"])}</p>'
              f'<p class="rung-ex"><span class="label">{en["num"]} {escape(en["name"])} sayfasından</span>{escape(ex)} '
              f'<a class="underlined-link" href="{url_of(en)}#k{k+1}">oku →</a></p></div>\n')
kademe_body = f'''<article>
<section class="frame mk" aria-labelledby="kd-title">
<h1 class="page-title hd" id="kd-title"><span class="hd-a">Yol Haritası</span> <span class="hd-sep">·</span> <span class="hd-b">Zâhirden Bâtına Yedi Kademe</span></h1>
<p class="rehber-intro prose">{escape(strip_tags(book['rehber_intro']))}</p>
<div class="swipe" data-label="Yedi kademe">{rungs}</div>
</section>
<p class="ladder-end"><a href="/" class="underlined-link">← Mukaddime</a><a href="{url_of(first)}" class="underlined-link">İlk isimden başla →</a><a href="/fihrist/" class="underlined-link">Fihrist →</a></p>
</article>'''
write('/yedi-kademe/index.html', page(
    title='Yedi Kademe: Zâhirden Bâtına Yol Haritası — THE HUSNA',
    desc='Her ismin yedi kademesi: lügat, nass, kâinat, ahlâk, kalp, irfân ve bâtınî çerçeve. Zâhirden bâtına yol haritası.',
    path='/yedi-kademe/', body=kademe_body, active='kademe'))

# ------------------------------------------------------------ 2) İsim sayfaları
def entry_page(i, e):
    prev = (('/', 'Mukaddime') if i == 0 else (url_of(E[i - 1]), f"{E[i-1]['num']} {E[i-1]['name']}"))
    nxt = (('/hatime/', 'Hâtime · Eşikten Sonra') if i == 98 else (url_of(E[i + 1]), f"{E[i+1]['num']} {E[i+1]['name']}"))
    secs = ''
    for k, (roman, label, sub) in enumerate(LEVELS):
        cls = 'level last' if k == 6 else 'level'
        secs += (f'<section class="{cls}" aria-labelledby="k{k+1}"><h2 id="k{k+1}"><span class="roman">{roman}</span>{label}'
                 f'<span class="sub">{sub}</span></h2><p>{e["levels"][k]}</p></section>\n')
    body = f'''<article data-id="{e['num']}">
<div class="entry-meta tnum"><span>{e['num']} / 99</span><span>Kök: {escape(e['root'])} · Ebced {e['ebced']}</span></div>
<header class="entry-head">
<div class="ar" dir="rtl" lang="ar">{escape(e['arabic'])}</div>
<h1>{escape(e['name'])}</h1>
<p class="category">{escape(e['category'])}</p>
<p class="subtitle">{escape(e['subtitle'])}</p>
<div class="ornament"></div>
</header>
{pager(prev, nxt).replace('class="pager"', 'class="pager pager-top"', 1)}
<div class="levels" id="levels">
{secs}</div>
<section class="reflection" data-note-key="{e['num']}" aria-labelledby="tefekkur">
<h2 class="section-title" id="tefekkur">Tefekkür İşareti</h2>
<p class="question">{escape(e['reflection'])}</p>
<label for="note" class="skip" style="position:absolute">Tefekkür notun</label>
<textarea id="note" class="paper-textarea" rows="2" placeholder="Kendi cevabını buraya bırakabilirsin (yalnızca bu cihazda saklanır)…"></textarea>
<div class="tools"><span id="save-indicator" class="save-note" role="status">kaydedildi</span>
<button type="button" id="mark-toggle" class="plain-link" aria-pressed="false">Sonra dönmek üzere işaretle</button></div>
</section>
</article>'''
    title = f"{e['name']} ({e['num']}/99) — THE HUSNA"
    desc = f"{e['subtitle']} Yedi kademeli tefekkür: kök, nass, kâinat, ahlâk, kalp, irfân."
    write(url_of(e), page(title=title, desc=desc, path=url_of(e), body=body,
                          og_image=f"/og/{e['slug']}.png", og_type='article',
                          prev=prev[0], next_=nxt[0]))
for i, e in enumerate(E): entry_page(i, e)

# ----------------------------------------------------------------- 3) Fihrist
def toc_row(e):
    s = fold(' '.join([e['num'], e['name'], e['arabic'], e['root'], e['subtitle'], e['category'], e['ebced']]))
    return (f'<a href="{url_of(e)}" class="toc-row{' long' if len(e['name']) > 13 else ''}" data-id="{e["num"]}" data-s="{attr(s)}" data-k="{attr(fold(e['root'].split('(')[0].replace('/', ' ')))}" title="{attr(e["subtitle"])}">'
            f'<span class="toc-num tnum"><span>{e["num"]}</span><span class="dot-slot"></span></span>'
            f'<span class="toc-name">{escape(e["name"])}</span>'
            f'<span class="ar toc-ar" dir="rtl" lang="ar">{escape(e["arabic"])}</span></a>\n')
rows = ''
for g in range(0, 99, 9):
    ch = E[g:g + 9]
    rows += (f'<details class="toc-group" data-g="{g // 9}"><summary><span class="tnum">{ch[0]["num"]}–{ch[-1]["num"]}</span>'
             f'<span class="gn">{escape(ch[0]["name"])} … {escape(ch[-1]["name"])}</span></summary>'
             f'<div class="toc-grid">{"".join(toc_row(x) for x in ch)}</div></details>\n')
fihrist_body = f'''<section class="fihrist">
<h1 class="page-title hd"><span class="hd-a">Fihrist</span> <span class="hd-sep">·</span> <span class="hd-b">Doksan Dokuz İsim</span></h1>
<div class="toc-controls">
<div class="search"><label for="fihrist-search" class="skip" style="position:absolute">İsim veya kök ara</label>
<input type="search" id="fihrist-search" class="paper-input" placeholder="İsim, kök veya anlam ara… (örn. rahman, r-h-m)" autocomplete="off"></div>
<div class="filters"><button type="button" id="filter-all" class="plain-link active" aria-pressed="true">Tümü</button>
<button type="button" id="filter-marked" class="plain-link" aria-pressed="false">İşaretliler</button></div>
</div>
<p class="toc-count" id="toc-count" role="status" aria-live="polite"></p>
<div class="toc" id="toc">
{rows}</div>
<p class="empty" id="toc-empty" hidden>Aranan ölçüte uyan bir isim bulunamadı.</p>
</section>'''
write('/fihrist/', page(
    title='Fihrist: Doksan Dokuz İsim — THE HUSNA',
    desc='Esmâü’l-Hüsnâ’nın doksan dokuz ismi: Tirmizî tertibiyle, Arapça hattı, kökü ve kısa anlamıyla içindekiler dizini.',
    path='/fihrist/', body=fihrist_body, active='fihrist'))

# ------------------------------------------------------------------ 3b) Tasnif
TYPES = [('cemal', 'Cemâl', 'CEMÂL'), ('celal', 'Celâl', 'CELÂL'), ('kemal', 'Kemâl', 'KEMÂL'), ('zat', 'Zât', 'ZÂT'), ('fiil', 'Fiil', 'FİİL'), ('tenzih', 'Tenzîh', 'TENZÎH')]
def type_of(e):
    m = re.match(r'İSM-İ\s+(\S+)', e['category'])
    k = m.group(1) if m else ''
    for slug, label, key in TYPES:
        if k == key: return slug
    return 'cemal'  # güvenlik: tanınmayan tür olursa Cemâl'e düşer (şu an hiçbir isim düşmüyor)
def tr_low(s): return s.replace('İ', 'i').replace('I', 'ı').lower()
def tr_cap(w):
    w = tr_low(w)
    return ('İ' if w[:1] == 'i' else w[:1].upper()) + w[1:]
def tas_row(e):
    head, _, tail = e['category'].partition('·')
    words = head.strip().split()
    shown = 'İsm-i ' + ' '.join(('ve' if tr_low(w) == 've' else tr_cap(w)) for w in words[1:])
    sub = tr_low(tail.strip())
    sub = (('İ' if sub[:1] == 'i' else sub[:1].upper()) + sub[1:]) if sub else ''
    return (f'<a href="{url_of(e)}" class="toc-row" data-id="{e["num"]}" title="{attr(e["category"])}">'
            f'<span class="toc-num tnum"><span>{e["num"]}</span><span class="dot-slot"></span></span>'
            f'<span class="toc-name">{escape(e["name"])}<small>{escape(shown + (" · " + sub if sub else ""))}</small></span>'
            f'<span class="ar toc-ar" dir="rtl" lang="ar">{escape(e["arabic"])}</span></a>\n')
TDESC = {
 'cemal': 'Allah’ın güzelliğini, lütfunu ve yakınlığını gösteren isimler: rahmet, mağfiret, sevgi, ikram. Kalbe ünsiyet ve güven olarak açılır. Kulun payı bu isimlerin ahlâkını yaşamaktır: merhamet, affediş, incelik.',
 'celal': 'Allah’ın yüceliğini, azametini ve heybetini bildiren isimler: hâkimiyet, kudret, galebe, hesap. Kulda acziyet, haddini bilme ve kibrin kırılması olarak karşılık bulur.',
 'zat': 'Allah’ın zâtına ve zâtıyla kâim kemâl sıfatlarına işaret eden isimler: hayat, ilim, kudret, işitme, görme, ezelîlik, ebedîlik. Yaratılmışta bir benzeri olmayan hakikatleri anlatır.',
 'fiil': 'Allah’ın âlemdeki fiillerine bakan isimler: yaratma, şekil verme, rızıklandırma, diriltme, hükmetme. Eserlerde görünür; bu yüzden en çok kâinatta, “Kevnî Ayna” kademesinde okunur.',
 'kemal': 'Allah’ın yetkinlik sıfatlarını bildiren isimler: ilim, kudret, kayyûmiyyet. İbnü’d-Debbâğ’ın tasnifinde kemâl; ilim, kudret, yaratma ve kendi kendine kâim oluşla anılır. Kulda öğrenme, gücünü yerinde kullanma ve ayakta kalma olarak karşılık bulur.',
 'tenzih': 'Allah’ı yaratılmışlara benzetmekten, her türlü noksan, değişim ve ihtiyaçtan uzak tutan isimler. Klasik kaynaklarda selbî (tenzîhî) sıfatlar olarak anılır; Mukaddime’nin deyişiyle tenzîh, haddini bilmeyi öğretir.',
}
tsecs = ''
for slug, label, key in TYPES:
    ch = [e for e in E if type_of(e) == slug]
    if not ch: continue
    tsecs += (f'<section class="tas-sec" data-t="{slug}" aria-labelledby="t-{slug}"><h2 class="section-title" id="t-{slug}">{label} <span class="tnum">· {len(ch)}</span></h2>'
              f'<p class="tas-desc">{TDESC[slug]}</p>'
              f'<div class="toc-grid">{"".join(tas_row(x) for x in ch)}</div></section>\n')
tasnif_body = f'''<section class="frame">
<h1 class="page-title hd"><span class="hd-a">Tasnif</span> <span class="hd-sep">·</span> <span class="hd-b">İsim Türleri</span></h1>
<div class="tas-tabs" id="tas-tabs" role="group" aria-label="İsim türleri"></div>
<div id="tas-body">{tsecs}</div>
<p class="tas-note">Tür adları, sûfîlerin celâl–cemâl–kemâl ayrımına (İbnü’d-Debbâğ), kelâmdaki zât–sıfat–fiil ayrımına ve selbî (tenzîhî) sıfatlar grubuna dayanır; ayrıntı için TDV İslâm Ansiklopedisi’nin Esmâ-i hüsnâ, Celâl ve Tenzih maddelerine bakılabilir. Bazı isimler birden fazla türü birlikte taşır; burada başlıktaki ilk tür esas alınmıştır.</p>
</section>'''
write('/tasnif/', page(
    title='Tasnif: İsim Türleri — THE HUSNA',
    desc='Doksan dokuz ismin türlere göre dizini: Cemâl, Celâl, Kemâl, Zât, Fiil ve Tenzîh.',
    path='/tasnif/', body=tasnif_body, active='tasnif'))

# ----------------------------------------------------------------- 4) Hâtime
ht = book['hatime']
paras = ht['paras']
ps = [f'<p>{p}</p>' for p in paras[:-1]] + [f'<p class="closing">{paras[-1]}</p>']
ht_html = ''.join('<div class="slide">' + ''.join(ps[i:i + 2]) + '</div>' for i in range(0, len(ps), 2))
last = E[-1]
hatime_body = f'''<article>
<section class="frame mk" aria-labelledby="ht-title">
<h1 class="page-title hd" id="ht-title"><span class="hd-a">Hâtime</span> <span class="hd-sep">·</span> <span class="hd-b">{escape(strip_tags(ht['title']))}</span></h1>
<p class="lead">{escape(strip_tags(ht['lead']))}</p>
<div class="swipe prose" data-label="Hâtime">{ht_html}</div>
</section>

<section class="final reflection" data-note-key="hatime" aria-labelledby="son">
<h2 class="section-title hd" id="son"><span class="hd-a">{escape(re.sub(r'^✦\s*', '', ht['final_title']).partition('·')[0].strip())}</span> <span class="hd-sep">·</span> <span class="hd-b">{escape(re.sub(r'^✦\s*', '', ht['final_title']).partition('·')[2].strip())}</span></h2>
<p class="question">{strip_tags(ht['final_q'])}</p>
<label for="note" class="skip" style="position:absolute">Son tefekkür notun</label>
<textarea id="note" class="paper-textarea" rows="2" placeholder="Kendi cevabını buraya bırakabilirsin (yalnızca bu cihazda saklanır)…"></textarea>
<div class="tools"><span id="save-indicator" class="save-note" role="status">kaydedildi</span><span></span></div>
<p class="amin">{escape(ht['final_amin'])}</p>
</section>
{pager((url_of(last), f"{last['num']} {last['name']}"), ('/defter/', 'Defter'), mid=('/fihrist/', 'Fihrist'))}
</article>'''
write('/hatime/', page(
    title='Hâtime: Eşikten Sonra — THE HUSNA',
    desc='Doksan dokuz ismin ardından: isimlerle yaşamak sayfa kapandıktan sonra başlar. Hâtime ve son tefekkür işareti.',
    path='/hatime/', body=hatime_body, active='hatime', prev=url_of(last), next_='/defter/'))

# ------------------------------------------------------------------ 5) Defter
defter_body = '''<section>
<div class="defter-head">
<div><h1 class="page-title hd"><span class="hd-a">Defter</span> <span class="hd-sep">·</span> <span class="hd-b">Kişisel Kayıt</span></h1></div>
<div class="defter-tools" id="defter-tools" hidden>
<button type="button" id="export-txt" class="underlined-link" hidden>Metin olarak indir (.txt)</button>
<button type="button" id="export-json" class="underlined-link" hidden>Yedeği indir (.json)</button>
<button type="button" id="import-btn" class="underlined-link">Yedeği yükle</button>
<input type="file" id="import-file" accept="application/json,.json" hidden>
</div>
</div>
<p class="status" id="defter-status" role="status" aria-live="polite"></p>
<div class="offline" id="offline-box" hidden><span class="label">Çevrimdışı okuma</span>
<span class="offline-text">Doksan dokuz ismi bu cihaza kaydet; internet olmadan da açılsın (yaklaşık 4 MB).</span>
<button type="button" id="offline-btn" class="underlined-link">Cihaza kaydet</button> <span id="offline-status" role="status" aria-live="polite"></span></div>
<div id="defter-root"><noscript><p class="hint">Defter, notları tarayıcında okuyabilmek için JavaScript ister.</p></noscript></div>
</section>'''
names_js = json.dumps([{'id': e['num'], 'slug': e['slug'], 'name': e['name'], 'ar': e['arabic'],
                        'sub': e['subtitle'], 'q': e['reflection']} for e in E], ensure_ascii=False, separators=(',', ':'))
write('/defter/', page(
    title='Defter: Tefekkür Notların — THE HUSNA',
    desc='Tefekkür notların ve sonra dönmek üzere işaretlediğin sayfalar; yalnızca bu cihazda saklanır.',
    path='/defter/', body=defter_body, active='defter',
    extra_head='<meta name="robots" content="noindex">\n',
    scripts='<script src="/assets/names.js"></script>\n'))

# ------------------------------------------------------------------- 6) 404
write('/404.html', page(
    title='Sayfa bulunamadı — THE HUSNA', desc='Aradığın sayfa bulunamadı.', path='/404.html',
    extra_head='<meta name="robots" content="noindex">\n',
    body='''<section><div class="kicker">404</div><h1 class="page-title">Bu eşik açılmıyor.</h1>
<p class="ink-soft" style="margin-bottom:24px">Aradığın sayfa yok ya da yeri değişmiş. Mukaddime’den ya da fihristten devam edebilirsin.</p>
<p><a href="/" class="underlined-link">Mukaddime</a> &nbsp;·&nbsp; <a href="/fihrist/" class="underlined-link">Fihrist</a></p></section>'''))

# --------------------------------------------------------------- 7) varlıklar
os.makedirs(os.path.join(OUT, 'assets'), exist_ok=True)
css = open(os.path.join(SRC, 'style.css'), encoding='utf-8').read()
open(os.path.join(OUT, '_headers'), 'w').write('/*.html\n  Cache-Control: public, max-age=0, must-revalidate\n/\n  Cache-Control: public, max-age=0, must-revalidate\n/*/\n  Cache-Control: public, max-age=0, must-revalidate\n/sw.js\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Cache-Control: public, max-age=3600\n')
open(os.path.join(OUT, 'assets', 'style.css'), 'w', encoding='utf-8').write(css)
js = open(os.path.join(SRC, 'app.js'), encoding='utf-8').read().replace('/*SLUGS*/', ','.join(slugs))
open(os.path.join(OUT, 'assets', 'app.js'), 'w', encoding='utf-8').write(js)
# ---- Web uygulaması bildirimi ve çevrimdışı servis işçisi
MANIFEST = {'name': 'The Husna — Esmâü’l-Hüsnâ', 'short_name': 'The Husna', 'description': 'Zâhirden Bâtına Yedi Kademeli Tefekkür ve Seyrüsülûk Rehberi',
            'lang': LANG, 'dir': LANG_DIR, 'start_url': '/', 'scope': '/', 'display': 'standalone',
            'background_color': '#F1EBDF', 'theme_color': '#F1EBDF',
            'icons': [{'src': '/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                      {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                      {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
open(os.path.join(OUT, 'manifest.webmanifest'), 'w', encoding='utf-8').write(json.dumps(MANIFEST, ensure_ascii=False, indent=1))
fdir = os.path.join(OUT, 'assets', 'fonts')
font_urls = sorted('/assets/fonts/' + f for f in os.listdir(fdir) if f.endswith('.woff2')) if os.path.isdir(fdir) else []
core = ['/', '/yedi-kademe/', '/fihrist/', '/tasnif/', '/hatime/', '/defter/', f'/assets/style.css?v={V_CSS}', f'/assets/app.js?v={V_JS}',
        '/assets/names.js', '/assets/search.json', '/favicon.svg', '/manifest.webmanifest', '/icon-192.png'] + font_urls
all_pages = [url_of(e) for e in E]
sw = """/* The Husna — çevrimdışı servis işçisi. Sürüm: %s */
const VER = 'husna-%s';
const CORE = %s;
const PAGES = %s;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('husna-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname === '/sw.js') return;
  if (r.mode === 'navigate') {            // sayfalar: önce ağ (güncel kalsın), yoksa kayıtlı kopya
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VER).then(ch => ch.put(r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('/'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VER).then(ch => ch.put(r, c)); } return res; })));
});
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'cache-all') return;
  const src = e.source;
  e.waitUntil(caches.open(VER).then(async c => {
    let done = 0; const total = PAGES.length;
    for (const u of PAGES) { try { await c.add(u); } catch (err) {} done++; if (src) src.postMessage({ type: 'cache-progress', done, total }); }
    if (src) src.postMessage({ type: 'cache-done', done, total });
  }));
});
""" % (V_CSS + V_JS, V_CSS + V_JS, json.dumps(core), json.dumps(all_pages))
open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8').write(sw)

# ---- Arama dizini (yalnızca arama açılınca yüklenir)
def plain(t): return re.sub(r'\s+', ' ', strip_tags(t)).strip()
sidx = [['M', 'Mukaddime · Eşikten Önce', '', plain(mk['lead']), '/', ' '.join(plain(p) for p in mk['paras'])],
        ['H', 'Hâtime · Eşikten Sonra', '', plain(ht['lead']), '/hatime/', ' '.join(plain(p) for p in ht['paras'])],
        ['R', 'Refâkat Disiplini · Bu Rehber Nasıl Okunabilir?', '', '', '/', plain(book['refakat']['paras'][0]) + ' ' + plain(book['refakat']['paras'][1])]]
for e in E:
    sidx.append([e['num'], e['name'], e['arabic'], e['subtitle'], url_of(e),
                 ' '.join([e['category'], 'Kök: ' + e['root']] + [plain(x) for x in e['levels']] + [plain(e['reflection'])])])
open(os.path.join(OUT, 'assets', 'search.json'), 'w', encoding='utf-8').write(json.dumps(sidx, ensure_ascii=False, separators=(',', ':')))

open(os.path.join(OUT, 'assets', 'names.js'), 'w', encoding='utf-8').write('window.ESMA=' + names_js + ';\n')

open(os.path.join(OUT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
urls = ['/', '/yedi-kademe/', '/fihrist/', '/tasnif/'] + [url_of(e) for e in E] + ['/hatime/']
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u in urls:
    pr = '1.0' if u == '/' else ('0.8' if u in ('/fihrist/', '/hatime/', '/tasnif/') else '0.7')
    sm.append(f'<url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>')
sm.append('</urlset>')
open(os.path.join(OUT, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')

open(os.path.join(OUT, 'favicon.svg'), 'w').write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#F1EBDF"/>'
    '<circle cx="32" cy="32" r="17" fill="none" stroke="#7A3E2E" stroke-width="3"/><circle cx="32" cy="32" r="4.5" fill="#7A3E2E"/></svg>\n')

json.dump([{'slug': e['slug'], 'num': e['num'], 'name': e['name'], 'arabic': e['arabic'], 'subtitle': e['subtitle']} for e in E],
          open(os.path.join(os.path.dirname(os.path.abspath(OUT)), 'og-data.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('ok', len(urls), 'sayfa')
