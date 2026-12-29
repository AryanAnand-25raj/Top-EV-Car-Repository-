(function () {
  'use strict';

  var region = document.getElementById('toast-region');
  var soundBtn = document.getElementById('sound-toggle');
  var enter = document.getElementById('enter-site');
  var soundOn = true;
  try { soundOn = localStorage.getItem('welcome-sound') !== 'off'; } catch (e) { /* storage unavailable */ }

  /* ---------- Welcome chime, synthesised with the Web Audio API (no audio file) ----------
     Three rising notes (E5 - A5 - C#6) with a soft sine body, a quiet octave
     "sparkle" on top and a gentle decay. Short (about 1.2s) and quiet. */
  var ctx = null;
  function getContext() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { return null; }
    if (!ctx) { ctx = new AC(); }
    return ctx;
  }
  function playChime(fromGesture) {
    var ac = getContext();
    if (!ac) { return false; }
    var start = function () {
      var now = ac.currentTime + 0.02;
      var master = ac.createGain();
      master.gain.value = 0.18;
      master.connect(ac.destination);
      [659.25, 880.0, 1108.73].forEach(function (freq, i) {
        var t = now + i * 0.14;
        [[freq, 'sine', 1], [freq * 2, 'triangle', 0.18]].forEach(function (voice) {
          var osc = ac.createOscillator();
          var env = ac.createGain();
          osc.type = voice[1];
          osc.frequency.value = voice[0];
          env.gain.setValueAtTime(0.0001, t);
          env.gain.exponentialRampToValueAtTime(voice[2], t + 0.02);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
          osc.connect(env);
          env.connect(master);
          osc.start(t);
          osc.stop(t + 0.95);
        });
      });
    };
    if (ac.state === 'suspended') {
      /* Autoplay is blocked until the visitor interacts: only resume from a gesture. */
      if (!fromGesture) { return false; }
      var p = ac.resume();
      if (p && p.then) { p.then(start, function () {}); }
      return true;
    }
    start();
    return true;
  }

  /* ---------- Sound toggle ---------- */
  function renderSound() {
    if (!soundBtn) { return; }
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', 'Welcome sound: ' + (soundOn ? 'on' : 'off'));
  }
  renderSound();
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      try { localStorage.setItem('welcome-sound', soundOn ? 'on' : 'off'); } catch (e) { /* ignore */ }
      renderSound();
      if (soundOn) { playChime(true); }
    });
  }

  /* ---------- Toast ---------- */
  function showToast(title, text) {
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML =
      '<span class="toast-icon"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span>' +
      '<div class="toast-text"><strong class="toast-title"></strong><p></p></div>' +
      '<button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>';
    toast.querySelector('.toast-title').textContent = title;
    toast.querySelector('p').textContent = text;
    var closed = false;
    var close = function () {
      if (closed) { return; }
      closed = true;
      toast.classList.add('is-leaving');
      window.setTimeout(function () { toast.remove(); }, 260);
    };
    toast.querySelector('.toast-close').addEventListener('click', close);
    toast.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
    region.appendChild(toast);
    window.setTimeout(close, 8000);
  }

  /* ---------- Welcome on load ---------- */
  if (region) {
    showToast('Welcome!', 'Thanks for visiting Indian Auto Insights. Press "Enter the site" to see the top electric cars in India.');
    if (soundOn) {
      /* Try now; if the browser blocks it, play once on the first interaction instead. */
      var played = false;
      try { played = playChime(); } catch (e) { played = false; }
      if (!played) {
        var once = function () {
          document.removeEventListener('pointerdown', once);
          document.removeEventListener('keydown', once);
          if (soundOn) { playChime(true); }
        };
        document.addEventListener('pointerdown', once);
        document.addEventListener('keydown', once);
      }
    }
  }

  /* ---------- Smooth hand-off to the main site ---------- */
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) { return; }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
      e.preventDefault();
      document.body.classList.add('is-leaving');
      window.setTimeout(function () { window.location.href = enter.href; }, 250);
    });
  }
})();
