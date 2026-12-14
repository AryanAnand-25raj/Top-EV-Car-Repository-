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

    /* 0. Section progression: give each content chapter a quiet entrance and
       an active state as it reaches the reading zone.  This is intentionally
       one-shot for the entrance, while the active class may move as the user
       scrolls between sections. */
    var sections = Array.prototype.slice.call(document.querySelectorAll('main > .section'));
    var sectionObserver = null;
    if (sections.length && !reduced && 'IntersectionObserver' in global) {
      sections.forEach(function (section) { section.classList.add('scroll-section'); });
      sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view', 'has-entered');
          } else {
            entry.target.classList.remove('is-in-view');
          }
        });
      }, { rootMargin: '-12% 0px -46% 0px', threshold: 0.01 });
      sections.forEach(function (section) { sectionObserver.observe(section); });
    }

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
    var hMeta = hSections.map(function (sec) {
      sec.classList.add('is-enhanced');
      return { sec: sec, track: sec.querySelector('[data-horizontal-track]'), overflow: 0 };
    });

    /* 3. Scroll-spy for any [data-scroll-spy] nav links targeting sections on this page */
    var spyLinks = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-spy] a[href*="#"]'));
    var spySections = [];
    spyLinks.forEach(function (a) {
      var hrefAttr = a.getAttribute('href') || '';
      var samePage = hrefAttr.charAt(0) === '#' || a.pathname === global.location.pathname;
      if (!a.hash || !samePage) { return; }
      var target = document.getElementById(a.hash.slice(1));
      if (target && spySections.indexOf(target) === -1) {
        spySections.push(target);
      }
    });

    var maxScroll = 0;
    function measure() {
      var vh = global.innerHeight || 800;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      hMeta.forEach(function (item) {
        item.overflow = item.track ? Math.max(0, item.track.scrollWidth - item.sec.clientWidth) : 0;
      });
    }

    var ticking = false;
    function update() {
      ticking = false;
      var y = global.scrollY || 0;
      var vh = global.innerHeight || 800;

      if (bar) {
        bar.style.transform = 'scaleX(' + (maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0) + ')';
      }

      if (hMeta.length) {
        if (global.innerWidth >= 896) {
          var rects = hMeta.map(function (item) {
            return item.track && item.overflow > 0 ? item.sec.getBoundingClientRect() : null;
          });
          hMeta.forEach(function (item, idx) {
            if (!item.track) { return; }
            var rect = rects[idx];
            if (!rect) {
              item.track.style.transform = '';
              return;
            }
            if (rect.bottom < 0 || rect.top > vh) { return; }
            var progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
            var tx = -(item.overflow * progress);
            item.track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px, 0, 0)';
          });
        } else {
          hMeta.forEach(function (item) {
            if (item.track) { item.track.style.transform = ''; }
          });
        }
      }

      if (spySections.length) {
        var probe = vh * 0.35;
        var activeId = spySections[0].id;
        spySections.forEach(function (sec) {
          if (sec.getBoundingClientRect().top <= probe) { activeId = sec.id; }
        });
        spyLinks.forEach(function (a) {
          var hrefAttr = a.getAttribute('href') || '';
          var samePage = hrefAttr.charAt(0) === '#' || a.pathname === global.location.pathname;
          if (samePage && a.hash === '#' + activeId) {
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

    function onResize() {
      measure();
      onScroll();
    }

    measure();
    global.addEventListener('scroll', onScroll, { passive: true });
    global.addEventListener('resize', onResize, { passive: true });
    global.addEventListener('load', onResize, { once: true });
    update();
    cleanups.push(function () {
      global.removeEventListener('scroll', onScroll);
      global.removeEventListener('resize', onResize);
      global.removeEventListener('load', onResize);
      if (sectionObserver) { sectionObserver.disconnect(); }
      sections.forEach(function (section) {
        section.classList.remove('scroll-section', 'is-in-view', 'has-entered');
      });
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
