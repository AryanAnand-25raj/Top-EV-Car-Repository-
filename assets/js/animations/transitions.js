/**
 * Page / Route Transitions
 * Purpose: Short opacity fade between internal pages, deferring to View Transitions API
 *          where supported and falling back to a clean fade on internal links.
 * How to turn off: set `config.modules.transitions.enabled = false` in config.js.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.transitions = function initTransitions() {
    var cfg = SiteAnim.config.modules.transitions;
    if (!cfg.enabled || SiteAnim.isReducedMotion()) { return; }

    /* When native cross-document View Transitions (@view-transition) are supported,
       the browser handles the fade cleanly without intercepting navigation. */
    var supportsCrossDocVT = 'onpagereveal' in global;
    if (supportsCrossDocVT) { return; }

    var timer = null;

    function onClick(e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link || link.id === 'enter-site') { return; }
      if (link.target === '_blank' || link.hasAttribute('download')) { return; }

      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) {
        return;
      }

      var url;
      try {
        url = new URL(link.href, global.location.href);
      } catch (err) {
        return;
      }
      if (url.protocol === 'file:') {
        if (global.location.protocol !== 'file:') { return; }
      } else if (url.origin !== global.location.origin) {
        return;
      }
      if (url.pathname === global.location.pathname && url.hash) { return; }

      e.preventDefault();
      document.body.classList.add('page-is-leaving');
      timer = global.setTimeout(function () {
        global.location.href = url.href;
      }, SiteAnim.config.durations.transition);
    }

    function onPageShow() {
      document.body.classList.remove('page-is-leaving');
    }

    document.addEventListener('click', onClick);
    global.addEventListener('pageshow', onPageShow);

    SiteAnim.registerCleanup(function () {
      document.removeEventListener('click', onClick);
      global.removeEventListener('pageshow', onPageShow);
      global.clearTimeout(timer);
    });
  };
})(window);
