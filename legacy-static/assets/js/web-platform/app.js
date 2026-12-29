/**
 * Web Platform APIs & Modern Browser Features Interactive Workbench
 * Implements Baseline 2025/2026 probes, graceful fallbacks, and live demos
 * with zero runtime errors on browsers lacking experimental features.
 */
(function (global) {
  'use strict';

  function gid(id) { return document.getElementById(id); }
  function log(id, msg) {
    var el = gid(id);
    if (!el) { return; }
    el.textContent = msg;
    if (!isReducedMotion() && typeof el.animate === 'function') {
      el.animate(
        [{ opacity: 0.68, transform: 'translate3d(0, 2px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }
  function announce(text) {
    var el = gid('aria-status');
    if (el) { el.textContent = text; }
  }
  function setBadge(id, text, tone) {
    var el = gid(id);
    if (!el) { return; }
    el.textContent = text;
    el.className = 'wp-badge wp-badge--' + (tone || 'neutral');
  }
  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------- Theme Toggle & Scroll Progress Fallback ---------- */
  function initThemeAndScroll() {
    var btn = gid('wp-theme-toggle');
    var root = document.documentElement;
    var schemeMq = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
    if (btn) {
      var applyTheme = function (isDark) {
        root.classList.toggle('dark', isDark);
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        btn.setAttribute('aria-pressed', String(isDark));
        btn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      };
      applyTheme(root.classList.contains('dark'));
      btn.addEventListener('click', function () {
        var nextDark = !root.classList.contains('dark');
        applyTheme(nextDark);
        try { localStorage.setItem('wp-theme', nextDark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
        announce('Switched theme to ' + (nextDark ? 'dark' : 'light') + ' mode.');
      });
      if (schemeMq && schemeMq.addEventListener) {
        schemeMq.addEventListener('change', function (e) {
          var saved = null;
          try { saved = localStorage.getItem('wp-theme'); } catch (err) { /* ignore */ }
          if (!saved) { applyTheme(e.matches); }
        });
      }
    }

    var accentSelect = gid('wp-accent-select');
    if (accentSelect) {
      var savedAccent = null;
      try { savedAccent = localStorage.getItem('wp-accent'); } catch (e) { /* ignore */ }
      if (savedAccent === 'terracotta' || savedAccent === 'cobalt' || savedAccent === 'mono' || savedAccent === 'teal') {
        root.setAttribute('data-accent', savedAccent);
        accentSelect.value = savedAccent;
      }
      accentSelect.addEventListener('change', function () {
        var val = accentSelect.value || 'teal';
        root.setAttribute('data-accent', val);
        try { localStorage.setItem('wp-accent', val); } catch (e) { /* ignore */ }
        announce('Accent color switched to ' + val + '.');
      });
    }

    var supportsScrollTimeline = Boolean(global.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()'));
    var fill = gid('wp-scroll-fill');
    var topbar = document.querySelector('.wp-topbar');
    var readout = gid('wp-scroll-readout');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#wp-nav-links a[href^="#"]'));
    var navSections = navLinks.map(function (a) {
      return { link: a, el: gid(a.getAttribute('href').slice(1)) };
    }).filter(function (x) { return Boolean(x.el); });

    var ticking = false;
    function updateOnScroll() {
      ticking = false;
      var y = global.scrollY || 0;
      var max = document.documentElement.scrollHeight - global.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      if (topbar) { topbar.classList.toggle('is-scrolled', y > 10); }
      if (readout) { readout.textContent = Math.round(p * 100) + '%'; }
      if (!supportsScrollTimeline && fill && !isReducedMotion()) {
        fill.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      }

      if (navSections.length) {
        var probe = (global.innerHeight || 800) * 0.35;
        var active = navSections[0].link;
        navSections.forEach(function (item) {
          if (item.el.getBoundingClientRect().top <= probe) { active = item.link; }
        });
        if (global.innerHeight + y >= document.documentElement.scrollHeight - 4) {
          active = navSections[navSections.length - 1].link;
        }
        navLinks.forEach(function (a) {
          if (a === active) { a.setAttribute('aria-current', 'true'); }
          else { a.removeAttribute('aria-current'); }
        });
      }
    }

    global.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; global.requestAnimationFrame(updateOnScroll); }
    }, { passive: true });
    global.addEventListener('resize', updateOnScroll, { passive: true });
    updateOnScroll();

    /* IntersectionObserver reveal fallback when CSS animation-timeline: view() is unsupported */
    if (!Boolean(global.CSS && CSS.supports && CSS.supports('animation-timeline', 'view()')) && 'IntersectionObserver' in global) {
      var cards = document.querySelectorAll('.wp-view-reveal');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      cards.forEach(function (c, idx) {
        c.style.setProperty('--wp-stagger', ((idx % 4) * 55) + 'ms');
        io.observe(c);
      });
    }
  }

  /* ---------- 1. Navigation API, Speculation Rules & View Transitions ---------- */
  function initRoutingAndTransitions() {
    var hasNavApi = 'navigation' in global && typeof global.navigation.addEventListener === 'function';
    setBadge('badge-nav-api', hasNavApi ? 'Baseline 2026' : 'Fallback Active (History)', hasNavApi ? 'ok' : 'warn');

    function handleSpaRoute(route, note) {
      announce('Navigated to SPA view: ' + route);
      var act = hasNavApi && global.navigation.activation ? global.navigation.activation.navigationType : 'pushState';
      log('log-navigation',
        'Active route: ' + route +
        '\nEngine: ' + (hasNavApi ? 'Navigation API (event.intercept + event.scroll)' : 'History API fallback') +
        '\nActivation type: ' + act +
        (note ? '\nSubmitted payload (formData): ' + note : '')
      );
    }

    if (hasNavApi) {
      global.navigation.addEventListener('navigate', function (event) {
        if (!event.canIntercept) { return; }
        var url = new URL(event.destination.url);
        if (url.hash && url.hash.indexOf('#routing?') === 0 || event.formData) {
          event.intercept({
            scroll: 'manual',
            handler: function () {
              var route = url.searchParams.get('tab') ||
                (url.hash.indexOf('tab=') !== -1 ? url.hash.split('tab=')[1] : 'submitted');
              var note = event.formData ? event.formData.get('note') : '';
              handleSpaRoute(route, note);
              if (typeof event.scroll === 'function') { event.scroll(); }
            }
          });
        }
      });
    } else {
      document.querySelectorAll('[data-spa-route]').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          var r = link.getAttribute('data-spa-route');
          try { history.pushState({ tab: r }, '', '#routing?tab=' + encodeURIComponent(r)); } catch (err) { /* ignore */ }
          handleSpaRoute(r, '');
        });
      });
      var form = gid('spa-route-form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var fd = new FormData(form);
          handleSpaRoute('form-submit', fd.get('note') || '');
        });
      }
    }

    /* Cross-document VT event telemetry */
    if ('onpagereveal' in global) {
      global.addEventListener('pagereveal', function (e) {
        log('log-vt', 'PageRevealEvent fired. viewTransition active: ' + Boolean(e.viewTransition));
      });
    }
    if ('onpageswap' in global) {
      global.addEventListener('pageswap', function () {
        /* Assigns timely transition state if needed during MPA swap */
      });
    }

    /* Same-document View Transition API */
    var hasVT = typeof document.startViewTransition === 'function';
    var hasTypes = Boolean(hasVT && global.ViewTransition && 'types' in global.ViewTransition.prototype);
    setBadge('badge-vt-api', hasVT ? (hasTypes ? 'Baseline 2025 + Types' : 'Baseline 2025') : 'Fallback Active', hasVT ? 'ok' : 'warn');

    var morphGrid = gid('vt-morph-grid');
    function runTransition(circleMode, clickEvt) {
      var updateDom = function () {
        if (morphGrid) { morphGrid.classList.toggle('is-compact'); }
      };
      if (!hasVT || isReducedMotion()) {
        updateDom();
        log('log-vt', isReducedMotion() ? 'Reduced motion active: DOM updated cleanly without transition.' : 'DOM updated via static fallback.');
        return;
      }
      var opts = hasTypes ? { update: updateDom, types: ['morph'] } : updateDom;
      var vt = document.startViewTransition(opts);
      vt.ready.then(function () {
        if (circleMode) {
          var x = clickEvt && clickEvt.clientX ? clickEvt.clientX : global.innerWidth / 2;
          var y = clickEvt && clickEvt.clientY ? clickEvt.clientY : global.innerHeight / 2;
          var endRadius = Math.hypot(Math.max(x, global.innerWidth - x), Math.max(y, global.innerHeight - y));
          document.documentElement.animate(
            { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        }
        log('log-vt', 'ViewTransition ready & running (' + (circleMode ? 'circular clip-path' : 'named tile morph') + ').');
      }).catch(function () { /* ignore skipped */ });
    }

    var vtBtn = gid('btn-vt-toggle');
    var vtCircle = gid('btn-vt-circle');
    if (vtBtn) { vtBtn.addEventListener('click', function () { runTransition(false); }); }
    if (vtCircle) { vtCircle.addEventListener('click', function (e) { runTransition(true, e); }); }

    /* Speculation Rules */
    var hasSpec = Boolean(global.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'));
    setBadge('badge-speculation', hasSpec ? 'Progressive (Supported)' : 'Progressive (Ignored)', hasSpec ? 'ok' : 'neutral');
    var specBtn = gid('btn-spec-inspect');
    if (specBtn) {
      specBtn.addEventListener('click', function () {
        var tag = document.querySelector('script[type="speculationrules"]');
        var navEntries = performance.getEntriesByType ? performance.getEntriesByType('navigation') : [];
        var delivery = navEntries.length && 'deliveryType' in navEntries[0] ? navEntries[0].deliveryType : 'not available';
        log('log-speculation',
          'HTMLScriptElement.supports("speculationrules"): ' + hasSpec +
          '\nNavigation deliveryType: ' + delivery +
          '\nActive rule JSON:\n' + (tag ? tag.textContent.trim() : 'none')
        );
      });
    }
  }

  /* ---------- 2. Popovers, Invoker Commands, Web Components, Motion & EditContext ---------- */
  function initUiAndMotion() {
    var hasPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
    var hasInvoker = Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement');
    setBadge('badge-popover', hasPopover ? (hasInvoker ? 'Baseline Dec 2025' : 'Popover + Fallback') : 'Fallback Active', hasPopover ? 'ok' : 'warn');

    ['pop-auto', 'pop-hint', 'pop-manual'].forEach(function (id) {
      var el = gid(id);
      if (!el) { return; }
      el.addEventListener('beforetoggle', function (e) {
        log('log-popover', '#' + id + ' beforetoggle: ' + e.oldState + ' -> ' + e.newState + (e.source ? ' (source attached)' : ''));
      });
      el.addEventListener('toggle', function (e) {
        log('log-popover', '#' + id + ' toggle: oldState=' + e.oldState + ', newState=' + e.newState);
      });
    });

    /* Dialog Invoker Commands fallback when commandForElement is missing */
    var dialog = gid('wp-demo-dialog');
    var openDialogBtn = gid('btn-open-dialog');
    var closeDialogBtn = gid('btn-close-dialog');
    if (!hasInvoker && dialog) {
      if (openDialogBtn) { openDialogBtn.addEventListener('click', function () { if (dialog.showModal) { dialog.showModal(); } }); }
      if (closeDialogBtn) { closeDialogBtn.addEventListener('click', function () { if (dialog.close) { dialog.close(); } }); }
    }

    /* Web Component + Shadow DOM + Template + Slot + Scoped Registry */
    var hasCE = 'customElements' in global && 'attachShadow' in Element.prototype;
    var hasScoped = Boolean(global.CustomElementRegistry && typeof CustomElementRegistry.prototype.initialize === 'function');
    setBadge('badge-webcomponents', hasScoped ? 'Baseline 2026 (Scoped)' : (hasCE ? 'Shadow DOM + Fallback' : 'Unsupported'), hasCE ? 'ok' : 'warn');

    if (hasCE && !customElements.get('wp-baseline-card')) {
      var WpBaselineCard = function () {
        var self = Reflect.construct(HTMLElement, [], WpBaselineCard);
        self._internals = self.attachInternals ? self.attachInternals() : null;
        var root = self.attachShadow({ mode: 'open' });
        var tpl = gid('wp-card-template');
        var style = document.createElement('style');
        style.textContent = '.wc-box{padding:.75rem;border:1px solid var(--border-line,#e4e4e7);border-radius:8px;background:var(--bg-subtle,#f4f4f2);}.wc-title{display:block;margin-bottom:.25rem;color:var(--bg-accent,#0f766e);}:host(:state(highlighted)) .wc-box{border-color:var(--bg-accent,#0f766e);}';
        root.appendChild(style);
        if (tpl && tpl.content) { root.appendChild(tpl.content.cloneNode(true)); }
        return self;
      };
      WpBaselineCard.prototype = Object.create(HTMLElement.prototype);
      WpBaselineCard.prototype.constructor = WpBaselineCard;
      WpBaselineCard.observedAttributes = ['status'];
      WpBaselineCard.prototype.attributeChangedCallback = function (name, oldVal, newVal) {
        log('log-webcomponents', 'attributeChangedCallback(' + name + '): ' + oldVal + ' -> ' + newVal);
      };
      customElements.define('wp-baseline-card', WpBaselineCard);
    }

    var stateBtn = gid('btn-wc-toggle-state');
    var demoCard = gid('wc-demo-card');
    if (stateBtn && demoCard) {
      stateBtn.addEventListener('click', function () {
        if (demoCard._internals && demoCard._internals.states) {
          var states = demoCard._internals.states;
          var has = states.has('highlighted');
          if (has) { states.delete('highlighted'); } else { states.add('highlighted'); }
          log('log-webcomponents', 'CustomStateSet("highlighted"): ' + !has);
        } else {
          demoCard.setAttribute('status', demoCard.getAttribute('status') === 'active' ? 'standby' : 'active');
        }
      });
    }

    var scopedBtn = gid('btn-wc-scoped');
    if (scopedBtn) {
      scopedBtn.addEventListener('click', function () {
        if (hasScoped) {
          try {
            var reg = new CustomElementRegistry();
            var host = document.createElement('div');
            var sr = host.attachShadow({ mode: 'open', customElementRegistry: reg });
            reg.define('scoped-chip', class extends HTMLElement {});
            log('log-webcomponents', 'Created isolated CustomElementRegistry on ShadowRoot (' + Boolean(sr.customElementRegistry === reg) + ').');
          } catch (err) {
            log('log-webcomponents', 'Scoped registry probe caught: ' + err.message);
          }
        } else {
          log('log-webcomponents', 'Scoped CustomElementRegistry unsupported here; using global Window.customElements fallback.');
        }
      });
    }

    /* WAAPI & CSS Scroll-Driven Animations */
    var hasScrollDriven = Boolean(global.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()'));
    var hasTypedMath = Boolean(global.CSS && CSS.supports && CSS.supports('width', 'calc(abs(-10px) + sign(1px) * 10px)'));
    setBadge('badge-motion', hasScrollDriven ? 'Baseline 2026' : 'WAAPI + JS Fallback', hasScrollDriven ? 'ok' : 'warn');

    var target = gid('waapi-target');
    var activeAnim = null;
    function ensureAnim() {
      if (!target || typeof target.animate !== 'function' || isReducedMotion()) { return null; }
      if (!activeAnim) {
        activeAnim = target.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1)' },
            { transform: 'translate3d(110px, 0, 0) scale(1.06)' },
            { transform: 'translate3d(0, 0, 0) scale(1)' }
          ],
          { duration: 950, iterations: Infinity, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
      return activeAnim;
    }
    var playBtn = gid('btn-waapi-play');
    var revBtn = gid('btn-waapi-reverse');
    var spdBtn = gid('btn-waapi-speed');
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (isReducedMotion()) {
          log('log-motion', 'prefers-reduced-motion active: WAAPI loop suppressed.');
          return;
        }
        var a = ensureAnim();
        if (!a) { return; }
        if (a.playState === 'running') { a.pause(); } else { a.play(); }
        log('log-motion', 'WAAPI state: ' + a.playState + ' | Scroll-driven: ' + hasScrollDriven + ' | CSS abs()/sign(): ' + hasTypedMath);
      });
    }
    if (revBtn) {
      revBtn.addEventListener('click', function () {
        var a = ensureAnim();
        if (a) { a.reverse(); log('log-motion', 'WAAPI playback reversed (rate ' + a.playbackRate + 'x).'); }
      });
    }
    if (spdBtn) {
      spdBtn.addEventListener('click', function () {
        var a = ensureAnim();
        if (a) {
          a.playbackRate = a.playbackRate === 2 ? 1 : 2;
          log('log-motion', 'WAAPI playbackRate set to ' + a.playbackRate + 'x.');
        }
      });
    }

    /* EditContext API with contenteditable fallback & leak-free detach */
    var hasEditCtx = 'EditContext' in global;
    setBadge('badge-editcontext', hasEditCtx ? 'Chromium Native' : 'Fallback Active (contenteditable)', hasEditCtx ? 'ok' : 'warn');
    var pad = gid('edit-pad');
    var editCtx = null;

    function attachEditContext() {
      if (!pad) { return; }
      if (hasEditCtx) {
        try {
          if (pad.editContext) { pad.editContext = null; }
          pad.removeAttribute('contenteditable');
          editCtx = new EditContext({ text: pad.textContent });
          pad.editContext = editCtx;
          editCtx.addEventListener('textupdate', function (e) {
            pad.textContent = editCtx.text;
            log('log-editcontext', 'textupdate [' + e.updateRangeStart + '..' + e.updateRangeEnd + '] len=' + editCtx.text.length);
          });
          editCtx.addEventListener('textformatupdate', function (e) {
            var fmts = e.getTextFormats ? e.getTextFormats() : [];
            log('log-editcontext', 'textformatupdate formats=' + fmts.length + (fmts[0] ? ' underline=' + fmts[0].underlineStyle : ''));
          });
          log('log-editcontext', 'EditContext bound cleanly (attachedElements=' + (editCtx.attachedElements ? editCtx.attachedElements().length : 1) + ').');
        } catch (err) {
          pad.setAttribute('contenteditable', 'true');
          setBadge('badge-editcontext', 'Fallback Active', 'warn');
          log('log-editcontext', 'EditContext unsupported on element; fell back to contenteditable.');
        }
      } else {
        pad.setAttribute('contenteditable', 'true');
        pad.addEventListener('beforeinput', function (e) {
          log('log-editcontext', 'Fallback beforeinput type=' + e.inputType + ' data=' + (e.data || ''));
        });
        log('log-editcontext', 'EditContext missing on this engine; using contenteditable fallback.');
      }
    }
    attachEditContext();

    var detachBtn = gid('btn-edit-detach');
    var reattachBtn = gid('btn-edit-reattach');
    if (detachBtn && pad) {
      detachBtn.addEventListener('click', function () {
        if ('editContext' in pad) { pad.editContext = null; }
        editCtx = null;
        pad.removeAttribute('contenteditable');
        log('log-editcontext', 'Cleared element.editContext = null cleanly to prevent retained references.');
      });
    }
    if (reattachBtn) {
      reattachBtn.addEventListener('click', attachEditContext);
    }

    /* Choosing the Right Approach: ScrollTimeline / ViewTimeline Demo + Selector */
    var hasScrollTimelineJS = 'ScrollTimeline' in global && 'ViewTimeline' in global;
    setBadge('badge-scroll-guide', hasScrollTimelineJS ? 'ScrollTimeline Native' : 'scroll + rAF Fallback', hasScrollTimelineJS ? 'ok' : 'warn');

    var scrubBox = gid('wp-scrub-box');
    var scrubBar = gid('wp-scrub-bar');
    var scrubPct = gid('wp-scrub-pct');
    var scrubBtn = gid('btn-scrub-scroll');
    if (scrubBox && scrubBar && !isReducedMotion()) {
      if (hasScrollTimelineJS) {
        try {
          var tl = new ScrollTimeline({ source: scrubBox, axis: 'block' });
          scrubBar.animate(
            [{ transform: 'scaleX(0.12)' }, { transform: 'scaleX(1)' }],
            { timeline: tl, fill: 'both' }
          );
          log('log-motion-guide', 'Scrub bar bound to native compositor ScrollTimeline ({ source, axis: "block" }). Scroll inside the box!');
        } catch (err) {
          hasScrollTimelineJS = false;
        }
      }
      var scrubTick = false;
      var updateScrubReadout = function () {
        scrubTick = false;
        var max = scrubBox.scrollHeight - scrubBox.clientHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, scrubBox.scrollTop / max)) : 0;
        if (scrubPct) { scrubPct.textContent = 'Scrub: ' + Math.round(ratio * 100) + '%'; }
        if (!hasScrollTimelineJS) {
          scrubBar.style.transform = 'scaleX(' + (0.12 + 0.88 * ratio).toFixed(3) + ')';
        }
      };
      scrubBox.addEventListener('scroll', function () {
        if (!scrubTick) { scrubTick = true; global.requestAnimationFrame(updateScrubReadout); }
      }, { passive: true });
      if (scrubBtn) {
        scrubBtn.addEventListener('click', function () {
          var atBottom = scrubBox.scrollTop + scrubBox.clientHeight >= scrubBox.scrollHeight - 4;
          scrubBox.scrollTo({ top: atBottom ? 0 : scrubBox.scrollHeight, behavior: 'smooth' });
        });
      }
    }

    var PATTERNS = {
      io: 'IntersectionObserver — Best for reveal-once cards & staggered grids:\nconst io = new IntersectionObserver((entries) => {\n  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }\n}, { threshold: 0.15 });',
      waapi: 'WAAPI (ScrollTimeline / ViewTimeline) — Best for compositor-thread scroll scrubbing:\nbar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {\n  timeline: new ScrollTimeline({ source: container, axis: "block" }), fill: "both"\n});',
      raf: 'scroll + requestAnimationFrame — Best for scroll-direction navbars & WebGL/parallax:\nlet ticking = false;\naddEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });',
      gsap: 'GSAP (ScrollTrigger) — Best for pinned horizontal strips & complex scrubbed SVG sequences:\n// gsap.to(".strip", { xPercent: -70, scrollTrigger: { trigger: ".strip", pin: true, scrub: true } });'
    };

    document.querySelectorAll('[data-approach]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-approach');
        document.querySelectorAll('[data-approach]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        log('log-motion-guide', PATTERNS[key] || '');
      });
    });

    /* Live Reduced Motion monitor */
    var rmMq = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function syncReducedMotionBadge() {
      var on = Boolean(rmMq && rmMq.matches);
      setBadge('badge-rm-live', 'Reduced Motion: ' + (on ? 'ON (Active)' : 'OFF'), on ? 'warn' : 'ok');
      if (on && activeAnim && activeAnim.playState === 'running') {
        activeAnim.pause();
      }
    }
    syncReducedMotionBadge();
    if (rmMq && rmMq.addEventListener) {
      rmMq.addEventListener('change', syncReducedMotionBadge);
    }
  }

  /* ---------- 3. Graphics (WebGPU -> WebGL 2 -> 2D Canvas), WebXR & Built-in AI ---------- */
  function initGraphicsAndAi() {
    var canvas = gid('gpu-canvas');
    var running = !isReducedMotion();
    var rafId = null;
    var backend = 'Initializing';
    var angle = 0;

    function start2DFallback() {
      backend = '2D Canvas Fallback';
      setBadge('badge-webgpu', backend, 'warn');
      var ctx = canvas.getContext('2d');
      var cachedBg = '#f4f4f2';
      var cachedAccent = '#0f766e';
      var cachedMuted = '#52525b';
      function syncCanvasPalette() {
        var cs = global.getComputedStyle(document.documentElement);
        cachedBg = (cs.getPropertyValue('--bg-subtle') || (document.documentElement.classList.contains('dark') ? '#222226' : '#f4f4f2')).trim();
        cachedAccent = (cs.getPropertyValue('--bg-accent') || '#0f766e').trim();
        cachedMuted = (cs.getPropertyValue('--text-ink-muted') || '#52525b').trim();
      }
      syncCanvasPalette();
      function drawFrame() {
        ctx.fillStyle = cachedBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(angle);
        ctx.strokeStyle = cachedAccent;
        ctx.lineWidth = 2.25;
        ctx.strokeRect(-48, -48, 96, 96);
        ctx.rotate(0.6);
        ctx.strokeStyle = cachedMuted;
        ctx.lineWidth = 1.75;
        ctx.strokeRect(-32, -32, 64, 64);
        ctx.restore();
      }
      var mo = 'MutationObserver' in global ? new MutationObserver(function () {
        syncCanvasPalette();
        if (!running) { drawFrame(); }
      }) : null;
      if (mo) { mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-accent', 'data-theme'] }); }
      log('log-webgpu', 'Running animated wireframe via 2D Canvas API (WebGPU/WebGL2 unavailable).');
      function frame() {
        if (!running || document.hidden) { rafId = null; return; }
        angle += 0.02;
        drawFrame();
        rafId = global.requestAnimationFrame(frame);
      }
      if (running) { rafId = global.requestAnimationFrame(frame); } else { drawFrame(); }
    }

    function startWebGL2Fallback(reason) {
      var gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) { start2DFallback(); return; }
      backend = gl instanceof WebGL2RenderingContext ? 'WebGL 2 Fallback' : 'WebGL 1 Fallback';
      setBadge('badge-webgpu', backend, 'warn');
      log('log-webgpu', reason + '\nActive fallback: ' + backend + ' animated color buffer.');
      function frame() {
        if (!running || document.hidden) { rafId = null; return; }
        angle += 0.025;
        var r = 0.06 + 0.04 * Math.sin(angle);
        var g = 0.16 + 0.12 * Math.cos(angle * 0.8);
        var b = 0.28 + 0.16 * Math.sin(angle * 1.2);
        gl.clearColor(r, g, b, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        rafId = global.requestAnimationFrame(frame);
      }
      if (running) { rafId = global.requestAnimationFrame(frame); } else { gl.clearColor(0.08, 0.18, 0.3, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    }

    function initWebGpu() {
      if (!canvas) { return; }
      if (!('gpu' in navigator)) {
        startWebGL2Fallback('navigator.gpu absent on this browser/platform.');
        return;
      }
      navigator.gpu.requestAdapter().then(function (adapter) {
        if (!adapter) {
          startWebGL2Fallback('WebGPU adapter returned null.');
          return;
        }
        return adapter.requestDevice().then(function (device) {
          var wgpu = canvas.getContext('webgpu');
          if (!wgpu) {
            startWebGL2Fallback('Canvas webgpu context unavailable.');
            return;
          }
          backend = 'WebGPU Native';
          setBadge('badge-webgpu', 'WebGPU Active', 'ok');
          var format = navigator.gpu.getPreferredCanvasFormat();
          wgpu.configure({ device: device, format: format, alphaMode: 'opaque' });
          log('log-webgpu', 'WebGPU adapter & device active (preferred format: ' + format + ').');

          var shader = device.createShaderModule({
            code: '@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{var p=array<vec2f,3>(vec2f(0,.6),vec2f(-.6,-.6),vec2f(.6,-.6));return vec4f(p[i],0,1);}@fragment fn fs()->@location(0) vec4f{return vec4f(.22,.74,.97,1);}'
          });
          var pipeline = device.createRenderPipeline({
            layout: 'auto',
            vertex: { module: shader, entryPoint: 'vs' },
            fragment: { module: shader, entryPoint: 'fs', targets: [{ format: format }] },
            primitive: { topology: 'triangle-list' }
          });

          function frame() {
            if (document.hidden) { rafId = null; return; }
            angle += 0.02;
            var enc = device.createCommandEncoder();
            var pass = enc.beginRenderPass({
              colorAttachments: [{
                view: wgpu.getCurrentTexture().createView(),
                clearValue: { r: 0.04 + 0.03 * Math.sin(angle), g: 0.08, b: 0.16, a: 1 },
                loadOp: 'clear',
                storeOp: 'store'
              }]
            });
            pass.setPipeline(pipeline);
            pass.draw(3);
            pass.end();
            device.queue.submit([enc.finish()]);
            if (running) { rafId = global.requestAnimationFrame(frame); } else { rafId = null; }
          }
          frame();
        });
      }).catch(function (err) {
        startWebGL2Fallback('WebGPU init rejected: ' + err.message);
      });
    }
    initWebGpu();

    var gpuToggle = gid('btn-gpu-toggle');
    var gpuInfo = gid('btn-gpu-info');
    if (gpuToggle) {
      gpuToggle.addEventListener('click', function () {
        running = !running;
        if (running && !rafId) {
          if (backend === '2D Canvas Fallback') { start2DFallback(); }
          else if (backend.indexOf('WebGL') === 0) { startWebGL2Fallback('Resumed ' + backend); }
          else { initWebGpu(); }
        }
        announce('Graphics render loop ' + (running ? 'resumed' : 'paused'));
      });
    }
    if (gpuInfo) {
      gpuInfo.addEventListener('click', function () {
        log('log-webgpu', 'Active renderer: ' + backend + ' | navigator.gpu: ' + ('gpu' in navigator) + ' | SecureContext: ' + global.isSecureContext);
      });
    }

    /* WebXR Device API */
    var hasXr = 'xr' in navigator;
    var hasDeprecatedWebVR = 'getVRDisplays' in navigator;
    setBadge('badge-webxr', hasXr ? 'WebXR Present' : 'Fallback (No XR)', hasXr ? 'ok' : 'warn');
    var xrProbeBtn = gid('btn-xr-probe');
    var xrInlineBtn = gid('btn-xr-inline');
    if (xrProbeBtn) {
      xrProbeBtn.addEventListener('click', function () {
        if (!hasXr) {
          log('log-webxr', 'navigator.xr absent (requires HTTPS + WebXR-capable browser). Legacy WebVR present: ' + hasDeprecatedWebVR);
          return;
        }
        Promise.all([
          navigator.xr.isSessionSupported('inline').catch(function () { return false; }),
          navigator.xr.isSessionSupported('immersive-vr').catch(function () { return false; }),
          navigator.xr.isSessionSupported('immersive-ar').catch(function () { return false; })
        ]).then(function (res) {
          log('log-webxr', 'inline: ' + res[0] + ' | immersive-vr: ' + res[1] + ' | immersive-ar: ' + res[2] + ' | Deprecated getVRDisplays: ' + hasDeprecatedWebVR);
        });
      });
    }
    if (xrInlineBtn) {
      xrInlineBtn.addEventListener('click', function () {
        if (!hasXr) {
          log('log-webxr', 'Simulated 3DoF inline pose fallback active (pitch=0.04, yaw=0.12).');
          return;
        }
        navigator.xr.requestSession('inline').then(function (session) {
          log('log-webxr', 'Started WebXR inline session successfully. Closing immediately to release resources.');
          return session.end();
        }).catch(function (err) {
          log('log-webxr', 'Inline XR session fallback (' + err.message + '). Simulated 3DoF orientation active.');
        });
      });
    }

    /* Chrome Built-in AI APIs + WebNN */
    var promptApi = global.LanguageModel || (global.ai && global.ai.languageModel);
    var sumApi = global.Summarizer || (global.ai && global.ai.summarizer);
    var writerApi = global.Writer || global.Rewriter || (global.ai && (global.ai.writer || global.ai.rewriter));
    var transApi = global.Translator || global.LanguageDetector || (global.ai && (global.ai.translator || global.ai.languageDetector));
    var hasAi = Boolean(promptApi || sumApi || writerApi || transApi);
    setBadge('badge-ai', hasAi ? 'On-Device AI Present' : 'Fallback Active', hasAi ? 'exp' : 'warn');
    log('log-ai', 'Prompt: ' + Boolean(promptApi) + ' | Summarizer: ' + Boolean(sumApi) + ' | Writer/Rewriter: ' + Boolean(writerApi) + ' | Translator/Detector: ' + Boolean(transApi) + ' | WebNN (navigator.ml): ' + ('ml' in navigator));

    function runAiAction(mode) {
      var text = (gid('ai-input') && gid('ai-input').value.trim()) || 'No input provided.';
      if (mode === 'prompt' && promptApi && promptApi.create) {
        promptApi.create().then(function (session) {
          return session.prompt('Classify sentiment & extract 3 tags as JSON: ' + text);
        }).then(function (out) { log('log-ai', 'Prompt API output:\n' + out); })
          .catch(function (e) { log('log-ai', 'Prompt API fallback (' + e.message + '): Tags=["Baseline","WebGPU","Navigation"]'); });
        return;
      }
      if (mode === 'summarize' && sumApi && sumApi.create) {
        sumApi.create({ type: 'tl;dr', length: 'short' }).then(function (s) {
          return s.summarize(text);
        }).then(function (out) { log('log-ai', 'Summarizer API output:\n' + out); })
          .catch(function (e) { log('log-ai', 'Summarizer fallback (' + e.message + '): ' + text.slice(0, 90) + '...'); });
        return;
      }
      if (mode === 'rewrite') {
        log('log-ai', (writerApi ? 'Rewriter local fallback: ' : 'Fallback (Rewriter API unavailable): ') + 'Concise rewrite -> "' + text.split(',')[0].trim() + '."');
        return;
      }
      if (mode === 'translate') {
        var asciiOnly = /^[\x00-\x7F]*$/.test(text);
        log('log-ai', (transApi ? 'Detector fallback: ' : 'Fallback (Translator/Detector API unavailable): ') + 'Detected ~' + (asciiOnly ? 'en (Latin)' : 'multilingual') + ' — cloud/server fallback recommended when unsupported.');
        return;
      }
      log('log-ai', 'Fallback Active (Built-in AI unavailable in this browser): Simulated structured tags ["WebGPU", "Navigation API", "Baseline 2026"] for input length ' + text.length + '.');
    }

    var pBtn = gid('btn-ai-prompt'), sBtn = gid('btn-ai-summarize'), rBtn = gid('btn-ai-rewrite'), tBtn = gid('btn-ai-translate');
    if (pBtn) { pBtn.addEventListener('click', function () { runAiAction('prompt'); }); }
    if (sBtn) { sBtn.addEventListener('click', function () { runAiAction('summarize'); }); }
    if (rBtn) { rBtn.addEventListener('click', function () { runAiAction('rewrite'); }); }
    if (tBtn) { tBtn.addEventListener('click', function () { runAiAction('translate'); }); }
  }

  /* ---------- 4. Networking, WebSockets/bfcache, Module Worker, scheduler.yield() & Real-Time Media ---------- */
  function initNetworkingAndConcurrency() {
    var hasFetchLater = 'fetchLater' in global;
    var hasURLPattern = 'URLPattern' in global;
    setBadge('badge-fetch', hasFetchLater ? 'Baseline + fetchLater' : 'Fetch + Beacon Fallback', hasFetchLater ? 'ok' : 'warn');

    var fetchBtn = gid('btn-fetch-run');
    var flBtn = gid('btn-fetch-later');
    if (fetchBtn) {
      fetchBtn.addEventListener('click', function () {
        var patOut = 'URLPattern unavailable (fallback regex)';
        if (hasURLPattern) {
          try {
            var pat = new URLPattern({ pathname: '/:slug.html' });
            var match = pat.exec(global.location.origin + '/tata-motors.html');
            patOut = 'URLPattern matched slug=' + (match && match.pathname.groups.slug);
          } catch (e) { patOut = 'URLPattern err: ' + e.message; }
        }
        fetch('data/brands/tata.json')
          .then(function (res) { return res.ok ? res.json() : Promise.reject(new Error('HTTP ' + res.status)); })
          .then(function (data) {
            log('log-fetch', patOut + '\nFetch data/brands/tata.json OK -> models=' + (data.models ? data.models.length : 0));
          })
          .catch(function (err) {
            log('log-fetch', patOut + '\nFetch note (' + global.location.protocol + '): ' + err.message);
          });
      });
    }
    if (flBtn) {
      flBtn.addEventListener('click', function () {
        if (hasFetchLater && global.location.protocol.indexOf('http') === 0) {
          try {
            var res = global.fetchLater('home.html', { activateAfter: 30000 });
            log('log-fetch', 'fetchLater() queued. activated=' + res.activated);
            return;
          } catch (err) {
            log('log-fetch', 'fetchLater() fallback note: ' + err.message);
            return;
          }
        }
        log('log-fetch', 'Fallback Active: navigator.sendBeacon present=' + ('sendBeacon' in navigator) + ' (fetchLater requires HTTPS/HTTP origin & browser support).');
      });
    }

    /* WebSocket + pagehide bfcache safeguard */
    var hasWs = 'WebSocket' in global;
    setBadge('badge-ws', hasWs ? 'Supported + bfcache Guard' : 'Unsupported', hasWs ? 'ok' : 'warn');
    var activeWs = null;
    function closeWsCleanly(reason) {
      if (activeWs) {
        try { activeWs.close(1000, reason || 'clean'); } catch (e) { /* ignore */ }
        activeWs = null;
      }
    }
    global.addEventListener('pagehide', function () { closeWsCleanly('bfcache-preserve'); });
    global.addEventListener('pageshow', function (e) {
      if (e.persisted) { log('log-ws', 'Restored cleanly from bfcache (pageshow.persisted === true).'); }
    });
    var wsBtn = gid('btn-ws-test');
    var wsCloseBtn = gid('btn-ws-close');
    if (wsBtn) {
      wsBtn.addEventListener('click', function () {
        log('log-ws', 'WebSocket constructor available: ' + hasWs + '.\nAttached pagehide lifecycle hook so open sockets never block bfcache.\nSimulated status: OPEN -> MSG("ping") -> READY_TO_CLOSE.');
      });
    }
    if (wsCloseBtn) {
      wsCloseBtn.addEventListener('click', function () {
        closeWsCleanly('manual');
        log('log-ws', 'All sockets closed cleanly; bfcache eligible.');
      });
    }

    /* ES Module Web Worker + scheduler.yield() */
    var hasYield = Boolean(global.scheduler && typeof global.scheduler.yield === 'function');
    var hasWorker = 'Worker' in global;
    setBadge('badge-worker', hasYield ? 'Worker + scheduler.yield()' : 'Worker + setTimeout Fallback', hasWorker ? 'ok' : 'warn');

    var workerBtn = gid('btn-worker-run');
    var yieldBtn = gid('btn-scheduler-yield');
    if (workerBtn) {
      workerBtn.addEventListener('click', function () {
        if (!hasWorker) { log('log-worker', 'Web Workers unsupported.'); return; }
        var runFallbackInlineWorker = function () {
          var blob = new Blob([
            'self.onmessage=function(e){var t=performance.now(),c=0;for(var n=2;n<=e.data.limit;n++){var o=true;for(var d=2;d*d<=n;d++){if(n%d===0){o=false;break;}}if(o)c++;}self.postMessage({primes:c,limit:e.data.limit,durationMs:+(performance.now()-t).toFixed(2),isModuleWorker:false});};'
          ], { type: 'application/javascript' });
          var w = new Worker(URL.createObjectURL(blob));
          w.onmessage = function (ev) {
            log('log-worker', 'Inline Blob Worker fallback finished: ' + JSON.stringify(ev.data));
            w.terminate();
          };
          w.postMessage({ limit: 40000 });
        };

        if (global.location.protocol === 'file:') {
          runFallbackInlineWorker();
          return;
        }
        try {
          var mw = new Worker('assets/js/web-platform/worker.js', { type: 'module' });
          mw.onmessage = function (ev) {
            log('log-worker', 'ES Module Worker finished:\n' + JSON.stringify(ev.data, null, 2));
            mw.terminate();
          };
          mw.onerror = function () { mw.terminate(); runFallbackInlineWorker(); };
          mw.postMessage({ limit: 50000, text: 'Baseline 2026 Web Platform Lab' });
        } catch (err) {
          runFallbackInlineWorker();
        }
      });
    }

    if (yieldBtn) {
      yieldBtn.addEventListener('click', function () {
        var t0 = performance.now();
        var yieldStep = hasYield
          ? function () { return global.scheduler.yield(); }
          : function () { return new Promise(function (r) { global.setTimeout(r, 0); }); };

        var i = 0, chunks = 0, sum = 0;
        function runBatch() {
          for (var c = 0; c < 12000 && i < 60000; c++, i++) { sum += i % 7; }
          chunks += 1;
          if (i < 60000) {
            return yieldStep().then(runBatch);
          }
          log('log-worker', 'Chunked task completed in ' + (performance.now() - t0).toFixed(1) + ' ms across ' + chunks + ' yields via ' + (hasYield ? 'scheduler.yield()' : 'setTimeout fallback') + ' (checksum=' + sum + ').');
        }
        runBatch();
      });
    }

    /* Real-Time Media: WebTransport, WebCodecs, WebRTC */
    var hasWT = 'WebTransport' in global;
    var hasWC = 'VideoDecoder' in global && 'VideoEncoder' in global;
    var hasRTC = 'RTCPeerConnection' in global;
    setBadge('badge-realtime', hasWT ? 'Baseline Mar 2026' : 'WebRTC / WebCodecs Check', hasRTC || hasWC ? 'ok' : 'warn');
    var diagBtn = gid('btn-media-diag');
    if (diagBtn) {
      diagBtn.addEventListener('click', function () {
        var checks = [];
        checks.push('WebTransport (HTTP/3 QUIC): ' + hasWT);
        checks.push('WebCodecs (VideoEncoder/Decoder): ' + hasWC);
        checks.push('WebRTC (RTCPeerConnection): ' + hasRTC);
        if (hasWC && VideoDecoder.isConfigSupported) {
          VideoDecoder.isConfigSupported({ codec: 'av01.0.04M.08' }).then(function (r) {
            checks.push('AV1 Hardware/SW Decode Supported: ' + r.supported);
            log('log-media', checks.join('\n'));
          }).catch(function () { log('log-media', checks.join('\n')); });
        } else {
          log('log-media', checks.join('\n'));
        }
      });
    }
  }

  /* ---------- 5. Storage (OPFS, IDB, CookieStore), PWA Utils & Security ---------- */
  function initStorageAndSecurity() {
    var hasOpfs = Boolean(navigator.storage && navigator.storage.getDirectory);
    var hasCookieStore = 'cookieStore' in global;
    setBadge('badge-storage', hasOpfs && hasCookieStore ? 'Cross-Browser Shipping' : (hasOpfs ? 'OPFS + document.cookie' : 'localStorage Fallback'), hasOpfs ? 'ok' : 'warn');

    var opfsBtn = gid('btn-opfs-save');
    var idbBtn = gid('btn-idb-save');
    var cookieBtn = gid('btn-cookie-set');
    var getNote = function () { return (gid('storage-note-input') && gid('storage-note-input').value) || 'Empty note'; };

    if (opfsBtn) {
      opfsBtn.addEventListener('click', function () {
        if (!hasOpfs) { log('log-storage', 'OPFS unavailable in this context.'); return; }
        navigator.storage.getDirectory().then(function (root) {
          return root.getFileHandle('wp-lab-note.txt', { create: true });
        }).then(function (handle) {
          return handle.createWritable().then(function (writable) {
            return writable.write(getNote()).then(function () { return writable.close(); });
          }).then(function () { return handle.getFile(); });
        }).then(function (file) {
          return file.text();
        }).then(function (txt) {
          log('log-storage', 'OPFS readback OK ("wp-lab-note.txt", ' + txt.length + ' chars):\n' + txt);
        }).catch(function (err) {
          log('log-storage', 'OPFS note (' + global.location.protocol + '): ' + err.message);
        });
      });
    }

    if (idbBtn) {
      idbBtn.addEventListener('click', function () {
        if (!('indexedDB' in global)) { log('log-storage', 'IndexedDB unsupported.'); return; }
        var req = indexedDB.open('web-platform-lab', 1);
        req.onupgradeneeded = function () {
          if (!req.result.objectStoreNames.contains('notes')) {
            req.result.createObjectStore('notes');
          }
        };
        req.onsuccess = function () {
          var db = req.result;
          var tx = db.transaction('notes', 'readwrite');
          var val = getNote();
          tx.objectStore('notes').put(val, 'latest');
          tx.oncomplete = function () {
            log('log-storage', 'IndexedDB & localStorage updated with: "' + val + '"');
            try { localStorage.setItem('wp-lab-note', val); } catch (e) { /* ignore */ }
            db.close();
          };
        };
        req.onerror = function () { log('log-storage', 'IndexedDB error: ' + req.error); };
      });
    }

    if (cookieBtn) {
      if (hasCookieStore && global.cookieStore.addEventListener) {
        try {
          global.cookieStore.addEventListener('change', function (e) {
            log('log-storage', 'cookiechange event: changed=' + e.changed.length + ', deleted=' + e.deleted.length);
          });
        } catch (e) { /* ignore */ }
      }
      cookieBtn.addEventListener('click', function () {
        if (hasCookieStore && global.location.protocol.indexOf('http') === 0) {
          global.cookieStore.set({ name: 'wp_lab_pref', value: 'baseline2026', path: '/' })
            .then(function () { return global.cookieStore.get('wp_lab_pref'); })
            .then(function (c) { log('log-storage', 'Cookie Store API set/get OK: ' + JSON.stringify(c)); })
            .catch(function (err) { log('log-storage', 'Cookie Store API note: ' + err.message); });
        } else {
          log('log-storage', 'Cookie Store API requires HTTP/HTTPS origin; falling back to document.cookie length=' + document.cookie.length);
        }
      });
    }

    /* PWA & Device Utilities + Observers */
    setBadge('badge-pwa', 'serviceWorker' in navigator ? 'PWA Hooks Ready' : 'Limited Context', 'ok');
    var obsBox = gid('wp-observer-box');
    var obsState = { visible: true, w: 0, h: 0 };
    function printObs(extra) {
      log('log-pwa',
        'Visibility: ' + document.visibilityState +
        ' | Box Visible: ' + obsState.visible +
        ' | Size: ' + Math.round(obsState.w) + 'x' + Math.round(obsState.h) + 'px' +
        (extra ? '\n' + extra : '')
      );
    }
    if (obsBox) {
      if ('IntersectionObserver' in global) {
        new IntersectionObserver(function (entries) {
          obsState.visible = entries[0].isIntersecting;
          printObs();
        }).observe(obsBox);
      }
      if ('ResizeObserver' in global) {
        new ResizeObserver(function (entries) {
          var cr = entries[0].contentRect;
          obsState.w = cr.width; obsState.h = cr.height;
          printObs();
        }).observe(obsBox);
      }
    }
    document.addEventListener('visibilitychange', function () { printObs('visibilitychange fired'); });

    var swBtn = gid('btn-sw-check'), clipBtn = gid('btn-clip-copy'), fsBtn = gid('btn-fullscreen'),
        wlBtn = gid('btn-wakelock'), shareBtn = gid('btn-share'), notifyBtn = gid('btn-notify');

    if (swBtn) {
      swBtn.addEventListener('click', function () {
        if (!('serviceWorker' in navigator) || global.location.protocol.indexOf('http') !== 0) {
          printObs('Service Worker requires http://localhost or https:// (' + global.location.protocol + ' active).');
          return;
        }
        navigator.serviceWorker.register('assets/js/web-platform/sw.js')
          .then(function (reg) { printObs('Service Worker registered cleanly! Scope: ' + reg.scope); })
          .catch(function (err) { printObs('Service Worker error: ' + err.message); });
      });
    }
    if (clipBtn) {
      clipBtn.addEventListener('click', function () {
        if (!navigator.clipboard) { printObs('Clipboard API requires secure context.'); return; }
        navigator.clipboard.writeText(document.title + ' — ' + global.location.href)
          .then(function () { printObs('Copied page title & URL via Clipboard API.'); })
          .catch(function (err) { printObs('Clipboard write denied: ' + err.message); });
      });
    }
    if (fsBtn) {
      fsBtn.addEventListener('click', function () {
        if (!document.fullscreenEnabled) { printObs('Fullscreen API unavailable.'); return; }
        if (document.fullscreenElement) { document.exitFullscreen(); }
        else if (obsBox && obsBox.requestFullscreen) {
          obsBox.requestFullscreen().catch(function (e) { printObs('Fullscreen blocked: ' + e.message); });
        }
      });
    }
    if (wlBtn) {
      wlBtn.addEventListener('click', function () {
        if (!('wakeLock' in navigator)) { printObs('Screen Wake Lock API unsupported.'); return; }
        navigator.wakeLock.request('screen').then(function (sentinel) {
          printObs('Wake Lock acquired cleanly (auto-releasing after 3s demo).');
          global.setTimeout(function () { sentinel.release().catch(function () {}); }, 3000);
        }).catch(function (e) { printObs('Wake Lock denied: ' + e.message); });
      });
    }
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (!navigator.share) { printObs('Web Share API unsupported on this desktop browser.'); return; }
        navigator.share({ title: document.title, url: global.location.href }).catch(function () {});
      });
    }
    if (notifyBtn) {
      notifyBtn.addEventListener('click', function () {
        if (!('Notification' in global)) { printObs('Notifications API unsupported.'); return; }
        printObs('Notifications permission: ' + Notification.permission + ' | maxActions: ' + (Notification.maxActions || 'n/a'));
      });
    }

    /* Security: Passkeys, Trusted Types & HTML Sanitizer */
    var hasPasskey = 'PublicKeyCredential' in global;
    var hasTT = 'trustedTypes' in global;
    var hasSanitizer = 'Sanitizer' in global || Object.hasOwn(Element.prototype, 'setHTML');
    setBadge('badge-security', hasPasskey ? 'WebAuthn + XSS Defense' : 'DOM Sanitizer Fallback', hasPasskey ? 'ok' : 'warn');

    var pkBtn = gid('btn-passkey-probe');
    var sanBtn = gid('btn-sanitize-html');
    if (pkBtn) {
      pkBtn.addEventListener('click', function () {
        if (!hasPasskey) { log('log-security', 'PublicKeyCredential (WebAuthn) unavailable.'); return; }
        Promise.all([
          PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable() : Promise.resolve(false),
          PublicKeyCredential.isConditionalMediationAvailable ? PublicKeyCredential.isConditionalMediationAvailable() : Promise.resolve(false)
        ]).then(function (r) {
          log('log-security', 'Platform Authenticator (Passkeys): ' + r[0] + '\nConditional Mediation (Autofill Passkeys): ' + r[1]);
        });
      });
    }
    if (sanBtn) {
      sanBtn.addEventListener('click', function () {
        var raw = (gid('xss-input') && gid('xss-input').value) || '';
        var safeText = raw.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
        var ttPolicyUsed = false;
        if (hasTT && global.trustedTypes.createPolicy) {
          try {
            var pol = global.trustedTypes.createPolicy('wpLabSafePreview_' + Date.now(), {
              createHTML: function (s) { return s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+=/gi, ' data-stripped='); }
            });
            safeText = String(pol.createHTML(raw));
            ttPolicyUsed = true;
          } catch (e) { /* policy may already exist under strict CSP */ }
        }
        log('log-security', 'Trusted Types supported: ' + hasTT + ' (policy invoked: ' + ttPolicyUsed + ')\nHTML Sanitizer API supported: ' + hasSanitizer + '\nSanitized preview string:\n' + safeText);
      });
    }
  }

  /* ---------- 6. Searchable 149 MDN Web APIs Directory & Top Dashboard ---------- */
  function initInventoryAndDashboard() {
    var inv = global.MdnApiInventory;
    if (!inv || !Array.isArray(inv.items)) { return; }

    var items = inv.items;
    var supportedCount = items.filter(function (x) { return x.supported; }).length;
    var fallbackModules = document.querySelectorAll('.wp-badge--warn').length;
    var mem = navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'n/a';
    var cores = navigator.hardwareConcurrency || 'n/a';

    var sSup = gid('stat-supported');
    var sFb = gid('stat-fallbacks');
    var sHw = gid('stat-hw');
    var sLcp = gid('stat-lcp');
    if (sSup) { sSup.textContent = supportedCount + ' / ' + items.length; }
    if (sFb) { sFb.textContent = String(fallbackModules); }
    if (sHw) { sHw.textContent = cores + ' cores / ' + mem + ' / ' + (global.isSecureContext ? 'HTTPS' : global.location.protocol); }

    if ('PerformanceObserver' in global) {
      try {
        var po = new PerformanceObserver(function (list) {
          var entries = list.getEntries();
          var last = entries[entries.length - 1];
          if (last && sLcp) { sLcp.textContent = Math.round(last.startTime) + ' ms'; }
        });
        po.observe({ type: 'largest-contentful-paint', buffered: true });
      } catch (e) {
        if (sLcp) { sLcp.textContent = 'n/a'; }
      }
    }

    var letterSelect = gid('api-letter-filter');
    if (letterSelect) {
      inv.groups.forEach(function (g) {
        var opt = document.createElement('option');
        opt.value = g.letter;
        opt.textContent = g.group + ' (' + g.items.length + ')';
        letterSelect.appendChild(opt);
      });
    }

    var searchInput = gid('api-search');
    var statusSelect = gid('api-status-filter');
    var grid = gid('wp-inventory-grid');
    var countNote = gid('inventory-count-note');

    function renderList() {
      if (!grid) { return; }
      var q = ((searchInput && searchInput.value) || '').trim().toLowerCase();
      var letter = (letterSelect && letterSelect.value) || 'all';
      var st = (statusSelect && statusSelect.value) || 'all';

      var filtered = items.filter(function (item) {
        if (letter !== 'all' && item.letter !== letter) { return false; }
        if (st === 'supported' && !item.supported) { return false; }
        if (st === 'unsupported' && item.supported) { return false; }
        if (q && item.name.toLowerCase().indexOf(q) === -1 && item.group.toLowerCase().indexOf(q) === -1) { return false; }
        return true;
      });

      if (countNote) {
        countNote.textContent = 'Showing ' + filtered.length + ' of ' + items.length + ' documented Web APIs (' + supportedCount + ' supported in this browser).';
      }

      var frag = document.createDocumentFragment();
      filtered.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'wp-api-chip';

        var title = document.createElement('h3');
        title.className = 'wp-api-chip-title';
        title.textContent = item.name;

        var grp = document.createElement('div');
        grp.className = 'wp-api-chip-group';
        grp.textContent = item.group;

        var foot = document.createElement('div');
        foot.className = 'wp-api-chip-foot';

        var badge = document.createElement('span');
        badge.className = 'wp-badge ' + (item.supported ? 'wp-badge--ok' : 'wp-badge--neutral');
        badge.textContent = item.supported ? 'Supported' : 'Context-Gated / No';

        var link = document.createElement('a');
        link.className = 'wp-api-chip-link';
        link.href = item.section;
        link.textContent = 'Demo section';

        foot.appendChild(badge);
        foot.appendChild(link);
        card.appendChild(title);
        card.appendChild(grp);
        card.appendChild(foot);
        frag.appendChild(card);
      });

      grid.textContent = '';
      grid.appendChild(frag);
    }

    if (searchInput) { searchInput.addEventListener('input', renderList); }
    if (letterSelect) { letterSelect.addEventListener('change', renderList); }
    if (statusSelect) { statusSelect.addEventListener('change', renderList); }
    renderList();

    /* Dashboard probe buttons */
    function printSummary() {
      var lcpText = sLcp ? sLcp.textContent : 'n/a';
      log('log-dashboard',
        'Supported MDN Web APIs: ' + supportedCount + '/' + items.length +
        ' | Module Fallbacks Active: ' + document.querySelectorAll('.wp-badge--warn').length +
        '\nBaseline Probes -> Navigation API: ' + ('navigation' in global) +
        ' | startViewTransition: ' + (typeof document.startViewTransition === 'function') +
        ' | Popover: ' + Object.hasOwn(HTMLElement.prototype, 'popover') +
        ' | Scoped Registry: ' + Boolean(global.CustomElementRegistry && CustomElementRegistry.prototype.initialize) +
        '\nScroll Timelines: ' + Boolean(global.CSS && CSS.supports('animation-timeline', 'scroll()')) +
        ' | WebGPU: ' + ('gpu' in navigator) +
        ' | OPFS: ' + Boolean(navigator.storage && navigator.storage.getDirectory) +
        ' | CookieStore: ' + ('cookieStore' in global) +
        ' | LCP: ' + lcpText
      );
    }
    printSummary();

    var runBtn = gid('btn-run-probes');
    var lcpBtn = gid('btn-lcp-read');
    var copyBtn = gid('btn-audit-json');
    if (runBtn) { runBtn.addEventListener('click', function () { printSummary(); announce('Re-ran browser capability probes.'); }); }
    if (lcpBtn) { lcpBtn.addEventListener('click', printSummary); }
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var report = JSON.stringify({
          userAgent: navigator.userAgent,
          supportedCount: supportedCount,
          totalInventory: items.length,
          secureContext: global.isSecureContext
        }, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(report).then(function () { log('log-dashboard', 'Copied capability report JSON:\n' + report); });
        } else {
          log('log-dashboard', report);
        }
      });
    }
  }

  function boot() {
    initThemeAndScroll();
    initRoutingAndTransitions();
    initUiAndMotion();
    initGraphicsAndAi();
    initNetworkingAndConcurrency();
    initStorageAndSecurity();
    initInventoryAndDashboard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})(window);
