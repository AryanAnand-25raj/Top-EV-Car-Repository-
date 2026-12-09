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
      var halfWidth = track.scrollWidth / 2;
      var lastTime = performance.now();
      var hovered = false;
      var focused = false;
      var userPaused = false;
      var inView = true;
      var rafId = null;

      function measure() {
        halfWidth = track.scrollWidth / 2;
      }

      function step(now) {
        if (hovered || focused || userPaused || !inView || document.hidden) {
          rafId = null;
          return;
        }
        var dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        if (halfWidth > 0) {
          x -= cfg.marqueeSpeedPxPerSec * dt;
          if (Math.abs(x) >= halfWidth) {
            x += halfWidth;
          }
          track.style.transform = 'translate3d(' + x.toFixed(1) + 'px, 0, 0)';
        }
        rafId = global.requestAnimationFrame(step);
      }

      function startLoop() {
        if (!rafId && !hovered && !focused && !userPaused && inView && !document.hidden) {
          lastTime = performance.now();
          rafId = global.requestAnimationFrame(step);
        }
      }

      function stopLoop() {
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      function onEnter() { hovered = true; stopLoop(); }
      function onLeave() { hovered = false; startLoop(); }
      function onFocusIn() { focused = true; stopLoop(); }
      function onFocusOut() {
        if (!root.contains(document.activeElement)) { focused = false; startLoop(); }
      }
      function onToggle() {
        userPaused = !userPaused;
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-pressed', String(userPaused));
          toggleBtn.textContent = userPaused ? 'Play' : 'Pause';
        }
        if (userPaused) { stopLoop(); } else { startLoop(); }
      }
      function onVisibility() {
        if (document.hidden) { stopLoop(); } else { startLoop(); }
      }

      var io = null;
      if ('IntersectionObserver' in global) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
            if (inView) { startLoop(); } else { stopLoop(); }
          });
        }, { threshold: 0.05 });
        io.observe(root);
      }

      var ro = null;
      if ('ResizeObserver' in global) {
        ro = new ResizeObserver(measure);
        ro.observe(track);
      } else {
        global.addEventListener('resize', measure, { passive: true });
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(measure);
      }

      root.addEventListener('mouseenter', onEnter);
      root.addEventListener('mouseleave', onLeave);
      root.addEventListener('focusin', onFocusIn);
      root.addEventListener('focusout', onFocusOut);
      document.addEventListener('visibilitychange', onVisibility);
      if (toggleBtn) {
        toggleBtn.hidden = false;
        toggleBtn.addEventListener('click', onToggle);
      }

      startLoop();

      cleanups.push(function () {
        stopLoop();
        if (io) { io.disconnect(); }
        if (ro) { ro.disconnect(); } else { global.removeEventListener('resize', measure); }
        root.removeEventListener('mouseenter', onEnter);
        root.removeEventListener('mouseleave', onLeave);
        root.removeEventListener('focusin', onFocusIn);
        root.removeEventListener('focusout', onFocusOut);
        document.removeEventListener('visibilitychange', onVisibility);
        if (toggleBtn) { toggleBtn.removeEventListener('click', onToggle); }
      });
    });

    SiteAnim.registerCleanup(function () {
      cleanups.forEach(function (off) { off(); });
    });
  };
})(window);
