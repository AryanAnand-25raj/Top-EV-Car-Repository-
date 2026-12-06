/**
 * Sticky / Shrinking / Auto-Hiding Navbar
 * Purpose: Adds compact blur/shadow on scroll, hides [data-navbar] on scroll down, shows on scroll up.
 * How to turn off: set `config.modules.navbar.enabled = false` or remove `data-navbar`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.navbar = function initNavbar() {
    var cfg = SiteAnim.config.modules.navbar;
    var header = document.querySelector('[data-navbar]') || document.getElementById('island');
    if (!cfg.enabled || !header) { return; }

    var lastY = global.scrollY || 0;
    var ticking = false;
    var reduced = SiteAnim.isReducedMotion();

    function update() {
      ticking = false;
      var y = global.scrollY || 0;
      header.classList.toggle('is-scrolled', y > 8);

      if (reduced) {
        header.classList.remove('is-hidden');
        lastY = y;
        return;
      }

      /* Keep navbar visible if a link/button inside it currently has keyboard focus */
      if (header.contains(document.activeElement)) {
        header.classList.remove('is-hidden');
        lastY = y;
        return;
      }

      var delta = y - lastY;
      if (y > cfg.hideThreshold && delta > 6) {
        header.classList.add('is-hidden');
      } else if (delta < -6 || y <= cfg.hideThreshold) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        global.requestAnimationFrame(update);
      }
    }

    function onFocusIn() {
      header.classList.remove('is-hidden');
    }

    global.addEventListener('scroll', onScroll, { passive: true });
    header.addEventListener('focusin', onFocusIn);
    update();

    SiteAnim.registerCleanup(function () {
      global.removeEventListener('scroll', onScroll);
      header.removeEventListener('focusin', onFocusIn);
    });
  };
})(window);
