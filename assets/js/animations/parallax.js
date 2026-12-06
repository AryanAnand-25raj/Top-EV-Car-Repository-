/**
 * Subtle Parallax
 * Purpose: Applies gentle 10-20% depth translation to [data-parallax] layers on scroll.
 * How to turn off: set `config.modules.parallax.enabled = false` or remove `data-parallax`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.parallax = function initParallax() {
    var cfg = SiteAnim.config.modules.parallax;
    if (!cfg.enabled || SiteAnim.isReducedMotion()) { return; }

    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    if (!nodes.length) { return; }

    var ticking = false;

    function update() {
      ticking = false;
      var vh = global.innerHeight || 800;
      nodes.forEach(function (el) {
        var raw = parseFloat(el.getAttribute('data-parallax'));
        var speed = isNaN(raw) ? cfg.defaultSpeed : Math.max(-0.2, Math.min(0.2, raw));
        var parent = el.parentElement || el;
        var rect = parent.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) { return; }
        var centerOffset = (rect.top + rect.height / 2) - (vh / 2);
        var y = Math.round(centerOffset * speed * 10) / 10;
        el.style.transform = 'translate3d(0, ' + y + 'px, 0)';
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        global.requestAnimationFrame(update);
      }
    }

    global.addEventListener('scroll', onScroll, { passive: true });
    update();

    SiteAnim.registerCleanup(function () {
      global.removeEventListener('scroll', onScroll);
      nodes.forEach(function (el) { el.style.transform = ''; });
    });
  };
})(window);
