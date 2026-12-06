/**
 * Accessible Carousel / Slider
 * Purpose: Powers [data-carousel] with autoplay (rAF timer, pause on hover/focus/button),
 *          pointer swipe, prev/next arrows, pagination dots, and Left/Right arrow keys.
 * How to turn off: set `config.modules.carousel.enabled = false` or remove `data-carousel`.
 */
(function (global) {
  'use strict';

  var SiteAnim = global.SiteAnim;
  if (!SiteAnim) { return; }

  SiteAnim.registry.carousel = function initCarousel() {
    var cfg = SiteAnim.config.modules.carousel;
    var roots = Array.prototype.slice.call(document.querySelectorAll('[data-carousel]'));
    if (!roots.length || !cfg.enabled) { return; }

    roots.forEach(function (root) {
      var track = root.querySelector('[data-carousel-track]');
      var slides = Array.prototype.slice.call(root.querySelectorAll('[data-carousel-slide]'));
      var prevBtn = root.querySelector('[data-carousel-prev]');
      var nextBtn = root.querySelector('[data-carousel-next]');
      var dotsWrap = root.querySelector('[data-carousel-dots]');
      var pauseBtn = root.querySelector('[data-carousel-pause]');
      if (!track || slides.length < 2) { return; }

      var index = 0;
      var userPaused = SiteAnim.isReducedMotion();
      var hovered = false;
      var focused = false;
      var intervalMs = parseInt(root.getAttribute('data-carousel-autoplay'), 10) || cfg.autoplayMs;
      var lastTick = performance.now();
      var rafId = null;

      /* Build pagination dots */
      var dots = [];
      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        slides.forEach(function (_, i) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot';
          dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
          dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
          dot.addEventListener('click', function () { goTo(i); });
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });
      }

      function render() {
        track.style.transform = 'translate3d(' + (-index * 100) + '%, 0, 0)';
        slides.forEach(function (slide, i) {
          slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
        });
        dots.forEach(function (dot, i) {
          dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
        });
      }

      function goTo(nextIdx) {
        index = (nextIdx + slides.length) % slides.length;
        lastTick = performance.now();
        render();
      }

      function syncPauseUi() {
        if (!pauseBtn) { return; }
        pauseBtn.setAttribute('aria-pressed', String(userPaused));
        pauseBtn.textContent = userPaused ? 'Play' : 'Pause';
      }

      function loop(now) {
        if (!userPaused && !hovered && !focused && intervalMs > 0) {
          if (now - lastTick >= intervalMs) {
            goTo(index + 1);
          }
        } else {
          lastTick = now;
        }
        rafId = global.requestAnimationFrame(loop);
      }

      function onPrev() { goTo(index - 1); }
      function onNext() { goTo(index + 1); }
      function onPauseClick() {
        userPaused = !userPaused;
        lastTick = performance.now();
        syncPauseUi();
      }
      function onKeyDown(e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); onPrev(); }
        if (e.key === 'ArrowRight') { e.preventDefault(); onNext(); }
      }

      /* Pointer swipe */
      var startX = null;
      function onPointerDown(e) { startX = e.clientX; }
      function onPointerUp(e) {
        if (startX === null) { return; }
        var dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) {
          if (dx < 0) { onNext(); } else { onPrev(); }
        }
      }

      function onMouseEnter() { hovered = true; }
      function onMouseLeave() { hovered = false; lastTick = performance.now(); }
      function onFocusIn() { focused = true; }
      function onFocusOut() {
        if (!root.contains(document.activeElement)) {
          focused = false;
          lastTick = performance.now();
        }
      }

      if (prevBtn) { prevBtn.addEventListener('click', onPrev); }
      if (nextBtn) { nextBtn.addEventListener('click', onNext); }
      if (pauseBtn) { pauseBtn.addEventListener('click', onPauseClick); }
      root.addEventListener('keydown', onKeyDown);
      root.addEventListener('mouseenter', onMouseEnter);
      root.addEventListener('mouseleave', onMouseLeave);
      root.addEventListener('focusin', onFocusIn);
      root.addEventListener('focusout', onFocusOut);
      track.addEventListener('pointerdown', onPointerDown);
      track.addEventListener('pointerup', onPointerUp);

      render();
      syncPauseUi();
      if (!SiteAnim.isReducedMotion()) {
        rafId = global.requestAnimationFrame(loop);
      }

      SiteAnim.registerCleanup(function () {
        if (rafId) { global.cancelAnimationFrame(rafId); }
        if (prevBtn) { prevBtn.removeEventListener('click', onPrev); }
        if (nextBtn) { nextBtn.removeEventListener('click', onNext); }
        if (pauseBtn) { pauseBtn.removeEventListener('click', onPauseClick); }
        root.removeEventListener('keydown', onKeyDown);
        root.removeEventListener('mouseenter', onMouseEnter);
        root.removeEventListener('mouseleave', onMouseLeave);
        root.removeEventListener('focusin', onFocusIn);
        root.removeEventListener('focusout', onFocusOut);
        track.removeEventListener('pointerdown', onPointerDown);
        track.removeEventListener('pointerup', onPointerUp);
      });
    });
  };
})(window);
