/**
 * Theme Toggle (Dark / Light)
 * Purpose: Smoothly switches light/dark themes, saves in localStorage, respects OS setting.
 * How to turn off: set `config.modules.theme.enabled = false` in config.js.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.theme = function initTheme() {
    var cfg = SiteAnim.config.modules.theme;
    if (!cfg.enabled) { return; }

    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    var dark = root.getAttribute('data-theme') === 'dark';
    var timer = null;

    function apply(animate) {
      if (animate && !SiteAnim.isReducedMotion()) {
        root.classList.add('theme-transition');
        global.clearTimeout(timer);
        timer = global.setTimeout(function () {
          root.classList.remove('theme-transition');
        }, SiteAnim.config.durations.ui + 90);
      }
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
      if (btn) {
        btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('aria-pressed', String(dark));
      }
    }

    function onToggle() {
      dark = !dark;
      apply(true);
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
      } catch (e) { /* storage unavailable */ }
    }

    apply(false);
    if (btn) {
      btn.addEventListener('click', onToggle);
    }

    var mq = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
    function onSchemeChange(e) {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (err) { /* ignore */ }
      if (!saved) {
        dark = e.matches;
        apply(true);
      }
    }
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', onSchemeChange);
    }

    SiteAnim.registerCleanup(function () {
      if (btn) { btn.removeEventListener('click', onToggle); }
      if (mq && mq.removeEventListener) { mq.removeEventListener('change', onSchemeChange); }
      global.clearTimeout(timer);
    });
  };
})(window);
