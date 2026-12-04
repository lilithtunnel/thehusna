/* Esmâü’l-Hüsnâ — küçük, bağımlılıksız istemci betiği.
   Tema, tefekkür notları, işaretler, fihrist araması ve defter.
   Her şey yalnızca bu tarayıcının localStorage'ında durur. */
(function () {
  'use strict';

  var KEY = 'esma_monograph_v1';
  var SLUGS = '01-allah,02-er-rahman,03-er-rahim,04-el-melik,05-el-kuddus,06-es-selam,07-el-mumin,08-el-muheymin,09-el-aziz,10-el-cebbar,11-el-mutekebbir,12-el-halik,13-el-bari,14-el-musavvir,15-el-gaffar,16-el-kahhar,17-el-vehhab,18-er-rezzak,19-el-fettah,20-el-alim,21-el-kabid,22-el-basit,23-el-hafid,24-er-rafi,25-el-muizz,26-el-muzill,27-es-semi,28-el-basir,29-el-hakem,30-el-adl,31-el-latif,32-el-habir,33-el-halim,34-el-azim,35-el-gafur,36-es-sekur,37-el-aliyy,38-el-kebir,39-el-hafiz,40-el-mukit,41-el-hasib,42-el-celil,43-el-kerim,44-er-rakib,45-el-mucib,46-el-vasi,47-el-hakim,48-el-vedud,49-el-mecid,50-el-bais,51-es-sehid,52-el-hakk,53-el-vekil,54-el-kaviyy,55-el-metin,56-el-veliyy,57-el-hamid,58-el-muhsi,59-el-mubdi,60-el-muid,61-el-muhyi,62-el-mumit,63-el-hayy,64-el-kayyum,65-el-vacid,66-el-macid,67-el-vahid,68-es-samed,69-el-kadir,70-el-muktedir,71-el-mukaddim,72-el-muahhir,73-el-evvel,74-el-ahir,75-ez-zahir,76-el-batin,77-el-vali,78-el-muteali,79-el-berr,80-et-tevvab,81-el-muntakim,82-el-afuvv,83-er-rauf,84-malikul-mulk,85-zul-celali-vel-ikram,86-el-muksit,87-el-cami,88-el-gani,89-el-mugni,90-el-mani,91-ed-darr,92-en-nafi,93-en-nur,94-el-hadi,95-el-bedi,96-el-baki,97-el-varis,98-er-resid,99-es-sabur'.split(',');           // "01-allah,02-er-rahman,..."
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------ depo */
  // Okuma ayarları: her anahtar bir basamak dizinidir (değerler style.css'te data-rs/rl/ra ile tanımlı).
  var READ = {
    rs: { max: 4, def: 1, label: 'Yazı boyutu', names: ['küçük', 'normal', 'büyük', 'daha büyük', 'en büyük'] },
    rl: { max: 2, def: 1, label: 'Satır aralığı', names: ['sıkı', 'normal', 'ferah'] },
    ra: { max: 3, def: 1, label: 'Arapça boyutu', names: ['küçük', 'normal', 'büyük', 'çok büyük'] }
  };
  function cleanReading(r) {
    var out = {};
    Object.keys(READ).forEach(function (k) {
      var v = r && typeof r === 'object' ? r[k] : null;
      out[k] = typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= READ[k].max ? v : READ[k].def;
    });
    return out;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var p = JSON.parse(raw) || {};
        return {
          theme: p.theme === 'night' || p.theme === 'day' ? p.theme : null,
          notes: p.notes && typeof p.notes === 'object' && !Array.isArray(p.notes) ? p.notes : {},
          marked: Array.isArray(p.marked) ? p.marked : [],
          read: Array.isArray(p.read) ? p.read : [],
          last: typeof p.last === 'string' ? p.last : null,
          view: p.view === 'cards' || p.view === 'flow' ? p.view : null,
          dates: p.dates && typeof p.dates === 'object' && !Array.isArray(p.dates) ? p.dates : {},
          pos: p.pos && typeof p.pos === 'object' && !Array.isArray(p.pos) ? p.pos : {},
          nudged: p.nudged === true,
          reading: cleanReading(p.reading)
        };
      }
    } catch (e) {}
    return { theme: null, notes: {}, marked: [], read: [], last: null, view: null, dates: {}, pos: {}, nudged: false, reading: cleanReading(null) };
  }
  var store = load();

  // Her yazmadan önce taze oku: iki sekme açıksa biri diğerinin notunu ezmesin.
  function mutate(fn) {
    var s = load();
    fn(s);
    store = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; }
    catch (e) { return false; }
  }

  /* ------------------------------------------------------------------ tema */
  function systemDark() {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function currentTheme() { return store.theme || (systemDark() ? 'night' : 'day'); }
  function applyTheme() {
    var t = currentTheme();
    document.documentElement.setAttribute('data-theme', t);
    var b = $('#theme-toggle');
    if (b) {
      var lb = $('.lbl', b);
      if (lb) lb.textContent = t === 'night' ? 'Gündüz' : 'Gece'; else b.textContent = t === 'night' ? 'Gündüz' : 'Gece';
      b.setAttribute('title', t === 'night' ? 'Gündüz' : 'Gece');
      b.setAttribute('aria-label', t === 'night' ? 'Gündüz görünümüne geç' : 'Gece görünümüne geç');
    }
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'night' ? '#211F1C' : '#F1EBDF');
  }
  function toggleTheme() {
    var next = currentTheme() === 'night' ? 'day' : 'night';
    mutate(function (s) { s.theme = next; });
    applyTheme();
  }

  /* ------------------------------------------------------- okuma ayarları */
  function applyReading(quiet) {
    var root = document.documentElement;
    Object.keys(READ).forEach(function (k) { root.setAttribute('data-' + k, String(store.reading[k])); });
    // Kart ve "bugünün ismi" yükseklikleri yeniden ölçülsün
    if (!quiet) { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
  }
  function initReading() {
    var tools = $('.mast-tools');
    if (!tools) return;
    var d = el('details', 'rset'); d.id = 'read-menu';
    var sm = el('summary', null, 'Aa'); sm.setAttribute('aria-label', 'Okuma ayarları'); sm.setAttribute('title', 'Okuma ayarları');
    var panel = el('div', 'rset-panel'); panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'Okuma ayarları');
    var vals = {};
    function paint() {
      Object.keys(READ).forEach(function (k) {
        var i = store.reading[k];
        vals[k].textContent = READ[k].names[i];
        vals[k].parentNode.querySelector('[data-dir="-1"]').disabled = i <= 0;
        vals[k].parentNode.querySelector('[data-dir="1"]').disabled = i >= READ[k].max;
      });
      reset.disabled = Object.keys(READ).every(function (k) { return store.reading[k] === READ[k].def; });
    }
    function step(k, dir) {
      var i = Math.max(0, Math.min(READ[k].max, store.reading[k] + dir));
      if (i === store.reading[k]) return;
      mutate(function (s) { s.reading[k] = i; });
      applyReading(); paint();
    }
    Object.keys(READ).forEach(function (k) {
      var row = el('div', 'rrow');
      var lab = el('span', 'rlab', READ[k].label);
      var ctl = el('span', 'rctl');
      var minus = el('button', null, k === 'rl' ? '−' : 'A−'); minus.type = 'button'; minus.setAttribute('data-dir', '-1');
      minus.setAttribute('aria-label', READ[k].label + ' azalt');
      var val = el('span', 'rval'); val.setAttribute('aria-live', 'polite'); vals[k] = val;
      var plus = el('button', null, k === 'rl' ? '+' : 'A+'); plus.type = 'button'; plus.setAttribute('data-dir', '1');
      plus.setAttribute('aria-label', READ[k].label + ' artır');
      minus.addEventListener('click', function () { step(k, -1); });
      plus.addEventListener('click', function () { step(k, 1); });
      ctl.appendChild(minus); ctl.appendChild(val); ctl.appendChild(plus);
      row.appendChild(lab); row.appendChild(ctl); panel.appendChild(row);
    });
    var reset = el('button', 'plain-link rreset', 'Varsayılana dön'); reset.type = 'button';
    reset.addEventListener('click', function () {
      mutate(function (s) { s.reading = cleanReading(null); });
      applyReading(); paint();
    });
    panel.appendChild(reset);
    d.appendChild(sm); d.appendChild(panel);
    var lm = $('#lang-menu');
    tools.insertBefore(d, lm || null);
    d.addEventListener('toggle', function () { if (d.open) paint(); });
    document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; sm.focus(); } });
    paint();
  }

  /* ------------------------------------------------------- yardımcı işlevler */
  var FOLD = { 'â': 'a', 'î': 'i', 'û': 'u', 'ü': 'u', 'ö': 'o', 'ş': 's', 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'İ': 'i',
               'Â': 'a', 'Î': 'i', 'Û': 'u', 'Ü': 'u', 'Ö': 'o', 'Ş': 's', 'Ç': 'c', 'Ğ': 'g' };
  function fold(s) {
    return String(s)
      .replace(/[âîûüöşçğıİÂÎÛÜÖŞÇĞ]/g, function (c) { return FOLD[c]; })
      .replace(/[’‘'`´]/g, '')
      .replace(/[ً-ٰٟ]/g, '')
      .replace(/-/g, ' ')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function autoGrow(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function hasNote(id) { return !!(store.notes[id] && String(store.notes[id]).trim()); }
  function isMarked(id) { return store.marked.indexOf(id) !== -1; }

  /* ----------------------------------------------- eski #01 bağlantıları */
  function redirectOldHash() {
    var h = (location.hash || '').replace(/^#/, '').toLowerCase();
    if (!h) return;
    var path = null;
    if (/^\d{1,2}$/.test(h)) {
      var n = parseInt(h, 10);
      if (n >= 1 && n <= 99 && SLUGS[n - 1]) path = '/' + SLUGS[n - 1] + '/';
    } else if (h === 'fihrist' || h === 'defter' || h === 'hatime') path = '/' + h + '/';
    else if (h === 'mukaddime') { history.replaceState(null, '', '/'); return; }
    if (path && location.pathname === '/') location.replace(path);
  }

  /* --------------------------------------------- tefekkür notu ve işaret */
  var noteTimer = null, fadeTimer = null, pending = null;

  function flushNote() {
    if (!pending) return;
    var p = pending; pending = null;
    clearTimeout(noteTimer);
    var ok = mutate(function (s) {
      if (p.value.trim()) { s.notes[p.id] = p.value; s.dates[p.id] = new Date().toISOString(); } else { delete s.notes[p.id]; delete s.dates[p.id]; }
    });
    var ind = $('#save-indicator');
    if (ind) {
      ind.textContent = ok ? 'kaydedildi' : 'kaydedilemedi — bu tarayıcıda depolama kapalı';
      ind.classList.add('visible');
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(function () { ind.classList.remove('visible'); }, ok ? 1600 : 5000);
    }
  }

  function initReflection() {
    var sec = $('[data-note-key]');
    if (!sec) return;
    var id = sec.getAttribute('data-note-key');
    var ta = $('textarea', sec);
    if (ta) {
      ta.value = store.notes[id] || '';
      autoGrow(ta);
      ta.addEventListener('input', function () {
        autoGrow(ta);
        pending = { id: id, value: ta.value };
        clearTimeout(noteTimer);
        noteTimer = setTimeout(flushNote, 280);
      });
    }
    var btn = $('#mark-toggle');
    if (btn) {
      var paint = function () {
        var on = isMarked(id);
        btn.textContent = on ? 'İşaretlendi · kaldır' : 'Sonra dönmek üzere işaretle';
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      };
      paint();
      btn.addEventListener('click', function () {
        mutate(function (s) {
          var i = s.marked.indexOf(id);
          if (i === -1) s.marked.push(id); else s.marked.splice(i, 1);
        });
        paint();
      });
    }
    // Sayfadan ayrılırken bekleyen notu kaybetme
    window.addEventListener('pagehide', flushNote);
    document.addEventListener('visibilitychange', function () { if (document.hidden) flushNote(); });
  }



  /* Kart değişince yeni karta çok hafif bir koyulaşma verir (dikkat geçişi hissi) */
  function pulse(node) {
    if (!node || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    node.classList.remove('pulse');
    void node.offsetWidth;
    node.classList.add('pulse');
    node.addEventListener('animationend', function h() { node.classList.remove('pulse'); node.removeEventListener('animationend', h); });
  }
  function savePos(key, i, lastIdx) {
    mutate(function (s) { if (i > 0 && i < lastIdx) s.pos[key] = i; else delete s.pos[key]; });
  }
  /* Dokunmatik ekranda ilk kez kart görünce kart bir an yana kıpırdar: kaydırılabildiği sözsüz anlaşılır */
  function nudgeOnce(node) {
    if (!node || store.nudged) return;
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!coarse || reduce) return;
    setTimeout(function () {
      if (store.nudged) return;
      mutate(function (st) { st.nudged = true; });
      node.classList.add('nudge');
      node.addEventListener('animationend', function h() { node.classList.remove('nudge'); node.removeEventListener('animationend', h); });
    }, 1200);
  }
  function maxH(nodes) { return Math.max.apply(null, nodes.map(function (n) { return n.offsetHeight; })); }

  /* ---------------------------------------- okundu / kaldığın yer / kartlar */
  function markRead(id) {
    if (store.read.indexOf(id) !== -1) return;
    mutate(function (s) { if (s.read.indexOf(id) === -1) s.read.push(id); });
  }

  function initEntry() {
    var art = $('article[data-id]');
    var lv = $('#levels');
    if (!art || !lv) return;
    var id = art.getAttribute('data-id');
    mutate(function (s) { s.last = id; });

    var cards = $$('.level', lv);
    var bar = el('div', 'view-bar');
    var vb = el('button', 'plain-link'); vb.type = 'button';
    bar.appendChild(vb);
    // Paylaş: destekleyen cihazda sistem paylaşım menüsü, yoksa bağlantıyı panoya kopyalar.
    // (vb ilk düğme kalır; bar içindeki sıra görünen sırayla aynıdır.)
    var shareNote = el('span', 'save-note share-note'); shareNote.setAttribute('role', 'status');
    var shareBtn = el('button', 'plain-link', 'Paylaş'); shareBtn.type = 'button';
    shareBtn.setAttribute('aria-label', 'Bu ismi paylaş');
    bar.appendChild(shareBtn); bar.appendChild(shareNote);
    var shareT = null;
    function shareSay(msg) {
      shareNote.textContent = msg; shareNote.classList.add('visible');
      clearTimeout(shareT); shareT = setTimeout(function () { shareNote.classList.remove('visible'); }, 2600);
    }
    function pageUrl() { var c = $('link[rel="canonical"]'); return c && c.href ? c.href : location.href.split('#')[0]; }
    function copyUrl(url) {
      function legacy() {
        var ta = document.createElement('textarea');
        ta.value = url; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        var done = false;
        try { done = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        shareSay(done ? 'Bağlantı kopyalandı' : url);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { shareSay('Bağlantı kopyalandı'); }, legacy);
      } else legacy();
    }
    shareBtn.addEventListener('click', function () {
      var h1 = $('h1', art), sub = $('.subtitle', art);
      var nm = h1 ? h1.textContent.trim() : document.title;
      var url = pageUrl();
      var data = { title: nm + ' (' + id + '/99) — THE HUSNA', text: sub ? nm + ' — ' + sub.textContent.trim() : nm, url: url };
      if (navigator.share) {
        navigator.share(data).catch(function (err) { if (!err || err.name !== 'AbortError') copyUrl(url); });
      } else copyUrl(url);
    });
    var head = $('.entry-head', art);
    lv.parentNode.insertBefore(bar, lv);
    var nav = null, cur = 0, ro = null, io = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function isCards() { return lv.classList.contains('cards'); }
    function fit() { if (isCards()) lv.style.height = maxH(cards) + 'px'; }
    var shown = -1;
    function seen(i) { return !!(nav && nav.dots[i] && nav.dots[i].classList.contains('seen')); }
    function paint() {
      if (!nav) return;
      if (shown !== cur) { if (shown !== -1) { pulse(cards[cur]); savePos(id, cur, cards.length - 1); } shown = cur; }
      nav.dots.forEach(function (d, i) {
        if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
        if (i <= cur) d.classList.add('seen');
      });
      nav.prev.disabled = cur === 0;
      nav.next.textContent = cur === cards.length - 1 ? 'Tefekkür ↓' : 'Sonraki →';
      cards.forEach(function (c, i) { c.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); if ('inert' in c) c.inert = i !== cur; });
    }
    function go(i, instant) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      cur = i; paint(); fit();
      lv.scrollTo({ left: cards[i].offsetLeft - lv.offsetLeft, behavior: instant || reduce ? 'auto' : 'smooth' });
      if (i === cards.length - 1) markRead(id);
    }
    function onScroll() {
      var w = lv.clientWidth || 1;
      var i = Math.round(lv.scrollLeft / w);
      if (i !== cur && i >= 0 && i < cards.length) { cur = i; paint(); fit(); if (i === cards.length - 1) markRead(id); }
    }
    function hashCard() {
      var m = /^#k([1-7])$/.exec(location.hash || '');
      return m ? parseInt(m[1], 10) - 1 : null;
    }
    function enable() {
      lv.classList.add('cards');
      lv.setAttribute('role', 'region'); lv.setAttribute('aria-roledescription', 'kaydırılabilir kartlar');
      lv.setAttribute('aria-label', 'Yedi kademe');
      nav = { dots: [] };
      var wrap = el('div', 'card-nav');
      nav.prev = el('button', null, '← Önceki'); nav.prev.type = 'button';
      nav.next = el('button', null, 'Sonraki →'); nav.next.type = 'button';
      var dots = el('div', 'card-dots');
      cards.forEach(function (c, i) {
        var d = el('button'); d.type = 'button';
        d.setAttribute('aria-label', (i + 1) + '. kademe: ' + $('h2', c).textContent.replace(/\s+/g, ' '));
        d.addEventListener('click', function () { go(i); });
        dots.appendChild(d); nav.dots.push(d);
      });
      wrap.appendChild(nav.prev); wrap.appendChild(dots); wrap.appendChild(nav.next);
      lv.parentNode.insertBefore(wrap, lv.nextSibling);
      nav.wrap = wrap;
      nav.prev.addEventListener('click', function () { go(cur - 1); });
      nav.next.addEventListener('click', function () {
        if (cur === cards.length - 1) { var r = $('.reflection'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
        else go(cur + 1);
      });
      lv.addEventListener('scroll', function () { clearTimeout(enable.t); enable.t = setTimeout(onScroll, 60); });
      document.addEventListener('keydown', cardKeys);
      window.addEventListener('resize', onResize);
      var h = hashCard();
      var saved = parseInt(store.pos[id], 10);
      cur = h != null ? h : (saved > 0 && saved < cards.length - 1 ? saved : 0);
      paint(); fit(); go(cur, true);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); go(cur, true); });
      vb.textContent = 'Akış görünümü';
      nudgeOnce(cards[cur]);
    }
    function cardKeys(e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') go(cur - 1);
      else if (e.key === 'ArrowRight') go(cur + 1);
    }
    function onResize() { go(cur, true); }
    function disable() {
      lv.classList.remove('cards'); shown = -1;
      ['role', 'aria-roledescription', 'aria-label'].forEach(function (n) { lv.removeAttribute(n); });
      lv.style.height = '';
      cards.forEach(function (c) { c.removeAttribute('aria-hidden'); if ('inert' in c) c.inert = false; });
      if (nav && nav.wrap && nav.wrap.parentNode) nav.wrap.parentNode.removeChild(nav.wrap);
      nav = null;
      document.removeEventListener('keydown', cardKeys);
      window.removeEventListener('resize', onResize);
      vb.textContent = 'Kart görünümü';
    }
    function flowWatch() {
      var r = $('.reflection');
      if (!r || !('IntersectionObserver' in window)) return;
      io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { markRead(id); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(r);
    }

    var pref = store.view || 'cards';
    if (pref === 'cards') enable(); else { vb.textContent = 'Kart görünümü'; flowWatch(); }
    vb.addEventListener('click', function () {
      var toCards = !isCards();
      mutate(function (s) { s.view = toCards ? 'cards' : 'flow'; });
      if (toCards) { if (io) io.disconnect(); enable(); } else { disable(); flowWatch(); }
    });
    // Mobilde doğrudan kaydırma (isimler arası):
    //  · üst bölgede (başlık, Arapça hat, Önceki·Fihrist·Sonraki) sola kaydırma → önceki, sağa → sonraki isim
    //  · kartların sonunda sola kaydırma → sonraki, başında sağa → önceki isim
    //  · akış görünümünde sayfanın her yerinde yatay kaydırma (sola → önceki, sağa → sonraki)
    (function () {
      var pa = $('a[data-nav="prev"]'), na = $('a[data-nav="next"]');
      if (!pa && !na) return;
      var tx = null, ty = 0, startCur = 0, zone = '', bad = false;
      document.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) { tx = null; return; }
        var t = e.touches[0], tg = e.target, c = function (q) { return !!(tg.closest && tg.closest(q)); };
        bad = c('textarea, input, select, .search-overlay, .toc-nav, .strip, [contenteditable]');
        tx = t.clientX; ty = t.clientY; startCur = cur;
        zone = c('.entry-head, .entry-meta, .pager-top') ? 'head' : (isCards() && c('#levels, .card-nav') ? 'cards' : '');
      }, { passive: true });
      document.addEventListener('touchend', function (e) {
        if (tx == null || bad) { tx = null; return; }
        var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
        if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
        if (window.getSelection && window.getSelection().toString()) return;
        var a = null;
        if (zone === 'head' || !isCards()) a = dx < 0 ? pa : na;
        else if (zone === 'cards') {
          if (dx < 0 && startCur === cards.length - 1 && cur === startCur) a = na;
          else if (dx > 0 && startCur === 0 && cur === 0) a = pa;
        }
        if (a) location.href = a.getAttribute('href');
      }, { passive: true });
    })();
    window.addEventListener('hashchange', function () {
      var h = hashCard();
      if (h != null && isCards()) go(h);
    });
  }

  /* ------------------------------------------- Mukaddime: bugün + yolculuk */
  function initHome() {
    var box = $('#today'), strip = $('#strip');
    if (!box || !strip) return;
    var ESMA = window.ESMA || [];
    var n = ESMA.length || 99;
    var readAll = store.read.filter(function (k) { return /^(0[1-9]|[1-9][0-9])$/.test(k); });
    var lastId = store.last, last = null, lastIdx = -1;
    ESMA.forEach(function (e, i) { if (e.id === lastId) { last = e; lastIdx = i; } });
    // Kutudaki ilk isim: son baktığından sonraki, henüz okunmamış ilk isim
    var t = null, k;
    for (k = 1; k <= n; k++) {
      var cand = ESMA[(lastIdx + k + n) % n];
      if (cand && readAll.indexOf(cand.id) === -1) { t = cand; break; }
    }
    if (!t) t = ESMA[(lastIdx + 1 + n) % n];
    var seq = [], rotIdx = 0;
    function render(cur, label) {
      box.textContent = '';
      box.setAttribute('aria-label', label);
      box.appendChild(el('span', 'label', label));
      var ar = el('div', 'ar', cur.ar); ar.setAttribute('dir', 'rtl'); ar.setAttribute('lang', 'ar');
      box.appendChild(ar);
      box.appendChild(el('div', 'nm', cur.name));
      box.appendChild(el('p', 'sb', cur.sub));
      var links = el('div', 'links');
      var a1 = el('a', 'underlined-link', (!last && rotIdx === 0) ? 'İlk ismi oku →' : 'Bu ismi oku →'); a1.href = '/' + cur.slug + '/'; links.appendChild(a1);
      if (last && last.id !== cur.id) {
        var a2 = el('a', 'underlined-link', '← Son baktığın: ' + last.id + ' ' + last.name); a2.href = '/' + last.slug + '/'; links.appendChild(a2);
      }
      box.appendChild(links);
      if (seq.length > 1 && rot.can) {
        var pb = el('button', 'rot', rot.paused ? 'sürdür' : 'durdur'); pb.type = 'button';
        pb.setAttribute('aria-label', rot.paused ? 'İsim değişimini sürdür' : 'İsim değişimini durdur');
        pb.addEventListener('click', function () { rot.paused = !rot.paused; pb.textContent = rot.paused ? 'sürdür' : 'durdur'; pb.setAttribute('aria-label', rot.paused ? 'İsim değişimini sürdür' : 'İsim değişimini durdur'); });
        box.appendChild(pb);
      }
    }
    // Çerçevenin her yeri köprü; ama metin seçilirken ya da bağlantı/düğmeye basılırken gitmez
    var clickT = null;
    box.addEventListener('click', function (ev) {
      if (ev.target.closest('a, button')) return;
      clearTimeout(clickT);
      if (ev.detail > 1) return; // çift/üçlü tıklama = metni seçmek
      clickT = setTimeout(function () {
        var sel = window.getSelection && window.getSelection().toString();
        if (sel) return;
        var main = $('.links a', box);
        if (main) location.href = main.getAttribute('href');
      }, 260);
    });
    var rot = { paused: false, hover: false, can: !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) };
    function moveDot(id) {
      $$('a', strip).forEach(function (a) { a.classList.toggle('today-dot', a.getAttribute('data-id') === id); });
    }
    if (t) {
      // Dönüş sırası: sıradaki isimden başlayarak okunmamışlar (hepsi okunduysa tümü)
      var start = ESMA.indexOf(t), pool = [];
      for (k = 0; k < n; k++) { var c2 = ESMA[(start + k) % n]; if (c2 && (readAll.indexOf(c2.id) === -1 || c2.id === t.id)) pool.push(c2); }
      seq = pool.length > 1 ? pool : ESMA.slice(start).concat(ESMA.slice(0, start));
      render(t, 'İsim · ' + t.id + ' / 99');
      box.hidden = false;
      // Kutu yüksekliği sabit kalsın: en uzun isme göre ölç
      function fitBox() {
        var keep = t, h = 0; box.style.minHeight = '';
        seq.forEach(function (cur) { render(cur, 'İsim'); h = Math.max(h, box.offsetHeight); });
        render(keep, 'İsim · ' + keep.id + ' / 99');
        box.style.minHeight = h + 'px';
      }
      if (seq.length > 1 && rot.can) {
        fitBox();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBox);
        window.addEventListener('resize', fitBox);
        box.addEventListener('mouseenter', function () { rot.hover = true; });
        box.addEventListener('mouseleave', function () { rot.hover = false; });
        box.addEventListener('focusin', function () { rot.hover = true; });
        box.addEventListener('focusout', function () { rot.hover = false; });
        box.addEventListener('touchstart', function () { rot.hover = true; clearTimeout(rot.tt); rot.tt = setTimeout(function () { rot.hover = false; }, 12000); }, { passive: true });
        var order = [], shown = 0;
        function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
        function pick() {
          if (!order.length) {
            order = shuffle(seq.slice());
            if (order[order.length - 1].id === t.id && order.length > 1) { var x = order.pop(); order.unshift(x); }
            if (order[order.length - 1].id === t.id) order.reverse();
          }
          var nx = order.pop();
          if (nx.id === t.id && order.length) { var y = order.pop(); order.push(nx); nx = y; }
          return nx;
        }
        setInterval(function () {
          if (rot.paused || rot.hover || document.hidden) return;
          box.classList.add('fade');
          setTimeout(function () {
            t = pick(); shown++; rotIdx = shown;
            render(t, 'İsim · ' + t.id + ' / 99');
            moveDot(t.id);
            box.classList.remove('fade');
          }, 1100);
        }, 9000);
      }
    }
    var reads = store.read.filter(function (k) { return /^(0[1-9]|[1-9][0-9])$/.test(k); });
    $$('a', strip).forEach(function (a) {
      var id = a.getAttribute('data-id');
      if (reads.indexOf(id) !== -1) a.classList.add('read');
      if (t && id === t.id) a.classList.add('today-dot');
      if (id === lastId) a.classList.add('last-dot');
    });
    var c = $('#journey-count');
    if (c) c.textContent = '· ' + reads.length + ' / 99';

    // İmleç / odak / dokunuşla isim ipucu
    var tip = el('div', 'tip'); tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
    var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    var armed = null;
    function showTip(a) {
      var id = a.getAttribute('data-id'), nm = '';
      ESMA.forEach(function (e) { if (e.id === id) nm = e.name; });
      tip.textContent = id + ' · ' + nm;
      var st = reads.indexOf(id) !== -1 ? 'okundu' : '';
      if (t && id === t.id) st = st ? st + ' · kutuda' : 'kutuda';
      if (st) tip.appendChild(el('small', null, st));
      tip.classList.add('on');
      var r = a.getBoundingClientRect(), w = tip.offsetWidth;
      var x = r.left + window.pageXOffset + r.width / 2 - w / 2;
      x = Math.max(8, Math.min(x, document.documentElement.clientWidth - w - 8));
      tip.style.left = x + 'px';
      tip.style.top = (r.top + window.pageYOffset - tip.offsetHeight - 6) + 'px';
    }
    function hideTip() { tip.classList.remove('on'); armed = null; }
    $$('a', strip).forEach(function (a) {
      a.addEventListener('mouseenter', function () { if (!touch) showTip(a); });
      a.addEventListener('mouseleave', function () { if (!touch) hideTip(); });
      a.addEventListener('focus', function () { if (!touch) showTip(a); });
      a.addEventListener('blur', function () { if (!touch) hideTip(); });
      a.addEventListener('click', function (ev) {
        if (touch && armed !== a) { ev.preventDefault(); armed = a; showTip(a); }
      });
    });
    document.addEventListener('click', function (ev) { if (!strip.contains(ev.target)) hideTip(); });
  }


  /* ------------------------------------------- Mukaddime: kaydırmalı kartlar */
  function initSwipe() {
    var sw = $('.swipe');
    if (!sw) return;
    var slides = $$('.slide', sw), cur = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sw.classList.add('on'); sw.tabIndex = 0;
    sw.setAttribute('role', 'region'); sw.setAttribute('aria-roledescription', 'kaydırılabilir kartlar');
    sw.setAttribute('aria-label', sw.getAttribute('data-label') || 'Kartlar');
    var wrap = el('div', 'card-nav');
    var prev = el('button', null, '← Önceki'), next = el('button', null, 'Sonraki →');
    prev.type = next.type = 'button';
    var dots = el('div', 'card-dots'), ds = [];
    slides.forEach(function (s, i) {
      var d = el('button'); d.type = 'button';
      d.setAttribute('aria-label', (i + 1) + '. kart, toplam ' + slides.length);
      d.addEventListener('click', function () { go(i); });
      dots.appendChild(d); ds.push(d);
    });
    wrap.appendChild(prev); wrap.appendChild(dots); wrap.appendChild(next);
    sw.parentNode.insertBefore(wrap, sw.nextSibling);
    function fit() { sw.style.height = maxH(slides) + 'px'; }
    var shown = -1;
    function paint() {
      if (shown !== cur) { if (shown !== -1) { pulse(slides[cur]); savePos('sw:' + (sw.getAttribute('data-label') || ''), cur, slides.length - 1 + (sw.getAttribute('data-next-href') ? 0 : 0)); } shown = cur; }
      ds.forEach(function (d, i) {
        if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
        if (i <= cur) d.classList.add('seen');
      });
      var bridge = sw.getAttribute('data-next-href'), lastCard = cur === slides.length - 1;
      prev.disabled = cur === 0;
      next.disabled = lastCard && !bridge;
      next.textContent = lastCard && bridge ? (sw.getAttribute('data-next-label') || 'Devam →') : 'Sonraki →';
      next.classList.toggle('bridge', lastCard && !!bridge);
      slides.forEach(function (s, i) { s.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); if ('inert' in s) s.inert = i !== cur; });
    }
    function go(i, instant) {
      cur = Math.max(0, Math.min(slides.length - 1, i));
      paint(); fit();
      sw.scrollTo({ left: slides[cur].offsetLeft - sw.offsetLeft, behavior: instant || reduce ? 'auto' : 'smooth' });
    }
    sw.addEventListener('scroll', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var i = Math.round(sw.scrollLeft / (sw.clientWidth || 1));
        if (i !== cur && i >= 0 && i < slides.length) { cur = i; paint(); fit(); }
      }, 60);
    });
    sw.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); }
    });
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () {
      var bridge = sw.getAttribute('data-next-href');
      if (cur === slides.length - 1 && bridge) location.href = bridge; else go(cur + 1);
    });
    window.addEventListener('resize', function () { go(cur, true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { go(cur, true); });
    var sp = parseInt(store.pos['sw:' + (sw.getAttribute('data-label') || '')], 10);
    if (sp > 0 && sp < slides.length) cur = sp;
    paint(); fit();
    if (cur > 0) sw.scrollTo({ left: slides[cur].offsetLeft - sw.offsetLeft, behavior: 'auto' });
    if (cur === 0) nudgeOnce(slides[0]);
  }


  /* ------------------------------------------------------------ site içi arama */
  function foldMap(s) {
    var f = '', map = [], i, ch, o, prevSpace = true;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (/[’‘'`´ً-ٰٟ]/.test(ch)) continue;
      o = FOLD[ch] || ch.toLowerCase();
      if (ch === '-' || /\s/.test(ch)) o = ' ';
      if (o === ' ') { if (prevSpace) continue; prevSpace = true; } else prevSpace = false;
      f += o; map.push(i);
    }
    return { f: f, map: map };
  }
  function initSearch() {
    var openers = $$('#search-open');
    if (!openers.length) return;
    var data = null, loading = false, overlay = null, input, list, meta, last = null, sel = -1;

    function build() {
      overlay = el('div', 'search-overlay'); overlay.hidden = true;
      var box = el('div', 'search-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Sitede ara');
      var top = el('div', 'search-top');
      input = el('input'); input.type = 'search'; input.placeholder = 'İsim, kök, kavram ya da kelime ara…';
      input.setAttribute('aria-label', 'Ara'); input.autocomplete = 'off'; input.spellcheck = false;
      var close = el('button', null, 'Kapat'); close.type = 'button';
      top.appendChild(input); top.appendChild(close);
      meta = el('div', 'search-meta'); meta.setAttribute('role', 'status'); meta.setAttribute('aria-live', 'polite');
      list = el('ul', 'search-results');
      box.appendChild(top); box.appendChild(meta); box.appendChild(list);
      overlay.appendChild(box); document.body.appendChild(overlay);
      close.addEventListener('click', hide);
      overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) hide(); });
      input.addEventListener('input', run);
      overlay.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { hide(); return; }
        var links = $$('a', list);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          if (!links.length) return;
          e.preventDefault();
          sel = e.key === 'ArrowDown' ? Math.min(links.length - 1, sel + 1) : Math.max(-1, sel - 1);
          links.forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
          if (sel >= 0) { links[sel].scrollIntoView({ block: 'nearest' }); } else input.focus();
        } else if (e.key === 'Enter' && sel >= 0 && links[sel]) { location.href = links[sel].href; }
        else if (e.key === 'Tab') { // odağı pencerede tut
          var f = [input].concat($$('button', overlay), links), idx = f.indexOf(document.activeElement);
          if (e.shiftKey && idx <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && idx === f.length - 1) { e.preventDefault(); f[0].focus(); }
        }
      });
    }
    function show(opener) {
      if (!overlay) build();
      last = opener || document.activeElement;
      overlay.hidden = false; document.body.style.overflow = 'hidden';
      input.focus(); input.select();
      if (!data && !loading) {
        loading = true; meta.textContent = 'Dizin yükleniyor…';
        fetch('/assets/search.json').then(function (r) { return r.json(); }).then(function (d) {
          data = d.map(function (r) { return { id: r[0], name: r[1], ar: r[2], sub: r[3], url: r[4], text: r[5], fn: foldMap(r[1] + ' ' + r[3]).f, ft: foldMap(r[5]).f }; });
          loading = false; run();
        }).catch(function () { loading = false; meta.textContent = 'Arama dizini yüklenemedi. Bağlantını kontrol edip yeniden dene.'; });
      } else run();
    }
    function hide() {
      if (!overlay) return;
      overlay.hidden = true; document.body.style.overflow = '';
      if (last && last.focus) last.focus();
    }
    // Eşleşen aralıkları (katlanmış metinde) özgün metne eşleyip vurgulu özet üretir
    function snippet(r, q, toks, at, span) {
      var src = r.text, fm = foldMap(src);
      if (at < 0) return null;
      var fs = Math.max(0, at - 70), fe = Math.min(fm.f.length, at + span + 110);
      var iv = [];
      if (toks.length > 1 && fm.f.substr(at, q.length) === q) iv.push([at, at + q.length]);
      else toks.forEach(function (t) {
        var i = fm.f.indexOf(t, fs);
        while (i !== -1 && i < fe) { iv.push([i, i + t.length]); i = fm.f.indexOf(t, i + t.length); }
      });
      iv.sort(function (x, y) { return x[0] - y[0]; });
      var merged = [];
      iv.forEach(function (x) { var l = merged[merged.length - 1]; if (l && x[0] <= l[1] + 1) l[1] = Math.max(l[1], x[1]); else merged.push([x[0], x[1]]); });
      var o = function (i) { return fm.map[Math.min(fm.map.length - 1, i)]; };
      var from = Math.max(0, o(fs)), to = Math.min(src.length, o(Math.max(fs, fe - 1)) + 1);
      var p = el('p', 'sn'), pos = from;
      p.appendChild(document.createTextNode(from > 0 ? '… ' : ''));
      merged.forEach(function (m) {
        var ms = o(m[0]), me = o(m[1] - 1) + 1;
        if (ms < pos || ms >= to) return;
        p.appendChild(document.createTextNode(src.slice(pos, ms)));
        p.appendChild(el('mark', null, src.slice(ms, Math.min(me, to))));
        pos = Math.min(me, to);
      });
      p.appendChild(document.createTextNode(src.slice(pos, to) + (to < src.length ? ' …' : '')));
      return p;
    }
    // Tüm kelimelerin birbirine W karakter yakınlıkta geçtiği ilk yer (-1: yok)
    function near(ft, toks, W) {
      var i = ft.indexOf(toks[0]), guard = 0;
      while (i !== -1 && guard++ < 400) {
        var lo = Math.max(0, i - W), hi = i + toks[0].length + W, ok = true, k, seg = ft.slice(lo, hi);
        for (k = 1; k < toks.length; k++) if (seg.indexOf(toks[k]) === -1) { ok = false; break; }
        if (ok) return i;
        i = ft.indexOf(toks[0], i + 1);
      }
      return -1;
    }
    function run() {
      list.textContent = ''; sel = -1;
      if (!data) return;
      var raw = input.value, exact = /["“”]/.test(raw);
      var q = foldMap(raw.replace(/["“”]/g, ' ')).f.trim();
      if (q.length < 2) { meta.textContent = 'En az iki harf yaz. İki kelime yazarsan birlikte geçtikleri yerler öne çıkar; aksanlar fark etmez.'; return; }
      var toks = q.split(' ').filter(Boolean), multi = toks.length > 1;
      var res = [], counts = [0, 0, 0, 0];
      data.forEach(function (r) {
        var inName = 0, ok = true, tier = 1, at = -1, span = q.length;
        toks.forEach(function (t) {
          var a = r.fn.indexOf(t) !== -1, b = r.ft.indexOf(t) !== -1;
          if (!a && !b) ok = false; else if (a) inName++;
        });
        if (!ok) return;
        if (multi) {
          var ph = r.ft.indexOf(q), phn = r.fn.indexOf(q);
          if (ph !== -1 || phn !== -1) { tier = 3; at = ph; }
          else {
            var nr = near(r.ft, toks, 70);
            if (nr !== -1) { tier = 2; at = nr; span = 70 + toks[0].length; }
            else if (exact) return;
            else { at = r.ft.indexOf(toks[0]); }
          }
        } else at = r.ft.indexOf(toks[0]);
        var score = tier * 1000 + inName * 100 + (r.fn.indexOf(q) === 0 ? 50 : 0) + Math.min(40, r.ft.split(toks[0]).length - 1);
        counts[tier]++;
        res.push({ r: r, s: score, tier: tier, at: at, span: span });
      });
      res.sort(function (x, y) { return y.s - x.s; });
      var msg = res.length ? res.length + ' sonuç' + (res.length > 30 ? ' (ilk 30 gösteriliyor)' : '') : 'Sonuç yok. Daha kısa ya da başka bir kelime dene.';
      if (multi && res.length && (counts[3] || counts[2])) msg += ' · ' + counts[3] + ' yerde bitişik, ' + counts[2] + ' yerde yakın geçiyor';
      meta.textContent = msg;
      var TAG = { 3: 'bitişik', 2: 'yakın', 1: 'aynı sayfada' };
      res.slice(0, 30).forEach(function (x) {
        var r = x.r, li = el('li'), a = el('a'); a.href = r.url;
        var rt = el('div', 'rt'), nm = el('span');
        if (/^\d+$/.test(r.id)) nm.appendChild(el('span', 'n tnum', r.id));
        nm.appendChild(document.createTextNode(r.name));
        if (multi) nm.appendChild(el('span', 'tag', TAG[x.tier]));
        rt.appendChild(nm);
        if (r.ar) { var ar = el('span', 'ar', r.ar); ar.setAttribute('dir', 'rtl'); ar.setAttribute('lang', 'ar'); rt.appendChild(ar); }
        a.appendChild(rt);
        var sn = snippet(r, q, toks, x.at, x.span);
        if (!sn) { sn = el('p', 'sn', r.sub); }
        a.appendChild(sn);
        li.appendChild(a); list.appendChild(li);
      });
    }
    openers.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (e.key === '/' && (!overlay || overlay.hidden)) { e.preventDefault(); show(openers[0]); }
    });
  }


  /* ------------------------------------------------------------------ tasnif */
  function initTasnif() {
    var tabs = $('#tas-tabs'), body = $('#tas-body');
    if (!tabs || !body) return;
    var secs = $$('.tas-sec', body);
    body.classList.add('tas-js');
    var btns = secs.map(function (s) {
      var h = $('h2', s), n = $('.tnum', h);
      var b = el('button'); b.type = 'button';
      b.appendChild(document.createTextNode(h.firstChild.textContent.trim()));
      b.appendChild(el('span', 'c tnum', n ? n.textContent.replace('·', '').trim() : ''));
      tabs.appendChild(b); return b;
    });
    var first = true;
    function pick(i) {
      secs.forEach(function (s, k) { s.hidden = k !== i; });
      if (!first) pulse(secs[i]); first = false;
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      try { history.replaceState(null, '', '#' + secs[i].getAttribute('data-t')); } catch (e) {}
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    var h = (location.hash || '').replace('#', ''), start = 0;
    secs.forEach(function (s, i) { if (s.getAttribute('data-t') === h) start = i; });
    pick(start);
  }


  /* ------------------------------------------------ çevrimdışı okuma (servis işçisi) */
  function initOffline() {
    if (!('serviceWorker' in navigator)) return;
    var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!secure) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
    var box = $('#offline-box'), btn = $('#offline-btn'), st = $('#offline-status');
    if (!box || !btn) return;
    box.hidden = false;
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type === 'cache-progress') st.textContent = d.done + ' / ' + d.total;
      if (d.type === 'cache-done') { st.textContent = 'Hazır — ' + d.done + ' sayfa bu cihazda.'; btn.disabled = false; try { localStorage.setItem('esma_offline_ok', '1'); } catch (x) {} }
    });
    try { if (localStorage.getItem('esma_offline_ok')) st.textContent = 'Daha önce kaydedildi. Yenilemek için tekrar bas.'; } catch (x) {}
    btn.addEventListener('click', function () {
      btn.disabled = true; st.textContent = 'Başlıyor…';
      navigator.serviceWorker.ready.then(function (reg) {
        if (reg.active) reg.active.postMessage({ type: 'cache-all' });
        else { st.textContent = 'Servis hazır değil, sayfayı yenileyip tekrar dene.'; btn.disabled = false; }
      });
    });
  }

  /* ------------------------------------------------------ klavye gezintisi */
  function initKeys() {
    var prev = $('a[data-nav="prev"]'), next = $('a[data-nav="next"]');
    if (!prev && !next) return;
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      var lv = $('#levels');
      if (lv && lv.classList.contains('cards')) return; // kart görünümünde oklar kartları gezdirir
      if (e.key === 'ArrowLeft' && prev) location.href = prev.href;
      else if (e.key === 'ArrowRight' && next) location.href = next.href;
    });
  }

  /* --------------------------------------------------------------- fihrist */
  function initFihrist() {
    var list = $('#toc');
    if (!list) return;
    var rows = $$('.toc-row', list);
    var input = $('#fihrist-search');
    var count = $('#toc-count');
    var empty = $('#toc-empty');
    var btnAll = $('#filter-all'), btnMarked = $('#filter-marked');
    var filter = 'all', q = '';

    function paintDots() {
      rows.forEach(function (r) {
        var id = r.getAttribute('data-id');
        var slot = $('.dot-slot', r);
        var on = hasNote(id) || isMarked(id);
        if (slot) slot.textContent = '';
        if (on && slot) slot.appendChild(el('span', 'dot'));
        r.setAttribute('data-flag', on ? '1' : '0');
      });
    }
    var groups = $$('.toc-group', list);
    var saved = null, gi = 0;
    // Grup gezgini: bir kerede tek grup, sayfa uzamaz
    var bar = el('div', 'toc-nav');
    var bp = el('button', 'tn-btn', '‹'); bp.type = 'button'; bp.setAttribute('aria-label', 'Önceki grup');
    var bn = el('button', 'tn-btn', '›'); bn.type = 'button'; bn.setAttribute('aria-label', 'Sonraki grup');
    var bl = el('div', 'tn-label'); bl.setAttribute('aria-live', 'polite');
    var bd = el('div', 'tn-dots');
    groups.forEach(function (g, i) {
      var d = el('button', 'tn-dot'); d.type = 'button'; d.setAttribute('aria-label', $('.tnum', g).textContent + '. grup');
      d.addEventListener('click', function () { showGroup(i); }); bd.appendChild(d);
    });
    bar.appendChild(bp); bar.appendChild(bl); bar.appendChild(bn); bar.appendChild(bd);
    list.parentNode.insertBefore(bar, list);
    function showGroup(i) {
      gi = (i + groups.length) % groups.length;
      groups.forEach(function (g, j) { g.open = j === gi; g.classList.toggle('cur', j === gi); });
      var sm = $('summary', groups[gi]);
      bl.textContent = '';
      bl.appendChild(el('span', 'tnum', $('.tnum', groups[gi]).textContent));
      bl.appendChild(el('span', 'gn', $('.gn', groups[gi]).textContent));
      $$('.tn-dot', bd).forEach(function (d, j) { d.classList.toggle('on', j === gi); d.setAttribute('aria-current', j === gi ? 'true' : 'false'); });
    }
    bp.addEventListener('click', function () { showGroup(gi - 1); });
    bn.addEventListener('click', function () { showGroup(gi + 1); });
    var sx = null;
    list.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    list.addEventListener('touchend', function (e) {
      if (sx == null || !list.classList.contains('paged')) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 60) showGroup(gi + (dx < 0 ? 1 : -1));
    }, { passive: true });
    function update() {
      var shown = 0, active = !!(q || filter !== 'all');
      rows.forEach(function (r) {
        var flagged = r.getAttribute('data-flag') === '1';
        var ds = r.getAttribute('data-s');
        var toks = q ? q.split(' ').filter(Boolean) : [], hit = true;
        if (toks.length) {
          var k = r.getAttribute('data-k') || '';
          if (toks.length > 1 && toks.every(function (t) { return t.length === 1; })) {
            // kök araması: "r h m" / "r-h-m" → kök harfleri art arda
            hit = /[a-z]/.test(toks[0])
              ? (' ' + k.replace(/\s+/g, ' ') + ' ').indexOf(' ' + toks.join(' ') + ' ') !== -1
              : new RegExp(toks.join('[^\\s]?')).test(ds);  // Arapça kök harfleri: ر ح م (arada bir illet harfi olabilir)
          } else {
            hit = toks.every(function (t) { return ds.indexOf(t) !== -1; }) ||
                  (toks.length === 1 && /^[a-z]{3,4}$/.test(toks[0]) && k.replace(/\s+/g, '').indexOf(toks[0]) !== -1);
          }
        }
        var ok = (filter === 'all' || flagged) && hit;
        r.hidden = !ok;
        if (ok) shown++;
      });
      if (active && !saved) saved = groups.map(function (g) { return g.open; });
      groups.forEach(function (g, i) {
        var any = $$('.toc-row', g).some(function (r) { return !r.hidden; });
        g.hidden = !any;
        if (active) g.open = any;
        else if (saved) g.open = saved[i];
      });
      if (!active) saved = null;
      list.classList.toggle('paged', !active); bar.hidden = active;
      if (!active) showGroup(gi);
      empty.hidden = shown !== 0;
      count.textContent = active ? shown + ' isim' : '';
      btnAll.classList.toggle('active', filter === 'all');
      btnMarked.classList.toggle('active', filter === 'marked');
      btnAll.setAttribute('aria-pressed', filter === 'all' ? 'true' : 'false');
      btnMarked.setAttribute('aria-pressed', filter === 'marked' ? 'true' : 'false');
    }
    // Varsayılan: son okunan ismin grubu (yoksa ilk grup) açık
    (function () {
      var target = groups[0];
      if (store.last) rows.forEach(function (r, i) { if (r.getAttribute('data-id') === store.last) target = groups[Math.floor(i / 9)] || target; });
      gi = Math.max(0, groups.indexOf(target));
    })();
    paintDots();
    input.addEventListener('input', function () { q = fold(input.value); update(); });
    btnAll.addEventListener('click', function () { filter = 'all'; update(); });
    btnMarked.addEventListener('click', function () { filter = 'marked'; update(); });
    update();
  }

  /* ---------------------------------------------------------------- defter */
  function initDefter() {
    var root = $('#defter-root');
    if (!root) return;
    var ESMA = window.ESMA || [];
    var status = $('#defter-status');
    function say(msg) { if (status) status.textContent = msg || ''; }

    function render() {
      store = load();
      root.textContent = '';
      var noted = ESMA.filter(function (e) { return hasNote(e.id); });
      var hat = hasNote('hatime');
      var marked = ESMA.filter(function (e) { return isMarked(e.id); });
      var any = noted.length || hat || marked.length || store.read.length;

      var tools = $('#defter-tools');
      tools.hidden = false; // içe aktarma her zaman açık
      $('#export-txt').hidden = !any;
      $('#export-json').hidden = !any;

      // Notlar
      var sec1 = el('div', 'defter-section');
      sec1.appendChild(el('h2', 'section-title', 'Tefekkür Notları'));
      var box1 = el('div'); box1.style.borderTop = '1px solid var(--rule)';
      if (!noted.length && !hat) {
        box1.appendChild(el('p', 'hint', 'Henüz yazılı bir not bırakılmadı. Her ismin sonundaki Tefekkür İşareti’nin altına yazdığın satırlar yalnızca bu cihazda burada toplanır.'));
      }
      noted.forEach(function (e) {
        var it = el('div', 'note-item');
        var top = el('div', 'top');
        var a = el('a', 'ink-link name'); a.href = '/' + e.slug + '/';
        a.appendChild(el('span', 'n tnum', e.id)); a.appendChild(document.createTextNode(e.name));
        top.appendChild(a);
        var ar = el('span', 'ar', e.ar); ar.setAttribute('dir', 'rtl'); ar.setAttribute('lang', 'ar');
        top.appendChild(ar);
        if (store.dates[e.id]) { var d0 = new Date(store.dates[e.id]); if (!isNaN(d0)) top.appendChild(el('span', 'when tnum', d0.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }))); }
        it.appendChild(top);
        it.appendChild(el('p', 'q', e.q));
        it.appendChild(el('p', 'text', String(store.notes[e.id]).trim()));
        box1.appendChild(it);
      });
      if (hat) {
        var ith = el('div', 'note-item');
        var toph = el('div', 'top');
        var ah = el('a', 'ink-link name'); ah.href = '/hatime/';
        ah.appendChild(el('span', 'n', '✦')); ah.appendChild(document.createTextNode('Hâtime · Son Tefekkür İşareti'));
        toph.appendChild(ah);
        ith.appendChild(toph);
        ith.appendChild(el('p', 'text', String(store.notes.hatime).trim()));
        box1.appendChild(ith);
      }
      sec1.appendChild(box1);
      root.appendChild(sec1);

      // İşaretliler
      var sec2 = el('div', 'defter-section');
      sec2.appendChild(el('h2', 'section-title', 'Sonra Dönmek Üzere İşaretlenenler'));
      if (!marked.length) {
        sec2.appendChild(el('p', 'hint', 'Sonra dönmek üzere işaretlenen bir sayfa yok.'));
      } else {
        var box2 = el('div'); box2.style.borderTop = '1px solid var(--rule)';
        marked.forEach(function (e) {
          var r = el('div', 'mark-row');
          var a = el('a', 'ink-link name'); a.href = '/' + e.slug + '/';
          a.insertBefore(el('span', 'n tnum', e.id), null); a.appendChild(document.createTextNode(e.name));
          r.appendChild(a);
          var b = el('button', 'plain-link', 'kaldır'); b.type = 'button';
          b.setAttribute('aria-label', e.name + ' işaretini kaldır');
          b.addEventListener('click', function () {
            mutate(function (s) { s.marked = s.marked.filter(function (x) { return x !== e.id; }); });
            render();
          });
          r.appendChild(b);
          box2.appendChild(r);
        });
        sec2.appendChild(box2);
      }
      root.appendChild(sec2);

      // Okunanlar
      var readIds = store.read.filter(function (k) { return /^(0[1-9]|[1-9][0-9])$/.test(k); });
      var readE = ESMA.filter(function (e) { return readIds.indexOf(e.id) !== -1; });
      var sec3 = el('div', 'defter-section');
      sec3.appendChild(el('h2', 'section-title', 'Okunan İsimler · ' + readE.length + ' / 99'));
      if (!readE.length) {
        sec3.appendChild(el('p', 'hint', 'Bir ismin yedinci kademesine vardığında burada görünür.'));
      } else {
        var det = el('details', 'read-box');
        det.appendChild(el('summary', null, readE.length + ' isim okundu — listeyi aç'));
        var grid = el('div', 'read-list');
        readE.forEach(function (e) {
          var ra = el('a'); ra.href = '/' + e.slug + '/';
          ra.appendChild(el('span', 'n tnum', e.id)); ra.appendChild(document.createTextNode(e.name));
          grid.appendChild(ra);
        });
        det.appendChild(grid);
        sec3.appendChild(det);
      }
      root.appendChild(sec3);
    }

    function download(name, type, text) {
      var blob = new Blob([text], { type: type });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    $('#export-txt').addEventListener('click', function () {
      store = load();
      var line = '------------------------------------------------------------';
      var out = ['ESMÂÜ’L-HÜSNÂ — TEFEKKÜR DEFTERİ', 'Tarih: ' + new Date().toLocaleDateString('tr-TR'), line, ''];
      var noted = ESMA.filter(function (e) { return hasNote(e.id); });
      if (noted.length || hasNote('hatime')) {
        out.push('TEFEKKÜR NOTLARI', '');
        noted.forEach(function (e) {
          out.push(e.id + '. ' + e.name + ' (' + e.ar + ')' + (store.dates[e.id] ? ' — ' + new Date(store.dates[e.id]).toLocaleDateString('tr-TR') : ''));
          out.push('Tefekkür İşareti: ' + e.q);
          out.push(String(store.notes[e.id]).trim());
          out.push('', line, '');
        });
        if (hasNote('hatime')) {
          out.push('HÂTİME · SON TEFEKKÜR İŞARETİ', String(store.notes.hatime).trim(), '', line, '');
        }
      }
      var marked = ESMA.filter(function (e) { return isMarked(e.id); });
      if (marked.length) {
        out.push('SONRA DÖNMEK ÜZERE İŞARETLENENLER', '');
        marked.forEach(function (e) { out.push(e.id + '. ' + e.name + ' — ' + e.sub); });
        out.push('');
      }
      download('esmaul-husna-defterim.txt', 'text/plain;charset=utf-8', out.join('\n'));
    });

    $('#export-json').addEventListener('click', function () {
      store = load();
      var data = { kaynak: 'thehusna.com', surum: 1, tarih: new Date().toISOString(), notes: store.notes, marked: store.marked, read: store.read, dates: store.dates };
      download('esmaul-husna-yedek.json', 'application/json', JSON.stringify(data, null, 2));
      say('Yedek indirildi. Başka bir cihaza taşımak için o cihazda “Yedeği yükle”yi kullan.');
    });

    var file = $('#import-file');
    $('#import-btn').addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      var rd = new FileReader();
      rd.onerror = function () { say('Dosya okunamadı.'); };
      rd.onload = function () {
        var data;
        try { data = JSON.parse(String(rd.result)); } catch (e) { say('Bu dosya geçerli bir yedek değil.'); return; }
        var notes = data && data.notes && typeof data.notes === 'object' && !Array.isArray(data.notes) ? data.notes : null;
        var marks = data && Array.isArray(data.marked) ? data.marked : null;
        if (!notes && !marks) { say('Bu dosyada not ya da işaret bulunamadı.'); return; }
        var validId = function (k) { return k === 'hatime' || /^(0[1-9]|[1-9][0-9])$/.test(k); };
        var cleanNotes = {}, nN = 0;
        Object.keys(notes || {}).forEach(function (k) {
          if (validId(k) && typeof notes[k] === 'string' && notes[k].trim()) { cleanNotes[k] = notes[k]; nN++; }
        });
        var cleanRead = (data && Array.isArray(data.read) ? data.read : []).filter(function (k) { return typeof k === 'string' && /^(0[1-9]|[1-9][0-9])$/.test(k); });
        var cleanDates = {};
        if (data && data.dates && typeof data.dates === 'object' && !Array.isArray(data.dates)) {
          Object.keys(data.dates).forEach(function (k) { if (validId(k) && typeof data.dates[k] === 'string' && !isNaN(new Date(data.dates[k]))) cleanDates[k] = data.dates[k]; });
        }
        var cleanMarks = (marks || []).filter(function (k) { return typeof k === 'string' && /^(0[1-9]|[1-9][0-9])$/.test(k); });
        var msg = 'Yedekte ' + nN + ' not ve ' + cleanMarks.length + ' işaret var.\n\nMevcut defterinle birleştirilsin mi? Aynı isimde not varsa yedektekiyle değiştirilir.';
        if (!window.confirm(msg)) { say('İçe aktarma iptal edildi.'); return; }
        var ok = mutate(function (s) {
          Object.keys(cleanNotes).forEach(function (k) { s.notes[k] = cleanNotes[k]; });
          cleanMarks.forEach(function (k) { if (s.marked.indexOf(k) === -1) s.marked.push(k); });
          cleanRead.forEach(function (k) { if (s.read.indexOf(k) === -1) s.read.push(k); });
          Object.keys(cleanDates).forEach(function (k) { if (cleanNotes[k]) s.dates[k] = cleanDates[k]; });
        });
        say(ok ? 'Yedek içe aktarıldı.' : 'Kaydedilemedi — bu tarayıcıda depolama kapalı.');
        render();
      };
      rd.readAsText(f);
    });

    render();
  }

  /* ------------------------------------------------------------------ başla */
  function boot() {
    applyTheme();
    applyReading(true);
    initReading();
    var tb = $('#theme-toggle');
    if (tb) tb.addEventListener('click', toggleTheme);
    redirectOldHash();
    window.addEventListener('hashchange', redirectOldHash);
    initReflection();
    initEntry();
    initHome();
    initSwipe();
    initSearch();
    initTasnif();
    initOffline();
    var lm = $('#lang-menu');
    if (lm) {
      document.addEventListener('click', function (e) { if (lm.open && !lm.contains(e.target)) lm.open = false; });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lm.open) { lm.open = false; $('summary', lm).focus(); } });
    }
    initKeys();
    initFihrist();
    initDefter();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
