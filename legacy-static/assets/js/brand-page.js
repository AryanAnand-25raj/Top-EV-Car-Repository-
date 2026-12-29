/**
 * Reusable Brand Page & EV Lineup Engine
 * Supports:
 *   1. Pre-rendered pages (`tata-motors.html`, `tata-motors-ev.html`) with progressive enhancement.
 *   2. Reusable `brand.html?brand=<slug>` and `brand-ev.html?brand=<slug>` powered by
 *      `window.SiteBrandsData` (`brands-data.js`) with `fetch('data/brands/<slug>.json')` fallback.
 */
(function () {
  'use strict';

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initFilter() {
    var bar = document.querySelector('[data-ev-filter]');
    if (!bar) { return; }
    var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-filter-value]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-ev-card]'));
    var status = document.querySelector('[data-filter-status]');

    function applyFilter(value) {
      var shown = 0;
      cards.forEach(function (card) {
        var battery = card.getAttribute('data-battery-group') || '';
        var price = card.getAttribute('data-price-band') || '';
        var match = value === 'all' || battery === value || price === value;
        card.hidden = !match;
        if (match) { shown += 1; }
      });
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter-value') === value));
      });
      if (status) {
        status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' EV models.';
      }
    }

    if (status) {
      status.textContent = 'Showing ' + cards.length + ' of ' + cards.length + ' EV models.';
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter-value') || 'all');
      });
    });
  }

  function initDetailJumps() {
    document.querySelectorAll('[data-jump-detail]').forEach(function (link) {
      link.addEventListener('click', function () {
        var href = link.getAttribute('href');
        if (!href || href.charAt(0) !== '#') { return; }
        var target = document.getElementById(href.slice(1));
        if (!target) { return; }
        var heading = target.querySelector('h3');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      });
    });
  }

  function swatchClass(color) {
    if (color.tone) {
      return 'swatch-tone--' + esc(color.tone);
    }
    var slug = String(color.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'swatch-dot--' + esc(slug);
  }

  function renderColorsList(colors, message) {
    if (colors && colors.length) {
      return (
        '<ul class="swatches-row">' +
        colors.map(function (c) {
          return '<li class="swatch-item"><span class="swatch-dot ' + swatchClass(c) + '"></span><span>' + esc(c.name) + '</span></li>';
        }).join('') +
        '</ul><p class="swatch-caption">Digital approximation, actual paint may differ.</p>'
      );
    }
    return '<p class="swatch-caption">' + esc(message || 'Colors coming soon') + '</p>';
  }

  function renderModelsGrid(models, evPageBase) {
    return models.map(function (m) {
      var targetHref = evPageBase ? (evPageBase + '#model-' + esc(m.id)) : ('#model-' + esc(m.id));
      return (
        '<article class="ev-card reveal" data-reveal data-tilt="4" data-ev-card data-battery-group="' + esc(m.batteryGroup) + '" data-price-band="' + esc(m.priceBand) + '">' +
          '<div class="card-media" data-skeleton><img src="' + esc(m.image) + '" alt="' + esc(m.imageAlt || m.name) + '" width="320" height="200" loading="lazy" decoding="async" /></div>' +
          '<div class="ev-card-body">' +
            '<div class="ev-card-top"><h3>' + esc(m.name) + '</h3><span class="ev-segment">' + esc(m.segment) + '</span></div>' +
            '<dl class="ev-meta">' +
              '<div class="ev-meta-row"><dt>Starting Price</dt><dd>' + esc(m.startingPrice) + '</dd></div>' +
              '<div class="ev-meta-row"><dt>Claimed Range</dt><dd>' + esc(m.rangeSummary) + '</dd></div>' +
              '<div class="ev-meta-row"><dt>Battery</dt><dd>' + esc(m.batterySummary) + '</dd></div>' +
            '</dl>' +
            (m.note ? '<p class="checked-note">' + esc(m.note) + '</p>' : '') +
            '<div class="ev-card-cta"><a class="btn btn-primary btn-sm" data-jump-detail href="' + targetHref + '">View variants and specs</a></div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderModelDetails(models) {
    return models.map(function (m) {
      var variantsRows = (m.variants || []).map(function (v) {
        return '<tr><td>' + esc(v.name) + '</td><td>' + esc(v.battery) + '</td><td>' + esc(v.range) + '</td><td>' + esc(v.price) + '</td><td>' + esc(v.notes) + '</td></tr>';
      }).join('');

      var specsRows = (m.specs || []).map(function (s) {
        return '<tr><td>' + esc(s.label) + '</td><td>' + esc(s.value) + '</td></tr>';
      }).join('');

      var colorsHtml = renderColorsList(m.colors, m.colorsMessage);
      var galleryItems = (m.gallery && m.gallery.length) ? m.gallery : [{ src: m.image, alt: m.imageAlt || m.name }];
      var galleryHtml = galleryItems.map(function (g) {
        return '<figure><img src="' + esc(g.src) + '" alt="' + esc(g.alt) + '" width="320" height="200" loading="lazy" decoding="async" /><figcaption>' + esc(g.alt) + '</figcaption></figure>';
      }).join('');

      return (
        '<article class="model-detail" id="model-' + esc(m.id) + '">' +
          '<div class="model-detail-head"><h3>' + esc(m.name) + '</h3><span class="ev-segment">' + esc(m.segment) + ' &bull; ' + esc(m.startingPrice) + '</span></div>' +
          (m.note ? '<p class="model-note">' + esc(m.note) + '</p>' : '') +
          '<div class="detail-layout">' +
            '<div>' +
              '<h4 class="detail-subtitle">Variants</h4>' +
              '<div class="table-scroll"><table class="data-table"><thead><tr><th>Variant</th><th>Battery</th><th>Claimed Range</th><th>Price</th><th>Notes</th></tr></thead><tbody>' + variantsRows + '</tbody></table></div>' +
              '<h4 class="detail-subtitle">Exterior Colors</h4>' + colorsHtml +
            '</div>' +
            '<div>' +
              '<h4 class="detail-subtitle">Specifications</h4>' +
              '<div class="table-scroll"><table class="data-table"><thead><tr><th>Specification</th><th>Details</th></tr></thead><tbody>' + specsRows + '</tbody></table></div>' +
              '<h4 class="detail-subtitle">Gallery</h4>' +
              '<div class="model-gallery">' + galleryHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function applyBrandData(data, slug) {
    document.documentElement.setAttribute('data-brand', data.brandKey || slug);
    var savedTheme = null;
    try { savedTheme = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
    if (!savedTheme && data.defaultTheme) {
      document.documentElement.setAttribute('data-theme', data.defaultTheme);
    }

    var isEvPage = document.body.hasAttribute('data-ev-page');
    document.title = (isEvPage ? (data.evBrand || data.name + ' EVs') : data.name) + ' | Indian Auto Insights';

    var breadcrumbBrand = document.querySelector('[data-brand-breadcrumb]');
    var backLink = document.querySelector('[data-brand-back]');
    var titleEl = document.querySelector('[data-brand-name]');
    var descEl = document.querySelector('[data-brand-description]');
    var checkedEl = document.querySelector('[data-brand-checked]');
    var wordmarkEl = document.querySelector('[data-brand-wordmark]');
    var officialLink = document.querySelector('[data-brand-official]');
    var evPageLink = document.querySelector('[data-brand-ev-link]');
    var heroImg = document.querySelector('[data-brand-hero-img]');
    var heroCap = document.querySelector('[data-brand-hero-caption]');
    var factsEl = document.querySelector('[data-brand-facts]');
    var gridEl = document.querySelector('[data-brand-grid]');
    var colorsEl = document.querySelector('[data-brand-colors]');
    var detailsEl = document.querySelector('[data-brand-details]');
    var disclaimerEl = document.querySelector('[data-brand-disclaimer]');
    var marqueeTrack = document.querySelector('[data-marquee-track]');
    var typewriterHost = document.querySelector('[data-typewriter]');

    if (breadcrumbBrand) {
      breadcrumbBrand.textContent = data.name;
      if (breadcrumbBrand.tagName === 'A') {
        breadcrumbBrand.href = 'brand.html?brand=' + encodeURIComponent(slug);
      }
    }
    if (backLink) {
      backLink.href = 'brand.html?brand=' + encodeURIComponent(slug);
      backLink.textContent = '\u2190 Back to ' + data.name;
    }
    if (titleEl) {
      titleEl.textContent = isEvPage ? (data.evBrand || data.name + ' Electric Vehicles') : data.name;
    }
    if (descEl) { descEl.textContent = data.shortDescription; }
    if (checkedEl) { checkedEl.textContent = 'Prices and specifications checked on ' + data.checkedDate + '.'; }
    if (wordmarkEl && data.wordmarkPlaceholder) { wordmarkEl.textContent = data.wordmarkPlaceholder; }
    if (officialLink && (data.evUrl || data.officialUrl)) {
      officialLink.href = data.evUrl || data.officialUrl;
      officialLink.textContent = 'Official ' + data.name + ' Site';
    }
    if (evPageLink) {
      evPageLink.href = 'brand-ev.html?brand=' + encodeURIComponent(slug);
      evPageLink.textContent = 'Electric Vehicles (' + (data.evBrand || data.name) + ') \u2192';
    }
    if (heroImg && data.heroImage) {
      heroImg.src = data.heroImage;
      heroImg.alt = data.heroCaption || data.name;
    }
    if (heroCap && data.heroCaption) { heroCap.textContent = data.heroCaption; }
    if (disclaimerEl && data.disclaimer) { disclaimerEl.textContent = data.disclaimer; }

    if (factsEl && Array.isArray(data.quickFacts)) {
      factsEl.innerHTML = data.quickFacts.map(function (f) {
        var valHtml = typeof f.count === 'number'
          ? '<strong data-count="' + esc(f.count) + '">' + esc(f.value) + '</strong>'
          : '<strong>' + esc(f.value) + '</strong>';
        return '<div class="fact-card">' + valHtml + '<span>' + esc(f.label) + '</span></div>';
      }).join('');
    }

    if (gridEl && Array.isArray(data.models)) {
      var evRoute = isEvPage ? '' : ('brand-ev.html?brand=' + encodeURIComponent(slug));
      gridEl.innerHTML = renderModelsGrid(data.models, evRoute);
    }

    if (colorsEl && Array.isArray(data.models)) {
      colorsEl.innerHTML = data.models.map(function (m) {
        return '<div class="fact-card"><h3>' + esc(m.name) + '</h3>' + renderColorsList(m.colors, m.colorsMessage) + '</div>';
      }).join('');
    }

    if (detailsEl && Array.isArray(data.models)) {
      detailsEl.innerHTML = renderModelDetails(data.models);
    }

    if (marqueeTrack && Array.isArray(data.models)) {
      marqueeTrack.innerHTML = data.models.map(function (m) {
        return '<span class="marquee-item"><span class="marquee-dot" aria-hidden="true"></span>' + esc(m.name) + '</span>';
      }).join('');
    }

    if (typewriterHost && Array.isArray(data.models) && data.models.length) {
      var names = data.models.map(function (m) { return m.name; });
      typewriterHost.setAttribute('data-typewriter-phrases', JSON.stringify(names));
      var sr = typewriterHost.querySelector('.visually-hidden');
      var vis = typewriterHost.querySelector('[data-typewriter-text]');
      if (sr) { sr.textContent = names.join(', ') + '.'; }
      if (vis) { vis.textContent = names[0]; }
    }
  }

  function bootBrandPage() {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get('brand');
    var templateHost = document.body.hasAttribute('data-brand-template');

    if (templateHost) {
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
        slug = 'mahindra';
      }
      if (window.SiteBrandsData && window.SiteBrandsData[slug]) {
        applyBrandData(window.SiteBrandsData[slug], slug);
        initFilter();
        initDetailJumps();
        return;
      }
      fetch('data/brands/' + slug + '.json')
        .then(function (r) { if (!r.ok) { throw new Error('404'); } return r.json(); })
        .then(function (d) {
          applyBrandData(d, slug);
          initFilter();
          initDetailJumps();
        })
        .catch(function () { /* keep fallback notice */ });
      return;
    }

    initFilter();
    initDetailJumps();
  }

  bootBrandPage();
})();
