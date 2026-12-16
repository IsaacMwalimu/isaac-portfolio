// Enhancements only. The page works fully without JavaScript.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // ---- Theme toggle (remembers your choice in this browser) ----
  var toggle = document.getElementById('themeToggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  function isDark() {
    var t = root.dataset.theme;
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function syncMeta() { if (meta) meta.setAttribute('content', isDark() ? '#0e1512' : '#ffffff'); }
  syncMeta();
  toggle.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncMeta();
  });

  // ---- Mobile menu ----
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // ---- The one opening moment: the headline rises in word by word ----
  var title = document.getElementById('heroTitle');
  if (title) {
    var i = 0;
    var frag = document.createDocumentFragment();
    title.textContent.trim().split(/\s+/).forEach(function (word, n) {
      if (n) frag.appendChild(document.createTextNode(' '));
      var w = document.createElement('span'); w.className = 'w';
      var inner = document.createElement('span'); inner.style.setProperty('--i', i++);
      inner.textContent = word; w.appendChild(inner); frag.appendChild(w);
    });
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    title.textContent = '';
    title.appendChild(frag);
    title.classList.add('split');
  }
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add('loaded');
      if (title) title.classList.add('play');
    });
  });

  // ---- Header border once the page scrolls ----
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if ('IntersectionObserver' in window) {
    // Project screenshots scroll only while their card is on screen, and pause when it leaves.
    var player = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('playing', en.isIntersecting); });
    }, { threshold: 0.25 });
    document.querySelectorAll('.case-visual').forEach(function (el) {
      if (el.querySelector('.shot-frame, .phone-shot')) player.observe(el);
    });

    // Underline the menu item for the section you are reading
    var links = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (a && en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          a.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'services', 'process', 'about'].forEach(function (id) {
      var s = document.getElementById(id); if (s) spy.observe(s);
    });
  } else {
    document.querySelectorAll('.case-visual').forEach(function (el) { el.classList.add('playing'); });
  }

  // ---- Footer year ----
  document.getElementById('year').textContent = new Date().getFullYear();
})();
