/* Me.Lakshya portfolio script */
(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header state on scroll */
  let lastScrollState = false;
  function updateHeaderState() {
    const scrolled = window.scrollY > 8;
    if (scrolled !== lastScrollState) {
      header.classList.toggle('is-scrolled', scrolled);
      lastScrollState = scrolled;
    }
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* Scroll reveal (IntersectionObserver)
     Items already on screen stay visible straight away; only items below the fold fade in. */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    const pendingEls = revealEls.filter((el) => el.getBoundingClientRect().top >= viewportH * 0.95);
    pendingEls.forEach((el) => el.classList.add('is-pending'));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        let order = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          // Small stagger for items revealed together; cleared afterwards so hover effects stay instant
          el.style.transitionDelay = Math.min(order++, 4) * 70 + 'ms';
          el.classList.add('is-visible');
          el.classList.remove('is-pending');
          observer.unobserve(el);
          window.setTimeout(() => { el.style.transitionDelay = ''; }, 1000);
        });
      },
      { threshold: 0, rootMargin: '0px 0px -30px 0px' }
    );
    pendingEls.forEach((el) => revealObserver.observe(el));
  }

  /* Profile photo tilt (mouse devices only) */
  const heroFrame = document.querySelector('.pf-avatar');
  const supportsHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (heroFrame && supportsHoverFine && !prefersReducedMotion) {
    const maxTilt = 6; // degrees
    let ticking = false;
    let targetX = 0, targetY = 0;

    heroFrame.addEventListener('mousemove', (e) => {
      const rect = heroFrame.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = py * -maxTilt;
      targetY = px * maxTilt;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          heroFrame.style.transform = `perspective(700px) rotateX(${targetX}deg) rotateY(${targetY}deg)`;
          ticking = false;
        });
        ticking = true;
      }
    });

    heroFrame.addEventListener('mouseleave', () => {
      heroFrame.style.transform = '';
    });
  }

  /* Theme toggle (saved in localStorage) */
  const themeBtn = document.getElementById('themeToggle');
  const root = document.documentElement;
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      const dark = theme === 'dark';
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }
  applyTheme(root.getAttribute('data-theme') || 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* Social dropdowns (YouTube / Instagram) */
  const drops = Array.from(document.querySelectorAll('.link-drop'));
  function closeDrops(except) {
    drops.forEach((d) => {
      if (d === except) return;
      d.classList.remove('is-open');
      const t = d.querySelector('.drop-toggle');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }
  drops.forEach((drop) => {
    const toggle = drop.querySelector('.drop-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      const willOpen = !drop.classList.contains('is-open');
      closeDrops(drop);
      drop.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.link-drop')) closeDrops();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrops();
  });

  /* Smooth anchor scrolling */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length < 2) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });
})();

/* ===== Scroll progress line ===== */
(function () {
  'use strict';
  const bar = document.querySelector('.scroll-progress span');
  if (!bar) return;
  let ticking = false;
  function update() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
    bar.style.transform = 'scaleX(' + p + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  let resizeTick = false;
  window.addEventListener('resize', function () {
    if (!resizeTick) { resizeTick = true; window.requestAnimationFrame(function () { resizeTick = false; update(); }); }
  }, { passive: true });
  update();
})();


/* ===== GitHub profile popup (live stats + contribution snake) ===== */
(function () {
  'use strict';
  const chip = document.getElementById('githubChip');
  const modal = document.getElementById('ghModal');
  if (!chip || !modal) return;

  const USER = 'codinglaks';
  const root = document.documentElement;
  const panel = modal.querySelector('.gh-panel');
  const colors = {
    dark:  { bg: '0D1117', title: 'A78BFA', text: 'C9D1D9', icon: '8B5CF6', ring: 'A78BFA', border: '7C3AED',
             fire: '8B5CF6', num: 'C9D1D9', label: 'A78BFA', dates: '8B949E', stroke: '30363D' },
    light: { bg: 'FFFFFF', title: '6D28D9', text: '1F2937', icon: '7C3AED', ring: '7C3AED', border: 'DCCEFF',
             fire: '7C3AED', num: '1F2937', label: '6D28D9', dates: '6B7280', stroke: 'E5E7EB' }
  };

  function urls(theme) {
    const c = colors[theme];
    return {
      stats: 'https://github-readme-stats.shion.dev/api?username=' + USER + '&show_icons=true&card_width=450&line_height=20&border_radius=10' +
             '&bg_color=' + c.bg + '&title_color=' + c.title + '&text_color=' + c.text + '&icon_color=' + c.icon + '&ring_color=' + c.ring + '&border_color=' + c.border,
      langs: 'https://github-readme-stats.shion.dev/api/top-langs/?username=' + USER + '&layout=compact&langs_count=6&card_width=450&border_radius=10' +
             '&bg_color=' + c.bg + '&title_color=' + c.title + '&text_color=' + c.text + '&border_color=' + c.border,
      streak: 'https://streak-stats.demolab.com/?user=' + USER + '&border_radius=10&background=' + c.bg + '&ring=' + c.ring + '&fire=' + c.fire +
              '&currStreakNum=' + c.num + '&sideNums=' + c.num + '&currStreakLabel=' + c.label + '&sideLabels=' + c.label +
              '&dates=' + c.dates + '&stroke=' + c.stroke + '&border=' + c.border,
      snake: 'https://raw.githubusercontent.com/' + USER + '/' + USER + '/output/github-contribution-grid-snake' + (theme === 'dark' ? '-dark' : '') + '.svg'
    };
  }

  let loadedTheme = null;
  function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function loadImages() {
    const theme = currentTheme();
    if (theme === loadedTheme) return;
    loadedTheme = theme;
    const u = urls(theme);
    Object.keys(u).forEach(function (key) {
      const img = document.getElementById('gh-' + key);
      if (!img) return;
      const fig = img.closest('figure');
      fig.classList.add('is-loading');
      fig.classList.remove('is-error');
      img.onload = function () { fig.classList.remove('is-loading'); };
      img.onerror = function () { fig.classList.remove('is-loading'); fig.classList.add('is-error'); };
      img.src = u[key];
    });
  }

  // Reload cards in the new colours when the page theme changes
  new MutationObserver(function () {
    loadedTheme = null;
    if (!modal.hidden) loadImages();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  let lastFocus = null;
  let closeTimer = null;

  function openModal() {
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    loadImages();
    window.requestAnimationFrame(function () {
      modal.classList.add('is-open');
      panel.focus({ preventScroll: true });
    });
  }
  function closeModal() {
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    closeTimer = window.setTimeout(function () { modal.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  chip.addEventListener('click', function (e) {
    // Let ctrl/cmd/shift/middle clicks open the normal link
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    openModal();
  });
  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      const f = Array.from(panel.querySelectorAll('a[href], button:not([disabled])')).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();


/* ===== Play Zone: Tic-Tac-Toe, Snake, Sudoku (plain JavaScript) ===== */
(function () {
  'use strict';
  const section = document.getElementById('games');
  if (!section) return;

  const store = {
    get: function (k, d) { try { const v = localStorage.getItem('lk_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('lk_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function randOf(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* Result overlay shown on fail / pass */
  function makeOverlay(stage) {
    const box = el('div', 'game-result');
    box.hidden = true;
    box.innerHTML =
      '<div class="game-result-card" role="status" aria-live="polite">' +
        '<div class="gr-emoji" aria-hidden="true"></div>' +
        '<h4 class="gr-title"></h4>' +
        '<p class="gr-score"><span>Score</span><strong></strong></p>' +
        '<p class="gr-extra"></p>' +
        '<button type="button" class="game-btn game-btn--primary gr-btn"></button>' +
      '</div>';
    stage.appendChild(box);
    const q = function (s) { return box.querySelector(s); };
    let handler = null;
    q('.gr-btn').addEventListener('click', function () { if (handler) handler(); });
    return {
      show: function (o) {
        box.dataset.kind = o.kind;
        q('.gr-emoji').textContent = o.emoji || '';
        q('.gr-title').textContent = o.title;
        q('.gr-score').classList.toggle('is-hidden', o.score === undefined);
        q('.gr-score strong').textContent = o.score === undefined ? '' : o.score;
        q('.gr-extra').textContent = o.extra || '';
        q('.gr-btn').textContent = o.button || 'Play again';
        handler = o.onAction;
        box.hidden = false;
        q('.gr-btn').focus({ preventScroll: true });
      },
      hide: function () { box.hidden = true; },
      isOpen: function () { return !box.hidden; }
    };
  }

  function statBox(label, id) {
    return '<div class="game-stat"><strong id="' + id + '">0</strong><span>' + label + '</span></div>';
  }

  /* ---------------- Tic-Tac-Toe ---------------- */
  function initTTT(panel) {
    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const tally = store.get('ttt', { w: 0, d: 0, l: 0 });
    let board, over, busy, gameNo = 0, cells = [];

    panel.innerHTML =
      '<div class="game-layout">' +
        '<div class="game-card">' +
          '<div class="game-top"><h3>Tic-Tac-Toe</h3><span class="game-status" aria-live="polite"></span></div>' +
          '<div class="game-stage"><div class="ttt-board" role="group" aria-label="Tic-tac-toe board"></div></div>' +
          '<div class="game-actions"><button type="button" class="game-btn game-btn--primary" data-act="new">New game</button>' +
          '<button type="button" class="game-btn game-btn--ghost" data-act="reset">Reset score</button></div>' +
        '</div>' +
        '<aside class="game-info"><h3>How to play</h3>' +
          '<p>You are <b>X</b>, the computer is <b>O</b>. Get three in a row — across, down or diagonally — before the computer does.</p>' +
          '<ul><li>Win = 10 points</li><li>Draw = 5 points</li><li>Loss = 0 points</li></ul>' +
          '<div class="game-stats">' + statBox('Wins', 'ttt-w') + statBox('Draws', 'ttt-d') + statBox('Losses', 'ttt-l') + statBox('Points', 'ttt-p') + '</div>' +
        '</aside>' +
      '</div>';

    const boardEl = panel.querySelector('.ttt-board');
    const stage = panel.querySelector('.game-stage');
    const statusEl = panel.querySelector('.game-status');
    const overlay = makeOverlay(stage);

    for (let i = 0; i < 9; i++) {
      const b = el('button', 'ttt-cell');
      b.type = 'button';
      b.dataset.i = i;
      b.addEventListener('click', function () { playerMove(i); });
      boardEl.appendChild(b);
      cells.push(b);
    }

    function points() { return tally.w * 10 + tally.d * 5; }
    function renderStats() {
      panel.querySelector('#ttt-w').textContent = tally.w;
      panel.querySelector('#ttt-d').textContent = tally.d;
      panel.querySelector('#ttt-l').textContent = tally.l;
      panel.querySelector('#ttt-p').textContent = points();
    }
    function render(winLine) {
      cells.forEach(function (c, i) {
        const v = board[i];
        c.dataset.v = v;
        c.innerHTML = v ? '<span>' + v + '</span>' : '';
        c.disabled = over || !!v;
        c.classList.toggle('is-win', !!winLine && winLine.indexOf(i) !== -1);
        c.setAttribute('aria-label', 'Row ' + (Math.floor(i / 3) + 1) + ', column ' + (i % 3 + 1) + ': ' + (v || 'empty'));
      });
    }
    function winner(b) {
      for (let k = 0; k < LINES.length; k++) {
        const L = LINES[k];
        if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[0]] === b[L[2]]) return { who: b[L[0]], line: L };
      }
      return null;
    }
    function newGame() {
      board = Array(9).fill('');
      over = false; busy = false;
      overlay.hide();
      const compFirst = gameNo % 2 === 1;
      gameNo++;
      render();
      if (compFirst) {
        busy = true;
        statusEl.textContent = 'Computer starts…';
        window.setTimeout(computerMove, 450);
      } else {
        statusEl.textContent = 'Your turn (X)';
      }
    }
    function finish(result, line) {
      over = true; busy = false;
      render(line);
      if (result === 'X') tally.w++; else if (result === 'O') tally.l++; else tally.d++;
      store.set('ttt', tally);
      renderStats();
      const gained = result === 'X' ? 10 : result === 'draw' ? 5 : 0;
      const info = {
        X:    { kind: 'win',  emoji: '🎉', title: 'You win!' },
        O:    { kind: 'lose', emoji: '😅', title: 'Computer wins' },
        draw: { kind: 'draw', emoji: '🤝', title: "It's a draw" }
      }[result];
      statusEl.textContent = info.title;
      window.setTimeout(function () {
        overlay.show({
          kind: info.kind, emoji: info.emoji, title: info.title, score: points(),
          extra: '+' + gained + ' this game · W ' + tally.w + ' / D ' + tally.d + ' / L ' + tally.l,
          button: 'Play again', onAction: newGame
        });
      }, result === 'draw' ? 300 : 800);
    }
    function afterMove() {
      const w = winner(board);
      if (w) { finish(w.who, w.line); return true; }
      if (board.every(Boolean)) { finish('draw'); return true; }
      return false;
    }
    function playerMove(i) {
      if (over || busy || board[i]) return;
      board[i] = 'X';
      render();
      if (afterMove()) return;
      busy = true;
      statusEl.textContent = 'Computer is thinking…';
      window.setTimeout(computerMove, 420);
    }
    function findLine(p) {
      for (let k = 0; k < LINES.length; k++) {
        const L = LINES[k];
        const vals = L.map(function (i) { return board[i]; });
        if (vals.filter(function (v) { return v === p; }).length === 2 && vals.indexOf('') !== -1) return L[vals.indexOf('')];
      }
      return -1;
    }
    function computerMove() {
      if (over) return;
      let m = -1;
      if (Math.random() < 0.85) {            // mostly smart, sometimes slips — so you can win
        m = findLine('O');
        if (m < 0) m = findLine('X');
        if (m < 0 && !board[4]) m = 4;
        if (m < 0) {
          const corners = [0, 2, 6, 8].filter(function (i) { return !board[i]; });
          if (corners.length) m = randOf(corners);
        }
      }
      if (m < 0) m = randOf(board.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }));
      board[m] = 'O';
      busy = false;
      render();
      if (!afterMove()) statusEl.textContent = 'Your turn (X)';
    }

    panel.querySelector('[data-act="new"]').addEventListener('click', newGame);
    panel.querySelector('[data-act="reset"]').addEventListener('click', function () {
      tally.w = tally.d = tally.l = 0;
      store.set('ttt', tally);
      renderStats();
      newGame();
    });
    renderStats();
    newGame();
    return { show: function () {}, hide: function () {} };
  }

  /* ---------------- Snake ---------------- */
  function initSnake(panel) {
    const N = 18, CELL = 20, SIZE = N * CELL;
    let best = store.get('snake_best', 0);
    let snake, dir, queue, food, score, speed, timer = null, running = false, over = false, touchStart = null;

    panel.innerHTML =
      '<div class="game-layout">' +
        '<div class="game-card">' +
          '<div class="game-top"><h3>Snake</h3><div class="snake-hud"><span>Score <b id="sn-score">0</b></span><span>Best <b id="sn-best">0</b></span></div></div>' +
          '<div class="game-stage snake-wrap"><canvas class="snake-canvas" aria-label="Snake game board"></canvas></div>' +
          '<div class="dpad" aria-label="Direction buttons">' +
            '<button type="button" class="up" data-d="up" aria-label="Up">▲</button>' +
            '<button type="button" class="left" data-d="left" aria-label="Left">◀</button>' +
            '<button type="button" class="down" data-d="down" aria-label="Down">▼</button>' +
            '<button type="button" class="right" data-d="right" aria-label="Right">▶</button>' +
          '</div>' +
          '<div class="game-actions"><button type="button" class="game-btn game-btn--primary" data-act="restart">Restart</button>' +
          '<button type="button" class="game-btn game-btn--ghost" data-act="pause">Pause</button></div>' +
        '</div>' +
        '<aside class="game-info"><h3>How to play</h3>' +
          '<p>Guide the snake to the glowing dot. Every dot you eat adds 10 points and makes the snake longer and faster.</p>' +
          '<ul><li>Arrow keys or W A S D to steer</li><li>On phones: swipe on the board or use the buttons</li><li>Space pauses the game</li><li>Hitting a wall or yourself ends the game</li></ul>' +
          '<div class="game-stats">' + statBox('Last score', 'sn-last') + statBox('Best score', 'sn-best2') + '</div>' +
        '</aside>' +
      '</div>';

    const canvas = panel.querySelector('canvas');
    const stage = panel.querySelector('.snake-wrap');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr; canvas.height = SIZE * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const overlay = makeOverlay(stage);
    const scoreEl = panel.querySelector('#sn-score');
    const bestEls = [panel.querySelector('#sn-best'), panel.querySelector('#sn-best2')];
    const lastEl = panel.querySelector('#sn-last');
    let last = 0;

    function updateHud() {
      scoreEl.textContent = score;
      bestEls.forEach(function (n) { n.textContent = best; });
      lastEl.textContent = last;
    }
    function placeFood() {
      const free = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (!snake.some(function (s) { return s.x === x && s.y === y; })) free.push({ x: x, y: y });
      }
      food = free.length ? randOf(free) : null;
    }
    function reset() {
      snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
      dir = { x: 1, y: 0 }; queue = [];
      score = 0; speed = 130;
      placeFood(); draw(); updateHud();
    }
    function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
    function draw() {
      ctx.fillStyle = '#0F0B1D';
      ctx.fillRect(0, 0, SIZE, SIZE);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if ((x + y) % 2 === 0) { ctx.fillStyle = 'rgba(124,77,255,.07)'; ctx.fillRect(x * CELL, y * CELL, CELL, CELL); }
      }
      if (food) {
        const fx = food.x * CELL + CELL / 2, fy = food.y * CELL + CELL / 2;
        const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, CELL * 0.9);
        g.addColorStop(0, '#FFB3C8'); g.addColorStop(0.45, '#E63969'); g.addColorStop(1, 'rgba(230,57,105,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(fx, fy, CELL * 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(fx, fy, CELL * 0.2, 0, Math.PI * 2); ctx.fill();
      }
      snake.forEach(function (s, i) {
        const t = snake.length > 1 ? i / (snake.length - 1) : 0;
        ctx.fillStyle = 'rgb(' + lerp(255, 124, t) + ',' + lerp(92, 77, t) + ',' + lerp(138, 255, t) + ')';
        const pad = i === 0 ? 1 : 2;
        const x = s.x * CELL + pad, y = s.y * CELL + pad, w = CELL - pad * 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, w, 6); else ctx.rect(x, y, w, w);
        ctx.fill();
      });
      const h = snake[0];
      ctx.fillStyle = '#0F0B1D';
      const ex = dir.y === 0 ? 0 : 4, ey = dir.x === 0 ? 0 : 4;
      [[-1], [1]].forEach(function (k) {
        ctx.beginPath();
        ctx.arc(h.x * CELL + CELL / 2 + dir.x * 4 + k[0] * ex, h.y * CELL + CELL / 2 + dir.y * 4 + k[0] * ey, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    function loop() {
      timer = window.setTimeout(function () { step(); if (running) loop(); }, speed);
    }
    function step() {
      if (queue.length) dir = queue.shift();
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N) return gameOver();
      const eat = food && head.x === food.x && head.y === food.y;
      const body = eat ? snake : snake.slice(0, -1);
      if (body.some(function (s) { return s.x === head.x && s.y === head.y; })) return gameOver();
      snake.unshift(head);
      if (eat) {
        score += 10;
        speed = Math.max(70, 130 - Math.floor(score / 50) * 8);
        placeFood();
        if (!food) return gameOver(true);
      } else snake.pop();
      draw(); updateHud();
    }
    function gameOver(cleared) {
      running = false; over = true;
      window.clearTimeout(timer);
      draw();
      const record = score > best;
      if (record) { best = score; store.set('snake_best', best); }
      last = score;
      updateHud();
      overlay.show({
        kind: cleared ? 'win' : 'lose', emoji: cleared ? '🏆' : '💥',
        title: cleared ? 'Board cleared!' : 'Game over', score: score,
        extra: record && score > 0 ? 'New best score!' : 'Best: ' + best,
        button: 'Play again', onAction: function () { reset(); start(); }
      });
    }
    function start() {
      window.clearTimeout(timer);
      over = false; running = true;
      overlay.hide();
      loop();
    }
    function pause() {
      if (!running) return;
      running = false;
      window.clearTimeout(timer);
      overlay.show({ kind: 'pause', emoji: '⏸️', title: 'Paused', extra: 'Score: ' + score, button: 'Resume', onAction: start });
    }
    function setDir(dx, dy) {
      const ref = queue.length ? queue[queue.length - 1] : dir;
      if ((dx === -ref.x && dy === -ref.y) || (dx === ref.x && dy === ref.y)) return;
      if (queue.length < 2) queue.push({ x: dx, y: dy });
    }
    const KEYS = {
      ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
    };
    document.addEventListener('keydown', function (e) {
      if (panel.hidden || !running) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (KEYS[e.key]) { e.preventDefault(); setDir(KEYS[e.key][0], KEYS[e.key][1]); }
      else if (e.key === ' ') { e.preventDefault(); pause(); }
    });
    panel.querySelectorAll('.dpad button').forEach(function (b) {
      const m = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[b.dataset.d];
      b.addEventListener('click', function () { if (running) setDir(m[0], m[1]); });
    });
    canvas.addEventListener('touchstart', function (e) {
      const t = e.changedTouches[0]; touchStart = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    canvas.addEventListener('touchend', function (e) {
      if (!touchStart || !running) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1);
    }, { passive: true });
    panel.querySelector('[data-act="restart"]').addEventListener('click', function () { reset(); start(); });
    panel.querySelector('[data-act="pause"]').addEventListener('click', function () { if (running) pause(); });

    reset();
    overlay.show({ kind: 'start', emoji: '🐍', title: 'Ready to play?', extra: 'Eat the glowing dots. Don’t hit the walls!', button: 'Play', onAction: start });
    return { show: function () {}, hide: pause };
  }

  /* ---------------- Sudoku ---------------- */
  function initSudoku(panel) {
    const LEVELS = { easy: { label: 'Easy', remove: 36, bonus: 200 }, medium: { label: 'Medium', remove: 46, bonus: 400 }, hard: { label: 'Hard', remove: 52, bonus: 700 } };
    const MAX_MISTAKES = 3;
    let level = 'easy', puzzle, solution, values, selected = 0, mistakes = 0, hints = 0, seconds = 0, timer = null, over = false, started = false;
    const cells = [];

    panel.innerHTML =
      '<div class="game-layout">' +
        '<div class="game-card">' +
          '<div class="sudoku-bar"><div class="sudoku-levels" role="group" aria-label="Difficulty"></div>' +
          '<div class="sudoku-hud"><span>Time <b id="sd-time">0:00</b></span><span>Mistakes <b id="sd-miss">0/' + MAX_MISTAKES + '</b></span></div></div>' +
          '<div class="game-stage"><div class="sudoku-grid" role="group" aria-label="Sudoku board"></div></div>' +
          '<div class="numpad" role="group" aria-label="Number pad"></div>' +
          '<div class="game-actions"><button type="button" class="game-btn game-btn--primary" data-act="new">New puzzle</button>' +
          '<button type="button" class="game-btn" data-act="erase">Erase</button>' +
          '<button type="button" class="game-btn" data-act="hint">Hint (−20)</button></div>' +
        '</div>' +
        '<aside class="game-info"><h3>How to play</h3>' +
          '<p>Fill the grid so every row, column and 3×3 box contains the digits 1 to 9 exactly once.</p>' +
          '<ul><li>Tap a cell, then a number (or type 1–9)</li><li>Arrow keys move around the board</li><li>3 mistakes and the game is over</li><li>Score: +10 per correct number, bonus for finishing fast, −30 per mistake, −20 per hint</li></ul>' +
          '<div class="game-stats">' + statBox('Last score', 'sd-last') + statBox('Best score', 'sd-best') + '</div>' +
        '</aside>' +
      '</div>';

    const grid = panel.querySelector('.sudoku-grid');
    const stage = panel.querySelector('.game-stage');
    const overlay = makeOverlay(stage);
    const levelsEl = panel.querySelector('.sudoku-levels');
    const pad = panel.querySelector('.numpad');
    let best = store.get('sudoku_best', 0), last = 0;
    panel.querySelector('#sd-best').textContent = best;

    Object.keys(LEVELS).forEach(function (k) {
      const b = el('button', 'game-btn', LEVELS[k].label);
      b.type = 'button'; b.dataset.level = k; b.setAttribute('aria-pressed', k === level);
      b.addEventListener('click', function () { level = k; syncLevels(); newGame(); });
      levelsEl.appendChild(b);
    });
    function syncLevels() {
      levelsEl.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.level === level); });
    }
    for (let n = 1; n <= 9; n++) {
      const b = el('button', null, String(n));
      b.type = 'button'; b.dataset.n = n; b.setAttribute('aria-label', 'Place ' + n);
      b.addEventListener('click', function () { place(n); });
      pad.appendChild(b);
    }
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9), c = i % 9;
      const b = el('button', 'sd-cell' + (c % 3 === 2 && c < 8 ? ' box-r' : '') + (r % 3 === 2 && r < 8 ? ' box-b' : '') + (c === 8 ? ' col-last' : '') + (r === 8 ? ' row-last' : ''));
      b.type = 'button'; b.dataset.i = i; b.tabIndex = -1;
      b.addEventListener('click', function () { select(i); });
      grid.appendChild(b);
      cells.push(b);
    }

    /* --- puzzle generation --- */
    function candidates(g, i) {
      const r = Math.floor(i / 9), c = i % 9, used = {};
      for (let k = 0; k < 9; k++) { used[g[r * 9 + k]] = 1; used[g[k * 9 + c]] = 1; }
      const br = r - r % 3, bc = c - c % 3;
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) used[g[(br + y) * 9 + bc + x]] = 1;
      const out = [];
      for (let v = 1; v <= 9; v++) if (!used[v]) out.push(v);
      return out;
    }
    function countSolutions(g, limit) {
      let bestI = -1, bestOpts = null;
      for (let i = 0; i < 81; i++) {
        if (g[i] === 0) {
          const o = candidates(g, i);
          if (o.length === 0) return 0;
          if (!bestOpts || o.length < bestOpts.length) { bestI = i; bestOpts = o; if (o.length === 1) break; }
        }
      }
      if (bestI === -1) return 1;
      let n = 0;
      for (let k = 0; k < bestOpts.length; k++) {
        g[bestI] = bestOpts[k];
        n += countSolutions(g, limit - n);
        if (n >= limit) break;
      }
      g[bestI] = 0;
      return n;
    }
    function solvedBoard() {
      const g3 = shuffle([0, 1, 2]);
      const rows = [], cols = [];
      g3.forEach(function (g) { shuffle([0, 1, 2]).forEach(function (r) { rows.push(g * 3 + r); }); });
      shuffle([0, 1, 2]).forEach(function (g) { shuffle([0, 1, 2]).forEach(function (c) { cols.push(g * 3 + c); }); });
      const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const b = [];
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) b.push(nums[(3 * (rows[r] % 3) + Math.floor(rows[r] / 3) + cols[c]) % 9]);
      return b;
    }
    function makePuzzle(sol, remove) {
      const p = sol.slice();
      let removed = 0;
      const order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; }));
      for (let k = 0; k < order.length && removed < remove; k++) {
        const i = order[k], v = p[i];
        p[i] = 0;
        if (countSolutions(p.slice(), 2) === 1) removed++; else p[i] = v;
      }
      return p;
    }

    /* --- rendering --- */
    function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    function render() {
      const sv = values[selected];
      const sr = Math.floor(selected / 9), sc = selected % 9;
      cells.forEach(function (b, i) {
        const r = Math.floor(i / 9), c = i % 9, v = values[i];
        b.textContent = v || '';
        const given = puzzle[i] !== 0;
        b.classList.toggle('given', given);
        b.classList.toggle('err', !given && v !== 0 && v !== solution[i]);
        b.classList.toggle('sel', i === selected);
        const peer = i !== selected && (r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3)));
        b.classList.toggle('peer', peer);
        b.classList.toggle('same', i !== selected && sv !== 0 && v === sv);
        b.tabIndex = i === selected ? 0 : -1;
        b.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1) + ': ' + (v || 'empty') + (given ? ', given' : ''));
      });
      const counts = {};
      values.forEach(function (v) { if (v) counts[v] = (counts[v] || 0) + 1; });
      pad.querySelectorAll('button').forEach(function (b) { b.disabled = over || (counts[b.dataset.n] || 0) >= 9; });
      panel.querySelector('#sd-miss').textContent = mistakes + '/' + MAX_MISTAKES;
      panel.querySelector('#sd-time').textContent = fmt(seconds);
      panel.querySelector('#sd-last').textContent = last;
    }
    function select(i, focus) {
      selected = Math.max(0, Math.min(80, i));
      render();
      if (focus) cells[selected].focus({ preventScroll: true });
    }

    /* --- scoring --- */
    function correctFilled() {
      let n = 0;
      for (let i = 0; i < 81; i++) if (puzzle[i] === 0 && values[i] === solution[i]) n++;
      return n;
    }
    function currentScore(won) {
      let s = correctFilled() * 10 - mistakes * 30 - hints * 20;
      if (won) s += LEVELS[level].bonus + Math.max(0, 300 - seconds);
      return Math.max(0, s);
    }
    function end(won) {
      over = true;
      window.clearInterval(timer);
      const s = currentScore(won);
      last = s;
      const record = s > best;
      if (record) { best = s; store.set('sudoku_best', best); panel.querySelector('#sd-best').textContent = best; }
      render();
      overlay.show({
        kind: won ? 'win' : 'lose', emoji: won ? '🎉' : '😵',
        title: won ? 'Puzzle solved!' : 'Game over', score: s,
        extra: (won ? 'Time ' + fmt(seconds) + ' · ' : MAX_MISTAKES + ' mistakes · ') + 'Mistakes ' + mistakes + (record && s > 0 ? ' · New best!' : ''),
        button: 'New puzzle', onAction: newGame
      });
    }

    /* --- actions --- */
    function place(n) {
      if (over || puzzle[selected] !== 0) return;
      if (values[selected] === n) return;
      values[selected] = n;
      if (n !== solution[selected]) {
        mistakes++;
        render();
        if (mistakes >= MAX_MISTAKES) end(false);
        return;
      }
      render();
      if (values.every(function (v, i) { return v === solution[i]; })) end(true);
    }
    function erase() {
      if (over || puzzle[selected] !== 0) return;
      values[selected] = 0;
      render();
    }
    function hint() {
      if (over) return;
      let i = selected;
      if (puzzle[i] !== 0 || values[i] === solution[i]) {
        const open = [];
        for (let k = 0; k < 81; k++) if (puzzle[k] === 0 && values[k] !== solution[k]) open.push(k);
        if (!open.length) return;
        i = randOf(open);
      }
      selected = i;
      values[i] = solution[i];
      hints++;
      render();
      if (values.every(function (v, k) { return v === solution[k]; })) end(true);
    }
    function newGame() {
      window.clearInterval(timer);
      overlay.hide();
      solution = solvedBoard();
      puzzle = makePuzzle(solution, LEVELS[level].remove);
      values = puzzle.slice();
      mistakes = 0; hints = 0; seconds = 0; over = false; started = true;
      selected = puzzle.indexOf(0);
      if (selected < 0) selected = 0;
      render();
      timer = window.setInterval(function () {
        if (over || panel.hidden || document.hidden) return;
        seconds++;
        panel.querySelector('#sd-time').textContent = fmt(seconds);
      }, 1000);
    }

    grid.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const r = Math.floor(selected / 9), c = selected % 9;
      let handled = true;
      if (e.key === 'ArrowUp') select(r > 0 ? selected - 9 : selected, true);
      else if (e.key === 'ArrowDown') select(r < 8 ? selected + 9 : selected, true);
      else if (e.key === 'ArrowLeft') select(c > 0 ? selected - 1 : selected, true);
      else if (e.key === 'ArrowRight') select(c < 8 ? selected + 1 : selected, true);
      else if (/^[1-9]$/.test(e.key)) place(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') erase();
      else handled = false;
      if (handled) e.preventDefault();
    });
    panel.querySelector('[data-act="new"]').addEventListener('click', newGame);
    panel.querySelector('[data-act="erase"]').addEventListener('click', erase);
    panel.querySelector('[data-act="hint"]').addEventListener('click', hint);

    return { show: function () { if (!started) newGame(); }, hide: function () {} };
  }

  /* --- tabs --- */
  const tabs = Array.from(section.querySelectorAll('[role="tab"]'));
  const games = {
    ttt: initTTT(document.getElementById('panel-ttt')),
    snake: initSnake(document.getElementById('panel-snake')),
    sudoku: initSudoku(document.getElementById('panel-sudoku'))
  };
  function selectTab(key, focus) {
    tabs.forEach(function (t) {
      const on = t.dataset.game === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById('panel-' + t.dataset.game).hidden = !on;
      if (on && focus) t.focus();
    });
    Object.keys(games).forEach(function (k) { if (k !== key) games[k].hide(); });
    games[key].show();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t.dataset.game); });
    t.addEventListener('keydown', function (e) {
      let n = -1;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (n >= 0) { e.preventDefault(); selectTab(tabs[n].dataset.game, true); }
    });
  });

  // Pause Snake when the tab/page is hidden or the Play Zone scrolls out of view
  document.addEventListener('visibilitychange', function () { if (document.hidden) games.snake.hide(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) games.snake.hide();
    }, { threshold: 0 }).observe(section);
  }
})();


/* ===== Category switcher: Languages & Tools / Gaming & Games / Editing ===== */
(function () {
  'use strict';
  const wrap = document.getElementById('catSelect');
  if (!wrap) return;
  const toggle = document.getElementById('catToggle');
  const menu = document.getElementById('catMenu');
  const current = document.getElementById('catCurrent');
  const sub = document.getElementById('catSub');
  const opts = Array.from(menu.querySelectorAll('[role="option"]'));
  const INFO = {
    tech:    { title: 'Languages & Tools', text: 'A strong foundation in web development and programming — continuously growing through practical projects and modern technologies.' },
    gaming:  { title: 'Gaming & Games', text: 'The games I love, the platforms I play on and the way I like to play. Tap any icon to preview it.' },
    editing: { title: 'Editing & Creative Tools', text: 'The software and techniques behind my photo, video, audio and design work. Tap any icon to preview it.' }
  };
  let active = 'tech';
  let hi = 0;

  function setHighlight(i) {
    hi = (i + opts.length) % opts.length;
    opts.forEach(function (o, k) { o.classList.toggle('is-active', k === hi); });
    menu.setAttribute('aria-activedescendant', opts[hi].id);
  }
  function openMenu() {
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    setHighlight(opts.findIndex(function (o) { return o.dataset.cat === active; }));
  }
  function closeMenu(focusToggle) {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    opts.forEach(function (o) { o.classList.remove('is-active'); });
    if (focusToggle) toggle.focus();
  }
  function choose(key) {
    active = key;
    opts.forEach(function (o) { o.setAttribute('aria-selected', String(o.dataset.cat === key)); });
    document.querySelectorAll('.cat-panel').forEach(function (p) { p.hidden = p.dataset.cat !== key; });
    current.textContent = INFO[key].title;
    sub.textContent = INFO[key].text;
    closeMenu(true);
  }

  toggle.addEventListener('click', function () {
    if (menu.classList.contains('is-open')) closeMenu(); else { openMenu(); menu.focus({ preventScroll: true }); }
  });
  toggle.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); menu.focus({ preventScroll: true }); }
  });
  menu.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(hi + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(hi - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setHighlight(0); }
    else if (e.key === 'End') { e.preventDefault(); setHighlight(opts.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[hi].dataset.cat); }
    else if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
    else if (e.key === 'Tab') { closeMenu(); }
  });
  opts.forEach(function (o, i) {
    o.addEventListener('click', function () { choose(o.dataset.cat); });
    o.addEventListener('mousemove', function () { if (hi !== i) setHighlight(i); });
  });
  document.addEventListener('click', function (e) {
    if (!wrap.contains(e.target)) closeMenu();
  });
})();


/* ===== Clickable icons: preview popup + safe fallback for missing icon files ===== */
(function () {
  'use strict';

  function monogram(name) {
    const words = String(name || '?').replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/);
    const text = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 360;
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="hsl(' + hash + ',70%,52%)"/><stop offset="1" stop-color="hsl(' + ((hash + 50) % 360) + ',70%,32%)"/></linearGradient></defs>' +
      '<rect width="128" height="128" rx="28" fill="url(#g)"/><text x="64" y="82" text-anchor="middle" font-family="Arial,sans-serif" font-size="46" font-weight="800" fill="#fff">' + text + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function recover(img) {
    if (!img.classList.contains('tool-tile')) return;
    if (img.dataset.fallback && !img.dataset.fbTried) { img.dataset.fbTried = '1'; img.src = img.dataset.fallback; return; }
    if (img.dataset.mono) return;
    img.dataset.mono = '1';
    const btn = img.closest('.tool');
    img.src = monogram(btn ? btn.dataset.name : img.alt);
  }
  document.addEventListener('error', function (e) {
    if (e.target instanceof HTMLImageElement) recover(e.target);
  }, true);
  document.querySelectorAll('img.tool-tile').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) recover(img);
  });

  const pop = document.getElementById('toolPop');
  if (!pop) return;
  const card = pop.querySelector('.tool-pop-card');
  const iconBox = document.getElementById('toolPopIcon');
  const nameEl = document.getElementById('toolPopName');
  const groupEl = document.getElementById('toolPopGroup');
  let lastFocus = null, timer = null;

  function open(btn) {
    clearTimeout(timer);
    lastFocus = btn;
    iconBox.textContent = '';
    const img = btn.querySelector('img');
    if (img) {
      const big = document.createElement('img');
      big.src = img.currentSrc || img.src; big.alt = ''; big.width = 112; big.height = 112;
      iconBox.appendChild(big);
    } else {
      iconBox.innerHTML = '<span class="tool-tile tool-tile--custom"><svg class="icon"><use href="#' + btn.dataset.symbol + '"></use></svg></span>';
    }
    nameEl.textContent = btn.dataset.name || '';
    groupEl.textContent = btn.dataset.group || '';
    pop.hidden = false;
    window.requestAnimationFrame(function () { pop.classList.add('is-open'); card.focus({ preventScroll: true }); });
  }
  function close() {
    pop.classList.remove('is-open');
    timer = window.setTimeout(function () { pop.hidden = true; }, 240);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.tool');
    if (btn) { open(btn); return; }
    if (!pop.hidden && e.target.closest('[data-close]') && pop.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (pop.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); card.querySelector('.tool-pop-close').focus(); }
  }, true);
})();


/* ===== Section navigation: mobile menu + active-section highlight ===== */
(function () {
  'use strict';
  const nav = document.getElementById('siteNav');
  const btn = document.getElementById('navToggle');
  if (!nav || !btn) return;
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const desktop = window.matchMedia('(min-width: 1100px)');

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!nav.classList.contains('is-open'));
  });
  links.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('#siteNav') && !e.target.closest('#navToggle')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus({ preventScroll: true }); }
  });
  function onBreakpoint() { if (desktop.matches) setOpen(false); }
  if (desktop.addEventListener) desktop.addEventListener('change', onBreakpoint); else desktop.addListener(onBreakpoint);

  /* Highlight the link of the section currently in view */
  if (!('IntersectionObserver' in window)) return;
  const map = new Map();
  links.forEach(function (a) {
    const sec = document.querySelector(a.getAttribute('href'));
    if (sec) map.set(sec, a);
  });
  const visible = new Set();
  function paint() {
    let current = null;
    map.forEach(function (a, sec) { if (visible.has(sec) && !current) current = a; });   // first in page order
    links.forEach(function (a) {
      const on = a === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  const spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
    paint();
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
  map.forEach(function (a, sec) { spy.observe(sec); });
})();


/* Banner video + zoom safety */
(function () {
  'use strict';
  const root = document.documentElement;
  const video = document.querySelector('.pf-cover-video');

  let allowPlay = false;
  if (video) {
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    const conn = navigator.connection || {};
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || conn.saveData === true;
    allowPlay = !reduce;
    const play = () => {
      if (reduce) return;
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    };

    if (reduce) {
      video.removeAttribute('autoplay');
      video.pause();               // poster frame stays visible
    } else {
      play();
      document.addEventListener('visibilitychange', () => { document.hidden ? video.pause() : play(); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          entries.forEach((e) => { e.isIntersecting ? play() : video.pause(); });
        }, { threshold: 0.05 }).observe(video);
      }
      // strict browsers (battery saver) allow playback after the first touch
      ['touchstart', 'click'].forEach((ev) => {
        window.addEventListener(ev, () => { if (video.paused) play(); }, { once: true, passive: true });
      });
    }
  }

  /* Pinch-zoom: drop heavy visual effects while the page is zoomed in */
  if (window.visualViewport) {
    const vv = window.visualViewport;
    let timer;
    vv.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const zoomed = vv.scale > 1.02;
        root.classList.toggle('is-zoomed', zoomed);
        if (video && allowPlay) {            // stop decoding video while the page is zoomed in
          if (zoomed) video.pause();
          else { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
        }
      }, 80);
    });
  }
})();