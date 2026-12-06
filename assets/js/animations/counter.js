/**
 * Stat Counters
 * Purpose: Animates [data-count] numbers once when visible using requestAnimationFrame & easing.
 * How to turn off: set `config.modules.counter.enabled = false` or remove `data-count`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.counter = function initCounter() {
    var cfg = SiteAnim.config.modules.counter;
    var elements = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    if (!elements.length) { return; }

    var formatter = new Intl.NumberFormat(document.documentElement.lang || 'en-IN');
    var activeRafs = [];

    function formatValue(el, value) {
      var prefix = el.getAttribute('data-count-prefix') || '';
      var suffix = el.getAttribute('data-count-suffix') || '';
      var decimals = parseInt(el.getAttribute('data-count-decimals'), 10) || 0;
      var num = decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value);
      return prefix + formatter.format(num) + suffix;
    }

    function animateEl(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) { return; }
      if (!cfg.enabled || SiteAnim.isReducedMotion()) {
        el.textContent = formatValue(el, target);
        return;
      }

      var duration = parseInt(el.getAttribute('data-count-duration'), 10) || cfg.duration;
      var start = performance.now();

      function step(now) {
        var t = Math.min((now - start) / duration, 1);
        /* cubic ease-out */
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = formatValue(el, target * eased);
        if (t < 1) {
          var id = global.requestAnimationFrame(step);
          activeRafs.push(id);
        } else {
          el.textContent = formatValue(el, target);
        }
      }

      var id = global.requestAnimationFrame(step);
      activeRafs.push(id);
    }

    if (!('IntersectionObserver' in global) || !cfg.enabled || SiteAnim.isReducedMotion()) {
      elements.forEach(animateEl);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateEl(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    elements.forEach(function (el) { io.observe(el); });

    SiteAnim.registerCleanup(function () {
      io.disconnect();
      activeRafs.forEach(function (id) { global.cancelAnimationFrame(id); });
    });
  };
})(window);
