/**
 * Automotive UI Sound Engine (Web Audio API, no audio files or external libraries)
 * - Turn all sound off: `SiteSound.config.enabledByDefault = false` (or `setEnabled(false)`).
 * - Disable one cue: set `SiteSound.config.sounds.<name> = function () {}` or add `data-sound="none"`.
 * - Tune cues/volume: adjust `masterVolume` (0.25-0.35) or frequencies/durations in `sounds`.
 */
(function (global) {
  'use strict';

  var STORE = 'site-ui-sound', VOL_KEY = 'site-ui-sound-vol', PROMPT_KEY = 'site-ui-sound-prompt';
  var reduced = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var ac = null, noiseBuf = null, lastAt = 0;

  function gid(id) { return document.getElementById(id); }
  function getLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setLS(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  function tone(ctx, out, o) {
    var t = ctx.currentTime + (o.delay || 0), dur = o.dur || 0.06;
    var osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.endFreq) { osc.frequency.exponentialRampToValueAtTime(Math.max(40, o.endFreq), t + dur); }
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(o.gain || 0.25, t + 0.006);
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
    var t = ctx.currentTime + (o.delay || 0), dur = Math.min(o.dur || 0.025, 0.13);
    var src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = noiseBuf;
    flt.type = 'bandpass'; flt.Q.value = o.q || 1.6;
    flt.frequency.setValueAtTime(o.freq || 1800, t);
    if (o.endFreq) { flt.frequency.exponentialRampToValueAtTime(Math.max(80, o.endFreq), t + dur); }
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(o.gain || 0.16, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(env); env.connect(out);
    src.start(t); src.stop(t + dur + 0.01);
  }

  var config = {
    enabledByDefault: false,
    masterVolume: 0.28,
    minVolume: 0.05,
    maxVolume: 0.45,
    throttleMs: 60,
    hoverEnabled: false,
    sounds: {
      primary: function (c, o) {
        tone(c, o, { type: 'triangle', freq: 185, endFreq: 92, dur: 0.085, gain: 0.42 });
        noise(c, o, { freq: 2100, q: 1.8, dur: 0.018, gain: 0.16 });
      },
      secondary: function (c, o) {
        tone(c, o, { freq: 820, endFreq: 610, dur: 0.042, gain: 0.18 });
        noise(c, o, { freq: 3400, q: 2.2, dur: 0.012, gain: 0.08 });
      },
      brand: function (c, o) {
        tone(c, o, { freq: 240, endFreq: 150, dur: 0.045, gain: 0.2 });
        tone(c, o, { freq: 523.25, dur: 0.085, delay: 0.015, gain: 0.22 });
        tone(c, o, { freq: 659.25, dur: 0.11, delay: 0.055, gain: 0.2 });
      },
      ev: function (c, o) {
        tone(c, o, { freq: 360, endFreq: 760, dur: 0.175, gain: 0.26 });
        tone(c, o, { type: 'triangle', freq: 720, endFreq: 1140, dur: 0.14, delay: 0.03, gain: 0.09 });
      },
      toggle: function (c, o, opts) {
        var on = !opts || opts.on !== false;
        tone(c, o, { freq: on ? 620 : 560, endFreq: on ? 900 : 390, dur: 0.058, gain: 0.24 });
      },
      accordion: function (c, o, opts) {
        var open = !opts || opts.open !== false;
        tone(c, o, { freq: open ? 480 : 620, endFreq: open ? 720 : 420, dur: 0.068, gain: 0.22 });
      },
      drawer: function (c, o, opts) {
        var open = !opts || opts.open !== false;
        noise(c, o, { freq: open ? 650 : 1450, endFreq: open ? 1550 : 520, q: 1.4, dur: 0.105, gain: 0.22 });
      },
      success: function (c, o) {
        tone(c, o, { freq: 587.33, dur: 0.11, gain: 0.26 });
        tone(c, o, { freq: 880, dur: 0.15, delay: 0.075, gain: 0.24 });
      },
      error: function (c, o) {
        tone(c, o, { type: 'triangle', freq: 210, endFreq: 165, dur: 0.055, gain: 0.28 });
        tone(c, o, { type: 'triangle', freq: 195, endFreq: 145, dur: 0.06, delay: 0.075, gain: 0.24 });
      },
      none: function () {}
    }
  };

  var saved = getLS(STORE);
  var enabled = reduced ? saved === 'on' : (saved !== null ? saved === 'on' : config.enabledByDefault);
  var sv = parseFloat(getLS(VOL_KEY));
  if (!isNaN(sv)) { config.masterVolume = Math.max(config.minVolume, Math.min(config.maxVolume, sv)); }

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
      if (ac.state === 'suspended') { ac.resume().catch(function () {}); }
      var master = ac.createGain();
      master.gain.value = config.masterVolume;
      master.connect(ac.destination);
      fn(ac, master, opts || {});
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
    if (el.id === 'theme-toggle' || el.id === 'ui-sound-toggle' || el.id === 'sound-toggle' ||
        el.getAttribute('role') === 'tab' || el.getAttribute('role') === 'switch' ||
        el.classList.contains('filter-btn') || el.hasAttribute('aria-pressed')) {
      return { name: 'toggle', opts: { on: el.getAttribute('aria-pressed') !== 'true' } };
    }
    var href = (el.getAttribute('href') || '').toLowerCase();
    if (el.closest('.ev-card') || href.indexOf('-ev.html') !== -1 || href.indexOf('brand-ev.html') !== -1) {
      return { name: 'ev', opts: {} };
    }
    if (el.classList.contains('card-detail-link') || el.closest('.card')) {
      return { name: 'brand', opts: {} };
    }
    if (el.classList.contains('btn-primary') || el.id === 'enter-site' || (el.tagName === 'BUTTON' && el.type === 'submit')) {
      return { name: 'primary', opts: {} };
    }
    return { name: 'secondary', opts: {} };
  }

  function syncUi() {
    var btn = gid('ui-sound-toggle'), vBtn = gid('ui-sound-vol-btn'), pop = gid('sound-popover'),
        slider = gid('sound-volume-slider'), out = gid('sound-volume-value');
    if (btn) {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.setAttribute('aria-label', 'Sound on/off (' + (enabled ? 'on' : 'off') + ')');
    }
    if (vBtn) {
      vBtn.hidden = !enabled;
      if (!enabled && pop) { pop.hidden = true; vBtn.setAttribute('aria-expanded', 'false'); }
    }
    if (slider) { slider.value = String(config.masterVolume); }
    if (out) { out.textContent = Math.round(config.masterVolume * 100) + '%'; }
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

  function closePrompt(p) { setLS(PROMPT_KEY, '1'); if (p && p.parentNode) { p.parentNode.removeChild(p); } }

  function mountUi() {
    var btn = gid('ui-sound-toggle'), pop = gid('sound-popover'), vBtn = gid('ui-sound-vol-btn'), slider = gid('sound-volume-slider');
    if (btn) {
      btn.addEventListener('click', function () {
        if (enabled) {
          play('toggle', { on: false, force: true, bypassThrottle: true });
          setEnabled(false, false);
        } else {
          setEnabled(true, true);
        }
        closePrompt(gid('sound-prompt'));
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
      slider.addEventListener('change', function () { if (enabled) { play('secondary', { bypassThrottle: true }); } });
    }
    syncUi();

    if (!enabled && !reduced && saved === null && !getLS(PROMPT_KEY) && !document.body.classList.contains('welcome-page')) {
      var p = document.createElement('div');
      p.id = 'sound-prompt'; p.className = 'sound-prompt';
      p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Sound preference');
      p.innerHTML = '<p class="sound-prompt-text">Enable click sounds?</p><div class="sound-prompt-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" data-sound="none" id="sound-prompt-enable">Enable</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-sound="none" id="sound-prompt-dismiss">No thanks</button></div>';
      document.body.appendChild(p);
      gid('sound-prompt-enable').addEventListener('click', function () { setEnabled(true, true); closePrompt(p); });
      gid('sound-prompt-dismiss').addEventListener('click', function () { setEnabled(false, false); closePrompt(p); });
    }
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
    config: config, play: play, setEnabled: setEnabled, setVolume: setVolume,
    isEnabled: function () { return enabled; },
    getVolume: function () { return config.masterVolume; }
  };
})(window);
