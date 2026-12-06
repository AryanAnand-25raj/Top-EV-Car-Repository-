/**
 * Text Effects: Split-Text Word Reveal & Accessible Marquee
 * Purpose: Reveals [data-split-text] headings word-by-word on scroll (screen-reader safe),
 *          and drives [data-marquee] tickers via requestAnimationFrame with hover/focus/button pause.
 * How to turn off: set `config.modules.textEffects.enabled = false` or remove attributes.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.textEffects = function initTextEffects() {
    var cfg = SiteAnim.config.modules.textEffects;
    var reduced = SiteAnim.isReducedMotion();
    var cleanups = [];

    /* ---------- 1. Split-text word reveal ---------- */
    var headings = Array.prototype.slice.call(document.querySelectorAll('[data-split-text]'));
    if (headings.length && cfg.enabled && !reduced && 'IntersectionObserver' in global) {
      var splitIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            splitIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });

      headings.forEach(function (el) {
        var raw = (el.textContent || '').trim();
        if (!raw) { return; }
        el.setAttribute('aria-label', raw);
        var words = raw.split(/\s+/);
        el.textContent = '';
        words.forEach(function (word, idx) {
          var span = document.createElement('span');
          span.className = 'split-word';
          span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--word-delay', (idx * 55) + 'ms');
          span.textContent = word;
          el.appendChild(span);
          if (idx < words.length - 1) {
            el.appendChild(document.createTextNode(' '));
          }
        });
        splitIo.observe(el);
      });

      cleanups.push(function () { splitIo.disconnect(); });
    } else {
      headings.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------- 2. Marquee / Ticker ---------- */
    var marquees = Array.prototype.slice.call(document.querySelectorAll('[data-marquee]'));
    marquees.forEach(function (root) {
      var track = root.querySelector('[data-marquee-track]');
      var toggleBtn = root.querySelector('[data-marquee-toggle]');
      if (!track) { return; }

      if (!cfg.enabled || reduced) {
        if (toggleBtn) { toggleBtn.hidden = true; }
        return;
      }

      /* Duplicate items once for seamless looping, hiding duplicates from screen readers */
      var originals = Array.prototype.slice.call(track.children);
      if (!originals.length) { return; }
      originals.forEach(function (node) {
        var clone = node.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });

      var x = 0;
      var lastTime = performance.now();
      var hovered = false;
      var focused = false;
      var userPaused = false;
      var rafId = null;

      function step(now) {
        var dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        if (!hovered && !focused && !userPaused) {
          var halfWidth = track.scrollWidth / 2;
          if (halfWidth > 0) {
            x -= cfg.marqueeSpeedPxPerSec * dt;
            if (Math.abs(x) >= halfWidth) {
              x += halfWidth;
            }
            track.style.transform = 'translate3d(' + x.toFixed(1) + 'px, 0, 0)';
          }
        }
        rafId = global.requestAnimationFrame(step);
      }

      function onEnter() { hovered = true; }
      function onLeave() { hovered = false; }
      function onFocusIn() { focused = true; }
      function onFocusOut() {
        if (!root.contains(document.activeElement)) { focused = false; }
      }
      function onToggle() {
        userPaused = !userPaused;
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-pressed', String(userPaused));
          toggleBtn.textContent = userPaused ? 'Play' : 'Pause';
        }
      }

      root.addEventListener('mouseenter', onEnter);
      root.addEventListener('mouseleave', onLeave);
      root.addEventListener('focusin', onFocusIn);
      root.addEventListener('focusout', onFocusOut);
      if (toggleBtn) {
        toggleBtn.hidden = false;
        toggleBtn.addEventListener('click', onToggle);
      }

      rafId = global.requestAnimationFrame(step);

      cleanups.push(function () {
        if (rafId) { global.cancelAnimationFrame(rafId); }
        root.removeEventListener('mouseenter', onEnter);
        root.removeEventListener('mouseleave', onLeave);
        root.removeEventListener('focusin', onFocusIn);
        root.removeEventListener('focusout', onFocusOut);
        if (toggleBtn) { toggleBtn.removeEventListener('click', onToggle); }
      });
    });

    SiteAnim.registerCleanup(function () {
      cleanups.forEach(function (off) { off(); });
    });
  };
})(window);
