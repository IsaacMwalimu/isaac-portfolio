// Enhancements only. The page works fully without JavaScript.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- Theme toggle (remembers your choice in this browser) ----
  var toggle = document.getElementById('themeToggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  function isDark() {
    var t = root.dataset.theme;
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function syncMeta() { if (meta) meta.setAttribute('content', isDark() ? '#12110e' : '#f4f1ea'); }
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

  // ---- Hero headline: split into words so they can rise in one by one ----
  var title = document.getElementById('heroTitle');
  if (title) {
    var i = 0;
    (function split(el) {
      Array.prototype.slice.call(el.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.style.setProperty('--i', i++);
            inner.textContent = part; w.appendChild(inner); frag.appendChild(w);
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          split(node);
        }
      });
    })(title);
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    title.classList.add('split');
  }
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add('loaded');
      if (title) title.classList.add('play');
    });
  });

  // ---- Header border + reading progress bar ----
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress');
  var ticking = false;
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max) : 0);
    ticking = false;
  }
  onScroll();
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  // ---- Numbers that count up when they come into view ----
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var start = performance.now(), dur = 1400;
    (function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(end * eased).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  // ---- Reveal on scroll + highlight the current section in the nav ----
  if ('IntersectionObserver' in window) {
    if (!reduceMotion) counters.forEach(function (el) { el.textContent = '0'; });

    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        revealer.unobserve(en.target);
        if (!reduceMotion) en.target.querySelectorAll('[data-count]').forEach(countUp);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal, .steps').forEach(function (el) { revealer.observe(el); });

    // Project screenshots scroll only while their card is on screen, and pause when it leaves.
    var player = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('playing', en.isIntersecting); });
    }, { threshold: 0.25 });
    document.querySelectorAll('.case-visual').forEach(function (el) {
      if (el.querySelector('.shot-frame, .phone-shot')) player.observe(el);
    });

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
    document.querySelectorAll('.reveal, .steps').forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('.case-visual').forEach(function (el) { el.classList.add('playing'); });
  }

  // ---- Mouse-only effects (skipped on phones and for reduced motion) ----
  if (finePointer && !reduceMotion) {

    // Project pictures tilt towards the cursor
    document.querySelectorAll('.case-visual').forEach(function (v) {
      v.addEventListener('mousemove', function (e) {
        var r = v.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        v.classList.add('tilting');
        v.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        v.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      v.addEventListener('mouseleave', function () {
        v.classList.remove('tilting');
        v.style.setProperty('--ry', '0deg');
        v.style.setProperty('--rx', '0deg');
      });
    });

    // Service cards: a soft light follows the cursor
    document.querySelectorAll('.service').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    // Buttons lean towards the cursor
    document.querySelectorAll('.btn, .nav-cta, .contact-links a').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.18;
        var y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  // ---- Footer year ----
  document.getElementById('year').textContent = new Date().getFullYear();
})();
