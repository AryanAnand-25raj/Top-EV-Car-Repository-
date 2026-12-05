(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- Theme (respects prefers-color-scheme, remembers choice) ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var stored = null;
  try { stored = localStorage.getItem('theme'); } catch (e) { /* storage unavailable */ }
  var dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme() {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.textContent = dark ? 'Light mode' : 'Dark mode';
    }
  }
  applyTheme();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      dark = !dark;
      applyTheme();
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
    });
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
        status.textContent = 'Please fix the highlighted fields.';
        firstBad.focus();
        return;
      }
      status.textContent = 'Thanks! Your message passed validation, but sending is not connected yet.';
      form.reset();
    });
  }
})();
