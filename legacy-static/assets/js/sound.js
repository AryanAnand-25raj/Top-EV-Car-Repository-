/**
 * Automotive UI Sound Engine (Web Audio API, no audio files or external libraries)
 * - Profiles: 'automotive' (default), 'ev-chime', 'mechanical', 'studio'
 * - Retune volume: `SiteSound.setVolume(0.1..1.0)` (default 0.75)
 * - Switch profile: `SiteSound.setProfile('ev-chime')`
 * - Disable an element: add `data-sound="none"` in HTML
 */
(function (global) {
  'use strict';

  var STORE = 'site-ui-sound', VOL_KEY = 'site-ui-sound-vol', PROF_KEY = 'site-ui-sound-profile';
  var reduced = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var ac = null, limiter = null, noiseBuf = null, lastAt = 0;

  function gid(id) { return document.getElementById(id); }
  function getLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setLS(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  function tone(ctx, out, o) {
    var t = ctx.currentTime + (o.delay || 0), dur = o.dur || 0.07;
    var osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.endFreq) { osc.frequency.exponentialRampToValueAtTime(Math.max(40, o.endFreq), t + dur); }
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(o.gain || 0.65, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env); env.connect(out);
    osc.start(t); osc.stop(t + dur + 0.015);
  }

  function noise(ctx, out, o) {
    var len = Math.floor(ctx.sampleRate * 0.14);
    if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var ch = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) { ch[i] = Math.random() * 2 - 1; }
    }
    var t = ctx.currentTime + (o.delay || 0), dur = Math.min(o.dur || 0.03, 0.13);
    var src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = noiseBuf;
    flt.type = o.filter || 'bandpass'; flt.Q.value = o.q || 1.6;
    flt.frequency.setValueAtTime(o.freq || 1800, t);
    if (o.endFreq) { flt.frequency.exponentialRampToValueAtTime(Math.max(80, o.endFreq), t + dur); }
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(o.gain || 0.48, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(env); env.connect(out);
    src.start(t); src.stop(t + dur + 0.01);
  }

  var PROFILE_LIST = [
    { id: 'automotive', label: 'Automotive Tactile' },
    { id: 'ev-chime', label: 'EV Harmonic Chime' },
    { id: 'mechanical', label: 'Mechanical Switch' },
    { id: 'studio', label: 'Studio Soft Tap' }
  ];

  var config = {
    enabledByDefault: true,
    profile: 'automotive',
    masterVolume: 0.75,
    minVolume: 0.10,
    maxVolume: 1.00,
    throttleMs: 55,
    hoverEnabled: false,
    profiles: PROFILE_LIST,
    sounds: {
      primary: function (c, o, opts) {
        if (opts.profile === 'mechanical') {
          tone(c, o, { type: 'triangle', freq: 240, endFreq: 95, dur: 0.06, gain: 0.85 });
          noise(c, o, { freq: 2900, q: 2.2, dur: 0.022, gain: 0.6 });
        } else if (opts.profile === 'ev-chime') {
          tone(c, o, { freq: 523.25, endFreq: 784, dur: 0.13, gain: 0.68 });
          tone(c, o, { freq: 1046.5, dur: 0.12, delay: 0.025, gain: 0.35 });
        } else if (opts.profile === 'studio') {
          tone(c, o, { freq: 290, endFreq: 165, dur: 0.09, gain: 0.72 });
        } else {
          tone(c, o, { type: 'triangle', freq: 205, endFreq: 92, dur: 0.095, gain: 0.85 });
          noise(c, o, { freq: 2200, q: 1.8, dur: 0.02, gain: 0.5 });
        }
      },
      secondary: function (c, o, opts) {
        if (opts.profile === 'mechanical') {
          tone(c, o, { type: 'square', freq: 920, endFreq: 540, dur: 0.032, gain: 0.25 });
          noise(c, o, { freq: 4200, q: 2.5, dur: 0.015, gain: 0.55 });
        } else if (opts.profile === 'ev-chime') {
          tone(c, o, { freq: 987.77, endFreq: 1174.66, dur: 0.065, gain: 0.52 });
        } else if (opts.profile === 'studio') {
          tone(c, o, { freq: 520, endFreq: 420, dur: 0.055, gain: 0.56 });
        } else {
          tone(c, o, { freq: 860, endFreq: 620, dur: 0.05, gain: 0.58 });
          noise(c, o, { freq: 3400, q: 2.2, dur: 0.014, gain: 0.32 });
        }
      },
      brand: function (c, o, opts) {
        if (opts.profile === 'mechanical') {
          tone(c, o, { type: 'triangle', freq: 280, endFreq: 130, dur: 0.05, gain: 0.72 });
          tone(c, o, { freq: 587.33, dur: 0.09, delay: 0.04, gain: 0.58 });
        } else if (opts.profile === 'studio') {
          tone(c, o, { freq: 440, dur: 0.09, gain: 0.62 });
          tone(c, o, { freq: 554.37, dur: 0.11, delay: 0.05, gain: 0.58 });
        } else {
          tone(c, o, { freq: 240, endFreq: 150, dur: 0.05, gain: 0.55 });
          tone(c, o, { freq: 523.25, dur: 0.1, delay: 0.015, gain: 0.64 });
          tone(c, o, { freq: 659.25, dur: 0.13, delay: 0.055, gain: 0.62 });
        }
      },
      ev: function (c, o, opts) {
        var base = opts.profile === 'studio' ? 320 : 380;
        tone(c, o, { freq: base, endFreq: base * 2.15, dur: 0.18, gain: 0.68 });
        tone(c, o, { type: 'triangle', freq: base * 2, endFreq: base * 3.1, dur: 0.14, delay: 0.03, gain: 0.32 });
      },
      toggle: function (c, o, opts) {
        var on = !opts || opts.on !== false;
        if (opts.profile === 'mechanical') {
          noise(c, o, { freq: on ? 3600 : 2100, q: 2, dur: 0.02, gain: 0.6 });
          tone(c, o, { type: 'triangle', freq: on ? 680 : 490, endFreq: on ? 960 : 340, dur: 0.05, gain: 0.65 });
        } else {
          tone(c, o, { freq: on ? 640 : 580, endFreq: on ? 940 : 400, dur: 0.068, gain: 0.65 });
        }
      },
      accordion: function (c, o, opts) {
        var open = !opts || opts.open !== false;
        tone(c, o, { freq: open ? 480 : 620, endFreq: open ? 740 : 410, dur: 0.075, gain: 0.62 });
      },
      drawer: function (c, o, opts) {
        var open = !opts || opts.open !== false;
        noise(c, o, { freq: open ? 700 : 1500, endFreq: open ? 1650 : 520, q: 1.4, dur: 0.11, gain: 0.58 });
      },
      success: function (c, o) {
        tone(c, o, { freq: 587.33, dur: 0.12, gain: 0.68 });
        tone(c, o, { freq: 880, dur: 0.17, delay: 0.075, gain: 0.68 });
      },
      error: function (c, o) {
        tone(c, o, { type: 'triangle', freq: 215, endFreq: 165, dur: 0.06, gain: 0.72 });
        tone(c, o, { type: 'triangle', freq: 195, endFreq: 145, dur: 0.065, delay: 0.075, gain: 0.66 });
      },
      none: function () {}
    }
  };

  var saved = getLS(STORE);
  var enabled = reduced ? saved === 'on' : (saved !== null ? saved === 'on' : config.enabledByDefault);
  var sv = parseFloat(getLS(VOL_KEY));
  if (!isNaN(sv)) { config.masterVolume = Math.max(config.minVolume, Math.min(config.maxVolume, sv)); }
  var sp = getLS(PROF_KEY);
  if (sp && PROFILE_LIST.some(function (p) { return p.id === sp; })) { config.profile = sp; }

  function fireCue(ctx, fn, opts) {
    try {
      if (!limiter || limiter.context !== ctx) {
        limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.ratio.value = 6;
        limiter.connect(ctx.destination);
      }
      var master = ctx.createGain();
      master.gain.value = config.masterVolume;
      master.connect(limiter);
      var callOpts = Object.assign({ profile: config.profile }, opts || {});
      fn(ctx, master, callOpts);
    } catch (e) { /* silently ignore */ }
  }

  function play(name, opts) {
    if ((!enabled && !(opts && opts.force)) || document.hidden) { return; }
    var fn = config.sounds[name];
    if (typeof fn !== 'function' || name === 'none') { return; }
    var now = Date.now();
    if (!(opts && opts.bypassThrottle) && now - lastAt < config.throttleMs) { return; }
    lastAt = now;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) { return; }
    try {
      if (!ac) { ac = new AC(); }
      if (ac.state === 'suspended') {
        var ctxRef = ac;
        ac.resume().then(function () {
          if (!document.hidden) { fireCue(ctxRef, fn, opts); }
        }).catch(function () {});
        return;
      }
      fireCue(ac, fn, opts);
    } catch (e) { /* silently ignore */ }
  }

  function inferSound(el) {
    var attr = el.getAttribute('data-sound');
    if (attr) { return { name: attr, opts: {} }; }
    if (el.hasAttribute('data-menu-toggle') || el.hasAttribute('data-drawer-close')) {
      return { name: 'drawer', opts: { open: el.hasAttribute('data-menu-toggle') && el.getAttribute('aria-expanded') !== 'true' } };
    }
    if (el.hasAttribute('data-accordion-trigger')) {
      return { name: 'accordion', opts: { open: el.getAttribute('aria-expanded') !== 'true' } };
    }
    if (el.id === 'theme-toggle' || el.id === 'wp-theme-toggle' || el.id === 'ui-sound-toggle' || el.id === 'sound-toggle' ||
        el.getAttribute('role') === 'tab' || el.getAttribute('role') === 'switch' ||
        el.classList.contains('filter-btn') || el.hasAttribute('data-approach') || el.hasAttribute('aria-pressed')) {
      return { name: 'toggle', opts: { on: el.getAttribute('aria-pressed') !== 'true' } };
    }
    if (el.hasAttribute('popovertarget') || el.hasAttribute('commandfor')) {
      return { name: 'toggle', opts: { on: true } };
    }
    var href = (el.getAttribute('href') || '').toLowerCase();
    if (el.closest('.ev-card') || href.indexOf('-ev.html') !== -1 || href.indexOf('brand-ev.html') !== -1) {
      return { name: 'ev', opts: {} };
    }
    if (el.classList.contains('card-detail-link') || el.closest('.card')) {
      return { name: 'brand', opts: {} };
    }
    if (el.classList.contains('btn-primary') || el.classList.contains('wp-btn-primary') || el.id === 'enter-site' || (el.tagName === 'BUTTON' && el.type === 'submit')) {
      return { name: 'primary', opts: {} };
    }
    return { name: 'secondary', opts: {} };
  }

  function syncUi() {
    var btn = gid('ui-sound-toggle'), vBtn = gid('ui-sound-vol-btn'), pop = gid('sound-popover'),
        slider = gid('sound-volume-slider'), out = gid('sound-volume-value'), prof = gid('sound-profile-select');
    if (btn) {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.setAttribute('aria-label', 'Sound on/off (' + (enabled ? 'on' : 'off') + ')');
    }
    if (vBtn) {
      vBtn.hidden = !enabled;
      if (!enabled && pop) { pop.hidden = true; vBtn.setAttribute('aria-expanded', 'false'); }
    }
    if (slider) {
      slider.min = String(config.minVolume);
      slider.max = String(config.maxVolume);
      slider.value = String(config.masterVolume);
    }
    if (out) { out.textContent = Math.round(config.masterVolume * 100) + '%'; }
    if (prof) { prof.value = config.profile; }
  }

  function setEnabled(next, cue) {
    enabled = Boolean(next);
    setLS(STORE, enabled ? 'on' : 'off');
    syncUi();
    if (enabled && cue) { play('toggle', { on: true, force: true, bypassThrottle: true }); }
  }

  function setVolume(v) {
    var n = parseFloat(v);
    if (!isNaN(n)) {
      config.masterVolume = Math.max(config.minVolume, Math.min(config.maxVolume, n));
      setLS(VOL_KEY, String(config.masterVolume));
      syncUi();
    }
  }

  function setProfile(name) {
    if (PROFILE_LIST.some(function (p) { return p.id === name; })) {
      config.profile = name;
      setLS(PROF_KEY, name);
      syncUi();
      play('brand', { force: true, bypassThrottle: true });
    }
  }

  function mountUi() {
    var btn = gid('ui-sound-toggle'), pop = gid('sound-popover'), vBtn = gid('ui-sound-vol-btn'), slider = gid('sound-volume-slider');
    if (pop && !gid('sound-profile-select')) {
      var lbl = document.createElement('label');
      lbl.className = 'sound-popover-label';
      lbl.setAttribute('for', 'sound-profile-select');
      lbl.textContent = 'Sound Style';
      var sel = document.createElement('select');
      sel.id = 'sound-profile-select';
      sel.className = 'sound-profile-select';
      sel.setAttribute('data-sound', 'none');
      PROFILE_LIST.forEach(function (p) {
        var o = document.createElement('option');
        o.value = p.id; o.textContent = p.label;
        sel.appendChild(o);
      });
      pop.appendChild(lbl);
      pop.appendChild(sel);
    }

    var prof = gid('sound-profile-select');
    if (prof) {
      prof.addEventListener('change', function () {
        if (!enabled) { setEnabled(true, false); }
        setProfile(prof.value);
      });
    }

    if (btn) {
      btn.addEventListener('click', function () {
        if (enabled) {
          play('toggle', { on: false, force: true, bypassThrottle: true });
          setEnabled(false, false);
        } else {
          setEnabled(true, true);
        }
      });
    }
    if (vBtn && pop) {
      vBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        pop.hidden = !pop.hidden;
        vBtn.setAttribute('aria-expanded', String(!pop.hidden));
      });
      document.addEventListener('click', function (e) {
        if (!pop.hidden && !pop.contains(e.target) && e.target !== vBtn) {
          pop.hidden = true; vBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !pop.hidden) { pop.hidden = true; vBtn.setAttribute('aria-expanded', 'false'); vBtn.focus(); }
      });
    }
    if (slider) {
      slider.addEventListener('input', function () { setVolume(slider.value); });
      slider.addEventListener('change', function () { if (enabled) { play('primary', { bypassThrottle: true }); } });
    }
    syncUi();
  }

  function handle(el) {
    if (!enabled || !el || el.id === 'ui-sound-toggle' || el.closest('[data-sound="none"]')) { return; }
    var res = inferSound(el);
    if (res.name && res.name !== 'none') { play(res.name, res.opts); }
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button, a[href], [data-sound], [role="tab"], [role="button"], [role="switch"]') : null;
    if (t) { handle(t); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') { return; }
    var t = e.target && e.target.closest ? e.target.closest('[role="tab"], [role="button"], [role="switch"]') : null;
    if (t && t.tagName !== 'BUTTON' && t.tagName !== 'A') { handle(t); }
  });
  if (config.hoverEnabled) {
    document.addEventListener('pointerenter', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('a, button') : null;
      if (t && enabled) { play('secondary'); }
    }, true);
  }
  function suspendAudio() { if (ac && ac.state === 'running') { try { ac.suspend().catch(function () {}); } catch (e) { /* ignore */ } } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { suspendAudio(); } });
  global.addEventListener('pagehide', suspendAudio);

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mountUi, { once: true }); } else { mountUi(); }

  global.SiteSound = {
    config: config, play: play, setEnabled: setEnabled, setVolume: setVolume, setProfile: setProfile,
    isEnabled: function () { return enabled; },
    getVolume: function () { return config.masterVolume; },
    getProfile: function () { return config.profile; }
  };
})(window);
