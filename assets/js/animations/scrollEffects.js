/**
 * Scroll-Linked Effects
 * Purpose: Top reading-progress bar, horizontal-scroll strip ([data-horizontal-scroll]),
 *          extra scroll-spy link highlighting ([data-scroll-spy]), and optional lazy Lenis scroll.
 * How to turn off: set `config.modules.scrollEffects.enabled = false` or sub-flags in config.js.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.scrollEffects = function initScrollEffects() {
    var cfg = SiteAnim.config.modules.scrollEffects;
    if (!cfg.enabled) { return; }

    var reduced = SiteAnim.isReducedMotion();
    var cleanups = [];

    /* 1. Top reading-progress bar */
    var bar = null;
    if (cfg.progressBar && !reduced) {
      bar = document.getElementById('scroll-progress');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);
      }
    }

    /* 2. Horizontal-scroll strip driven gently by vertical scroll on desktop */
    var hSections = reduced || !cfg.horizontalScroll
      ? []
      : Array.prototype.slice.call(document.querySelectorAll('[data-horizontal-scroll]'));
    hSections.forEach(function (sec) { sec.classList.add('is-enhanced'); });

    /* 3. Scroll-spy for any [data-scroll-spy] nav links (e.g. drawer links) */
    var spyLinks = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-spy] a[href*="#"]'));
    var spySections = [];
    spyLinks.forEach(function (a) {
      if (!a.hash) { return; }
      var target = document.getElementById(a.hash.slice(1));
      if (target && spySections.indexOf(target) === -1) {
        spySections.push(target);
      }
    });

    var ticking = false;
    function update() {
      ticking = false;
      var y = global.scrollY || 0;
      var vh = global.innerHeight || 800;

      if (bar) {
        var max = document.documentElement.scrollHeight - vh;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      }

      if (hSections.length && global.innerWidth >= 896) {
        hSections.forEach(function (sec) {
          var track = sec.querySelector('[data-horizontal-track]');
          if (!track) { return; }
          var overflow = Math.max(0, track.scrollWidth - sec.clientWidth);
          if (!overflow) {
            track.style.transform = '';
            return;
          }
          var rect = sec.getBoundingClientRect();
          var progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
          var tx = -(overflow * progress);
          track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px, 0, 0)';
        });
      } else {
        hSections.forEach(function (sec) {
          var track = sec.querySelector('[data-horizontal-track]');
          if (track) { track.style.transform = ''; }
        });
      }

      if (spySections.length) {
        var probe = vh * 0.35;
        var activeId = spySections[0].id;
        spySections.forEach(function (sec) {
          if (sec.getBoundingClientRect().top <= probe) { activeId = sec.id; }
        });
        spyLinks.forEach(function (a) {
          if (a.hash === '#' + activeId) {
            a.setAttribute('aria-current', 'true');
          } else {
            a.removeAttribute('aria-current');
          }
        });
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        global.requestAnimationFrame(update);
      }
    }

    global.addEventListener('scroll', onScroll, { passive: true });
    global.addEventListener('resize', onScroll, { passive: true });
    update();
    cleanups.push(function () {
      global.removeEventListener('scroll', onScroll);
      global.removeEventListener('resize', onScroll);
    });

    /* 4. Optional lazy-loaded Lenis smooth scroll (off by default in config.js) */
    var lenisInstance = null;
    var lenisRaf = null;
    if (cfg.lenis && cfg.lenis.enabled && !reduced) {
      var script = document.createElement('script');
      script.src = cfg.lenis.cdnUrl;
      script.async = true;
      script.onload = function () {
        if (!global.Lenis) { return; }
        lenisInstance = new global.Lenis({ duration: 1.05 });
        var loop = function (time) {
          if (lenisInstance) {
            lenisInstance.raf(time);
            lenisRaf = global.requestAnimationFrame(loop);
          }
        };
        lenisRaf = global.requestAnimationFrame(loop);
      };
      document.head.appendChild(script);
    }

    SiteAnim.registerCleanup(function () {
      cleanups.forEach(function (off) { off(); });
      if (lenisRaf) { global.cancelAnimationFrame(lenisRaf); }
      if (lenisInstance && lenisInstance.destroy) { lenisInstance.destroy(); }
    });
  };
})(window);
