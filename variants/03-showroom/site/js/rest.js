/* F&B Facilities, variant 03: the rest of the showroom.
   The hero's spotlight is the thread. Each section gives it a station (window.FNB_THREAD.target),
   hero.js draws the beam there. The brands tagged on the wall and the services picked on the way
   arrive in the enquiry form, which opens a filled-in email. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchy = matchMedia('(hover: none)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------- pointer, shared ---------- */
  const P = { x: -1, y: -1, t: -1e9 };
  addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; P.t = performance.now(); }, { passive: true });
  addEventListener('pointerdown', e => { P.x = e.clientX; P.y = e.clientY; P.t = performance.now(); }, { passive: true });
  const fresh = (ms = 2200) => performance.now() - P.t < ms;
  const inside = r => P.x >= r.left && P.x <= r.right && P.y >= r.top && P.y <= r.bottom;

  /* ---------- 01 showroom: the light reveals the real floor ---------- */
  const lit = $('#showFig'), litImg = $('.lit__img', lit), litOn = $('.lit__on', lit), pins = $$('.pin', lit);
  function showroomTarget(W, H, t) {
    const r = litImg.getBoundingClientRect();
    if (r.top > H * 0.62 || r.bottom < H * 0.2) return null;
    let x, y;
    if (inside(r) && fresh()) { x = P.x; y = P.y; }
    else { x = r.left + r.width * (0.5 + 0.36 * Math.sin(t * 0.42)); y = r.top + r.height * (0.52 + 0.28 * Math.sin(t * 0.67 + 1)); }
    return { x, y, rx: r.width * 0.2, ry: r.width * 0.15, I: 0.9 };
  }
  function showroomPaint(spot) {
    const r = litImg.getBoundingClientRect();
    const mx = spot.x - r.left, my = spot.y - r.top;
    litOn.style.setProperty('--mx', mx.toFixed(1) + 'px');
    litOn.style.setProperty('--my', my.toFixed(1) + 'px');
    litOn.style.setProperty('--mr', (Math.max(spot.rx, 120) * 1.15).toFixed(1) + 'px');
    for (const p of pins) {
      const px = r.width * parseFloat(p.style.getPropertyValue('--x')) / 100, py = r.height * parseFloat(p.style.getPropertyValue('--y')) / 100;
      const d = Math.hypot((px - mx) / (spot.rx * 1.1), (py - my) / (spot.ry * 1.1));
      const o = clamp(1.3 - d, 0, 1);
      p.style.setProperty('--o', o.toFixed(2));
    }
  }

  /* ---------- 02 services: the light marks the active one ---------- */
  const svcItems = $$('.svc__item'), frame = $('#svcFrame'), imgA = $('#svcImgA'), imgB = $('#svcImgB'), svcCount = $('#svcCount');
  let svcActive = -1, svcHover = -1, svcHoverT = 0, front = imgA;
  const picked = new Set(store.get('fnb3-svc', []));
  const ratio = {};
  function setFrameHeight(src) {
    const go = r => {
      const h = clamp(frame.clientWidth / r, 220, innerHeight * (innerWidth <= 900 ? 0.32 : 0.62));
      reduce ? (frame.style.height = h + 'px') : gsap.to(frame, { height: h, duration: .7, ease: 'power3.inOut' });
    };
    if (ratio[src]) return go(ratio[src]);
    const im = new Image(); im.onload = () => { ratio[src] = im.naturalWidth / im.naturalHeight; go(ratio[src]); }; im.src = src;
  }
  function svcSet(i) {
    if (i === svcActive || i < 0) return;
    svcActive = i;
    svcItems.forEach((li, n) => li.classList.toggle('on', n === i));
    const li = svcItems[i], src = 'assets/' + li.dataset.img;
    const back = front === imgA ? imgB : imgA;
    back.src = src; back.alt = '';
    svcCount.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(svcItems.length).padStart(2, '0');
    if (reduce) { back.style.opacity = 1; front.style.opacity = 0; }
    else {
      const prev = front;
      gsap.killTweensOf([back, prev]);
      gsap.set(prev, { zIndex: 1, clipPath: 'inset(0 0 0% 0)' });
      gsap.set(back, { zIndex: 2, opacity: 1, clipPath: 'inset(0 0 100% 0)', scale: 1.06 });
      const run = () => { if (front === back) gsap.to(back, { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: .8, ease: 'power3.inOut' }); };
      (back.decode ? back.decode() : Promise.resolve()).then(run, run);
    }
    front = back;
    setFrameHeight(src);
  }
  svcItems.forEach((li, i) => {
    const btn = $('.svc__btn', li), add = $('.svc__add', li);
    li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { svcHover = i; svcHoverT = performance.now(); svcSet(i); } });
    btn.addEventListener('click', () => { svcHover = i; svcHoverT = performance.now(); svcSet(i); });
    btn.addEventListener('focus', () => { svcHover = i; svcHoverT = performance.now() + 3000; svcSet(i); });
    add.addEventListener('click', () => { togglePick(add.dataset.svc); });
  });
  function syncPicks() {
    svcItems.forEach(li => {
      const add = $('.svc__add', li), on = picked.has(add.dataset.svc);
      add.setAttribute('aria-pressed', on); add.lastChild.nodeValue = on ? 'In your enquiry' : 'Add to enquiry';
      li.classList.toggle('picked', on);
    });
    $$('#needs .chip').forEach(c => c.setAttribute('aria-pressed', picked.has(c.dataset.v)));
    store.set('fnb3-svc', [...picked]);
  }
  function togglePick(v) { picked.has(v) ? picked.delete(v) : picked.add(v); syncPicks(); }
  function svcFromScroll(H) {
    if (performance.now() - svcHoverT < 1600) return;
    let best = -1, bd = 1e9;
    const line = innerWidth <= 900 ? H * 0.62 : H * 0.45;
    svcItems.forEach((li, i) => { const r = li.getBoundingClientRect(); const d = Math.abs(r.top + Math.min(r.height, 80) / 2 - line); if (d < bd) { bd = d; best = i; } });
    svcSet(best);
  }
  function servicesTarget(W, H) {
    const sec = $('#services').getBoundingClientRect();
    if (sec.top > H * 0.55 || sec.bottom < H * 0.45) return null;
    svcFromScroll(H);
    const li = svcItems[svcActive]; if (!li) return null;
    const r = $('.svc__name', li).getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.55, rx: Math.max(160, r.width * 0.75), ry: 70, I: 0.75 };
  }

  /* ---------- 03 flow: pinned sideways run, the light on the step in front ---------- */
  const flowTrack = $('#flowTrack'), steps = $$('.step'), flowBar = $('#flowBar');
  let flowST = null;
  function flowSetup() {
    if (reduce) { flowTrack.style.overflowX = 'auto'; flowTrack.style.width = 'auto'; return; }
    const dist = () => Math.max(0, flowTrack.scrollWidth - innerWidth);
    const tw = gsap.to(flowTrack, { x: () => -dist(), ease: 'none' });
    flowST = ScrollTrigger.create({
      trigger: '#process', pin: '#flowPin', start: 'top top', end: () => '+=' + Math.max(dist(), innerHeight * 0.6),
      scrub: 0.6, animation: tw, invalidateOnRefresh: true,
      onUpdate: st => { flowBar.style.transform = `scaleX(${st.progress.toFixed(4)})`; },
    });
    // drag the line: moves the page, so scroll and drag stay one motion
    let d = null;
    flowTrack.addEventListener('pointerdown', e => { if (e.button !== 0) return; d = { x: e.clientX, y: e.clientY, s: scrollY, on: false }; });
    addEventListener('pointermove', e => {
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - d.y)) { d.on = true; flowTrack.classList.add('dragging'); }
      if (d.on && flowST) {
        const ratio = (flowST.end - flowST.start) / Math.max(1, dist());
        const y = clamp(d.s - dx * ratio, flowST.start, flowST.end);
        window.FNB_LENIS ? window.FNB_LENIS.scrollTo(y, { immediate: true }) : scrollTo(0, y);
      }
    });
    const end = () => { if (d) { flowTrack.classList.remove('dragging'); d = null; } };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  function flowTarget(W, H) {
    const sec = $('#process').getBoundingClientRect();
    if (sec.top > H * 0.5 || sec.bottom < H * 0.5) return null;
    let best = null, bd = 1e9;
    const cx = W * 0.5;
    for (const s of steps) {
      const r = s.firstElementChild.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - cx);
      s.style.setProperty('--l', clamp(1 - d / (W * 0.45), 0.15, 1).toFixed(3));
      if (d < bd) { bd = d; best = r; }
    }
    return best && { x: best.left + best.width / 2, y: best.top + best.height * 0.5, rx: best.width * 0.6, ry: best.height * 0.62, I: 0.8 };
  }

  /* ---------- 04 projects: a reel you drag, the light on the one in front ---------- */
  const reel = $('#reel'), reelTrack = $('#reelTrack'), shots = $$('.shot');
  const R = { x: 0, v: 0, drift: 0, min: 0, down: null, hover: -1, hoverT: 0 };
  function reelBounds() { R.min = Math.min(0, reel.clientWidth - reelTrack.scrollWidth); }
  reel.addEventListener('pointerdown', e => { if (e.button !== 0) return; R.down = { x: e.clientX, y: e.clientY, x0: R.x, on: false, lx: e.clientX }; });
  addEventListener('pointermove', e => {
    if (!R.down) return;
    const dx = e.clientX - R.down.x;
    if (!R.down.on && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - R.down.y)) { R.down.on = true; reel.classList.add('dragging'); }
    if (R.down.on) { R.v = e.clientX - R.down.lx; R.down.lx = e.clientX; R.x = R.down.x0 + dx; }
  });
  const reelUp = () => { if (R.down) { reel.classList.remove('dragging'); R.down = null; } };
  addEventListener('pointerup', reelUp); addEventListener('pointercancel', reelUp);
  reel.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); R.v = (e.key === 'ArrowRight' ? -1 : 1) * 32; }
  });
  shots.forEach((s, i) => s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { R.hover = i; R.hoverT = performance.now(); } }));
  function reelStep() {
    if (!R.down) { R.x += R.v; R.v *= 0.92; }
    const total = R.x + R.drift;
    if (!R.down) {
      if (total > 0) R.x += (0 - total) * 0.12;
      if (total < R.min) R.x += (R.min - total) * 0.12;
    }
    reelTrack.style.transform = `translate3d(${(R.x + R.drift).toFixed(2)}px,0,0)`;
  }
  function projectsTarget(W, H) {
    const r0 = reel.getBoundingClientRect();
    if (r0.top > H * 0.7 || r0.bottom < H * 0.2) return null;
    let bestI = -1, bd = 1e9;
    const useHover = performance.now() - R.hoverT < 1500 && R.hover >= 0 && inside(r0);
    shots.forEach((s, i) => {
      const r = s.firstElementChild.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - W * 0.5);
      if (d < bd) { bd = d; bestI = i; }
    });
    if (useHover) bestI = R.hover;
    shots.forEach((s, i) => s.style.setProperty('--l', i === bestI ? 1 : 0.25));
    const r = shots[bestI].firstElementChild.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, rx: r.width * 0.62, ry: r.height * 0.66, I: 0.8 };
  }

  /* ---------- 05 team: nameplates, the light on the one you open ---------- */
  const plates = $$('.plate');
  plates.forEach(p => p.addEventListener('click', () => {
    plates.forEach(q => q.setAttribute('aria-expanded', String(q === p)));
  }));
  function teamTarget(W, H) {
    const sec = $('#team').getBoundingClientRect();
    if (sec.top > H * 0.55 || sec.bottom < H * 0.4) return null;
    const p = plates.find(q => q.getAttribute('aria-expanded') === 'true') || plates[0];
    const r = $('.plate__sign', p).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, rx: r.width * 0.65, ry: r.height * 0.9, I: 0.85 };
  }

  /* ---------- 06 community ---------- */
  const comm = $$('.comm figure');
  function communityTarget(W, H) {
    const sec = $('#community').getBoundingClientRect();
    if (sec.top > H * 0.55 || sec.bottom < H * 0.4) return null;
    let f = comm.find(c => inside(c.getBoundingClientRect()) && fresh());
    if (!f) { let bd = 1e9; comm.forEach(c => { const r = c.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - H * 0.5); if (d < bd) { bd = d; f = c; } }); }
    comm.forEach(c => c.classList.toggle('lit-on', c === f));
    const r = f.querySelector('img').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, rx: r.width * 0.6, ry: r.height * 0.6, I: 0.6 };
  }

  /* ---------- 07 enquiry: the light ends on the form ---------- */
  const form = $('#form');
  function contactTarget(W, H) {
    const r = form.getBoundingClientRect();
    if (r.top > H * 0.7 || r.bottom < H * 0.2) { form.style.setProperty('--glow', 0); return null; }
    form.style.setProperty('--glow', 1);
    const y = clamp(H * 0.5, r.top + 80, r.bottom - 80);
    return { x: r.left + r.width / 2, y, rx: r.width * 0.62, ry: Math.min(r.height, H) * 0.5, I: 0.5 };
  }

  const stations = [contactTarget, communityTarget, teamTarget, projectsTarget, flowTarget, servicesTarget, showroomTarget];
  window.FNB_THREAD = {
    target(W, H, t) {
      reelStep();
      for (const f of stations) { const r = f(W, H, t); if (r) return r; }
      return null;
    },
  };
  // paint what depends on where the light actually is
  (function paint() {
    const s = window.FNB_SPOT;
    if (s) showroomPaint(s);
    requestAnimationFrame(paint);
  })();

  /* ---------- the form ---------- */
  const TYPES = ['Airport concession kiosk', 'Quick-serve restaurant', 'Café', 'Concept outlet', 'Food court', 'Hotel', 'Institutional set-up', 'Catering truck', 'Other'];
  const NEEDS = svcItems.map(li => $('.svc__add', li).dataset.svc).concat('Something else');
  const needs = $('#needs'), types = $('#types');
  NEEDS.forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.v = v; b.textContent = v; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => togglePick(v)); needs.appendChild(b); });
  let type = store.get('fnb3-type', '');
  TYPES.forEach(v => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = v; b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(v === type));
    b.addEventListener('click', () => { type = type === v ? '' : v; store.set('fnb3-type', type); $$('.chip', types).forEach(c => c.setAttribute('aria-checked', String(c.textContent === type))); });
    types.appendChild(b);
  });
  function renderShort(list) {
    const ul = $('#short'); ul.innerHTML = '';
    list.forEach(n => {
      const li = document.createElement('li'); li.textContent = n;
      const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove ' + n);
      x.addEventListener('click', () => window.FNB_TAGS && window.FNB_TAGS.remove(n));
      li.appendChild(x); ul.appendChild(li);
    });
    $('#shortCount').textContent = list.length + (list.length === 1 ? ' brand' : ' brands');
    $('#shortEmpty').hidden = list.length > 0;
  }
  document.addEventListener('fnb:tags', e => renderShort(e.detail));
  renderShort(window.FNB_TAGS ? window.FNB_TAGS.list() : []);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form), get = k => (f.get(k) || '').toString().trim();
    const err = $('#formErr');
    if (!get('name')) { err.textContent = 'Please add your name.'; form.elements.name.focus(); return; }
    if (!get('phone') && !get('email')) { err.textContent = 'Please add a phone number or an email so we can reply.'; form.elements.phone.focus(); return; }
    err.textContent = '';
    const brands = window.FNB_TAGS ? window.FNB_TAGS.list() : [];
    const lines = [
      'Hello F&B Facilities,', '',
      'I would like to enquire about a kitchen project.', '',
      'Name: ' + get('name'),
      get('company') && 'Company / outlet: ' + get('company'),
      get('phone') && 'Phone: ' + get('phone'),
      get('email') && 'Email: ' + get('email'),
      type && 'Type of outlet: ' + type,
      picked.size && 'What I need: ' + [...picked].join(', '),
      brands.length && 'Brands I am interested in: ' + brands.join(', '),
      get('msg') && '\nAbout the project:\n' + get('msg'),
    ].filter(Boolean);
    const subject = 'Enquiry' + (get('company') ? ' from ' + get('company') : '') + ' (website)';
    location.href = 'mailto:info@fnb-facilities.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  });

  /* ---------- reveals and scroll motion ---------- */
  function splitWords(el) {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w.replace(/&/g, '&amp;')}</span></span>`).join(' ');
  }
  function init() {
    syncPicks(); svcSet(0); reelBounds();
    svcItems.forEach(li => { const im = new Image(); im.src = 'assets/' + li.dataset.img; });
    if (reduce) { shots.forEach(s => s.style.setProperty('--l', 1)); steps.forEach(s => s.style.setProperty('--l', 1)); flowSetup(); return; }
    flowSetup();
    $$('.h2.split').forEach(h => {
      splitWords(h);
      gsap.from($$('.w>span', h), { yPercent: 105, duration: 1, ease: 'power4.out', stagger: .05,
        scrollTrigger: { trigger: h, start: 'top 85%', toggleActions: 'play none none reverse' } });
    });
    $$('.sec .kicker, .sec .sec__lede').forEach(el => gsap.from(el, { autoAlpha: 0, y: 18, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } }));
    // the showroom photo rises into the light
    gsap.fromTo(lit, { y: 80, scale: .94 }, { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#showroom', start: 'top 90%', end: 'top 10%', scrub: true } });
    // services list rows slide in
    gsap.from(svcItems, { x: -30, autoAlpha: 0, duration: .7, ease: 'power3.out', stagger: .05,
      scrollTrigger: { trigger: '.svc__list', start: 'top 80%', toggleActions: 'play none none reverse' } });
    // the reel drifts with the page as it passes
    ScrollTrigger.create({ trigger: '#projects', start: 'top bottom', end: 'bottom top', onUpdate: st => { R.drift = -st.progress * Math.min(420, -R.min * 0.35); } });
    // client names switch on bank by bank, like the wall
    const names = $$('#names li');
    names.forEach(li => li.style.setProperty('--l', 0));
    ScrollTrigger.create({ trigger: '#names', start: 'top 80%', onEnter: () => {
      names.forEach((li, i) => { const o = { l: 0 }; gsap.to(o, { keyframes: [{ l: .9, duration: .05 }, { l: .1, duration: .07 }, { l: 1, duration: .25 }], delay: i * .03 + Math.random() * .1, onUpdate: () => li.style.setProperty('--l', o.l.toFixed(3)) }); });
    }, onLeaveBack: () => names.forEach(li => { gsap.killTweensOf(li); li.style.setProperty('--l', 0); }) });
    // plates and community
    gsap.from(plates, { y: 40, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '#plates', start: 'top 85%', toggleActions: 'play none none reverse' } });
    $$('.comm figure').forEach(f => gsap.fromTo(f.querySelector('img'), { clipPath: 'inset(12% 0 12% 0 round 6px)' }, { clipPath: 'inset(0% 0 0% 0 round 6px)', ease: 'none',
      scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 45%', scrub: true } }));
    gsap.from(form, { y: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: form, start: 'top 85%', toggleActions: 'play none none reverse' } });
    ScrollTrigger.refresh();
  }
  addEventListener('resize', () => { reelBounds(); if (svcActive >= 0) setFrameHeight('assets/' + svcItems[svcActive].dataset.img); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(init));
})();
