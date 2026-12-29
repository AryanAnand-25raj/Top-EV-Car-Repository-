/**
 * Scroll-Reveal (IntersectionObserver)
 * Purpose: Fades and slides [data-reveal] / .reveal elements up once with staggered delays.
 * How to turn off: set `config.modules.reveal.enabled = false` or remove `data-reveal`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.reveal = function initReveal() {
    var cfg = SiteAnim.config.modules.reveal;
    var items = Array.prototype.slice.call(
      document.querySelectorAll('[data-reveal], .reveal')
    );
    if (!items.length) { return; }

    function showAll() {
      items.forEach(function (el) { el.classList.add('is-visible'); });
    }

    if (!cfg.enabled || SiteAnim.isReducedMotion() || !('IntersectionObserver' in global)) {
      showAll();
      return;
    }

    /* Apply stagger delays inside [data-reveal-stagger] or .card-grid containers */
    document.querySelectorAll('[data-reveal-stagger], .card-grid').forEach(function (group) {
      var step = parseInt(group.getAttribute('data-reveal-stagger'), 10) || cfg.staggerMs;
      var children = group.querySelectorAll('[data-reveal], .reveal');
      children.forEach(function (el, idx) {
        var customDelay = el.getAttribute('data-reveal-delay');
        el.style.setProperty('--stagger', (customDelay !== null ? customDelay : idx * step) + 'ms');
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: cfg.threshold, rootMargin: '0px 0px -24px 0px' });

    items.forEach(function (el) { io.observe(el); });

    SiteAnim.registerCleanup(function () {
      io.disconnect();
    });
  };
})(window);
