/**
 * Accessible Typewriter
 * Purpose: Cycles [data-typewriter] phrases using requestAnimationFrame with a pause control.
 * Accessibility: Full static phrase stays in .visually-hidden for screen readers; live visual
 *                text uses aria-live="off" and renders full text immediately under reduced motion.
 * How to turn off: set `config.modules.typewriter.enabled = false` or remove `data-typewriter`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.typewriter = function initTypewriter() {
    var cfg = SiteAnim.config.modules.typewriter;
    var hosts = Array.prototype.slice.call(document.querySelectorAll('[data-typewriter]'));
    if (!hosts.length) { return; }

    var reduced = SiteAnim.isReducedMotion();

    hosts.forEach(function (host) {
      var textEl = host.querySelector('[data-typewriter-text]') || host;
      var caretEl = host.querySelector('[data-typewriter-caret]');
      var toggleBtn = host.querySelector('[data-typewriter-toggle]');
      var raw = host.getAttribute('data-typewriter-phrases');
      var phrases = [];

      try {
        phrases = raw ? JSON.parse(raw) : [];
      } catch (e) {
        phrases = [];
      }
      if (!phrases.length) {
        var fallback = (textEl.textContent || '').trim();
        if (fallback) { phrases = [fallback]; }
      }
      if (!phrases.length) { return; }

      if (!cfg.enabled || reduced || phrases.length === 1) {
        textEl.textContent = phrases[0];
        if (caretEl) { caretEl.style.display = 'none'; }
        if (toggleBtn) { toggleBtn.hidden = true; }
        return;
      }

      var idx = 0;
      var charIdx = phrases[0].length;
      var deleting = true;
      var paused = false;
      var inView = true;
      var timerId = null;

      textEl.setAttribute('aria-live', 'off');
      if (caretEl) { caretEl.classList.add('is-blinking'); }

      function stopTimer() {
        if (timerId) {
          global.clearTimeout(timerId);
          timerId = null;
        }
      }

      function schedule(ms) {
        stopTimer();
        if (!paused && inView && !document.hidden) {
          timerId = global.setTimeout(step, ms);
        }
      }

      function step() {
        timerId = null;
        if (paused || !inView || document.hidden) { return; }
        var current = phrases[idx];
        if (!deleting) {
          charIdx += 1;
          textEl.textContent = current.slice(0, charIdx);
          if (charIdx >= current.length) {
            deleting = true;
            schedule(cfg.pauseMs);
          } else {
            schedule(cfg.typeSpeed);
          }
        } else {
          charIdx -= 1;
          textEl.textContent = current.slice(0, Math.max(0, charIdx));
          if (charIdx <= 0) {
            deleting = false;
            idx = (idx + 1) % phrases.length;
            schedule(260);
          } else {
            schedule(cfg.eraseSpeed);
          }
        }
      }

      function onToggle() {
        paused = !paused;
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-pressed', String(paused));
          toggleBtn.textContent = paused ? 'Play' : 'Pause';
        }
        if (caretEl) { caretEl.classList.toggle('is-blinking', !paused); }
        if (paused) { stopTimer(); } else { schedule(300); }
      }

      function onVisibility() {
        if (document.hidden) { stopTimer(); } else { schedule(300); }
      }

      var io = null;
      if ('IntersectionObserver' in global) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
            if (inView) { schedule(300); } else { stopTimer(); }
          });
        }, { threshold: 0.05 });
        io.observe(host);
      }

      if (toggleBtn) {
        toggleBtn.hidden = false;
        toggleBtn.addEventListener('click', onToggle);
      }
      document.addEventListener('visibilitychange', onVisibility);

      schedule(cfg.pauseMs);

      SiteAnim.registerCleanup(function () {
        stopTimer();
        if (io) { io.disconnect(); }
        document.removeEventListener('visibilitychange', onVisibility);
        if (toggleBtn) { toggleBtn.removeEventListener('click', onToggle); }
      });
    });
  };
})(window);
