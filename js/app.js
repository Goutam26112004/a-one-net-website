/* A-One-Net site script (shared by all five pages)
 * Plain JavaScript, no libraries, no modules, works from file:// too.
 * Every changeable detail comes from window.A1N_CONFIG, defined in js/config.js.
 * Load order on every page: js/config.js first, then this file.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var cfg = (window.A1N_CONFIG && typeof window.A1N_CONFIG === 'object') ? window.A1N_CONFIG : {};

  var prefersReducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var LOGIN_TIMEOUT_MS = 12000;
  var THEME_KEY = 'a1n-theme';

  /* ---------- helpers ---------- */

  function byId(id) { return doc.getElementById(id); }
  function all(sel, scope) { return Array.prototype.slice.call((scope || doc).querySelectorAll(sel)); }
  function text(value) { return (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : ''; }
  function list(value) { return Array.isArray(value) ? value : []; }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  // A link counts as "set" when it is a full web address or a path on this site (for example /login/ or login.php).
  // Placeholder text, other schemes (javascript:, data:) and protocol-relative or backslash forms are treated as "not set".
  function isUsableUrl(value) {
    var v = text(value);
    if (!v || /\s/.test(v) || /\\/.test(v)) { return false; }
    if (/^put-.*-here$/i.test(v)) { return false; }
    if (/^https?:\/\/[^\/]/i.test(v)) { return true; }
    if (/^[a-z][a-z0-9+.\-]*:/i.test(v) || /^\/\//.test(v)) { return false; }
    return /[\/.]/.test(v);
  }

  // A page served over https cannot frame an address that starts with plain http, and it would expose a password.
  function isInsecureForPage(value) {
    return /^http:\/\//i.test(text(value)) && window.location && window.location.protocol === 'https:';
  }

  function formatPrice(value) {
    var n = Number(value);
    if (!isFinite(n)) { return text(value); }
    try {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
    } catch (e) {
      return '\u20B9' + n;
    }
  }

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }

  function safely(fn) {
    try { fn(); } catch (err) { if (window.console && console.error) { console.error('A-One-Net script error:', err); } }
  }

  /* ---------- plans data helpers ---------- */

  function getPlans() {
    var seenPopular = false;
    return list(cfg.plans).filter(function (p) { return p && typeof p === 'object'; }).map(function (p) {
      var popular = p.popular === true && !seenPopular;
      if (popular) { seenPopular = true; }
      return {
        name: text(p.name) || 'Plan',
        speed: text(p.speed),
        speedNum: Number(p.speed),
        data: text(p.data) || 'Unlimited',
        validity: text(p.validity),
        price: p.price,
        popular: popular,
        features: list(p.features).map(text).filter(Boolean)
      };
    });
  }

  function getAreas() { return list(cfg.coverageAreas).map(text).filter(Boolean); }

  /* ---------- theme (dark / light) ---------- */

  function storedTheme() {
    try {
      var v = window.localStorage.getItem(THEME_KEY);
      return (v === 'dark' || v === 'light') ? v : null;
    } catch (e) { return null; }
  }

  function saveTheme(v) {
    try { window.localStorage.setItem(THEME_KEY, v); } catch (e) { /* storage blocked: the choice lasts for this page only */ }
  }

  function systemTheme() {
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function currentTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

  function syncThemeColorMeta() {
    try {
      var bg = window.getComputedStyle(root).getPropertyValue('--bg').trim();
      if (!bg) { return; }
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (!meta) {
        meta = doc.createElement('meta');
        meta.setAttribute('name', 'theme-color');
        doc.head.appendChild(meta);
      }
      meta.setAttribute('content', bg);
    } catch (e) { /* not important */ }
  }

  var themeTimer = null;

  function applyTheme(theme, animate) {
    if (animate && !prefersReducedMotion) {
      root.classList.add('theme-anim');
      if (themeTimer) { window.clearTimeout(themeTimer); }
      themeTimer = window.setTimeout(function () { root.classList.remove('theme-anim'); }, 450);
    }
    root.setAttribute('data-theme', theme);
    all('[data-theme-toggle]').forEach(function (btn) { btn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false'); });
    syncThemeColorMeta();
  }

  function setupTheme() {
    applyTheme(currentTheme(), false);

    all('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        saveTheme(next);
        applyTheme(next, true);
      });
    });

    // Follow the system setting while the visitor has not chosen a theme.
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: light)');
      var onSystem = function () { if (!storedTheme()) { applyTheme(systemTheme(), true); } };
      if (mq.addEventListener) { mq.addEventListener('change', onSystem); }
      else if (mq.addListener) { mq.addListener(onSystem); }
    }

    // Keep other open tabs in step.
    window.addEventListener('storage', function (e) {
      if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) { applyTheme(e.newValue, true); }
    });
  }

  /* ---------- contact details and computed figures ---------- */

  function setHolder(el, show) {
    var holder = el.closest ? el.closest('[data-holder]') : null;
    if (holder) { holder.hidden = !show; }
  }

  function bindDetails() {
    var phone = text(cfg.supportPhone);
    var email = text(cfg.supportEmail);
    var hours = text(cfg.supportHours);
    var address = list(cfg.officeAddress).map(text).filter(Boolean);
    var plans = getPlans();
    var areas = getAreas();
    var speeds = plans.map(function (p) { return p.speedNum; }).filter(function (n) { return isFinite(n) && n > 0; });
    var prices = plans.map(function (p) { return Number(p.price); }).filter(function (n) { return isFinite(n) && n > 0; });
    var cheapest = null;
    plans.forEach(function (p) { var n = Number(p.price); if (isFinite(n) && n > 0 && (!cheapest || n < Number(cheapest.price))) { cheapest = p; } });

    function telHref(value) { var d = value.replace(/[^\d+]/g, ''); return (d.replace(/\D/g, '').length >= 5 && /[1-9]/.test(d)) ? 'tel:' + d : null; }

    all('[data-bind]').forEach(function (el) {
      var kind = el.getAttribute('data-bind');
      var isLink = el.tagName === 'A';

      if (kind === 'phone-link') {
        setHolder(el, !!phone);
        var th = phone ? telHref(phone) : null;
        if (th) { el.setAttribute('href', th); } else { el.removeAttribute('href'); }
      } else if (kind === 'email-link') {
        setHolder(el, !!email);
        if (email && /^[^\s@<>"']+@[^\s@<>"']+$/.test(email)) { el.setAttribute('href', 'mailto:' + email); } else { el.removeAttribute('href'); }
      } else if (kind === 'minplanname') {
        if (cheapest) { el.textContent = cheapest.name; }
      } else if (kind === 'minplandata') {
        if (cheapest) { el.textContent = cheapest.data; }
      } else if (kind === 'minplanvalidity') {
        if (cheapest) { el.textContent = cheapest.validity || '\u2013'; }
      } else if (kind === 'phone') {
        setHolder(el, !!phone);
        if (!phone) { return; }
        el.textContent = phone;
        var digits = phone.replace(/[^\d+]/g, '');
        var realNumber = digits.replace(/\D/g, '').length >= 5 && /[1-9]/.test(digits);
        if (isLink) {
          if (realNumber) { el.setAttribute('href', 'tel:' + digits); } else { el.removeAttribute('href'); }
        }
      } else if (kind === 'email') {
        setHolder(el, !!email);
        if (!email) { return; }
        el.textContent = email;
        if (isLink) {
          if (/^[^\s@<>"']+@[^\s@<>"']+$/.test(email)) { el.setAttribute('href', 'mailto:' + email); } else { el.removeAttribute('href'); }
        }
      } else if (kind === 'hours') {
        setHolder(el, !!hours);
        if (hours) { el.textContent = hours; }
      } else if (kind === 'city') {
        // Shortest useful location line for the compact contact hero card (decorative).
        setHolder(el, address.length > 0);
        if (address.length) { el.textContent = address[address.length - 1]; }
      } else if (kind === 'address') {
        setHolder(el, address.length > 0);
        if (!address.length) { return; }
        el.textContent = '';
        address.forEach(function (line, i) {
          if (i > 0) { el.appendChild(doc.createElement('br')); }
          el.appendChild(doc.createTextNode(line));
        });
      } else if (kind === 'maxspeed') {
        if (speeds.length) { el.textContent = String(Math.max.apply(null, speeds)); }
      } else if (kind === 'minprice') {
        if (prices.length) { el.textContent = formatPrice(Math.min.apply(null, prices)); }
      } else if (kind === 'planCount') {
        el.textContent = String(plans.length);
      } else if (kind === 'areaCount') {
        el.textContent = String(areas.length);
      }
    });
  }

  /* ---------- plans ---------- */

  function planCard(plan, maxSpeed) {
    var features = plan.features.map(function (f) { return '<li>' + icon('check') + '<span>' + esc(f) + '</span></li>'; }).join('');
    var href = 'contact.html?plan=' + encodeURIComponent(plan.name);
    return '' +
      '<article class="plan reveal' + (plan.popular ? ' plan--popular' : '') + '">' +
        '<div class="plan__top"><h3 class="plan__name">' + esc(plan.name) + '</h3>' + (plan.popular ? '<span class="plan__badge">Most Popular</span>' : '') + '</div>' +
        '<p class="plan__speed"><span class="plan__speed-num">' + esc(plan.speed) + '</span><span class="plan__speed-unit">Mbps</span></p>' +
        '<p class="plan__price"><strong>' + esc(formatPrice(plan.price)) + '</strong>' + (plan.validity ? '<span>/ ' + esc(plan.validity) + '</span>' : '') + '</p>' +
        '<dl class="plan__meta">' +
          '<div><dt>Data</dt><dd>' + esc(plan.data) + '</dd></div>' +
          (plan.validity ? '<div><dt>Validity</dt><dd>' + esc(plan.validity) + '</dd></div>' : '') +
        '</dl>' +
        (features ? '<ul class="plan__features">' + features + '</ul>' : '') +
        '<a class="btn ' + (plan.popular ? 'btn--primary' : 'btn--secondary') + '" href="' + esc(href) + '" aria-label="Choose the ' + esc(plan.name) + ' plan">Choose Plan ' + icon('arrow') + '</a>' +
      '</article>';
  }

  function renderPlans() {
    var targets = all('[data-plans]');
    if (!targets.length) { return; }
    var plans = getPlans();
    var maxSpeed = Math.max.apply(null, plans.map(function (p) { return isFinite(p.speedNum) ? p.speedNum : 0; }).concat([0]));

    targets.forEach(function (grid) {
      if (!plans.length) {
        grid.innerHTML = '<p class="notice">Please contact us for our current plans and prices.</p>';
        return;
      }
      var limit = parseInt(grid.getAttribute('data-limit'), 10);
      var shown = plans;
      if (limit > 0 && plans.length > limit) {
        // Keep the Most Popular plan in the highlights, then fill with the others in order.
        var popIndex = -1;
        plans.forEach(function (p, i) { if (p.popular) { popIndex = i; } });
        var picked = [];
        plans.forEach(function (p, i) { if (picked.length < limit - (popIndex >= 0 ? 1 : 0) && i !== popIndex) { picked.push(i); } });
        if (popIndex >= 0) { picked.push(popIndex); }
        picked.sort(function (a, b) { return a - b; });
        shown = picked.map(function (i) { return plans[i]; });
      }
      grid.innerHTML = shown.map(function (p) { return planCard(p, maxSpeed); }).join('');

      // Deterministic column count for the full plans grid so 4, 5 or 6 plans each
      // form complete rows (no orphan) and the cards stay wide enough to avoid awkward wraps.
      if (grid.classList.contains('plan-grid--all')) {
        var n = shown.length, cols = n;
        if (n >= 9) { cols = 5; }
        else if (n === 6) { cols = 3; }
        else if (n === 7 || n === 8) { cols = 4; }
        grid.style.setProperty('--plan-cols', cols);
        // Tablet: 2 columns up to 4 plans, 3 columns for 5+ — keeps every row complete.
        grid.style.setProperty('--plan-cols-t', n <= 4 ? 2 : 3);
      }
    });
  }

  function renderCompare() {
    var body = doc.querySelector('[data-compare]');
    if (!body) { return; }
    var plans = getPlans();
    if (!plans.length) { body.innerHTML = '<tr><td colspan="6">Please contact us for our current plans and prices.</td></tr>'; return; }
    body.innerHTML = plans.map(function (p) {
      var href = 'contact.html?plan=' + encodeURIComponent(p.name);
      return '<tr' + (p.popular ? ' class="is-popular"' : '') + '>' +
        '<td>' + esc(p.name) + (p.popular ? '<span class="badge-mini">Most Popular</span>' : '') + '</td>' +
        '<td class="num">' + esc(p.speed) + ' Mbps</td>' +
        '<td>' + esc(p.data) + '</td>' +
        '<td>' + esc(p.validity || '\u2013') + '</td>' +
        '<td class="num">' + esc(formatPrice(p.price)) + '</td>' +
        '<td><a class="btn btn--secondary btn--sm" href="' + esc(href) + '" aria-label="Choose the ' + esc(p.name) + ' plan">Choose</a></td>' +
      '</tr>';
    }).join('');
  }

  /* ---------- speed-test gauge: scale and needle come from the top plan speed ---------- */

  function renderGauge() {
    var svg = doc.querySelector('svg.gauge');
    if (!svg) { return; }
    var speeds = getPlans().map(function (p) { return p.speedNum; }).filter(function (n) { return isFinite(n) && n > 0; });
    var max = speeds.length ? Math.max.apply(null, speeds) : 500;
    var unit = max >= 250 ? 100 : (max >= 60 ? 20 : 10);
    var scaleMax = Math.max(unit, Math.ceil(max * 1.2 / unit) * unit);
    var frac = Math.min(1, max / scaleMax);
    svg.style.setProperty('--f', frac.toFixed(3));
    all('[data-tick]', svg).forEach(function (t) {
      t.textContent = String(Math.round(scaleMax * Number(t.getAttribute('data-tick'))));
    });
  }

  /* ---------- number count-up (hero speed card and gauge readout), once ---------- */

  function renderCountups() {
    if (prefersReducedMotion) { return; }
    all('[data-countup]').forEach(function (el) {
      var target = parseInt(String(el.textContent).replace(/[^\d]/g, ''), 10);
      if (!isFinite(target) || target <= 0) { return; }
      var start = null;
      el.textContent = '0';
      function step(ts) {
        if (start === null) { start = ts; }
        var t = Math.min(1, (ts - start) / 1400);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = t < 1 ? String(Math.round(target * eased)) : String(target);
        if (t < 1) { window.requestAnimationFrame(step); }
      }
      window.requestAnimationFrame(step);
      window.setTimeout(function () { el.textContent = String(target); }, 2400);
    });
  }

  /* ---------- plans hero: speed-tier bars built from the config plans ---------- */

  function renderPlanBars() {
    var wrap = doc.querySelector('[data-plan-bars]');
    if (!wrap) { return; }
    var plans = getPlans();
    var speeds = plans.map(function (p) { return p.speedNum; }).filter(function (n) { return isFinite(n) && n > 0; });
    if (!speeds.length) { wrap.innerHTML = ''; return; }
    var max = Math.max.apply(null, speeds);
    var shown = plans.slice(0, 8);
    wrap.innerHTML = shown.map(function (p) {
      var h = (isFinite(p.speedNum) && p.speedNum > 0) ? Math.max(12, Math.round(p.speedNum / max * 148)) : 12;
      return '<div class="tier' + (p.popular ? ' is-pop' : '') + '">' +
        '<span class="tier__val">' + esc(p.speed) + '</span>' +
        '<span class="tier__bar" style="height:' + h + 'px"></span>' +
        '<span class="tier__label">' + esc(p.name) + '</span></div>';
    }).join('');
  }

  function renderPlanSelect() {
    var select = byId('fieldPlan');
    if (!select) { return; }
    getPlans().forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.name;
      opt.textContent = p.name + (p.speed ? ' (' + p.speed + ' Mbps)' : '');
      select.appendChild(opt);
    });
  }

  /* ---------- coverage areas and map ---------- */

  // Pins sit on fixed, hand-spaced positions on the map (x, y in map units) so labels never collide.
  // The third value says which side of the pin its label goes on. The first 12 areas are pinned.
  // Positions are kept well inside the land rect (x 36-524, y 30-390) so every pin and its
  // ring/halo stay fully within the map frame with margin at all widths, including mobile.
  var MAP_SLOTS = [
    [96, 82, 'start'], [466, 96, 'end'], [92, 165, 'start'], [466, 172, 'end'],
    [96, 250, 'start'], [466, 300, 'end'], [128, 332, 'start'], [430, 356, 'end'],
    [286, 70, 'middle'], [250, 322, 'middle'], [180, 120, 'start'], [380, 240, 'end']
  ];

  function renderAreas() {
    var areas = getAreas();

    // Coverage hero: label the two "covered home" cards with the first service areas.
    all('[data-cov-label]').forEach(function (t) {
      var i = parseInt(t.getAttribute('data-cov-label'), 10);
      var name = areas[i];
      t.textContent = name ? (name.length > 14 ? name.slice(0, 13) + '\u2026' : name) : '';
    });

    var ul = byId('areaList');
    if (ul) {
      if (!areas.length) {
        ul.innerHTML = '<li><span class="name">Contact us to check service in your area</span></li>';
      } else {
        ul.innerHTML = areas.map(function (a, i) {
          return '<li data-pin-index="' + i + '"><span class="num">' + (i + 1) + '</span><span class="name">' + esc(a) + '</span></li>';
        }).join('');
      }
    }

    var pins = byId('mapPins');
    var rings = byId('mapRings');
    if (pins) {
      var ringHtml = '';
      var pinHtml = '';
      areas.slice(0, MAP_SLOTS.length).forEach(function (name, i) {
        var x = MAP_SLOTS[i][0];
        var y = MAP_SLOTS[i][1];
        var anchor = MAP_SLOTS[i][2];
        var lx = anchor === 'middle' ? 0 : (anchor === 'start' ? 18 : -18);
        var ly = anchor === 'middle' ? -18 : 4.5;
        var label = name.length > 22 ? name.slice(0, 21) + '\u2026' : name;

        ringHtml += '<circle cx="' + x + '" cy="' + y + '" r="34"/>';
        pinHtml += '<g class="map-pin" data-pin="' + i + '" transform="translate(' + x + ' ' + y + ')">' +
          '<circle class="pin-halo" r="18"/>' +
          '<circle class="pin-dot" r="10"/>' +
          '<text class="pin-num" y="3.6">' + (i + 1) + '</text>' +
          '<text class="pin-label" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '">' + esc(label) + '</text>' +
          '</g>';
      });
      if (rings) { rings.innerHTML = ringHtml; }
      pins.innerHTML = pinHtml;
    }

    // Hovering a name highlights its pin, and the other way round.
    function mark(index, on) {
      var li = doc.querySelector('[data-pin-index="' + index + '"]');
      var pin = doc.querySelector('[data-pin="' + index + '"]');
      if (li) { li.classList.toggle('is-active', on); }
      if (pin) { pin.classList.toggle('is-active', on); }
    }
    all('[data-pin-index]').forEach(function (li) {
      var i = li.getAttribute('data-pin-index');
      li.addEventListener('mouseenter', function () { mark(i, true); });
      li.addEventListener('mouseleave', function () { mark(i, false); });
      li.addEventListener('click', function () {
        all('.is-active[data-pin], .is-active[data-pin-index]').forEach(function (el) { el.classList.remove('is-active'); });
        mark(i, true);
      });
    });
    all('[data-pin]').forEach(function (pin) {
      var i = pin.getAttribute('data-pin');
      pin.addEventListener('mouseenter', function () { mark(i, true); });
      pin.addEventListener('mouseleave', function () { mark(i, false); });
    });

    // Search box: filters the list and fades the pins of areas that do not match.
    var filter = byId('areaFilter');
    var empty = byId('areaEmpty');
    if (filter) {
      filter.addEventListener('input', function () {
        var q = filter.value.trim().toLowerCase();
        var shown = 0;
        areas.forEach(function (name, i) {
          var hit = !q || name.toLowerCase().indexOf(q) !== -1;
          var li = doc.querySelector('[data-pin-index="' + i + '"]');
          var pin = doc.querySelector('[data-pin="' + i + '"]');
          if (li) { li.classList.toggle('is-dim', !hit); }
          if (pin) { pin.classList.toggle('is-dim', !hit); }
          if (hit) { shown += 1; }
        });
        if (empty) { empty.hidden = !(areas.length && shown === 0); }
      });
    }
  }

  /* ---------- speed test links ---------- */

  function setupSpeedTest() {
    var links = all('[data-speedtest]');
    if (!links.length) { return; }
    var note = byId('speedTestNote');
    var ok = isUsableUrl(cfg.speedTestUrl);
    var url = text(cfg.speedTestUrl);

    if (note) { note.hidden = true; }

    if (ok) {
      links.forEach(function (a) {
        a.setAttribute('href', url);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      });
    } else {
      // The placeholder notice appears only after the visitor clicks, never by default.
      links.forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          if (note) {
            note.hidden = false;
            if (typeof note.scrollIntoView === 'function') { note.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' }); }
          }
        });
      });
    }
  }

  /* ---------- mobile navigation ---------- */

  function setupNav() {
    var toggle = byId('navToggle');
    var nav = byId('siteNav');
    if (!toggle || !nav) { return; }

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { setOpen(false); } });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !toggle.contains(e.target)) { setOpen(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) { setOpen(false); } });
    root.__a1nCloseNav = function () { setOpen(false); };
  }

  function setupHeaderShadow() {
    var header = doc.querySelector('.site-header');
    if (!header) { return; }
    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', (window.pageYOffset || root.scrollTop || 0) > 8);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- FAQ accordion (one open at a time) ---------- */

  function setupFaq() {
    var wrap = byId('faqList');
    if (!wrap) { return; }
    var buttons = all('.faq__q', wrap);

    function setState(btn, open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var item = btn.closest ? btn.closest('.faq__item') : null;
      if (item) { item.classList.toggle('is-open', open); }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var willOpen = btn.getAttribute('aria-expanded') !== 'true';
        buttons.forEach(function (other) { setState(other, false); });
        setState(btn, willOpen);
      });
    });
  }

  /* ---------- enquiry form (nothing is sent anywhere) ---------- */

  function setupForm() {
    var form = byId('contactForm');
    var status = byId('formStatus');
    var statusText = byId('formStatusText');
    var errorBox = byId('formError');
    var errorText = byId('formErrorText');
    var nameField = byId('fieldName');
    var phoneField = byId('fieldPhone');
    var emailField = byId('fieldEmail');
    var planField = byId('fieldPlan');
    var messageField = byId('fieldMessage');
    if (!form || !status || !nameField || !phoneField || !messageField) { return; }

    function clearInvalid() {
      [nameField, phoneField, emailField, messageField].forEach(function (f) { if (f) { f.removeAttribute('aria-invalid'); } });
    }

    function fail(message, field) {
      clearInvalid();
      field.setAttribute('aria-invalid', 'true');
      status.hidden = true;
      if (errorText) { errorText.textContent = message; }
      if (errorBox) { errorBox.hidden = false; }
      field.focus();
    }

    // Arriving from a Choose Plan button: pre-select that plan (only names that exist in the settings are accepted).
    try {
      var params = new URLSearchParams(window.location.search);
      var wanted = text(params.get('plan'));
      var match = getPlans().filter(function (p) { return p.name === wanted; })[0];
      if (match) {
        if (planField) { planField.value = match.name; }
        if (!messageField.value.trim()) {
          messageField.value = 'I am interested in the ' + match.name + ' plan' + (match.speed ? ' (' + match.speed + ' Mbps)' : '') + '. Please contact me to arrange a connection.';
        }
      }
    } catch (e) { /* older browser: skip the pre-fill */ }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = nameField.value.trim();
      var phone = phoneField.value.trim();
      var email = emailField ? emailField.value.trim() : '';
      var message = messageField.value.trim();
      var digitCount = phone.replace(/\D/g, '').length;

      if (!name) { fail('Please enter your name.', nameField); return; }
      if (!/^[0-9 +\-]{7,18}$/.test(phone) || digitCount < 7 || digitCount > 15) {
        fail('Please enter a valid phone number with 7 to 15 digits. You can use spaces, + and -.', phoneField);
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail('Please enter a valid email address, or leave the field empty.', emailField); return; }
      if (!message) { fail('Please tell us how we can help.', messageField); return; }

      clearInvalid();
      if (errorBox) { errorBox.hidden = true; }
      if (statusText) { statusText.textContent = 'Thank you, ' + name + '. Your enquiry has been submitted. Our team will contact you on ' + phone + ' as soon as possible.'; }
      form.hidden = true;
      status.hidden = false;
      form.reset();
      if (typeof status.scrollIntoView === 'function') { status.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' }); }
      var reset = byId('formReset');
      if (reset) { reset.focus(); }
    });

    var resetBtn = byId('formReset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        status.hidden = true;
        form.hidden = false;
        if (errorBox) { errorBox.hidden = true; }
        clearInvalid();
        if (nameField) { nameField.focus(); }
      });
    }

    form.addEventListener('input', function (e) {
      if (e.target && e.target.removeAttribute) { e.target.removeAttribute('aria-invalid'); }
      if (errorBox) { errorBox.hidden = true; }
    });
  }

  /* ---------- scroll reveal ---------- */

  // Content is visible by default (no JS, print, full-page screenshots). Only when scripting works, an
  // IntersectionObserver exists and motion is allowed do items start hidden; a timer and the print event
  // reveal anything still hidden, so nothing can stay invisible.
  function setupReveal() {
    var items = all('.reveal');
    if (!items.length || !('IntersectionObserver' in window) || prefersReducedMotion) { return; }

    var observer = null;
    function showAll() {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      if (observer) { observer.disconnect(); }
    }

    try {
      observer = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });

      items.forEach(function (el, i) {
        var prev = el.previousElementSibling;
        var n = 0;
        while (prev && prev.classList.contains('reveal') && n < 4) { n += 1; prev = prev.previousElementSibling; }
        if (n) {
          el.style.transitionDelay = (n * 70) + 'ms';
          window.setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        }
        observer.observe(el);
      });
      root.classList.add('reveal-ready');
    } catch (e) { showAll(); return; }

    // A visitor who has not scrolled after 3 seconds (or a tool that captures the whole page at once) gets everything shown.
    var scrolled = false;
    window.addEventListener('scroll', function () { scrolled = true; }, { passive: true, once: true });
    window.setTimeout(function () { if (!scrolled) { showAll(); } }, 3000);
    window.addEventListener('beforeprint', showAll);
  }

  /* ---------- Sign In modal with embedded login ---------- */

  function setupLogin() {
    var modal = byId('loginModal');
    var frame = byId('loginFrame');
    var loader = byId('loginLoader');
    var fallback = byId('loginFallback');
    var fallbackMsg = byId('loginFallbackMsg');
    var fallbackLink = byId('loginFallbackLink');
    var help = byId('loginHelp');
    var helpLink = byId('loginHelpLink');
    var closeBtn = byId('loginClose');
    if (!modal || !frame || !closeBtn) { return; }

    var url = text(cfg.loginUrl);
    var urlOk = isUsableUrl(url);
    var insecure = urlOk && isInsecureForPage(url);
    var started = false;
    var loaded = false;
    var timer = null;
    var opener = null;
    var inertTargets = all('.site-header, main, .site-footer, .skip-link');

    function clearTimer() { if (timer) { window.clearTimeout(timer); timer = null; } }

    function showFallback(message, withLink) {
      clearTimer();
      if (loader) { loader.hidden = true; }
      if (fallbackMsg) { fallbackMsg.textContent = message; }
      if (fallbackLink) {
        if (withLink) { fallbackLink.setAttribute('href', url); fallbackLink.hidden = false; }
        else { fallbackLink.hidden = true; }
      }
      if (fallback) { fallback.hidden = false; }
    }

    function onFrameLoad() {
      if (!started) { return; }
      try {
        if (frame.contentWindow && frame.contentWindow.location.href === 'about:blank') { return; }
      } catch (err) { /* cross-origin page: a real page has loaded */ }
      loaded = true;
      clearTimer();
      if (loader) { loader.hidden = true; }
      if (fallback) { fallback.hidden = true; }
      frame.hidden = false;
    }

    function startLoad() {
      started = true;
      loaded = false;
      if (fallback) { fallback.hidden = true; }
      if (loader) { loader.hidden = false; }
      frame.hidden = false;
      frame.setAttribute('src', url);
      clearTimer();
      timer = window.setTimeout(function () {
        if (!loaded) { showFallback('The login page is taking longer than expected to load. You can open it using the link below.', true); }
      }, LOGIN_TIMEOUT_MS);
    }

    function focusables() {
      return all('button, a[href], iframe, [tabindex]:not([tabindex="-1"])', modal).filter(function (el) {
        return !el.disabled && (el.offsetWidth || el.offsetHeight || el.getClientRects().length);
      });
    }

    function lockScroll() {
      var gap = window.innerWidth - root.clientWidth;
      if (gap > 0) { doc.body.style.paddingRight = gap + 'px'; }
      doc.body.classList.add('is-locked');
      inertTargets.forEach(function (el) { el.setAttribute('inert', ''); });
    }

    function unlockScroll() {
      doc.body.classList.remove('is-locked');
      doc.body.style.paddingRight = '';
      inertTargets.forEach(function (el) { el.removeAttribute('inert'); });
    }

    function open(trigger) {
      opener = trigger || doc.activeElement;
      if (typeof root.__a1nCloseNav === 'function') { root.__a1nCloseNav(); }
      modal.hidden = false;
      lockScroll();

      if (!urlOk || insecure) {
        frame.hidden = true;
        if (loader) { loader.hidden = true; }
        if (help) { help.hidden = true; }
        showFallback(insecure
          ? 'The customer login cannot be shown here because its address is not secure (it starts with plain http). Please contact our support team for help with your account.'
          : 'The customer login link has not been set up yet. Please check back soon, or contact our support team for help with your account.', false);
      } else {
        if (help) { help.hidden = false; }
        if (helpLink) { helpLink.setAttribute('href', url); }
        startLoad();
      }
      closeBtn.focus();
    }

    function close() {
      if (modal.hidden) { return; }
      modal.hidden = true;
      unlockScroll();
      // Unload the login page so a signed-in portal page is not left on screen for the next visitor.
      clearTimer();
      if (started) { frame.setAttribute('src', 'about:blank'); }
      started = false;
      loaded = false;
      if (opener && typeof opener.focus === 'function') { opener.focus(); }
      opener = null;
    }

    frame.addEventListener('load', onFrameLoad);
    // Iframes do not fire "error" for blocked or failed pages, so only "load" and the timeout are used.

    all('[data-open-login]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); open(el); });
    });

    closeBtn.addEventListener('click', close);
    all('[data-close-login]', modal).forEach(function (el) { el.addEventListener('click', close); });

    doc.addEventListener('keydown', function (e) {
      if (modal.hidden) { return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') { return; }

      var items = focusables();
      if (!items.length) { e.preventDefault(); return; }
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !modal.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (doc.activeElement === last || !modal.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- footer year ---------- */

  function setYear() {
    var el = byId('year');
    if (el) { el.textContent = String(new Date().getFullYear()); }
  }

  /* ---------- start ---------- */

  function init() {
    safely(setupTheme);
    safely(bindDetails);
    safely(renderPlans);
    safely(renderCompare);
    safely(renderPlanBars);
    safely(renderGauge);
    safely(renderCountups);
    safely(renderPlanSelect);
    safely(renderAreas);
    safely(setupSpeedTest);
    safely(setupNav);
    safely(setupHeaderShadow);
    safely(setupFaq);
    safely(setupForm);
    safely(setupLogin);
    safely(setYear);
    safely(setupReveal);
  }

  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
