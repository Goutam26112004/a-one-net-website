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

    all('[data-bind]').forEach(function (el) {
      var kind = el.getAttribute('data-bind');
      var isLink = el.tagName === 'A';

      if (kind === 'phone') {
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

  function planCard(plan, maxSpeed, compact) {
    var pct = (isFinite(plan.speedNum) && maxSpeed > 0) ? Math.max(8, Math.round(plan.speedNum / maxSpeed * 100)) : 0;
    var features = plan.features.map(function (f) { return '<li>' + icon('check') + '<span>' + esc(f) + '</span></li>'; }).join('');
    var href = 'contact.html?plan=' + encodeURIComponent(plan.name);
    return '' +
      '<article class="plan card reveal' + (plan.popular ? ' plan--popular' : '') + (compact ? ' plan--compact' : '') + '">' +
        (plan.popular ? '<span class="plan__badge">Most Popular</span>' : '') +
        '<h3 class="plan__name">' + esc(plan.name) + '</h3>' +
        '<p class="plan__speed"><span class="plan__speed-num">' + esc(plan.speed) + '</span><span class="plan__speed-unit">Mbps</span></p>' +
        (pct ? '<div class="plan__meter" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' : '') +
        '<p class="plan__price"><strong>' + esc(formatPrice(plan.price)) + '</strong>' + (plan.validity ? '<span>/ ' + esc(plan.validity) + '</span>' : '') + '</p>' +
        '<dl class="plan__meta">' +
          '<div><dt>Data</dt><dd>' + esc(plan.data) + '</dd></div>' +
          (plan.validity ? '<div><dt>Validity</dt><dd>' + esc(plan.validity) + '</dd></div>' : '') +
        '</dl>' +
        (features ? '<ul class="plan__features">' + features + '</ul>' : '') +
        '<a class="btn ' + (plan.popular ? 'btn--primary' : 'btn--ghost') + '" href="' + esc(href) + '" aria-label="Choose the ' + esc(plan.name) + ' plan">Choose Plan ' + icon('arrow') + '</a>' +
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
      var compact = grid.getAttribute('data-compact') === 'true';
      grid.innerHTML = shown.map(function (p) { return planCard(p, maxSpeed, compact); }).join('');
    });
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

  // Pins are placed on rings around the hub tower. Angles are degrees, rho is the distance from the hub (0 to 1).
  var MAP = { hubX: 320, hubY: 232, rx: 215, ry: 160 };
  var MAP_SLOTS = [
    [35, 0.38], [125, 0.4], [215, 0.38], [305, 0.4],
    [-12, 0.8], [40, 0.74], [88, 0.8], [142, 0.74], [190, 0.8], [234, 0.74], [276, 0.8], [326, 0.74]
  ];

  function renderAreas() {
    var areas = getAreas();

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
    var spokes = byId('mapSpokes');
    var rings = byId('mapRings');
    if (!pins) { return; }

    var spokeHtml = '';
    var ringHtml = '';
    var pinHtml = '';
    areas.slice(0, MAP_SLOTS.length).forEach(function (name, i) {
      var a = MAP_SLOTS[i][0] * Math.PI / 180;
      var rho = MAP_SLOTS[i][1];
      var x = MAP.hubX + Math.cos(a) * MAP.rx * rho;
      var y = MAP.hubY + Math.sin(a) * MAP.ry * rho;
      var cx = Math.cos(a);
      var anchor = Math.abs(cx) < 0.22 ? 'middle' : (cx > 0 ? 'start' : 'end');
      var lx = anchor === 'middle' ? 0 : (cx > 0 ? 18 : -18);
      var ly = anchor === 'middle' ? (Math.sin(a) > 0 ? 32 : -20) : 5;
      var label = name.length > 22 ? name.slice(0, 21) + '\u2026' : name;
      var mx = (MAP.hubX + x) / 2 + (y - MAP.hubY) * 0.12;
      var my = (MAP.hubY + y) / 2 - (x - MAP.hubX) * 0.12;
      var fx = x.toFixed(1);
      var fy = y.toFixed(1);

      spokeHtml += '<path d="M' + MAP.hubX + ' ' + MAP.hubY + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + fx + ' ' + fy + '"/>';
      ringHtml += '<circle cx="' + fx + '" cy="' + fy + '" r="46"/>';
      pinHtml += '<g class="map-pin" data-pin="' + i + '" transform="translate(' + fx + ' ' + fy + ')">' +
        '<circle class="pin-pulse" r="16" style="fill:none;stroke:var(--accent);stroke-width:1.5;animation-delay:' + ((i % 4) * 0.7).toFixed(1) + 's"/>' +
        '<circle class="pin-dot" r="10" style="fill:url(#mpPinGrad);stroke:var(--map-halo);stroke-width:2.5"/>' +
        '<text class="pin-num" text-anchor="middle" y="4" style="font-size:11px;font-weight:800;fill:var(--on-accent)">' + (i + 1) + '</text>' +
        '<text class="pin-label" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '" style="font-size:13px;font-weight:700;fill:var(--text);paint-order:stroke;stroke:var(--map-halo);stroke-width:4px;stroke-linejoin:round">' + esc(label) + '</text>' +
        '</g>';
    });
    if (spokes) { spokes.innerHTML = spokeHtml; }
    if (rings) { rings.innerHTML = ringHtml; }
    pins.innerHTML = pinHtml;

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
    });
    all('[data-pin]').forEach(function (pin) {
      var i = pin.getAttribute('data-pin');
      pin.addEventListener('mouseenter', function () { mark(i, true); });
      pin.addEventListener('mouseleave', function () { mark(i, false); });
    });
  }

  /* ---------- speed test links ---------- */

  function setupSpeedTest() {
    var links = all('[data-speedtest]');
    if (!links.length) { return; }
    var note = byId('speedTestNote');
    var ok = isUsableUrl(cfg.speedTestUrl);
    var url = text(cfg.speedTestUrl);

    if (ok) {
      links.forEach(function (a) {
        a.setAttribute('href', url);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      });
      if (note) { note.hidden = true; }
    } else {
      if (note) { note.hidden = false; }
      if (note) {
        links.forEach(function (a) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            note.hidden = false;
            if (typeof note.scrollIntoView === 'function') { note.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' }); }
          });
        });
      }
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
      var panel = byId(btn.getAttribute('aria-controls'));
      if (panel) { panel.hidden = !open; }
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

    function fail(message, field) {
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

      if (errorBox) { errorBox.hidden = true; }
      if (statusText) { statusText.textContent = 'Thank you, ' + name + '. Your enquiry has been submitted. Our team will contact you on ' + phone + ' as soon as possible.'; }
      status.hidden = false;
      form.reset();
    });

    form.addEventListener('input', function () {
      status.hidden = true;
      if (errorBox) { errorBox.hidden = true; }
    });
  }

  /* ---------- scroll reveal ---------- */

  function setupReveal() {
    var items = all('.reveal');
    if (!items.length || !('IntersectionObserver' in window) || prefersReducedMotion) { return; }

    root.classList.add('reveal-ready');
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

    items.forEach(function (el) { observer.observe(el); });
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
