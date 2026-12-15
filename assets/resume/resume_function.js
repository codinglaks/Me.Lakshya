/* Me.Lakshya Resumes — script
   Theme toggle, resume switcher (dropdown), deep links */
(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;

  /* ---------- Theme (shares the "theme" key with the portfolio) ---------- */
  const themeBtn = document.getElementById('themeToggle');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      const dark = theme === 'dark';
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- Resume switcher ---------- */
  const wrap = document.getElementById('resumeSelect');
  const toggle = document.getElementById('resumeToggle');
  const menu = document.getElementById('resumeMenu');
  const viewing = document.getElementById('viewingName');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const resumes = Array.from(document.querySelectorAll('.resume'));
  const opts = menu ? Array.from(menu.querySelectorAll('[role="option"]')) : [];

  const HASH = { web: 'web-developer', photo: 'photo-editor', video: 'video-editor' };
  const COLOR = { web: '#7C4DFF', photo: '#F59E0B', video: '#06B6D4' };
  const KEY_FROM_HASH = {};
  Object.keys(HASH).forEach(function (k) { KEY_FROM_HASH[HASH[k]] = k; KEY_FROM_HASH[k] = k; });

  let active = 'web';
  let hi = 0;

  function show(key, opts2) {
    if (!HASH[key]) key = 'web';
    opts2 = opts2 || {};
    active = key;
    body.setAttribute('data-resume', key);

    resumes.forEach(function (r) {
      const on = r.dataset.resume === key;
      r.hidden = !on;
      r.classList.remove('is-entering');
      if (on) {
        // restart the entrance animation
        void r.offsetWidth;
        if (!opts2.silent) r.classList.add('is-entering');
        if (viewing) viewing.textContent = r.dataset.title;
        document.title = 'Lakshya Singh — ' + r.dataset.title + ' Resume';
      }
    });
    opts.forEach(function (o) { o.setAttribute('aria-selected', String(o.dataset.resume === key)); });
    if (themeMeta) themeMeta.setAttribute('content', COLOR[key]);

    if (!opts2.noHash) {
      try { history.replaceState(null, '', '#' + HASH[key]); } catch (e) { /* file:// or sandbox */ }
    }
  }

  /* dropdown behaviour */
  function setHighlight(i) {
    hi = (i + opts.length) % opts.length;
    opts.forEach(function (o, k) { o.classList.toggle('is-active', k === hi); });
    menu.setAttribute('aria-activedescendant', opts[hi].id);
  }
  function openMenu() {
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    setHighlight(opts.findIndex(function (o) { return o.dataset.resume === active; }));
  }
  function closeMenu(focusToggle) {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    opts.forEach(function (o) { o.classList.remove('is-active'); });
    if (focusToggle) toggle.focus();
  }

  if (wrap && toggle && menu) {
    toggle.addEventListener('click', function () {
      if (menu.classList.contains('is-open')) closeMenu();
      else { openMenu(); menu.focus({ preventScroll: true }); }
    });
    toggle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); menu.focus({ preventScroll: true }); }
    });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(hi + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(hi - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setHighlight(0); }
      else if (e.key === 'End') { e.preventDefault(); setHighlight(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(opts[hi].dataset.resume); closeMenu(true); }
      else if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      else if (e.key === 'Tab') { closeMenu(); }
    });
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { show(o.dataset.resume); closeMenu(true); });
      o.addEventListener('mousemove', function () { if (hi !== i) setHighlight(i); });
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) closeMenu(); });
  }

  /* deep links: resume.html#photo-editor, #video-editor, #web-developer */
  function fromHash() {
    const h = (location.hash || '').replace('#', '').toLowerCase();
    return KEY_FROM_HASH[h] || null;
  }
  window.addEventListener('hashchange', function () {
    const k = fromHash();
    if (k && k !== active) show(k, { noHash: true });
  });
  show(fromHash() || 'web', { silent: true, noHash: !fromHash() });

  /* ---------- Pinch-zoom: drop heavy effects while zoomed in ---------- */
  if (window.visualViewport) {
    const vv = window.visualViewport;
    let zt;
    vv.addEventListener('resize', function () {
      clearTimeout(zt);
      zt = setTimeout(function () { root.classList.toggle('is-zoomed', vv.scale > 1.02); }, 80);
    });
  }

})();