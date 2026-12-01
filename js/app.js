/* A-One-Net site script
 * Plain JavaScript, no libraries, no modules (works from file:// too).
 * All changeable details come from window.A1N_CONFIG, defined at the top of index.html.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var cfg = (window && window.A1N_CONFIG) || {};

  var prefersReducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var LOGIN_TIMEOUT_MS = 12000;

  /* ---------- helpers ---------- */

  function byId(id) { return doc.getElementById(id); }

  function text(value) {
    return (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '';
  }

  function list(value) {
    return Array.isArray(value) ? value : [];
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  // A link counts as "set" when it is a full web address (http or https) or a path on this site
  // (for example /login/ or login.php). Placeholder text, other schemes (javascript:, data:)
  // and protocol-relative or backslash forms are treated as "not set".
  function isUsableUrl(value) {
    var v = text(value);
    if (!v || /\s/.test(v) || /\\/.test(v)) { return false; }
    if (/^put-.*-here$/i.test(v)) { return false; }
    if (/^https?:\/\/[^\/]/i.test(v)) { return true; }
    if (/^[a-z][a-z0-9+.\-]*:/i.test(v) || /^\/\//.test(v)) { return false; }
    return /[\/.]/.test(v);
  }

  // Plain http cannot be framed on an https page (browsers block it) and would send a password in clear text.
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

  /* ---------- contact details (phone, email, address, hours) ---------- */

  function bindContactDetails() {
    var phone = text(cfg.supportPhone);
    var email = text(cfg.supportEmail);
    var hours = text(cfg.supportHours);
    var address = list(cfg.officeAddress).map(text).filter(Boolean);

    var nodes = doc.querySelectorAll('[data-bind]');
    Array.prototype.forEach.call(nodes, function (el) {
      var kind = el.getAttribute('data-bind');
      var holder = el.closest('li');

      if (kind === 'phone') {
        if (!phone) { if (holder) { holder.hidden = true; } return; }
        el.textContent = phone;
        var digits = phone.replace(/[^\d+]/g, '');
        if (digits.replace(/\D/g, '').length >= 5) { el.setAttribute('href', 'tel:' + digits); }
        else { el.removeAttribute('href'); }
      } else if (kind === 'email') {
        if (!email) { if (holder) { holder.hidden = true; } return; }
        el.textContent = email;
        if (/^[^\s@]+@[^\s@]+$/.test(email)) { el.setAttribute('href', 'mailto:' + email); }
        else { el.removeAttribute('href'); }
      } else if (kind === 'hours') {
        if (!hours) { if (holder) { holder.hidden = true; } return; }
        el.textContent = hours;
      } else if (kind === 'address') {
        if (!address.length) { if (holder) { holder.hidden = true; } return; }
        el.textContent = '';
        address.forEach(function (line, i) {
          if (i > 0) { el.appendChild(doc.createElement('br')); }
          el.appendChild(doc.createTextNode(line));
        });
      }
    });
  }

  /* ---------- plans ---------- */

  function renderPlans() {
    var grid = byId('plansGrid');
    if (!grid) { return; }

    var plans = list(cfg.plans).filter(function (p) { return p && typeof p === 'object'; });
    if (!plans.length) {
      grid.innerHTML = '<p class="notice">Please contact us for our current plans and prices.</p>';
      return;
    }

    var popularShown = false;
    var html = plans.map(function (plan) {
      var name = text(plan.name) || 'Plan';
      var speed = text(plan.speed);
      var data = text(plan.data) || 'Unlimited';
      var validity = text(plan.validity);
      var isPopular = plan.popular === true && !popularShown;
      if (isPopular) { popularShown = true; }

      var features = list(plan.features).map(text).filter(Boolean).map(function (f) {
        return '<li>' + esc(f) + '</li>';
      }).join('');

      return '' +
        '<article class="plan reveal' + (isPopular ? ' plan--popular' : '') + '">' +
          (isPopular ? '<span class="plan__badge">Most Popular</span>' : '') +
          '<h3 class="plan__name">' + esc(name) + '</h3>' +
          '<p class="plan__speed"><span class="plan__speed-num">' + esc(speed) + '</span><span class="plan__speed-unit">Mbps</span></p>' +
          '<p class="plan__price">' + esc(formatPrice(plan.price)) + '</p>' +
          '<dl class="plan__meta">' +
            '<div><dt>Data</dt><dd>' + esc(data) + '</dd></div>' +
            (validity ? '<div><dt>Validity</dt><dd>' + esc(validity) + '</dd></div>' : '') +
          '</dl>' +
          (features ? '<ul class="plan__features">' + features + '</ul>' : '') +
          '<button type="button" class="btn btn-primary" data-plan-name="' + esc(name) + '" data-plan-speed="' + esc(speed) + '" aria-label="Choose ' + esc(name) + ' plan">Choose Plan</button>' +
        '</article>';
    }).join('');

    grid.innerHTML = html;
  }

  /* ---------- coverage areas ---------- */

  function renderAreas() {
    var ul = byId('areaList');
    if (!ul) { return; }
    var areas = list(cfg.coverageAreas).map(text).filter(Boolean);
    if (!areas.length) {
      ul.innerHTML = '<li>Contact us to check service in your area</li>';
      return;
    }
    ul.innerHTML = areas.map(function (a) { return '<li class="reveal">' + esc(a) + '</li>'; }).join('');
  }

  /* ---------- speed test link ---------- */

  function setupSpeedTest() {
    var btn = byId('speedTestBtn');
    var note = byId('speedTestNote');
    if (!btn) { return; }

    if (isUsableUrl(cfg.speedTestUrl)) {
      btn.setAttribute('href', text(cfg.speedTestUrl));
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');
      if (note) { note.hidden = true; }
    } else {
      if (note) { note.hidden = false; }
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (note) { note.hidden = false; }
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

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { setOpen(false); }
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    doc.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });
  }

  function setupActiveNav() {
    if (!('IntersectionObserver' in window)) { return; }
    var links = Array.prototype.slice.call(doc.querySelectorAll('.nav__link'));
    var sections = Array.prototype.slice.call(doc.querySelectorAll('main section[id]'));
    if (!links.length || !sections.length) { return; }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var id = entry.target.id;
        links.forEach(function (a) {
          var active = a.getAttribute('href') === '#' + id;
          a.classList.toggle('is-active', active);
          if (active) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- FAQ accordion (one open at a time) ---------- */

  function setupFaq() {
    var wrap = byId('faqList');
    if (!wrap) { return; }
    var buttons = Array.prototype.slice.call(wrap.querySelectorAll('.faq__q'));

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

  var lastPrefill = '';

  function setupForm() {
    var form = byId('contactForm');
    var status = byId('formStatus');
    var errorBox = byId('formError');
    var nameField = byId('fieldName');
    var phoneField = byId('fieldPhone');
    var messageField = byId('fieldMessage');
    if (!form || !status || !nameField || !phoneField || !messageField) { return; }

    function fail(message, field) {
      status.hidden = true;
      if (errorBox) { errorBox.textContent = message; errorBox.hidden = false; }
      field.focus();
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = nameField.value.trim();
      var phone = phoneField.value.trim();
      var message = messageField.value.trim();
      var digitCount = phone.replace(/\D/g, '').length;

      if (!name) { fail('Please enter your name.', nameField); return; }
      if (!/^[0-9 +\-]{7,18}$/.test(phone) || digitCount < 7 || digitCount > 15) {
        fail('Please enter a valid phone number with 7 to 15 digits. You can use spaces, + and -.', phoneField);
        return;
      }
      if (!message) { fail('Please tell us how we can help.', messageField); return; }

      if (errorBox) { errorBox.hidden = true; }
      status.textContent = 'Thank you, ' + name + '. Your enquiry has been submitted. Our team will contact you on ' + phone + ' as soon as possible.';
      status.hidden = false;
      form.reset();
      lastPrefill = '';
    });

    form.addEventListener('input', function () {
      status.hidden = true;
      if (errorBox) { errorBox.hidden = true; }
    });
  }

  function setupPlanButtons() {
    var grid = byId('plansGrid');
    var contact = byId('contact');
    var messageField = byId('fieldMessage');
    if (!grid || !contact) { return; }

    grid.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-plan-name]') : null;
      if (!btn) { return; }

      var name = btn.getAttribute('data-plan-name');
      var speed = btn.getAttribute('data-plan-speed');
      if (messageField && (!messageField.value.trim() || messageField.value === lastPrefill)) {
        lastPrefill = 'I am interested in the ' + name + ' plan' + (speed ? ' (' + speed + ' Mbps)' : '') + '. Please contact me to arrange a connection.';
        messageField.value = lastPrefill;
      }

      if (typeof contact.scrollIntoView === 'function') {
        contact.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      } else {
        window.location.hash = 'contact';
      }

      var nameField = byId('fieldName');
      if (nameField && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
        try { nameField.focus({ preventScroll: true }); } catch (err) { nameField.focus(); }
      }
    });
  }

  /* ---------- scroll reveal ---------- */

  function setupReveal() {
    var items = doc.querySelectorAll('.reveal');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window) || prefersReducedMotion) { return; }

    root.classList.add('js');
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    Array.prototype.forEach.call(items, function (el) { observer.observe(el); });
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
    var inertTargets = Array.prototype.slice.call(doc.querySelectorAll('.site-header, main, .site-footer, .skip-link'));

    function clearTimer() {
      if (timer) { window.clearTimeout(timer); timer = null; }
    }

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
        if (!loaded) {
          showFallback('The login page is taking longer than expected to load. You can open it using the link below.', true);
        }
      }, LOGIN_TIMEOUT_MS);
    }

    function focusables() {
      return Array.prototype.filter.call(
        modal.querySelectorAll('button, a[href], iframe, [tabindex]:not([tabindex="-1"])'),
        function (el) { return !el.disabled && (el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
      );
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
      modal.hidden = false;
      lockScroll();

      if (!urlOk || insecure) {
        frame.hidden = true;
        if (loader) { loader.hidden = true; }
        if (help) { help.hidden = true; }
        showFallback(insecure
          ? 'The customer login cannot be shown here because its address is not secure (it starts with http). Please contact our support team for help with your account.'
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
    // Note: iframes do not fire "error" for blocked or failed pages, so only "load" and the timeout are used.

    Array.prototype.forEach.call(doc.querySelectorAll('#signInBtn, [data-open-login]'), function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        open(el);
      });
    });

    closeBtn.addEventListener('click', close);
    Array.prototype.forEach.call(modal.querySelectorAll('[data-close-login]'), function (el) {
      el.addEventListener('click', close);
    });

    doc.addEventListener('keydown', function (e) {
      if (modal.hidden) { return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') { return; }

      var items = focusables();
      if (!items.length) { e.preventDefault(); return; }
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !modal.contains(doc.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (doc.activeElement === last || !modal.contains(doc.activeElement))) {
        e.preventDefault(); first.focus();
      }
    });
  }

  /* ---------- footer year ---------- */

  function setYear() {
    var el = byId('year');
    if (el) { el.textContent = String(new Date().getFullYear()); }
  }

  /* ---------- start ---------- */

  function safely(fn) {
    try { fn(); } catch (err) { if (window.console && console.error) { console.error('A-One-Net script error:', err); } }
  }

  function init() {
    safely(bindContactDetails);
    safely(renderPlans);
    safely(renderAreas);
    safely(setupSpeedTest);
    safely(setupNav);
    safely(setupActiveNav);
    safely(setupFaq);
    safely(setupForm);
    safely(setupPlanButtons);
    safely(setupLogin);
    safely(setYear);
    safely(setupReveal);
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
