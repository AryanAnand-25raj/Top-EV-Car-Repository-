/**
 * Lightweight Hero Canvas Effect
 * Purpose: Subtle floating EV-energy node network on [data-hero-canvas].
 * Safety: Pauses when off-screen or hidden, and disables itself on reduced-motion or low-power devices.
 * How to turn off: set `config.modules.heroCanvas.enabled = false` or remove `data-hero-canvas`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.heroCanvas = function initHeroCanvas() {
    var cfg = SiteAnim.config.modules.heroCanvas;
    var canvas = document.querySelector('[data-hero-canvas]');
    if (!canvas || !cfg.enabled || SiteAnim.isReducedMotion() || SiteAnim.isLowPowerDevice()) {
      if (canvas) { canvas.style.display = 'none'; }
      return;
    }

    var ctx = canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) { return; }

    var width = 0;
    var height = 0;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var inView = true;
    var rafId = null;
    var nodes = [];
    var cachedColors = { primary: '#4338CA', accent: '#0F766E' };

    function refreshColors() {
      var styles = global.getComputedStyle(document.documentElement);
      cachedColors = {
        primary: (styles.getPropertyValue('--primary') || '#4338CA').trim(),
        accent: (styles.getPropertyValue('--accent') || '#0F766E').trim()
      };
    }

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      refreshColors();
    }

    function seedNodes() {
      var count = width < 640 ? Math.min(14, cfg.particleCount) : cfg.particleCount;
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: 1.4 + Math.random() * 1.4,
          accent: i % 3 === 0
        });
      }
    }

    function draw() {
      if (!inView || document.hidden) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      var colors = cachedColors;

      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) { a.vx *= -1; }
        if (a.y < 0 || a.y > height) { a.vy *= -1; }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.accent ? colors.accent : colors.primary;
        ctx.globalAlpha = 0.35;
        ctx.fill();

        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var distSq = dx * dx + dy * dy;
          if (distSq < 14400) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = colors.primary;
            ctx.globalAlpha = (1 - Math.sqrt(distSq) / 120) * 0.14;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      rafId = global.requestAnimationFrame(draw);
    }

    function start() {
      if (!rafId && inView && !document.hidden) {
        rafId = global.requestAnimationFrame(draw);
      }
    }

    function stop() {
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();
    seedNodes();

    var io = null;
    if ('IntersectionObserver' in global) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView) { start(); } else { stop(); }
        });
      }, { threshold: 0.05 });
      io.observe(canvas);
    }

    function onResize() { resize(); }
    function onVisibility() { if (document.hidden) { stop(); } else { start(); } }

    var themeMo = null;
    if ('MutationObserver' in global) {
      themeMo = new MutationObserver(refreshColors);
      themeMo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-brand']
      });
    }

    global.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    start();

    SiteAnim.registerCleanup(function () {
      stop();
      if (io) { io.disconnect(); }
      if (themeMo) { themeMo.disconnect(); }
      global.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    });
  };
})(window);
