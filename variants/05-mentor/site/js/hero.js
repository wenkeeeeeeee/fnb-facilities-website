/* F&B Facilities, V5: the docket rail.
   Dockets hang from a stainless ticket rail. Each bead slides on the rail (it can't pass its neighbours),
   each docket swings as a damped pendulum driven by its bead's acceleration, the cursor's draught and the scroll.
   Drag a docket sideways to slide it, pull it down (or click / tap) to call it: the pass behind shows that step.
   On scroll, the lead docket drops off the rail into the next section (the thread starts). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const wrap = document.getElementById('dockets');
  const els = [...wrap.querySelectorAll('.docket')];
  const railFace = document.querySelector('.rail-face');
  const lamp = document.querySelector('.lamp');
  const phA = document.querySelector('.ph-a');
  const phB = document.querySelector('.ph-b');
  const capV = document.querySelector('.cap-v');
  const storySec = document.querySelector('.story');
  window.FNB = window.FNB || {};
  const hasGsap = typeof window.gsap !== 'undefined';
  const hdr = document.querySelector('.hdr');

  // ---- fit the wordmark to the lead docket ----
  const word = document.querySelector('.dk-word');
  function fitWord() {
    const paper = word.parentElement;
    const inner = paper.clientWidth - parseFloat(getComputedStyle(paper).paddingLeft) * 2;
    word.style.setProperty('--word-size', '100px');
    const longest = word.children[1];
    const w = longest.scrollWidth || 1;
    word.style.setProperty('--word-size', Math.floor(100 * inner / w * 0.995) + 'px');
  }

  // ---- state ----
  const D = els.map((el, i) => ({
    el, i, lead: i === 0,
    x: 0, xPrev: 0, rx: 0, rxP1: 0, rxP2: 0, rest: 0,
    th: 0, om: 0, dy: 0, dyV: 0, pull: 0, sc: 1, w: 0, h: 0,
    held: false, target: null,
  }));
  let vw = innerWidth, vh = innerHeight, phone = vw <= 760;
  let pan = 0, panV = 0, panMin = 0;
  let picked = -1;
  let introOn = !reduce && hasGsap;
  const ptr = { x: -9999, y: -9999, vx: 0, lastX: 0, lastT: 0, inside: false };
  let lampX = vw * 0.5, scrollP = 0, scrollVel = 0;

  function railY() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rail-y')) || 96; }

  function layout() {
    vw = innerWidth; vh = innerHeight; phone = vw <= 760;
    fitWord();
    D.forEach(d => {
      d.el.style.left = '0px';
      d.w = d.el.offsetWidth; d.h = d.el.offsetHeight;
    });
    const gut = phone ? 16 : Math.max(16, Math.min(72, vw * 0.046));
    const lead = D[0];
    lead.rest = gut + lead.w / 2;
    const others = D.slice(1);
    if (phone) {
      // the set runs off to the right; the rail pans
      let x = lead.rest + lead.w / 2 + 14 + others[0].w / 2;
      others.forEach(d => { d.rest = x; x += d.w * 0.82; });
      const last = others[others.length - 1];
      panMin = Math.min(0, vw - 16 - (last.rest + last.w / 2));
      pan = Math.max(panMin, Math.min(0, pan));
    } else {
      const start = lead.rest + lead.w / 2 + Math.max(28, vw * 0.03) + others[0].w / 2;
      const end = vw - gut - others[0].w / 2;
      others.forEach((d, k) => { d.rest = start + (end - start) * (k / (others.length - 1)); });
      pan = 0; panMin = 0;
    }
    D.forEach(d => { if (!introOn) { d.x = d.xPrev = d.rest; } });
    fixed.length = 0;
  }
  const fixed = [];

  function gap(a, b) { return (a.w + b.w) * 0.5 * (phone ? 0.62 : 0.4); }

  // ---- photo on the pass ----
  let photoBusy = 0;
  function showPhoto(src, cap) {
    const on = phA.classList.contains('is-on') ? phA : phB;
    const off = on === phA ? phB : phA;
    if (on.getAttribute('src') === src) { capV.textContent = cap; return; }
    const id = ++photoBusy;
    off.onload = () => {
      if (id !== photoBusy) return;
      off.classList.add('is-on'); on.classList.remove('is-on');
    };
    off.src = src;
    if (off.complete && off.naturalWidth) off.onload();
    capV.style.opacity = 0;
    setTimeout(() => { capV.textContent = cap; capV.style.opacity = 1; }, 260);
  }

  function pick(i) {
    if (picked === i) i = 0; // calling it again sends you back to the lead
    picked = i;
    hero.classList.add('was-picked');
    D.forEach((d, k) => {
      const on = k === i;
      d.el.classList.toggle('is-picked', on && k !== 0);
      d.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      d.om += (on ? 2.2 : 0.4) * (Math.random() > 0.5 ? 1 : -1);
    });
    const d = D[i];
    showPhoto(d.el.dataset.photo, d.el.dataset.cap);
    if (phone && i > 0) {
      const want = vw * 0.6 - d.rest;
      panTarget = Math.max(panMin, Math.min(0, want));
    }
  }
  let panTarget = null;

  // ---- input ----
  els.forEach((el, i) => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    const h = el.querySelector('.dk-title, .dk-word');
    el.setAttribute('aria-label', (i === 0 ? 'F&B Facilities, since 1991' : h.textContent + ': ' + el.dataset.cap.replace(/^\d+ · /, '')) + '. Press to show it on the pass.');
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); D[i].x += e.key === 'ArrowLeft' ? -50 : 50; D[i].om += e.key === 'ArrowLeft' ? 1.5 : -1.5;
      }
    });
  });

  let drag = null;
  wrap.addEventListener('pointerdown', e => {
    const el = e.target.closest('.docket'); if (!el) return;
    const d = D[els.indexOf(el)];
    if (d.lead && window.FNB.threadOn) return;
    drag = { d, id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: d.x, pan0: pan, mode: null, t: performance.now(), touch: e.pointerType !== 'mouse', lastX: e.clientX, lastT: performance.now(), v: 0 };
    el.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.mode && Math.hypot(dx, dy) > 6) {
      drag.mode = Math.abs(dx) >= Math.abs(dy) ? 'slide' : (dy > 0 && !drag.touch ? 'pull' : 'none');
      if (drag.mode === 'slide' && !(phone && drag.touch)) drag.d.held = true;
    }
    const now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT) * 1000; drag.lastX = e.clientX; drag.lastT = now;
    if (drag.mode === 'slide') {
      if (phone && drag.touch) { pan = Math.max(panMin - 40, Math.min(40, drag.pan0 + dx)); panV = drag.v; panTarget = null; }
      else drag.d.target = drag.x0 + dx;
    } else if (drag.mode === 'pull') {
      drag.d.pull = Math.max(0, dy) * 0.55 / (1 + Math.max(0, dy) / 260);
    }
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const { d, mode } = drag;
    const quick = performance.now() - drag.t < 450;
    if (!mode && quick) pick(d.i);
    if (mode === 'pull' && d.pull > 26) pick(d.i);
    if (mode === 'slide' && phone && drag.touch) { /* momentum carried by panV */ }
    if (d.held) { d.held = false; d.xPrev = d.x - drag.v / 60 * 0.6; }
    d.target = null; d.pull = 0;
    drag = null;
  }
  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', e => { if (drag) { drag.d.held = false; drag.d.target = null; drag.d.pull = 0; drag = null; } });

  hero.addEventListener('pointermove', e => {
    const now = performance.now();
    const dt = Math.max(8, now - ptr.lastT);
    ptr.vx = ptr.vx * 0.5 + ((e.clientX - ptr.lastX) / dt * 1000) * 0.5;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.lastX = e.clientX; ptr.lastT = now; ptr.inside = true;
  });
  hero.addEventListener('pointerleave', () => { ptr.inside = false; ptr.vx = 0; });

  // ---- physics ----
  const G = 2600, DAMP = reduce ? 9 : 2.1;
  let last = performance.now(), t0 = last;
  function step(now) {
    let dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (dt <= 0) dt = 0.016;
    const time = (now - t0) / 1000;
    const ry = railY();
    const hr = hero.getBoundingClientRect();

    // phone pan momentum / snap
    if (phone && !drag) {
      if (panTarget !== null) { pan += (panTarget - pan) * Math.min(1, dt * 7); if (Math.abs(panTarget - pan) < 0.5) panTarget = null; }
      else { pan += panV * dt; panV *= Math.pow(0.04, dt); }
      if (pan > 0) { pan += (0 - pan) * Math.min(1, dt * 10); panV *= 0.5; }
      if (pan < panMin) { pan += (panMin - pan) * Math.min(1, dt * 10); panV *= 0.5; }
    }

    // beads on the rail
    D.forEach(d => {
      if (introOn) return;
      if (d.held && d.target !== null) { d.xPrev = d.x; d.x += (d.target - d.x) * Math.min(1, dt * 22); return; }
      const v = (d.x - d.xPrev) * Math.pow(0.12, dt); // rail friction
      d.xPrev = d.x; d.x += v;
      // a slow pull back toward its hook so the rail tidies itself
      d.x += (d.rest - d.x) * Math.min(1, dt * (phone ? 1.2 : 0.35));
    });
    if (!introOn) {
      for (let pass = 0; pass < 3; pass++) {
        for (let k = 0; k < D.length - 1; k++) {
          const a = D[k], b = D[k + 1], g = gap(a, b), over = a.x + g - b.x;
          if (over > 0) {
            if (a.held) b.x += over; else if (b.held) a.x -= over; else { a.x -= over / 2; b.x += over / 2; }
          }
        }
        D.forEach(d => {
          const lo = 16 + d.w * 0.3 - (phone ? 0 : 0), hi = (phone ? 9999 : vw - 16 - d.w * 0.3);
          if (d.x < lo) d.x = lo; if (d.x > hi) d.x = hi;
        });
      }
    }

    // scroll: the other dockets are slid to the far end of the rail, the lead drops off
    const sp = reduce ? scrollP : scrollP;
    const ease = sp * sp * (3 - 2 * sp);
    lampX += (((ptr.inside && !phone) ? ptr.x : vw * (0.5 + Math.sin(time * 0.23) * 0.22)) - lampX) * Math.min(1, dt * 2.2);

    D.forEach((d, k) => {
      if (d.lead && window.FNB.threadOn) return;
      let rx = d.x + (d.lead ? 0 : pan);
      if (!d.lead && ease > 0) {
        const bunch = vw - 18 - d.w * 0.32 - (D.length - 1 - k) * 16;
        rx = rx + (Math.max(rx, bunch) - rx) * ease;
      }
      d.rxP2 = d.rxP1; d.rxP1 = d.rx; d.rx = rx;
      const ax = (d.rx - 2 * d.rxP1 + d.rxP2) / (dt * dt);
      const L = Math.max(120, d.h * 0.55);
      let alpha = -(G / L) * Math.sin(d.th) - DAMP * d.om - (Math.max(-9000, Math.min(9000, ax)) / L) * Math.cos(d.th) * 0.9;
      if (!reduce) {
        // draught from the cursor passing through
        if (ptr.inside && Math.abs(ptr.vx) > 30) {
          const top = ry + 11 + hr.top * 0, inX = Math.abs(ptr.x - rx) < d.w * 0.5 + 50, inY = ptr.y > top && ptr.y < top + d.h + 40;
          if (inX && inY) alpha += ptr.vx * 0.022 * (0.4 + (ptr.y - top) / d.h) / (d.lead ? 2.2 : 1);
        }
        // the hood's air, and the scroll
        alpha += Math.sin(time * (0.7 + k * 0.13) + k * 1.7) * (phone ? 0.5 : 0.22);
        alpha += -scrollVel * 0.035 * (d.lead ? 0.4 : 1);
      }
      d.om += alpha * dt; d.th += d.om * dt;
      d.th = Math.max(-0.75, Math.min(0.75, d.th));

      // pull-down spring (held by the pointer, or resting lower when called)
      const pulledRest = (picked === k && k !== 0) ? 22 : 0;
      const want = d.pull > 0 ? d.pull : pulledRest;
      d.dyV += ((want - d.dy) * 210 - d.dyV * 18) * dt; d.dy += d.dyV * dt;
      const scWant = (picked === k && k !== 0) ? 1.07 : 1;
      d.sc += (scWant - d.sc) * Math.min(1, dt * 8);

      let y = d.dy, extraRot = 0, drop = 0;
      if (d.lead && scrollP > 0) {
        // fall into the next section's station
        drop = scrollP;
        const target = storySec ? (storySec.offsetTop + parseFloat(getComputedStyle(storySec).paddingTop) - (hero.offsetTop + ry + 11)) : hero.offsetHeight * 0.85;
        y += target * ease;
        extraRot = -0.05 * Math.sin(Math.PI * Math.min(1, ease * 1.15));
      }
      const th = d.th * (1 - drop) + extraRot;
      d.el.style.transform = `translate3d(${(rx - d.w / 2).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad) scale(${d.sc.toFixed(4)})`;
      d.el.style.zIndex = picked === k ? 30 : (d.held ? 31 : (d.lead ? 20 : 10 + k));
      const lit = Math.max(0, 1 - Math.abs(rx - lampX) / (vw * 0.42));
      d.el.style.setProperty('--lit', ((0.25 + lit * 0.75) * (d.lead ? 1 - ease : 1)).toFixed(3));
      d.el.style.setProperty('--dim', (picked > 0 && picked !== k ? 0.55 : 0).toFixed(2));
      if (d.lead) d.el.querySelector('.bead').style.opacity = String(Math.max(0, 1 - scrollP * 8));
    });

    railFace.style.setProperty('--mx', ((ptr.inside ? ptr.x : lampX) / vw * 100).toFixed(2) + '%');
    lamp.style.setProperty('--lx', (lampX / vw * 100).toFixed(2) + '%');
    lamp.style.setProperty('--lamp', reduce ? '1' : (0.92 + Math.sin(time * 13.1) * 0.02 + Math.sin(time * 2.3) * 0.04).toFixed(3));
    scrollVel *= Math.pow(0.02, dt);
    requestAnimationFrame(step);
  }

  // ---- scroll ----
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.FNB.lenis = lenis;
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on('scroll', e => { scrollVel = e.velocity || 0; });
  }
  function onScroll() {
    const h = hero.offsetHeight;
    scrollP = Math.max(0, Math.min(1, scrollY / h));
    if (!lenis) scrollVel = 0;
  }
  addEventListener('scroll', onScroll, { passive: true });

  // ---- load-in ----
  function intro() {
    if (!introOn) { requestAnimationFrame(step); return; }
    const g = gsap;
    const lead = D[0], others = D.slice(1);
    lead.x = lead.xPrev = lead.rest;
    others.forEach((d, k) => { d.x = d.xPrev = vw + 160 + k * 70; });
    requestAnimationFrame(step);
    const tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero-photo', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
      .from('.hero-photo', { scale: 1.14, duration: 2.8, ease: 'power3.out', clearProps: 'transform' }, 0)
      .from('.hdr', { y: -20, opacity: 0, duration: 1 }, 0.2)
      .from('.rail-face', { scaleX: 0, duration: 1.1 }, 0.15)
      .from('.rail-bracket', { y: -30, opacity: 0, duration: .8, stagger: .1 }, 0.15)
      .fromTo('.rail-glint', { xPercent: -120 }, { xPercent: 520, duration: 1.6, ease: 'power2.inOut' }, 0.7)
      .from(lead.el.querySelector('.bead'), { scale: 0, duration: .5, ease: 'back.out(3)' }, 0.55)
      .from(lead.el.querySelector('.dk-paper'), { yPercent: -100, duration: 1.5, ease: 'steps(26)' }, 0.65)
      .from(lead.el.querySelector('.stamp'), { scale: 2.4, opacity: 0, rotate: -40, duration: .32, ease: 'power4.in', onComplete: () => { lead.om += 1.6; } }, 2.15);
    others.forEach((d, k) => {
      const o = { x: d.x };
      tl.to(o, { x: d.rest, duration: 1.5, ease: 'power3.out', onUpdate: () => { d.xPrev = d.x; d.x = o.x; } }, 0.9 + k * 0.075);
    });
    tl.from('.hero-kicker span', { y: 14, opacity: 0, duration: .9, stagger: .08 }, 1.35)
      .from('.hero-title .ln > span', { yPercent: 110, duration: 1.2, stagger: .1 }, 1.4)
      .from('.hero-row > *', { y: 18, opacity: 0, duration: 1, stagger: .1 }, 1.7)
      .from('.hero-hint, .hero-cap', { opacity: 0, duration: .8 }, 2.2)
      .add(() => { introOn = false; }, 2.55);
    // never leave the page half-built
    setTimeout(() => { if (introOn) { tl.progress(1); introOn = false; } }, 5000);
  }

  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const keep = introOn; layout(); if (!keep) D.forEach(d => { d.x = d.xPrev = d.rest; }); }, 120); });

  const go = () => { layout(); onScroll(); intro(); };
  if (document.fonts && document.fonts.ready) {
    let done = false; const once = () => { if (!done) { done = true; go(); } };
    document.fonts.ready.then(once); setTimeout(once, 1500);
  } else go();
})();
