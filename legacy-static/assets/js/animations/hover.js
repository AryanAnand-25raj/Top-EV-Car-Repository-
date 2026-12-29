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
      var tiltRaf = null;
      var lastX = 0, lastY = 0;
      on(card, 'pointermove', function (e) {
        lastX = e.clientX;
        lastY = e.clientY;
        if (tiltRaf) { return; }
        tiltRaf = global.requestAnimationFrame(function () {
          tiltRaf = null;
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) { return; }
          var px = (lastX - r.left) / r.width - 0.5;
          var py = (lastY - r.top) / r.height - 0.5;
          var rx = (-py * max * 2).toFixed(2);
          var ry = (px * max * 2).toFixed(2);
          card.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
        });
      }, { passive: true });
      on(card, 'pointerleave', function () {
        if (tiltRaf) { global.cancelAnimationFrame(tiltRaf); tiltRaf = null; }
        card.style.transform = '';
      });
    });

    magButtons.forEach(function (btn) {
      var strength = parseFloat(btn.getAttribute('data-magnetic')) || cfg.magneticPx;
      var magRaf = null;
      var lastX = 0, lastY = 0;
      on(btn, 'pointermove', function (e) {
        lastX = e.clientX;
        lastY = e.clientY;
        if (magRaf) { return; }
        magRaf = global.requestAnimationFrame(function () {
          magRaf = null;
          var r = btn.getBoundingClientRect();
          if (!r.width || !r.height) { return; }
          var dx = ((lastX - (r.left + r.width / 2)) / (r.width / 2)) * strength;
          var dy = ((lastY - (r.top + r.height / 2)) / (r.height / 2)) * strength;
          btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
        });
      }, { passive: true });
      on(btn, 'pointerleave', function () {
        if (magRaf) { global.cancelAnimationFrame(magRaf); magRaf = null; }
        btn.style.transform = '';
      });
    });

    /* Subtle non-intrusive cursor ring follower (runs rAF only while moving/settling) */
    var follower = null;
    var rafId = null;
    if (cfg.cursorFollower && document.body.hasAttribute('data-cursor-follower')) {
      follower = document.createElement('div');
      follower.className = 'cursor-follower';
      follower.setAttribute('aria-hidden', 'true');
      document.body.appendChild(follower);

      var tx = -100, ty = -100, cx = -100, cy = -100, scale = 1, currentScale = 1, active = false;

      var tick = function () {
        if (!active || document.hidden) {
          rafId = null;
          return;
        }
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        currentScale += (scale - currentScale) * 0.22;
        follower.style.transform = 'translate3d(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px, 0) scale(' + currentScale.toFixed(2) + ')';
        if (Math.abs(tx - cx) > 0.15 || Math.abs(ty - cy) > 0.15 || Math.abs(scale - currentScale) > 0.01) {
          rafId = global.requestAnimationFrame(tick);
        } else {
          cx = tx;
          cy = ty;
          currentScale = scale;
          follower.style.transform = 'translate3d(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px, 0) scale(' + currentScale.toFixed(2) + ')';
          rafId = null;
        }
      };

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
        if (!rafId && !document.hidden) {
          rafId = global.requestAnimationFrame(tick);
        }
      }, { passive: true });

      on(document, 'pointerleave', function () {
        active = false;
        follower.classList.remove('is-active');
        if (rafId) { global.cancelAnimationFrame(rafId); rafId = null; }
      });

      on(document, 'visibilitychange', function () {
        if (document.hidden && rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    }

    SiteAnim.registerCleanup(function () {
      listeners.forEach(function (off) { off(); });
      if (rafId) { global.cancelAnimationFrame(rafId); }
      if (follower) { follower.remove(); }
    });
  };
})(window);
