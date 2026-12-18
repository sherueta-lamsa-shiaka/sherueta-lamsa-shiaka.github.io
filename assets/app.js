/* لمسة شياكة شروتة — سكربت الصفحة: هيدر، قائمة، فلتر، عارض صور */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- الهيدر ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- قائمة الموبايل ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'قفل القائمة' : 'فتح القائمة');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- ظهور الأقسام ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  }

  /* ---------- سنة الفوتر ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- فلتر الأقسام ---------- */
  var chips = document.querySelectorAll('.chip');
  var cards = document.querySelectorAll('#productGrid .card');
  var catTiles = document.querySelectorAll('.cat[data-filter]');
  var grid = document.getElementById('productGrid');

  function applyFilter(want) {
    Array.prototype.forEach.call(chips, function (c) {
      var on = c.getAttribute('data-filter') === want;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(cards, function (card) {
      var show = want === 'all' || card.getAttribute('data-cat') === want;
      card.classList.toggle('is-hidden', !show);
      if (show) card.classList.add('is-in');
    });
  }

  Array.prototype.forEach.call(chips, function (chip) {
    chip.addEventListener('click', function () {
      applyFilter(chip.getAttribute('data-filter'));
    });
  });

  /* الأقسام تفلتر الشبكة، مش بتفتح واتساب */
  Array.prototype.forEach.call(catTiles, function (tile) {
    tile.addEventListener('click', function () {
      applyFilter(tile.getAttribute('data-filter'));
      var target = document.getElementById('new');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- عارض الصور ---------- */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbCount = document.getElementById('lbCount');
  var btnClose = document.getElementById('lbClose');
  var btnPrev = document.getElementById('lbPrev');
  var btnNext = document.getElementById('lbNext');
  var dataEl = document.getElementById('galleryData');

  if (!lb || !dataEl) return;

  var galleries = {};
  try { galleries = JSON.parse(dataEl.textContent); } catch (e) { return; }

  var current = { items: [], index: 0 };
  var lastFocus = null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function render() {
    var item = current.items[current.index];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.caption;
    lbCap.textContent = item.caption;
    lbCount.textContent = pad(current.index + 1) + ' / ' + pad(current.items.length);
    lbPrev.hidden = current.items.length < 2;
    lbNext.hidden = current.items.length < 2;
  }

  function open(group, index, trigger) {
    var items = galleries[group];
    if (!items || !items.length) return;
    current.items = items;
    current.index = Math.max(0, Math.min(index, items.length - 1));
    lastFocus = trigger || null;
    render();
    lb.hidden = false;
    document.body.classList.add('lb-open');
    btnClose.focus();
  }

  function close() {
    lb.hidden = true;
    document.body.classList.remove('lb-open');
    lbImg.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    var n = current.items.length;
    if (n < 2) return;
    current.index = (current.index + dir + n) % n;
    render();
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('[data-lb]') : null;
    if (!link) return;
    e.preventDefault();
    open(link.getAttribute('data-lb'), parseInt(link.getAttribute('data-index'), 10) || 0, link);
  });

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { step(-1); });
  btnNext.addEventListener('click', function () { step(1); });

  /* دوس برة الصورة يقفل */
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb__stage')) close();
  });

  /* لوحة المفاتيح: في RTL السهم الشمال = اللي بعد */
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowLeft') { step(1); return; }
    if (e.key === 'ArrowRight') { step(-1); return; }
    if (e.key === 'Tab') {
      var focusables = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
      var i = focusables.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length;
      focusables[next].focus();
    }
  });

  /* السحب على الموبايل */
  var startX = null;
  lb.addEventListener('touchstart', function (e) {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) < 45) return;
    step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
