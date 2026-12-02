/* The Husna — çevrimdışı servis işçisi. Sürüm: 0c2aa4b3169eec4a */
const VER = 'husna-0c2aa4b3169eec4a';
const CORE = ["/", "/yedi-kademe/", "/fihrist/", "/tasnif/", "/hatime/", "/defter/", "/assets/style.css?v=0c2aa4b3", "/assets/app.js?v=169eec4a", "/assets/names.js", "/assets/search.json", "/favicon.svg", "/manifest.webmanifest", "/icon-192.png", "/assets/fonts/amiri-arabic-400-normal.woff2", "/assets/fonts/newsreader-latin-400-italic.woff2", "/assets/fonts/newsreader-latin-400-normal.woff2", "/assets/fonts/newsreader-latin-ext-400-italic.woff2", "/assets/fonts/newsreader-latin-ext-400-normal.woff2"];
const PAGES = ["/01-allah/", "/02-er-rahman/", "/03-er-rahim/", "/04-el-melik/", "/05-el-kuddus/", "/06-es-selam/", "/07-el-mumin/", "/08-el-muheymin/", "/09-el-aziz/", "/10-el-cebbar/", "/11-el-mutekebbir/", "/12-el-halik/", "/13-el-bari/", "/14-el-musavvir/", "/15-el-gaffar/", "/16-el-kahhar/", "/17-el-vehhab/", "/18-er-rezzak/", "/19-el-fettah/", "/20-el-alim/", "/21-el-kabid/", "/22-el-basit/", "/23-el-hafid/", "/24-er-rafi/", "/25-el-muizz/", "/26-el-muzill/", "/27-es-semi/", "/28-el-basir/", "/29-el-hakem/", "/30-el-adl/", "/31-el-latif/", "/32-el-habir/", "/33-el-halim/", "/34-el-azim/", "/35-el-gafur/", "/36-es-sekur/", "/37-el-aliyy/", "/38-el-kebir/", "/39-el-hafiz/", "/40-el-mukit/", "/41-el-hasib/", "/42-el-celil/", "/43-el-kerim/", "/44-er-rakib/", "/45-el-mucib/", "/46-el-vasi/", "/47-el-hakim/", "/48-el-vedud/", "/49-el-mecid/", "/50-el-bais/", "/51-es-sehid/", "/52-el-hakk/", "/53-el-vekil/", "/54-el-kaviyy/", "/55-el-metin/", "/56-el-veliyy/", "/57-el-hamid/", "/58-el-muhsi/", "/59-el-mubdi/", "/60-el-muid/", "/61-el-muhyi/", "/62-el-mumit/", "/63-el-hayy/", "/64-el-kayyum/", "/65-el-vacid/", "/66-el-macid/", "/67-el-vahid/", "/68-es-samed/", "/69-el-kadir/", "/70-el-muktedir/", "/71-el-mukaddim/", "/72-el-muahhir/", "/73-el-evvel/", "/74-el-ahir/", "/75-ez-zahir/", "/76-el-batin/", "/77-el-vali/", "/78-el-muteali/", "/79-el-berr/", "/80-et-tevvab/", "/81-el-muntakim/", "/82-el-afuvv/", "/83-er-rauf/", "/84-malikul-mulk/", "/85-zul-celali-vel-ikram/", "/86-el-muksit/", "/87-el-cami/", "/88-el-gani/", "/89-el-mugni/", "/90-el-mani/", "/91-ed-darr/", "/92-en-nafi/", "/93-en-nur/", "/94-el-hadi/", "/95-el-bedi/", "/96-el-baki/", "/97-el-varis/", "/98-er-resid/", "/99-es-sabur/"];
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
