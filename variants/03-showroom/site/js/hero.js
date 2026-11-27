/* F&B Facilities, variant 03 "Showroom": the brand wall after hours.
   A dark wall of backlit brand signs, F&B FACILITIES as the big navy sign at its centre.
   The visitor aims a ceiling track spotlight (cursor / finger), drags the wall sideways,
   and taps signs to tag brands for an enquiry. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchy = matchMedia('(hover: none)').matches;

  // Brands from the 2014 company profile (p13) and the product list. [client to confirm]
  const BRANDS = ['Rational','Hobart','Winterhalter','Convotherm','Frymaster','Hatco','Rinnai','Manitowoc','Scotsman',
    'Electrolux','Cambro','Blanco','Roller Grill','Rotisol','Therma-Tek','TurboChef','Middleby Marshall','Fagor',
    'Anvil','Toastmaster','Cecilware','KitchenAid','Robot Coupe','Santos','Sirman','Friulinox','Sinmag','MKN',
    'Star','Nu-Vu','Roband','CookTek','Dipo Induction','Carter-Hoffmann','Besser Vacuum','Prince Castle','Crown',
    'T&S','CTX','Maxel','Dean','Rowlett'];

  const $ = (s, r = document) => r.querySelector(s);
  const stage = $('#stage'), wrap = $('#wallwrap'), wall = $('#wall'), canvas = $('#beam'), fixture = $('#fixture');
  const ctx = canvas.getContext('2d');

  /* ---------- tags ---------- */
  const tagged = new Set();
  try { JSON.parse(localStorage.getItem('fnb3-tags') || '[]').forEach(b => BRANDS.includes(b) && tagged.add(b)); } catch (e) {}
  function syncTags() {
    const n = tagged.size, list = [...tagged];
    $('#tagCount').textContent = n;
    $('#dockCount').textContent = n;
    $('#tagWord').textContent = n === 1 ? 'brand tagged' : 'brands tagged';
    const ul = $('#tagList'); ul.innerHTML = '';
    list.slice(0, 8).forEach(b => { const li = document.createElement('li'); li.textContent = b; ul.appendChild(li); });
    if (n > 8) { const li = document.createElement('li'); li.textContent = '+' + (n - 8); ul.appendChild(li); }
    document.dispatchEvent(new CustomEvent('fnb:tags', { detail: list }));
    try { localStorage.setItem('fnb3-tags', JSON.stringify(list)); } catch (e) {}
  }

  window.FNB_TAGS = {
    list: () => [...tagged],
    remove: name => {
      tagged.delete(name);
      const b = wall.querySelector(`button.sign[data-name="${CSS.escape(name)}"]`);
      if (b) { b.classList.remove('is-tagged'); b.setAttribute('aria-pressed', 'false'); }
      syncTags();
    },
  };

  /* ---------- build the wall ---------- */
  // deterministic style order, never two alike side by side
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const styles = []; { let prev = 0; for (let i = 0; i < BRANDS.length; i++) { let v; do { v = 1 + Math.floor(rnd() * 6); } while (v === prev); styles.push(v); prev = v; } }

  const signs = [];   // {el, name, cx, cy, w, h, base, l}
  let main = null;    // {el, cx, cy, l}
  let cfg = null;

  function config() {
    const phone = innerWidth <= 900;
    const cs = getComputedStyle(document.documentElement);
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--u);height:var(--rh);border-top:var(--gap) solid';
    document.body.appendChild(probe);
    const u = probe.offsetWidth, gap = parseFloat(getComputedStyle(probe).borderTopWidth), rh = probe.offsetHeight - gap;
    probe.remove();
    return phone ? { phone, u, rh, gap, cols: 46, rows: 5, mStart: 17, mSpan: 13, mRow: 2, mRows: 3 }
                 : { phone, u, rh, gap, cols: 56, rows: 5, mStart: 21, mSpan: 16, mRow: 2, mRows: 3 };
  }

  function minSpan(name) { return Math.max(3, Math.min(8, Math.round(name.length * 0.42) + 2)); }

  function build() {
    cfg = config();
    wall.innerHTML = ''; signs.length = 0;
    wall.style.setProperty('--cols', cfg.cols);

    // segments of free columns, row by row
    const segs = [];
    for (let r = 1; r <= cfg.rows; r++) {
      if (r >= cfg.mRow && r < cfg.mRow + cfg.mRows) {
        segs.push({ r, c: 1, w: cfg.mStart - 1 });
        segs.push({ r, c: cfg.mStart + cfg.mSpan, w: cfg.cols - (cfg.mStart + cfg.mSpan) + 1 });
      } else segs.push({ r, c: 1, w: cfg.cols });
    }
    const totalCols = segs.reduce((a, s) => a + s.w, 0);
    // scale the minimum spans so the brands roughly fill the wall
    const need = BRANDS.reduce((a, b) => a + minSpan(b), 0);
    // shrink the spans until every brand fits; the spare columns then widen the signs
    function pack(k) {
      let bi = 0; const placed = [];
      for (const s of segs) {
        const row = []; let used = 0;
        while (bi < BRANDS.length) {
          const sp = Math.max(3, Math.floor(minSpan(BRANDS[bi]) * k));
          if (used + sp > s.w) break;
          row.push({ i: bi, sp }); used += sp; bi++;
        }
        let left = s.w - used, j = 0;
        if (!row.length) { placed.push({ blank: true, r: s.r, c: s.c, sp: s.w }); continue; }
        while (left > 0) { row[j % row.length].sp++; left--; j++; }
        let c = s.c; for (const it of row) { placed.push({ ...it, r: s.r, c }); c += it.sp; }
      }
      return { placed, bi };
    }
    // share the brands out by segment width, then split each segment by name length
    const placed = []; let bi = 0, acc = 0;
    segs.forEach((s, si) => {
      acc += s.w;
      const upto = si === segs.length - 1 ? BRANDS.length : Math.round(BRANDS.length * acc / totalCols);
      const ids = []; while (bi < upto) ids.push(bi++);
      if (!ids.length) { placed.push({ blank: true, r: s.r, c: s.c, sp: s.w }); return; }
      const weights = ids.map(i => minSpan(BRANDS[i]));
      const wsum = weights.reduce((a, b) => a + b, 0);
      const sp = weights.map(w => Math.max(2, Math.floor(s.w * w / wsum)));
      let left = s.w - sp.reduce((a, b) => a + b, 0), j = 0;
      const order = weights.map((w, i) => i).sort((a, b) => weights[b] - weights[a]);
      while (left > 0) { sp[order[j % order.length]]++; left--; j++; }
      while (left < 0) { const i = order[j % order.length]; if (sp[i] > 2) { sp[i]--; left++; } j++; }
      let c = s.c; ids.forEach((id, n) => { placed.push({ i: id, sp: sp[n], r: s.r, c }); c += sp[n]; });
    });
    // any brands left over get one more row
    if (bi < BRANDS.length) {
      const r = cfg.rows + 1, rest = []; let used = 0;
      for (; bi < BRANDS.length; bi++) { const sp = minSpan(BRANDS[bi]); rest.push({ i: bi, sp }); used += sp; }
      let left = cfg.cols - used, j = 0; while (left > 0) { rest[j % rest.length].sp++; left--; j++; }
      let c = 1; for (const it of rest) { placed.push({ ...it, r, c }); c += it.sp; }
    }

    // the main sign
    const m = document.createElement('div');
    m.className = 'main';
    m.style.gridColumn = `${cfg.mStart} / span ${cfg.mSpan}`;
    m.style.gridRow = `${cfg.mRow} / span ${cfg.mRows}`;
    m.innerHTML = '<div class="main__row"><span class="main__mark"></span><p class="main__name">F&amp;B<br>Facilities<small>Sdn Bhd</small></p></div>' +
      '<p class="main__line"><span>Commercial kitchens</span><i></i><span>since 1991</span></p>';
    m.setAttribute('aria-hidden', 'true');
    wall.appendChild(m);

    for (const p of placed) {
      if (p.blank) {
        const b = document.createElement('div'); b.className = 'sign v2'; b.setAttribute('aria-hidden', 'true');
        b.style.gridColumn = `${p.c} / span ${p.sp}`; b.style.gridRow = p.r; wall.appendChild(b);
        signs.push({ el: b, name: '', base: 0, l: -1, blank: true });
        continue;
      }
      const name = BRANDS[p.i];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sign v' + styles[p.i];
      b.style.gridColumn = `${p.c} / span ${p.sp}`;
      b.style.gridRow = p.r;
      b.innerHTML = `<span>${name.replace('&', '&amp;')}</span><b class="tick" aria-hidden="true">✓</b>`;
      b.setAttribute('aria-pressed', tagged.has(name));
      b.setAttribute('aria-label', `${name}: tag for your enquiry`);
      if (tagged.has(name)) b.classList.add('is-tagged');
      b.dataset.name = name;
      wall.appendChild(b);
      signs.push({ el: b, name, base: 0, l: -1 });
    }
    main = { el: m, l: -1, lv: 0 };
    measure();
  }

  function fitText() {
    for (const s of signs) {
      if (s.blank) continue;
      const sp = s.el.firstElementChild;
      sp.style.fontSize = '100px';
      const per = sp.offsetWidth / 100;
      const avail = s.el.clientWidth - 22;
      sp.style.fontSize = Math.min(cfg.rh * 0.4, avail / per).toFixed(1) + 'px';
    }
    // main sign: mark + name on one line
    const h = main.el.clientHeight, w = main.el.clientWidth;
    const mk = Math.round(h * 0.4);
    main.el.style.setProperty('--mk', mk + 'px');
    const name = main.el.querySelector('.main__name');
    main.el.style.setProperty('--mf', '100px');
    const per = name.firstChild ? name.offsetWidth / 100 : 6;
    const mf = Math.min(h * 0.3, (w - 56 - mk - 20) / per);
    main.el.style.setProperty('--mf', mf.toFixed(1) + 'px');
    main.el.style.setProperty('--ml', Math.max(9, Math.min(13, mf * 0.24)).toFixed(1) + 'px');
  }

  let wallW = 0, wallH = 0, wrapTop = 0;
  function measure() {
    fitText();
    for (const s of signs) {
      s.cx = s.el.offsetLeft + s.el.offsetWidth / 2; s.cy = s.el.offsetTop + s.el.offsetHeight / 2;
    }
    main.cx = main.el.offsetLeft + main.el.offsetWidth / 2; main.cy = main.el.offsetTop + main.el.offsetHeight / 2;
    wallW = wall.offsetWidth; wallH = wall.offsetHeight; wrapTop = wrap.offsetTop;
    document.documentElement.style.setProperty('--wallH', wallH + 'px');
  }

  /* ---------- canvas ---------- */
  let W = 0, H = 0, CW = 0, CH = 0, dpr = 1;
  function resizeCanvas() {
    W = stage.clientWidth; H = stage.clientHeight; CW = innerWidth; CH = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(CW * dpr); canvas.height = Math.round(CH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const dust = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00012, vy: -Math.random() * .00010 - .00002, r: Math.random() * 1.3 + .4, a: Math.random() }));

  /* ---------- state ---------- */
  const S = {
    dragX: 0, dragV: 0, minX: 0, maxX: 0,
    T: { x: 0, y: 0 }, goal: { x: 0, y: 0 }, F: 0,
    beam: 0, lamp: 0, released: false, lastMove: -1e9, p: 0, scale: 1, ty: 0, dim: 1, rx: 240, ry: 160, Im: 1, away: 0,
  };
  function bounds() {
    S.maxX = Math.max(16, (W - wallW) / 2);
    S.minX = Math.min(W - wallW - 16, S.maxX);
    if (wallW <= W) S.minX = S.maxX = (W - wallW) / 2;
  }
  function centreOnMain() { S.dragX = Math.max(S.minX, Math.min(S.maxX, W / 2 - main.cx)); }

  // wall-local -> stage coordinates
  const toStage = (lx, ly) => ({ x: W / 2 + (lx + S.dragX - W / 2) * S.scale, y: wrapTop + S.ty + ly * S.scale });
  const mainStage = () => toStage(main.cx, main.cy);

  /* ---------- pointer ---------- */
  const rectOf = () => stage.getBoundingClientRect();
  let down = null, suppress = false;
  stage.addEventListener('pointermove', e => {
    const r = rectOf();
    if (e.pointerType === 'mouse' || down) { S.goal.x = e.clientX - r.left; S.goal.y = e.clientY - r.top; S.lastMove = performance.now(); }
    if (down && down.id === e.pointerId) {
      const dx = e.clientX - down.x;
      if (!down.drag && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - down.y)) { down.drag = true; wrap.classList.add('dragging'); }
      if (down.drag) {
        const nx = Math.max(S.minX - 60, Math.min(S.maxX + 60, down.x0 + dx));
        S.dragV = nx - S.dragX; S.dragX = nx; suppress = true;
      }
    }
  });
  wrap.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: S.dragX, drag: false };
    const r = rectOf(); S.goal.x = e.clientX - r.left; S.goal.y = e.clientY - r.top; S.lastMove = performance.now();
    suppress = false;
  });
  const up = () => { if (down) { wrap.classList.remove('dragging'); down = null; } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') S.lastMove = performance.now() - 1800; });

  wall.addEventListener('click', e => {
    const b = e.target.closest('button.sign'); if (!b) return;
    if (suppress) { suppress = false; return; }
    const n = b.dataset.name;
    if (tagged.has(n)) tagged.delete(n); else tagged.add(n);
    const on = tagged.has(n);
    b.classList.toggle('is-tagged', on); b.setAttribute('aria-pressed', on);
    syncTags();
    if (on && !reduce && window.gsap) gsap.fromTo(b, { scale: .94 }, { scale: 1, duration: .5, ease: 'back.out(3)', clearProps: 'scale' });
  });
  wall.addEventListener('focusin', e => {
    const b = e.target.closest('button.sign'); if (!b) return;
    const s = signs.find(x => x.el === b); if (!s) return;
    const sx = W / 2 + (s.cx + S.dragX - W / 2) * S.scale;
    if (sx < 60 || sx > W - 60) S.dragX = Math.max(S.minX, Math.min(S.maxX, W / 2 - s.cx));
    const p = toStage(s.cx, s.cy); S.goal.x = p.x; S.goal.y = p.y; S.lastMove = performance.now() + 4000;
  });

  /* ---------- frame ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let t0 = performance.now();

  function frame(now) {
    const t = (now - t0) / 1000;
    const oy = stage.getBoundingClientRect().top;          // 0 while the hero is pinned
    const heroOn = oy + H > 0;
    const st = window.FNB_THREAD ? window.FNB_THREAD.target(CW, CH, t) : null;

    // wall inertia and soft edges
    if (heroOn) {
      if (!down) {
        S.dragX += S.dragV; S.dragV *= 0.9;
        if (S.dragX > S.maxX) { S.dragX += (S.maxX - S.dragX) * 0.15; S.dragV *= .5; }
        if (S.dragX < S.minX) { S.dragX += (S.minX - S.dragX) * 0.15; S.dragV *= .5; }
      }
      wall.style.transform = `translate3d(${S.dragX.toFixed(2)}px,0,0)`;
      wrap.style.transform = `translate3d(0,${S.ty.toFixed(2)}px,0) scale(${S.scale.toFixed(4)})`;
    }

    // where the light wants to be (viewport coordinates)
    let gx, gy, grx = (touchy ? 150 : 240) * S.scale, gry = (touchy ? 110 : 160) * S.scale, gI = 1;
    const m = mainStage();
    if (st) { gx = st.x; gy = st.y; grx = st.rx; gry = st.ry; gI = st.I; }
    else {
      if (!S.released) { gx = m.x; gy = m.y; }
      else if (now - S.lastMove > 2600) {      // idle sweep along the wall
        const top = wrapTop + S.ty, hh = wallH * S.scale;
        gx = W / 2 + Math.sin(t * 0.33) * W * 0.36;
        gy = top + hh * (0.5 + 0.34 * Math.sin(t * 0.57 + 1.2));
        S.goal.x += (gx - S.goal.x) * 0.02; S.goal.y += (gy - S.goal.y) * 0.02;
        gx = S.goal.x; gy = S.goal.y;
      } else { gx = S.goal.x; gy = S.goal.y; }
      // scrolling drops the light down off the wall towards the showroom below
      const drop = smooth(0.2, 0.95, S.p);
      gx = gx + (W / 2 - gx) * drop; gy = gy + (H * 1.08 - gy) * drop + oy;
    }
    const k = st ? 0.09 : 0.12;
    S.T.x += (gx - S.T.x) * k; S.T.y += (gy - S.T.y) * k;
    S.rx += (grx - S.rx) * 0.08; S.ry += (gry - S.ry) * 0.08; S.Im += (gI - S.Im) * 0.06;

    // fixture slides along the track and tilts to aim
    let Lx, Ly;
    {
      const fxGoal = S.T.x - (S.T.x - W / 2) * 0.3;
      S.F += (fxGoal - S.F) * 0.08;
      const railY = fixture.parentElement.offsetTop + 6;
      const ang = Math.atan2(S.T.x - S.F, Math.max(40, S.T.y - oy - railY - 46));
      if (heroOn) {
        fixture.style.transform = `translate3d(${S.F.toFixed(1)}px,0,0) rotate(${(-ang * 180 / Math.PI).toFixed(2)}deg)`;
        fixture.style.setProperty('--lamp', (S.beam * (st ? 0.2 : 1)).toFixed(3));
      }
      Lx = S.F + Math.sin(ang) * 40; Ly = railY + 8 + Math.cos(ang) * 40 + oy;
    }
    // past the hero the light comes from a track above the screen
    const away = st ? 1 : 0;
    S.away += (away - S.away) * 0.06;
    const ax = S.T.x * 0.55 + CW * 0.225, ay = -30;
    Lx = Lx + (ax - Lx) * S.away; Ly = Ly + (ay - Ly) * S.away;

    // light each sign
    if (heroOn) {
      const rx = S.rx, ry = S.ry;
      for (const s of signs) {
        const p = toStage(s.cx, s.cy);
        const d = Math.hypot((p.x - S.T.x) / rx, (p.y + oy - S.T.y) / ry);
        const spot = Math.pow(clamp(1 - d, 0, 1), 1.3) * S.beam;
        let l = s.base * S.dim; l = l + spot * (1 - l);
        if (!s.blank && tagged.has(s.name)) l = Math.max(l, 0.85 * Math.min(1, S.beam + s.base));
        if (s.blank) l *= 0.25;
        if (Math.abs(l - s.l) > 0.006) { s.l = l; s.el.style.setProperty('--l', l.toFixed(3)); }
      }
      const d = Math.hypot((m.x - S.T.x) / (rx * 1.6), (m.y + oy - S.T.y) / (ry * 1.6));
      const spot = clamp(1 - d, 0, 1) * 0.15 * S.beam;
      const l = clamp(main.lv * (0.86 + 0.14 * S.dim) + spot, 0, 1);
      if (Math.abs(l - main.l) > 0.004) { main.l = l; main.el.style.setProperty('--l', l.toFixed(3)); }
    }

    window.FNB_SPOT = { x: S.T.x, y: S.T.y, rx: S.rx, ry: S.ry };
    drawBeam(Lx, Ly, S.rx, S.ry, t);
    requestAnimationFrame(frame);
  }

  function drawBeam(Lx, Ly, rx, ry, t) {
    ctx.clearRect(0, 0, CW, CH);
    const I = S.beam * S.Im; if (I < 0.01) return;
    const Tx = S.T.x, Ty = S.T.y;
    ctx.globalCompositeOperation = 'lighter';
    // cone, three soft passes
    for (const [kw, a] of [[1.15, .05], [0.85, .07], [0.55, .08]]) {
      const hw = rx * 0.78 * kw;
      const g = ctx.createLinearGradient(Lx, Ly, Tx, Ty);
      g.addColorStop(0, `rgba(255,238,210,${(a * 2.2 * I).toFixed(3)})`);
      g.addColorStop(1, `rgba(255,232,200,${(a * 0.55 * I).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(Lx - 7 * kw, Ly); ctx.lineTo(Lx + 7 * kw, Ly);
      ctx.lineTo(Tx + hw, Ty); ctx.ellipse(Tx, Ty, hw, ry * 0.55 * kw, 0, 0, Math.PI); ctx.lineTo(Lx - 7 * kw, Ly);
      ctx.fill();
    }
    // pool of light where it lands
    ctx.save(); ctx.translate(Tx, Ty); ctx.scale(1, ry / rx);
    const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.05);
    pg.addColorStop(0, `rgba(255,236,206,${(.2 * I).toFixed(3)})`); pg.addColorStop(.55, `rgba(255,226,190,${(.08 * I).toFixed(3)})`); pg.addColorStop(1, 'rgba(255,220,180,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, rx * 1.05, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // dust in the beam
    const hw = rx * 0.9;
    for (const p of dust) {
      p.x += p.vx + Math.sin(t * .6 + p.a * 9) * .00004; p.y += p.vy;
      if (p.y < 0) { p.y = 1; p.x = Math.random(); } if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
      const x = p.x * CW, y = p.y * CH;
      const k = (y - Ly) / (Ty - Ly); if (k < 0.04 || k > 1.05) continue;
      const cx = Lx + (Tx - Lx) * k, half = 7 + (hw - 7) * k;
      const inside = 1 - Math.abs(x - cx) / half; if (inside <= 0) continue;
      ctx.fillStyle = `rgba(255,240,215,${(inside * .55 * I * (0.4 + 0.6 * Math.sin(t * 2 + p.a * 20) ** 2)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- intro ---------- */
  function intro() {
    const BASE = 0.36;
    const m = mainStage();
    S.T.x = m.x; S.T.y = m.y; S.goal.x = m.x; S.goal.y = m.y;
    if (reduce) {
      S.F = W / 2; S.beam = 1; main.lv = 1; signs.forEach(s => s.base = BASE * 1.4); S.released = true;
      document.body.classList.add('ready'); return;
    }
    S.F = -60;
    gsap.set(['.h1 .ln>span'], { yPercent: 110 });
    gsap.set(['.eyebrow', '.lede', '.ctas', '.tagbar', '.realwall', '.hdr'], { autoAlpha: 0, y: 14 });
    gsap.set('.hdr', { y: 0 });
    const tl = gsap.timeline({ delay: .25, onComplete: () => { S.released = true; } });
    tl.to(S, { F: m.x - (m.x - W / 2) * 0.3, duration: 1.0, ease: 'power3.inOut' }, 0)
      // the spotlight strikes, flickers, holds
      .to(S, { keyframes: [{ beam: .9, duration: .06 }, { beam: .1, duration: .08 }, { beam: .7, duration: .05 }, { beam: .25, duration: .1 }, { beam: 1, duration: .25 }] }, .95)
      // the main sign's tubes start
      .to(main, { keyframes: [{ lv: .7, duration: .05 }, { lv: .05, duration: .1 }, { lv: .9, duration: .05 }, { lv: .3, duration: .12 }, { lv: 1, duration: .3 }] }, 1.2);
    // banks of signs switch on, outward from the main sign
    signs.forEach(s => {
      const d = Math.hypot(s.cx - main.cx, (s.cy - main.cy) * 2.2) / Math.max(400, wallW / 2);
      const at = 1.65 + d * 0.9 + Math.random() * .12;
      tl.to(s, { keyframes: [{ base: BASE * .9, duration: .04 }, { base: .03, duration: .07 }, { base: BASE, duration: .2 }] }, at);
    });
    tl.to('.hdr', { autoAlpha: 1, duration: .8 }, 1.4)
      .to('.eyebrow', { autoAlpha: 1, y: 0, duration: .7, ease: 'power3.out' }, 1.9)
      .to('.h1 .ln>span', { yPercent: 0, duration: 1.0, ease: 'power4.out', stagger: .1 }, 2.0)
      .to(['.lede', '.ctas'], { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .08 }, 2.25)
      .to(['.tagbar', '.realwall'], { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .1 }, 2.4);
  }

  /* ---------- scroll ---------- */
  function scroll() {
    gsap.registerPlugin(ScrollTrigger);
    let lenis = null;
    if (!reduce && window.Lenis) {
      lenis = new Lenis({ lerp: .1 }); window.FNB_LENIS = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    }
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); const el = id.length > 1 && document.querySelector(id);
      if (!el) return; e.preventDefault(); closeMenu();
      lenis ? lenis.scrollTo(el, { offset: -70, duration: 1.4 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }));
    ScrollTrigger.create({
      trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: st => {
        const p = st.progress; S.p = p;
        S.scale = 1 - 0.16 * smooth(0, 1, p);
        S.ty = -cfg.rh * 0.6 * smooth(0, 1, p);
        S.dim = 1 - 0.5 * smooth(0.15, 0.9, p);
      }
    });
    if (!reduce) {
      gsap.to(['.copy', '.tagbar', '.realwall'], { y: -60, autoAlpha: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: '45% top', scrub: true } });
    }
  }

  /* ---------- menu ---------- */
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });

  if (touchy) $('#hint').innerHTML = '<span class="k">Touch</span> to aim the light <span class="sep">·</span> <span class="k">swipe</span> the wall <span class="sep">·</span> <span class="k">tap</span> a sign to tag it';

  /* ---------- go ---------- */
  function layout(first) {
    const prevCols = cfg && cfg.cols;
    if (first || config().cols !== prevCols) build(); else measure();
    resizeCanvas(); bounds();
    if (first) centreOnMain(); else S.dragX = clamp(S.dragX, S.minX, S.maxX);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    layout(true); syncTags();
    S.F = W / 2;
    scroll(); intro();
    requestAnimationFrame(frame);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const keep = signs.map(s => s.base); layout(false); signs.forEach((s, i) => { if (keep[i] != null) s.base = keep[i]; }); if (S.released || reduce) signs.forEach(s => { if (!s.base) s.base = .36; }); ScrollTrigger.refresh(); }, 150); });
  });
})();
