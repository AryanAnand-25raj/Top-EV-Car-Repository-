(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- Theme (OS preference on first visit, persisted in localStorage) ---------- */
  /* The initial theme is set by an inline script in <head> to avoid a flash. */
  var themeBtn = document.getElementById('theme-toggle');
  var dark = root.getAttribute('data-theme') === 'dark';

  function applyTheme(animate) {
    if (animate) {
      root.classList.add('theme-transition');
      window.setTimeout(function () { root.classList.remove('theme-transition'); }, 350);
    }
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
  applyTheme(false);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      dark = !dark;
      applyTheme(true);
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* storage unavailable */ }
    });
  }
  /* Follow the OS setting until the visitor makes an explicit choice. */
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (err) { /* ignore */ }
      if (!saved) { dark = e.matches; applyTheme(true); }
    };
    if (mq.addEventListener) { mq.addEventListener('change', onScheme); }
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menu-toggle');
  var menu = document.getElementById('nav-menu');
  var desktop = window.matchMedia('(min-width: 56rem)');

  function setMenu(open, returnFocus) {
    if (!menuBtn || !menu) { return; }
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open && returnFocus) { menuBtn.focus(); }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setMenu(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false, true); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) {
        setMenu(false);
      }
    });
    var onChange = function () { if (desktop.matches) { setMenu(false); } };
    if (desktop.addEventListener) { desktop.addEventListener('change', onChange); }
  }

  /* ---------- Highlight current section in the navbar ---------- */
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          var link = map[entry.target.id];
          if (link) { link.setAttribute('aria-current', 'true'); }
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { spy.observe(el); }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Back to top ---------- */
  var topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    var toggleTop = function () { topBtn.classList.toggle('is-visible', window.scrollY > 600); };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  }


  /* ---------- Motion (skipped entirely when the visitor prefers reduced motion) ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduceMotion.matches) {
    /* Stagger siblings that reveal together */
    document.querySelectorAll('.card-grid').forEach(function (grid) {
      grid.querySelectorAll('.reveal').forEach(function (el, i) { el.style.setProperty('--stagger', (i * 90) + 'ms'); });
    });
    var footerInner = document.querySelector('.site-footer .container');
    if (footerInner && 'IntersectionObserver' in window) {
      footerInner.classList.add('reveal');
      var fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-visible'); fio.unobserve(en.target); }
        });
      }, { threshold: 0.1 });
      fio.observe(footerInner);
    }

    /* Scroll progress bar, navbar state and hero parallax (one passive listener, rAF-throttled) */
    var bar = document.createElement('div');
    bar.id = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var header = document.querySelector('.site-header');
    var hero = document.querySelector('.hero');
    var lastY = window.scrollY, ticking = false;

    var update = function () {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (header) {
        header.classList.toggle('is-scrolled', y > 8);
        var menuOpen = menu && menu.classList.contains('is-open');
        var focusInside = header.contains(document.activeElement);
        var hide = y > lastY && y > 200 && !menuOpen && !focusInside;
        if (y < lastY || y <= 200 || menuOpen || focusInside) { hide = false; }
        if (Math.abs(y - lastY) > 4 || y <= 200) { header.classList.toggle('is-hidden', hide); }
      }
      if (hero && y < window.innerHeight) { hero.style.setProperty('--parallax', (y * 0.12) + 'px'); }
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();

    /* Pointer effects only on devices with a precise hovering pointer */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      /* Hero glow follows the cursor with a little easing */
      if (hero) {
        var glow = document.createElement('div');
        glow.className = 'hero-glow';
        glow.setAttribute('aria-hidden', 'true');
        hero.insertBefore(glow, hero.firstChild);
        var gx = 0, gy = 0, tx = 0, ty = 0, raf = null;
        var loop = function () {
          gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
          glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
          raf = (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) ? window.requestAnimationFrame(loop) : null;
        };
        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect();
          tx = e.clientX - r.left; ty = e.clientY - r.top;
          glow.classList.add('is-active');
          if (!raf) { raf = window.requestAnimationFrame(loop); }
        });
        hero.addEventListener('pointerleave', function () { glow.classList.remove('is-active'); });
      }

      /* Subtle 3D tilt on cards */
      document.querySelectorAll('.card').forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transition = 'transform 80ms linear';
          card.style.transform = 'perspective(800px) rotateX(' + (-py * 4) + 'deg) rotateY(' + (px * 4) + 'deg) translateY(-4px)';
        });
        card.addEventListener('pointerleave', function () {
          card.style.transition = '';
          card.style.transform = '';
        });
      });

      /* Magnetic primary buttons (small pull towards the cursor) */
      document.querySelectorAll('.hero .btn-primary, .cta-banner .btn-primary').forEach(function (btn) {
        btn.addEventListener('pointermove', function (e) {
          var r = btn.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
          var dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
          btn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        });
        btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
      });
    }
  }

  /* ---------- Contact form validation (no backend is connected yet) ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var fields = [
      { id: 'name', msg: 'Please enter your name.' },
      { id: 'email', msg: 'Please enter a valid email address.' },
      { id: 'message', msg: 'Please enter a message.' }
    ];
    var check = function (f) {
      var el = document.getElementById(f.id);
      var err = document.getElementById(f.id + '-error');
      var ok = el.value.trim() !== '' && el.checkValidity();
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      err.textContent = ok ? '' : f.msg;
      return ok;
    };
    fields.forEach(function (f) {
      document.getElementById(f.id).addEventListener('blur', function () { check(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) {
        if (!check(f) && !firstBad) { firstBad = document.getElementById(f.id); }
      });
      if (firstBad) {
        status.className = 'form-status is-error';
        status.textContent = 'Please fix the highlighted fields.';
        firstBad.focus();
        return;
      }
      status.className = 'form-status is-success';
      status.textContent = 'Thanks! Your message passed validation, but sending is not connected yet.';
      form.reset();
    });
  }
})();
