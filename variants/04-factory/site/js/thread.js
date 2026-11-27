/* The thread: the weld seam that leaves the hero plate and runs down the page.
   One fixed canvas. Each section holds stations (data-st, phone: data-stm): points given as
   "X Y dx dy" where X is a fraction of the element's width, or r / R (left / right rail) or e (where the hero seam exits),
   Y a fraction of its height, dx dy pixel offsets. The torch sits near 62% of the screen height and lays the bead as you
   scroll; scrolling back takes it up again. Tack welds mark the service rows; the ones in your brief stay hot.
   The seam ends at the brief's send button. */
(() => {
  const cv = document.querySelector('.thread');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, DPR = 1, phone = false, R = 5;
  const railX = () => Math.max(14, Math.min(36, W * 0.024));
  window.__rail = railX;

  // ---------- bead sprites by heat (0 cool steel .. 1 white hot) ----------
  const LEVELS = 40;
  let sprites = [];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  function heatCol(h) {
    const steel = [205, 210, 214], dark = [92, 30, 12], red = [230, 70, 18], yel = [255, 196, 96], wht = [255, 250, 238];
    if (h < 0.35) return mix(steel, dark, h / 0.35);
    if (h < 0.65) return mix(dark, red, (h - 0.35) / 0.3);
    if (h < 0.88) return mix(red, yel, (h - 0.65) / 0.23);
    return mix(yel, wht, (h - 0.88) / 0.12);
  }
  function buildSprites() {
    sprites = [];
    const r = R * DPR, s = Math.ceil(r * 2 + 4);
    for (let i = 0; i < LEVELS; i++) {
      const h = i / (LEVELS - 1);
      const c = document.createElement('canvas'); c.width = c.height = s;
      const x = c.getContext('2d'), m = s / 2;
      const [cr, cg, cb] = heatCol(h);
      const hot = h > 0.4;
      // body
      let g = x.createRadialGradient(m - r * 0.25, m - r * 0.35, r * 0.1, m, m, r);
      g.addColorStop(0, hot ? `rgb(${mix([cr, cg, cb], [255, 255, 255], 0.35)})` : '#f4f6f7');
      g.addColorStop(0.45, `rgb(${cr},${cg},${cb})`);
      g.addColorStop(1, hot ? `rgb(${mix([cr, cg, cb], [40, 8, 0], 0.5)})` : '#3d4248');
      x.fillStyle = g; x.beginPath(); x.arc(m, m, r, 0, 6.2832); x.fill();
      // ripple: a dark crescent on the trailing side (sprite faces +x, the direction of travel)
      x.strokeStyle = hot ? 'rgba(80,10,0,.35)' : 'rgba(20,22,26,.55)';
      x.lineWidth = Math.max(1, r * 0.22);
      x.beginPath(); x.arc(m + r * 0.15, m, r * 0.82, Math.PI * 0.62, Math.PI * 1.38); x.stroke();
      x.strokeStyle = hot ? 'rgba(255,240,200,.5)' : 'rgba(255,255,255,.55)';
      x.lineWidth = Math.max(1, r * 0.12);
      x.beginPath(); x.arc(m + r * 0.05, m, r * 0.72, Math.PI * 1.15, Math.PI * 1.45); x.stroke();
      sprites.push(c);
    }
  }

  function resize() {
    W = innerWidth; H = innerHeight; phone = W <= 760;
    DPR = Math.min(devicePixelRatio || 1, 2);
    R = phone ? 3.6 : 5.2;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    buildSprites();
  }
  resize(); addEventListener('resize', resize);

  // ---------- stations -> path ----------
  const stations = [...document.querySelectorAll('[data-st]')];
  function points() {
    const out = [];
    const rl = railX(), rr = W - railX();
    for (const el of stations) {
      const spec = (phone && el.dataset.stm) || el.dataset.st;
      if (!spec || spec === 'none') continue;
      const b = el.getBoundingClientRect();
      if (!b.width && !b.height) continue;
      spec.split(';').forEach(tok => {
        const [X, Y, dx = 0, dy = 0] = tok.trim().split(/\s+/);
        let x;
        if (X === 'r') x = rl; else if (X === 'R') x = rr;
        else if (X === 'e') x = window.__seamExitX ?? W * 0.6;
        else if (X === 'p') x = out.length ? out[out.length - 1].x : rl;   // keep the previous x: a straight drop
        else x = b.left + b.width * parseFloat(X) + +dx;
        // Y "s": measured from the top of the station's section, so runs stay in the section's top padding
        const y = Y === 's' ? el.closest('section').getBoundingClientRect().top + +dy : b.top + b.height * parseFloat(Y) + +dy;
        out.push({ x, y, tack: el.hasAttribute('data-tack'), picked: el.classList.contains('picked') });
      });
    }
    return out;
  }
  const STEP = 2.6;
  function build(pts) {
    const S = []; // x, y, angle, s (arc length), k (scroll key)
    const tacks = [];
    if (pts.length < 2) return { S, tacks };
    let cx = pts[0].x, cy = pts[0].y, s = 0;
    const push = (x, y) => {
      const L = S.length ? S[S.length - 1] : null;
      const dx = L ? x - L.x : 0, dy = L ? y - L.y : 0;
      const d = Math.hypot(dx, dy);
      if (L && d < 0.01) return;
      s += d;
      const k = L ? Math.max(L.k + 0.2 * Math.abs(dx) + 0.25 * Math.max(dy, 0), y) : y;
      S.push({ x, y, a: L ? Math.atan2(dy, dx) : Math.PI / 2, s, k });
    };
    const line = (x0, y0, x1, y1) => {
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / STEP));
      for (let i = S.length ? 1 : 0; i <= n; i++) push(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n);
    };
    const quad = (x0, y0, qx, qy, x1, y1) => {
      const d = Math.hypot(qx - x0, qy - y0) + Math.hypot(x1 - qx, y1 - qy), n = Math.max(2, Math.ceil(d / STEP));
      for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; push(u * u * x0 + 2 * u * t * qx + t * t * x1, u * u * y0 + 2 * u * t * qy + t * t * y1); }
    };
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (i < pts.length - 1) {
        const q = pts[i + 1];
        const d1 = Math.hypot(p.x - cx, p.y - cy), d2 = Math.hypot(q.x - p.x, q.y - p.y);
        const r = Math.min(phone ? 16 : 28, d1 / 2, d2 / 2);
        const ax = p.x + (cx - p.x) / (d1 || 1) * r, ay = p.y + (cy - p.y) / (d1 || 1) * r;
        const bx = p.x + (q.x - p.x) / (d2 || 1) * r, by = p.y + (q.y - p.y) / (d2 || 1) * r;
        line(cx, cy, ax, ay); quad(ax, ay, p.x, p.y, bx, by); cx = bx; cy = by;
      } else line(cx, cy, p.x, p.y);
      if (p.tack) tacks.push({ x: p.x, y: p.y, s: S.length ? S[S.length - 1].s : 0, picked: p.picked });
    }
    return { S, tacks };
  }

  // ---------- sparks ----------
  const sparks = [];
  function emit(x, y, n, k = 1) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.8;
      const sp = (120 + Math.random() * 520) * k;
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.3 + Math.random() * 0.8, floor: y + 6 + Math.random() * 40, hue: 26 + Math.random() * 24, w: 0.7 + Math.random() * 1.1 });
    }
    if (sparks.length > 700) sparks.splice(0, sparks.length - 700);
  }
  window.__sparks = emit;

  // ---------- draw ----------
  let last = performance.now(), prevS = null, idle = 0;
  function frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const { S, tacks } = build(points());
    if (S.length < 2) { drawSparks(dt); return; }
    // torch: where the scroll key crosses 62% of the screen (or everywhere with reduced motion)
    const T = H * 0.62;
    let ti = S.length - 1;
    if (!reduce) { ti = -1; for (let i = 0; i < S.length; i++) { if (S[i].k >= T) { ti = i; break; } } if (ti < 0) ti = S.length - 1; }
    const tip = S[ti], sTip = tip.s;
    const moving = prevS !== null && Math.abs(sTip - prevS) > 0.6;
    idle = moving ? 0 : idle + dt;
    prevS = sTip;
    const vis = i => S[i].y > -40 && S[i].y < H + 40;
    const atStart = ti === 0;

    if (!atStart) {
      // heat-affected zone: faint straw and blue either side of the bead
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const halo = (w, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        let on = false;
        for (let i = 0; i <= ti; i += 2) {
          if (!vis(i)) { on = false; continue; }
          if (!on) { ctx.moveTo(S[i].x, S[i].y); on = true; } else ctx.lineTo(S[i].x, S[i].y);
        }
        ctx.stroke();
      };
      halo(R * 5.4, 'rgba(196,150,82,0.07)');
      halo(R * 3.4, 'rgba(92,104,214,0.13)');
      // glow under the hot end
      ctx.globalCompositeOperation = 'lighter';
      for (let i = Math.max(0, ti - 120); i <= ti; i += 3) {
        if (!vis(i)) continue;
        const h = 1 - (sTip - S[i].s) / 300; if (h <= 0) continue;
        const g = ctx.createRadialGradient(S[i].x, S[i].y, 0, S[i].x, S[i].y, R * 4);
        g.addColorStop(0, `rgba(255,${Math.round(90 + 90 * h)},30,${0.16 * h})`); g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = g; ctx.fillRect(S[i].x - R * 4, S[i].y - R * 4, R * 8, R * 8);
      }
      ctx.globalCompositeOperation = 'source-over';
      // the bead: one sprite every step, turned to the direction of travel
      const sz = sprites[0].width / DPR;
      for (let i = 0; i <= ti; i += 1) {
        if (!vis(i)) continue;
        const p = S[i];
        const h = reduce ? 0 : Math.max(0, 1 - (sTip - p.s) / 300);
        const spr = sprites[Math.min(LEVELS - 1, Math.round(Math.pow(h, 1.3) * (LEVELS - 1)))];
        const c = Math.cos(p.a), s = Math.sin(p.a);
        ctx.setTransform(c * DPR, s * DPR, -s * DPR, c * DPR, p.x * DPR, p.y * DPR);
        ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
      }
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      // tack welds on the service rows; the ones in the brief stay hot
      for (const t of tacks) {
        if (t.s > sTip || t.y < -20 || t.y > H + 20) continue;
        const rr = R * 1.9;
        let g = ctx.createRadialGradient(t.x - rr * 0.3, t.y - rr * 0.35, rr * 0.1, t.x, t.y, rr);
        if (t.picked) {
          const pulse = 0.75 + 0.25 * Math.sin(now / 260);
          g.addColorStop(0, '#fff6e0'); g.addColorStop(0.4, '#ffb15c'); g.addColorStop(1, '#a8320c');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x, t.y, rr, 0, 6.2832); ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          const gl = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, rr * 5);
          gl.addColorStop(0, `rgba(255,120,30,${0.45 * pulse})`); gl.addColorStop(1, 'rgba(255,120,30,0)');
          ctx.fillStyle = gl; ctx.fillRect(t.x - rr * 5, t.y - rr * 5, rr * 10, rr * 10);
          ctx.globalCompositeOperation = 'source-over';
        } else {
          g.addColorStop(0, '#f2f4f5'); g.addColorStop(0.5, '#a4abb1'); g.addColorStop(1, '#40454b');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x, t.y, rr, 0, 6.2832); ctx.fill();
          ctx.strokeStyle = 'rgba(20,22,26,.5)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(t.x, t.y, rr * 0.55, 0, 6.2832); ctx.stroke();
        }
      }
      // the arc at the torch
      if (!reduce && tip.y > -20 && tip.y < H + 20) {
        const live = moving ? 1 : Math.max(0.25, 1 - idle * 2);
        const fl = live * (0.75 + Math.random() * 0.25);
        ctx.globalCompositeOperation = 'lighter';
        let g = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 110 * fl);
        g.addColorStop(0, `rgba(200,220,255,${0.5 * fl})`); g.addColorStop(0.18, `rgba(120,160,255,${0.18 * fl})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(tip.x - 120, tip.y - 120, 240, 240);
        g = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 7);
        g.addColorStop(0, `rgba(255,255,255,${fl})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(tip.x - 8, tip.y - 8, 16, 16);
        ctx.globalCompositeOperation = 'source-over';
        if (moving) emit(tip.x, tip.y, 4, 0.8);
        else if (Math.random() < 0.08) emit(tip.x, tip.y, 1, 0.5);
      }
    }
    drawSparks(dt);
  }
  function drawSparks(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life > s.max) { sparks.splice(i, 1); continue; }
      s.vy += 1400 * dt; s.vx *= 1 - 0.6 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y > s.floor && s.vy > 0) { s.y = s.floor; s.vy *= -0.3; s.vx *= 0.7; }
      const f = 1 - s.life / s.max;
      ctx.strokeStyle = `hsla(${s.hue},100%,${55 + f * 35}%,${Math.min(1, f * 1.4)})`;
      ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.02, s.y - s.vy * 0.02); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  gsap.ticker.add(frame);
})();
