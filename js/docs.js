/* Guía RAG PyDay Lima 2026 — tema claro/oscuro (tecla T), índice activo, progreso y resaltado Python */
(function () {
  'use strict';

  /* ---------- Tema (comparte la preferencia con la presentación) ---------- */
  function applyTheme(theme) {
    var t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = t;
    var lbl = document.querySelector('#btnTheme .lbl');
    if (lbl) lbl.textContent = t === 'light' ? 'Modo Oscuro' : 'Modo Claro';
    try { localStorage.setItem('pyday_theme', t); } catch (_e) { /* no-op */ }
  }
  function toggleTheme() {
    applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  }

  /* ---------- Resaltado Python (mismo tokenizador que el deck) ---------- */
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var KWS = new Set(['async', 'def', 'await', 'return', 'if', 'elif', 'else', 'not', 'and', 'or', 'for', 'in', 'while',
    'try', 'except', 'with', 'as', 'yield', 'import', 'from', 'class', 'None', 'True', 'False', 'break', 'continue', 'lambda', 'is', 'raise', 'pass']);
  function highlightLine(line) {
    var out = [], i = 0;
    while (i < line.length) {
      var ch = line[i];
      if (ch === '#') { out.push('<span class="tk-com">' + esc(line.slice(i)) + '</span>'); break; }
      if (ch === '"' || ch === "'") {
        var q = ch, j = i + 1;
        while (j < line.length && line[j] !== q) { if (line[j] === '\\') j++; j++; }
        j = Math.min(line.length, j + 1);
        out.push('<span class="tk-str">' + esc(line.slice(i, j)) + '</span>');
        i = j; continue;
      }
      if (ch === '@') {
        var k = i + 1; while (k < line.length && /[\w.]/.test(line[k])) k++;
        out.push('<span class="tk-num">' + esc(line.slice(i, k)) + '</span>'); i = k; continue;
      }
      if (/\d/.test(ch) && (i === 0 || !/\w/.test(line[i - 1]))) {
        var n = i; while (n < line.length && /[\d._]/.test(line[n])) n++;
        out.push('<span class="tk-num">' + esc(line.slice(i, n)) + '</span>'); i = n; continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var w = i; while (w < line.length && /\w/.test(line[w])) w++;
        var word = line.slice(i, w);
        if (KWS.has(word)) out.push('<span class="tk-kw">' + word + '</span>');
        else if (line[w] === '(' || /^[A-Z]/.test(word)) out.push('<span class="tk-fn">' + word + '</span>');
        else out.push(esc(word));
        i = w; continue;
      }
      out.push('=:+-*/<>!'.indexOf(ch) >= 0 ? '<span class="tk-op">' + esc(ch) + '</span>' : esc(ch));
      i++;
    }
    return out.join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(document.documentElement.dataset.theme);
    var btn = document.getElementById('btnTheme');
    if (btn) btn.addEventListener('click', toggleTheme);
    window.addEventListener('keydown', function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (ev.key === 't' || ev.key === 'T') toggleTheme();
    });

    document.querySelectorAll('code.language-python').forEach(function (el) {
      el.innerHTML = el.textContent.replace(/^\n/, '').split('\n').map(highlightLine).join('\n');
    });

    /* Progreso de lectura */
    var bar = document.querySelector('.read-progress');
    function onScroll() {
      if (!bar) return;
      var h = document.documentElement;
      var pct = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      bar.style.width = (pct * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Índice activo */
    var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
    var map = new Map();
    links.forEach(function (a) {
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (target) map.set(target, a);
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            links.forEach(function (l) { l.classList.remove('is-active'); });
            var a = map.get(e.target);
            if (a) a.classList.add('is-active');
          }
        });
      }, { rootMargin: '-90px 0px -70% 0px' });
      map.forEach(function (_a, el) { io.observe(el); });
    }
  });
})();
