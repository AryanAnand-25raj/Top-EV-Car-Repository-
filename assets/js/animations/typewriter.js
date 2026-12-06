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
      var deleting = false;
      var paused = false;
      var lastStep = performance.now();
      var waitUntil = lastStep + cfg.pauseMs;
      var rafId = null;

      textEl.setAttribute('aria-live', 'off');
      if (caretEl) { caretEl.classList.add('is-blinking'); }

      function tick(now) {
        if (paused) {
          rafId = null;
          return;
        }
        if (now < waitUntil) {
          rafId = global.requestAnimationFrame(tick);
          return;
        }
        var current = phrases[idx];
        var delay = deleting ? cfg.eraseSpeed : cfg.typeSpeed;
        if (now - lastStep >= delay) {
          lastStep = now;
          if (!deleting) {
            charIdx += 1;
            textEl.textContent = current.slice(0, charIdx);
            if (charIdx >= current.length) {
              deleting = true;
              waitUntil = now + cfg.pauseMs;
            }
          } else {
            charIdx -= 1;
            textEl.textContent = current.slice(0, Math.max(0, charIdx));
            if (charIdx <= 0) {
              deleting = false;
              idx = (idx + 1) % phrases.length;
              waitUntil = now + 260;
            }
          }
        }
        rafId = global.requestAnimationFrame(tick);
      }

      function onToggle() {
        paused = !paused;
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-pressed', String(paused));
          toggleBtn.textContent = paused ? 'Play' : 'Pause';
        }
        if (caretEl) { caretEl.classList.toggle('is-blinking', !paused); }
        if (!paused && !rafId) {
          lastStep = performance.now();
          waitUntil = lastStep + 300;
          rafId = global.requestAnimationFrame(tick);
        }
      }

      if (toggleBtn) {
        toggleBtn.hidden = false;
        toggleBtn.addEventListener('click', onToggle);
      }

      rafId = global.requestAnimationFrame(tick);

      SiteAnim.registerCleanup(function () {
        if (rafId) { global.cancelAnimationFrame(rafId); }
        if (toggleBtn) { toggleBtn.removeEventListener('click', onToggle); }
      });
    });
  };
})(window);
