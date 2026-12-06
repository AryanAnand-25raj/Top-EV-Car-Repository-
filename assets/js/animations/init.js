/**
 * Animation Initializer
 * Purpose: Runs every registered animation module once the DOM is ready.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  var ORDER = [
    'theme',
    'loader',
    'navbar',
    'reveal',
    'parallax',
    'typewriter',
    'counter',
    'carousel',
    'hover',
    'transitions',
    'ui',
    'scrollEffects',
    'heroCanvas',
    'svgAnim',
    'textEffects'
  ];

  function boot() {
    ORDER.forEach(function (name) {
      var initFn = SiteAnim.registry[name];
      if (typeof initFn === 'function') {
        try {
          initFn();
        } catch (err) {
          if (global.console && global.console.warn) {
            global.console.warn('[SiteAnim] Module "' + name + '" failed:', err);
          }
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  global.addEventListener('pagehide', function () {
    SiteAnim.destroyAll();
  });
})(window);
