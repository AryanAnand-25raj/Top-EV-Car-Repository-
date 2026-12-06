/**
 * Desktop Hover Micro-Interactions
 * Purpose: Card tilt ([data-tilt]), magnetic primary buttons ([data-magnetic]),
 *          and subtle custom cursor follower ([data-cursor-follower]).
 * Safety: Strictly limited to devices with hover & fine pointer; never hides native cursor.
 * How to turn off: set `config.modules.hover.enabled = false` or remove attributes.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.hover = function initHover() {
    var cfg = SiteAnim.config.modules.hover;
    if (!cfg.enabled || SiteAnim.isReducedMotion() || !SiteAnim.isFinePointer()) {
      return;
    }

    var tiltCards = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));
    var magButtons = Array.prototype.slice.call(document.querySelectorAll('[data-magnetic]'));
    var listeners = [];

    function on(el, type, fn, opts) {
      el.addEventListener(type, fn, opts);
      listeners.push(function () { el.removeEventListener(type, fn, opts); });
    }

    tiltCards.forEach(function (card) {
      var max = parseFloat(card.getAttribute('data-tilt')) || cfg.tiltMaxDeg;
      on(card, 'pointermove', function (e) {
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) { return; }
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        var rx = (-py * max * 2).toFixed(2);
        var ry = (px * max * 2).toFixed(2);
        card.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      });
      on(card, 'pointerleave', function () {
        card.style.transform = '';
      });
    });

    magButtons.forEach(function (btn) {
      var strength = parseFloat(btn.getAttribute('data-magnetic')) || cfg.magneticPx;
      on(btn, 'pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        if (!r.width || !r.height) { return; }
        var dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * strength;
        var dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * strength;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      on(btn, 'pointerleave', function () {
        btn.style.transform = '';
      });
    });

    /* Subtle non-intrusive cursor ring follower */
    var follower = null;
    var rafId = null;
    if (cfg.cursorFollower && document.body.hasAttribute('data-cursor-follower')) {
      follower = document.createElement('div');
      follower.className = 'cursor-follower';
      follower.setAttribute('aria-hidden', 'true');
      document.body.appendChild(follower);

      var tx = -100, ty = -100, cx = -100, cy = -100, scale = 1, active = false;

      on(document, 'pointermove', function (e) {
        tx = e.clientX;
        ty = e.clientY;
        if (!active) {
          active = true;
          cx = tx;
          cy = ty;
          follower.classList.add('is-active');
        }
        var interactive = e.target && e.target.closest && e.target.closest('a, button, input, textarea');
        scale = interactive ? 1.35 : 1;
      }, { passive: true });

      on(document, 'pointerleave', function () {
        active = false;
        follower.classList.remove('is-active');
      });

      var tick = function () {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        follower.style.transform = 'translate3d(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px, 0) scale(' + scale + ')';
        rafId = global.requestAnimationFrame(tick);
      };
      rafId = global.requestAnimationFrame(tick);
    }

    SiteAnim.registerCleanup(function () {
      listeners.forEach(function (off) { off(); });
      if (rafId) { global.cancelAnimationFrame(rafId); }
      if (follower) { follower.remove(); }
    });
  };
})(window);
