/**
 * Menu Drawer, Modal Focus Trap & FAQ Accordion
 * Purpose: Powers hamburger-to-X drawer ([data-menu-toggle]/[data-drawer]),
 *          accessible modal ([data-modal]/[data-modal-open]), and FAQ accordions ([data-accordion]).
 * How to turn off: set `config.modules.ui.enabled = false` or remove the data attributes.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function trapFocus(container, e) {
    if (e.key !== 'Tab') { return; }
    var items = Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE)).filter(function (el) {
      return el.offsetParent !== null;
    });
    if (!items.length) { return; }
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  SiteAnim.registry.ui = function initUi() {
    var cfg = SiteAnim.config.modules.ui;
    if (!cfg.enabled) { return; }

    var cleanups = [];
    function on(el, type, fn) {
      el.addEventListener(type, fn);
      cleanups.push(function () { el.removeEventListener(type, fn); });
    }

    /* ---------- 1. Hamburger & Slide-in Mobile Drawer ---------- */
    var menuToggle = document.querySelector('[data-menu-toggle]');
    var drawer = document.querySelector('[data-drawer]');
    var drawerBackdrop = document.querySelector('[data-drawer-backdrop]');
    var drawerClose = document.querySelector('[data-drawer-close]');

    if (menuToggle && drawer) {
      var drawerOpen = false;
      var opener = null;

      var setDrawer = function (open) {
        drawerOpen = open;
        menuToggle.setAttribute('aria-expanded', String(open));
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        if (drawerBackdrop) { drawerBackdrop.classList.toggle('is-open', open); }
        if (open) {
          opener = document.activeElement;
          var firstLink = drawer.querySelector(FOCUSABLE);
          if (firstLink) { firstLink.focus(); }
        } else if (opener && opener.focus) {
          opener.focus();
        }
      };

      on(menuToggle, 'click', function () { setDrawer(!drawerOpen); });
      if (drawerClose) { on(drawerClose, 'click', function () { setDrawer(false); }); }
      if (drawerBackdrop) { on(drawerBackdrop, 'click', function () { setDrawer(false); }); }
      drawer.querySelectorAll('a').forEach(function (a) {
        on(a, 'click', function () { setDrawer(false); });
      });
      on(document, 'keydown', function (e) {
        if (!drawerOpen) { return; }
        if (e.key === 'Escape') { setDrawer(false); return; }
        trapFocus(drawer, e);
      });
    }

    /* ---------- 2. Modal with Backdrop Fade & Focus Trap ---------- */
    document.querySelectorAll('[data-modal]').forEach(function (backdrop) {
      var modalId = backdrop.getAttribute('data-modal');
      var dialog = backdrop.querySelector('[data-modal-dialog]') || backdrop;
      var triggers = document.querySelectorAll('[data-modal-open="' + modalId + '"]');
      var closers = backdrop.querySelectorAll('[data-modal-close]');
      var isOpen = false;
      var lastFocus = null;

      var setModal = function (open) {
        isOpen = open;
        backdrop.classList.toggle('is-open', open);
        backdrop.setAttribute('aria-hidden', String(!open));
        if (open) {
          lastFocus = document.activeElement;
          var target = dialog.querySelector(FOCUSABLE);
          if (target) { target.focus(); }
        } else if (lastFocus && lastFocus.focus) {
          lastFocus.focus();
        }
      };

      triggers.forEach(function (btn) {
        on(btn, 'click', function () { setModal(true); });
      });
      closers.forEach(function (btn) {
        on(btn, 'click', function () { setModal(false); });
      });
      on(backdrop, 'click', function (e) {
        if (e.target === backdrop) { setModal(false); }
      });
      on(document, 'keydown', function (e) {
        if (!isOpen) { return; }
        if (e.key === 'Escape') { setModal(false); return; }
        trapFocus(dialog, e);
      });
    });

    /* ---------- 3. FAQ Accordion ---------- */
    document.querySelectorAll('[data-accordion]').forEach(function (acc) {
      var triggers = Array.prototype.slice.call(acc.querySelectorAll('[data-accordion-trigger]'));
      triggers.forEach(function (btn) {
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : btn.nextElementSibling;
        if (!panel) { return; }

        on(btn, 'click', function () {
          var expanded = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!expanded));
          panel.hidden = expanded;
          if (!expanded && !SiteAnim.isReducedMotion()) {
            panel.classList.remove('is-entering');
            global.requestAnimationFrame(function () {
              panel.classList.add('is-entering');
            });
          }
        });
      });
    });

    SiteAnim.registerCleanup(function () {
      cleanups.forEach(function (off) { off(); });
    });
  };
})(window);
