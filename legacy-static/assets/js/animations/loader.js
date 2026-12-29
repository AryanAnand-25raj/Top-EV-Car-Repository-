/**
 * Preloader & Skeleton Placeholders
 * Purpose: Shows a brief branded loader (<= 1.2s, dismissed immediately on load)
 *          and manages [data-skeleton] image placeholders until media finishes loading.
 * How to turn off: set `config.modules.loader.enabled = false` or remove `data-skeleton`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.loader = function initLoader() {
    var cfg = SiteAnim.config.modules.loader;
    var preloader = document.querySelector('[data-preloader]');
    var maxTimer = null;
    var removeTimer = null;

    function dismissPreloader() {
      if (!preloader || preloader.classList.contains('is-done')) { return; }
      preloader.classList.add('is-done');
      removeTimer = global.setTimeout(function () {
        if (preloader && preloader.parentNode) {
          preloader.parentNode.removeChild(preloader);
        }
      }, SiteAnim.config.durations.ui + 40);
    }

    if (preloader) {
      if (!cfg.enabled || SiteAnim.isReducedMotion() || document.readyState !== 'loading') {
        global.requestAnimationFrame(dismissPreloader);
      } else {
        document.addEventListener('DOMContentLoaded', dismissPreloader, { once: true });
        maxTimer = global.setTimeout(dismissPreloader, Math.min(cfg.maxDurationMs, 350));
      }
    }

    /* Skeleton placeholders for lazy images or async containers */
    var skeletons = Array.prototype.slice.call(document.querySelectorAll('[data-skeleton]'));
    skeletons.forEach(function (wrap) {
      if (!cfg.enabled) {
        wrap.classList.remove('is-skeleton');
        return;
      }
      var img = wrap.querySelector('img');
      if (!img) { return; }
      if (img.complete) {
        wrap.classList.remove('is-skeleton');
      } else {
        wrap.classList.add('is-skeleton');
        var clear = function () { wrap.classList.remove('is-skeleton'); };
        img.addEventListener('load', clear, { once: true });
        img.addEventListener('error', clear, { once: true });
      }
    });

    SiteAnim.registerCleanup(function () {
      document.removeEventListener('DOMContentLoaded', dismissPreloader);
      global.clearTimeout(maxTimer);
      global.clearTimeout(removeTimer);
    });
  };
})(window);
