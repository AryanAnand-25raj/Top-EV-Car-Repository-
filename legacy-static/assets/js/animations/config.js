/**
 * Animation Configuration & Lifecycle Registry
 * Purpose: Centralizes timings, easing, reduced-motion checks, and per-module toggles.
 * How to turn off any animation: set its `enabled` flag to `false` below, or remove
 * the corresponding `data-*` hook from the HTML.
 */
(function (global) {
  'use strict';

  var prefersReducedMotion = Boolean(
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  var cleanups = [];

  var SiteAnim = {
    config: {
      durations: {
        fast: 180,
        ui: 260,
        reveal: 650,
        counter: 900,
        preloaderMax: 1200,
        transition: 220
      },
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      modules: {
        theme: { enabled: true },
        reveal: { enabled: true, threshold: 0.12, staggerMs: 90 },
        parallax: { enabled: true, defaultSpeed: 0.15 },
        navbar: { enabled: true, hideThreshold: 120 },
        typewriter: { enabled: true, typeSpeed: 48, eraseSpeed: 28, pauseMs: 1800 },
        counter: { enabled: true, duration: 900 },
        carousel: { enabled: true, autoplayMs: 5000 },
        hover: { enabled: true, tiltMaxDeg: 6, magneticPx: 8, cursorFollower: true },
        transitions: { enabled: true },
        loader: { enabled: true, maxDurationMs: 1200 },
        ui: { enabled: true },
        scrollEffects: {
          enabled: true,
          progressBar: true,
          horizontalScroll: true,
          lenis: { enabled: false, cdnUrl: 'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js' }
        },
        heroCanvas: { enabled: true, particleCount: 28 },
        svgAnim: {
          enabled: true,
          lottieCdnUrl: 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js'
        },
        textEffects: { enabled: true, marqueeSpeedPxPerSec: 42 }
      }
    },

    isReducedMotion: function () {
      return prefersReducedMotion ||
        Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    },

    isFinePointer: function () {
      return Boolean(global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches);
    },

    isLowPowerDevice: function () {
      var saveData = navigator.connection && navigator.connection.saveData;
      var lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
      return Boolean(saveData || lowCores);
    },

    registerCleanup: function (fn) {
      if (typeof fn === 'function') {
        cleanups.push(fn);
      }
    },

    destroyAll: function () {
      while (cleanups.length) {
        var fn = cleanups.pop();
        try { fn(); } catch (e) { /* ignore cleanup error */ }
      }
    },

    registry: {}
  };

  global.SiteAnim = SiteAnim;
})(window);
