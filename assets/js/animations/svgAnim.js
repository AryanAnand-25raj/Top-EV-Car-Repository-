/**
 * SVG Line-Drawing & Optional Lazy Lottie Hook
 * Purpose: Animates [data-svg-draw] stroke outlines once when visible, and lazy-loads
 *          lottie-web only when a [data-lottie] element specifies [data-lottie-src].
 * How to turn off: set `config.modules.svgAnim.enabled = false` or remove attributes.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.svgAnim = function initSvgAnim() {
    var cfg = SiteAnim.config.modules.svgAnim;
    if (!cfg.enabled) { return; }

    var reduced = SiteAnim.isReducedMotion();
    var drawSvgs = Array.prototype.slice.call(document.querySelectorAll('[data-svg-draw]'));
    var io = null;

    function preparePath(shape) {
      if (typeof shape.getTotalLength !== 'function') { return null; }
      var len = shape.getTotalLength();
      if (!len) { return null; }
      shape.style.strokeDasharray = String(len);
      shape.style.strokeDashoffset = String(len);
      return len;
    }

    function revealSvg(svg) {
      svg.querySelectorAll('path, circle, rect, polyline, line').forEach(function (shape) {
        shape.style.strokeDashoffset = '0';
      });
    }

    if (drawSvgs.length && !reduced) {
      drawSvgs.forEach(function (svg) {
        svg.querySelectorAll('path, circle, rect, polyline, line').forEach(preparePath);
      });

      if ('IntersectionObserver' in global) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              global.requestAnimationFrame(function () { revealSvg(entry.target); });
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.25 });
        drawSvgs.forEach(function (svg) { io.observe(svg); });
      } else {
        drawSvgs.forEach(revealSvg);
      }
    }

    /* Optional Lottie loader: loads lottie-web only if a valid data-lottie-src is provided */
    var lottieNodes = Array.prototype.slice.call(document.querySelectorAll('[data-lottie][data-lottie-src]')).filter(function (el) {
      return (el.getAttribute('data-lottie-src') || '').trim() !== '';
    });
    var lottieInstances = [];

    if (lottieNodes.length && !reduced) {
      var mountLottie = function () {
        if (!global.lottie) { return; }
        lottieNodes.forEach(function (el) {
          var src = el.getAttribute('data-lottie-src');
          el.classList.add('is-ready');
          var anim = global.lottie.loadAnimation({
            container: el,
            renderer: 'svg',
            loop: el.getAttribute('data-lottie-loop') !== 'false',
            autoplay: true,
            path: src
          });
          lottieInstances.push(anim);
        });
      };

      if (global.lottie) {
        mountLottie();
      } else {
        var s = document.createElement('script');
        s.src = cfg.lottieCdnUrl;
        s.async = true;
        s.onload = mountLottie;
        document.head.appendChild(s);
      }
    }

    SiteAnim.registerCleanup(function () {
      if (io) { io.disconnect(); }
      lottieInstances.forEach(function (anim) {
        if (anim && anim.destroy) { anim.destroy(); }
      });
    });
  };
})(window);
