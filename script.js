/* ============ Peerzado Lund Portfolio : script.js ============ */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Theme (day / night) ---------- */
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('pl-theme'); } catch (e) {}
  if (!saved) saved = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  root.setAttribute('data-theme', saved);
  var themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('pl-theme', next); } catch (e) {}
  });

  /* ---------- Mobile menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
    });
  }

  /* ---------- Footer year ---------- */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Skill bars ---------- */
  var bars = $$('.bar i[data-w]');
  if (bars.length) {
    var fill = function (el) { el.style.width = el.getAttribute('data-w') + '%'; };
    if ('IntersectionObserver' in window) {
      var bo = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { fill(e.target); bo.unobserve(e.target); } });
      }, { threshold: .4 });
      bars.forEach(function (b) { bo.observe(b); });
    } else bars.forEach(fill);
  }

  /* ---------- Typing effect ---------- */
  var typed = $('#typed');
  if (typed) {
    var words = ['Aspiring Network Engineer', 'Frontend Developer', 'CCNA Learner', 'Problem Solver'];
    var w = 0, c = 0, del = false;
    (function tick() {
      var word = words[w];
      typed.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1400); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 40 : 85);
    })();
  }

  /* ---------- Network canvas (hero) ---------- */
  var cv = $('#net');
  if (cv && cv.getContext && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var ctx = cv.getContext('2d'), nodes = [], W, H, mouse = { x: -999, y: -999 };
    var resize = function () {
      var r = cv.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height;
      var n = Math.min(70, Math.floor(W * H / 16000)); nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5 });
    };
    resize(); window.addEventListener('resize', resize);
    cv.parentElement.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    var col = function () { return getComputedStyle(root).getPropertyValue('--accent').trim() || '#22d3c5'; };
    (function draw() {
      ctx.clearRect(0, 0, W, H); var color = col();
      nodes.forEach(function (a, i) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1;
        ctx.beginPath(); ctx.arc(a.x, a.y, 2.2, 0, 6.283); ctx.fillStyle = color; ctx.fill();
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { ctx.globalAlpha = 1 - d / 130; ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalAlpha = 1; }
        }
        var dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 160) { ctx.globalAlpha = 1 - dm / 160; ctx.strokeStyle = '#ffb454'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); ctx.globalAlpha = 1; }
      });
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- Certificate slider ---------- */
  var slider = $('#slider');
  if (slider) {
    var track = $('.track', slider), slides = $$('.slide', slider), dots = $('.dots', slider), idx = 0;
    slides.forEach(function (_, i) {
      var b = document.createElement('button'); b.setAttribute('aria-label', 'Go to certificate ' + (i + 1));
      b.addEventListener('click', function () { go(i); }); dots.appendChild(b);
    });
    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + idx * 100 + '%)';
      $$('button', dots).forEach(function (b, k) { b.classList.toggle('on', k === idx); });
    }
    $('.prev', slider).addEventListener('click', function () { go(idx - 1); });
    $('.next', slider).addEventListener('click', function () { go(idx + 1); });
    var sx = null;
    slider.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); sx = null;
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(idx - 1); if (e.key === 'ArrowRight') go(idx + 1); });
    go(0);
  }

  /* ---------- Image fallbacks ---------- */
  $$('img[data-fallback]').forEach(function (img) {
    var swap = function () {
      if (!img.parentNode) return;
      var d = document.createElement('div'); d.className = 'ph';
      d.textContent = img.getAttribute('data-fallback');
      img.replaceWith(d);
    };
    img.addEventListener('error', swap);
    if (img.complete && img.naturalWidth === 0) swap();
  });

  /* ---------- Resume viewer fallback (mobile browsers can't embed PDFs) ---------- */
  var frame = $('#cvFrame');
  if (frame && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    frame.style.display = 'none';
    var fb = $('#cvFallback'); if (fb) fb.style.display = 'block';
  }

  /* ---------- Contact form: opens the visitor's email app ---------- */
  var form = $('#form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var body = 'Name: ' + f.get('name') + '\nEmail: ' + f.get('email') + '\n\n' + f.get('msg');
    var url = 'mailto:peerzadolund59@gmail.com?subject=' + encodeURIComponent('Portfolio message from ' + f.get('name')) + '&body=' + encodeURIComponent(body);
    var n = $('#formNote'); if (n) n.textContent = 'Opening your email app… if nothing opens, email me directly at peerzadolund59@gmail.com';
    window.location.href = url; form.reset();
  });
})();
