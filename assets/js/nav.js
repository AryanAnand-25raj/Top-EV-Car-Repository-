(function () {
  'use strict';

  /* Spring-physics indicator for the island (desktop) and the dock (mobile).
     A damped spring animates the pill's x position and width towards the active link. */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STIFFNESS = 320, DAMPING = 24, MASS = 1;   /* slightly under-damped: a small, natural overshoot */

  function Spring(list) {
    this.list = list;
    this.pill = list.querySelector('.spring-pill');
    this.links = Array.prototype.slice.call(list.querySelectorAll('a[data-nav]'));
    this.x = 0; this.w = 0; this.vx = 0; this.vw = 0; this.tx = 0; this.tw = 0;
    this.listW = 0;
    this.radius = list.classList.contains('dock-links') ? '6px' : '999px';
    this.raf = null; this.last = 0; this.placed = false;
  }
  Spring.prototype.target = function (link, instant) {
    if (!link || !this.pill || !this.list.offsetParent) { return; }
    var lr = this.list.getBoundingClientRect();
    var r = link.getBoundingClientRect();
    if (!r.width) { return; }
    this.listW = lr.width;
    this.tx = r.left - lr.left;
    this.tw = r.width;
    if (instant || !this.placed || reduce.matches) { this.snap(); } else { this.run(); }
  };
  Spring.prototype.snap = function () {
    this.x = this.tx; this.w = this.tw; this.vx = 0; this.vw = 0; this.placed = true;
    this.render();
    this.pill.classList.add('is-ready');
  };
  Spring.prototype.render = function () {
    var left = Math.max(this.x, 0);
    var right = Math.max(this.listW - (this.x + Math.max(this.w, 0)), 0);
    this.pill.style.clipPath = 'inset(0 ' + right.toFixed(2) + 'px 0 ' + left.toFixed(2) + 'px round ' + this.radius + ')';
  };
  Spring.prototype.run = function () {
    var self = this;
    if (this.raf) { return; }
    this.last = performance.now();
    var step = function (now) {
      var dt = Math.min((now - self.last) / 1000, 0.032);
      self.last = now;
      /* fixed sub-steps keep the integration stable at any frame rate */
      var n = Math.max(1, Math.round(dt / 0.004)), h = dt / n;
      for (var i = 0; i < n; i++) {
        self.vx += ((-STIFFNESS * (self.x - self.tx) - DAMPING * self.vx) / MASS) * h;
        self.x += self.vx * h;
        self.vw += ((-STIFFNESS * (self.w - self.tw) - DAMPING * self.vw) / MASS) * h;
        self.w += self.vw * h;
      }
      self.render();
      var settled = Math.abs(self.x - self.tx) < 0.1 && Math.abs(self.w - self.tw) < 0.1 &&
                    Math.abs(self.vx) < 0.1 && Math.abs(self.vw) < 0.1;
      if (settled) { self.snap(); self.raf = null; } else { self.raf = window.requestAnimationFrame(step); }
    };
    this.raf = window.requestAnimationFrame(step);
  };

  var springs = Array.prototype.map.call(document.querySelectorAll('[data-spring]'), function (l) { return new Spring(l); });
  var allLinks = Array.prototype.slice.call(document.querySelectorAll('a[data-nav]'));
  if (!springs.length) { return; }

  /* Only links that point to a section on this page take part in scroll-spy */
  var sections = [];
  allLinks.forEach(function (a) {
    var hrefAttr = a.getAttribute('href') || '';
    var hash = a.hash;
    var samePage = hrefAttr.charAt(0) === '#' || a.pathname === window.location.pathname;
    if (hash && samePage) {
      var el = document.getElementById(hash.slice(1));
      if (el && !sections.some(function (s) { return s.id === el.id; })) { sections.push(el); }
    }
  });

  var isBrandPage = document.documentElement.hasAttribute('data-brand');
  var currentId = null;
  function setActive(id, instant) {
    if (id === currentId && !instant) { return; }
    currentId = id;
    allLinks.forEach(function (a) {
      var hrefAttr = a.getAttribute('href') || '';
      var isCarsTarget = isBrandPage && !sections.length && hrefAttr.slice(-5) === '#cars';
      var on = isCarsTarget || (a.hash === '#' + id && sections.some(function (s) { return s.id === id; }));
      if (on) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
    springs.forEach(function (sp) {
      var active = sp.links.filter(function (a) { return a.getAttribute('aria-current') === 'true'; })[0];
      sp.target(active, instant);
    });
  }

  var locked = false, lockTimer = null, ticking = false;
  function spy() {
    ticking = false;
    if (locked || !sections.length) { return; }
    var probe = window.innerHeight * 0.35, id = sections[0].id;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= probe) { id = s.id; } });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) { id = sections[sections.length - 1].id; }
    setActive(id);
  }
  if (sections.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(spy); }
    }, { passive: true });
  }

  /* Clicking moves the pill straight to the target; spy resumes once smooth scrolling ends */
  allLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      var el = a.hash && document.getElementById(a.hash.slice(1));
      if (!el || a.getAttribute('href').charAt(0) !== '#') { return; }
      locked = true;
      setActive(a.hash.slice(1));
      window.clearTimeout(lockTimer);
      lockTimer = window.setTimeout(function () { locked = false; spy(); }, reduce.matches ? 50 : 900);
    });
  });

  window.addEventListener('resize', function () {
    springs.forEach(function (sp) {
      var active = sp.links.filter(function (a) { return a.getAttribute('aria-current') === 'true'; })[0];
      sp.target(active, true);
    });
  }, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (currentId) {
        setActive(currentId, true);
      } else if (isBrandPage) {
        setActive('cars', true);
      }
    });
  }

  spy();
  if (!currentId && sections.length) {
    setActive(sections[0].id, true);
  } else if (!currentId && isBrandPage) {
    setActive('cars', true);
  }
})();
