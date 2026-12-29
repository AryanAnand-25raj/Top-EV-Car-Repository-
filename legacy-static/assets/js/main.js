(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- Back to top ---------- */
  var topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    var toggleTop = function () { topBtn.classList.toggle('is-visible', window.scrollY > 600); };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    topBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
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
        status.className = 'form-status is-error';
        status.textContent = 'Please fix the highlighted fields.';
        if (window.SiteSound) { window.SiteSound.play('error', { bypassThrottle: true }); }
        firstBad.focus();
        return;
      }
      status.className = 'form-status is-success';
      status.textContent = 'Thanks! Your message passed validation, but sending is not connected yet.';
      if (window.SiteSound) { window.SiteSound.play('success', { bypassThrottle: true }); }
      form.reset();
    });
  }
})();
