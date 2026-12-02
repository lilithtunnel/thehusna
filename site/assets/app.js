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
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var p = JSON.parse(raw) || {};
        return {
          theme: p.theme === 'night' || p.theme === 'day' ? p.theme : null,
          notes: p.notes && typeof p.notes === 'object' && !Array.isArray(p.notes) ? p.notes : {},
          marked: Array.isArray(p.marked) ? p.marked : []
        };
      }
    } catch (e) {}
    return { theme: null, notes: {}, marked: [] };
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
      b.textContent = t === 'night' ? 'Gündüz' : 'Gece';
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
      if (p.value.trim()) s.notes[p.id] = p.value; else delete s.notes[p.id];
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

  /* ------------------------------------------------------ klavye gezintisi */
  function initKeys() {
    var prev = $('a[data-nav="prev"]'), next = $('a[data-nav="next"]');
    if (!prev && !next) return;
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || (t && t.isContentEditable)) return;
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
    function update() {
      var shown = 0;
      rows.forEach(function (r) {
        var flagged = r.getAttribute('data-flag') === '1';
        var ok = (filter === 'all' || flagged) && (!q || r.getAttribute('data-s').indexOf(q) !== -1);
        r.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown !== 0;
      count.textContent = (q || filter !== 'all') ? shown + ' isim' : '';
      btnAll.classList.toggle('active', filter === 'all');
      btnMarked.classList.toggle('active', filter === 'marked');
      btnAll.setAttribute('aria-pressed', filter === 'all' ? 'true' : 'false');
      btnMarked.setAttribute('aria-pressed', filter === 'marked' ? 'true' : 'false');
    }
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
      var any = noted.length || hat || marked.length;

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
          out.push(e.id + '. ' + e.name + ' (' + e.ar + ')');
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
      var data = { kaynak: 'thehusna.com', surum: 1, tarih: new Date().toISOString(), notes: store.notes, marked: store.marked };
      download('esmaul-husna-yedek.json', 'application/json', JSON.stringify(data, null, 2));
      say('Yedek indirildi. Başka bir cihaza taşımak için “Yedeği yükle”yi kullanabilirsin.');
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
        var cleanMarks = (marks || []).filter(function (k) { return typeof k === 'string' && /^(0[1-9]|[1-9][0-9])$/.test(k); });
        var msg = 'Yedekte ' + nN + ' not ve ' + cleanMarks.length + ' işaret var.\n\nMevcut defterinle birleştirilsin mi? Aynı isimde not varsa yedektekiyle değiştirilir.';
        if (!window.confirm(msg)) { say('İçe aktarma iptal edildi.'); return; }
        var ok = mutate(function (s) {
          Object.keys(cleanNotes).forEach(function (k) { s.notes[k] = cleanNotes[k]; });
          cleanMarks.forEach(function (k) { if (s.marked.indexOf(k) === -1) s.marked.push(k); });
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
    var tb = $('#theme-toggle');
    if (tb) tb.addEventListener('click', toggleTheme);
    redirectOldHash();
    window.addEventListener('hashchange', redirectOldHash);
    initReflection();
    initKeys();
    initFihrist();
    initDefter();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
