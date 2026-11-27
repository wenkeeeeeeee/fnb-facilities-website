/* F&B Facilities, V5: everything below the hero.
   The thread: the lead docket comes off the hero rail, lands in the story, then travels from section to section on
   sticky stations, printing what the visitor picks (outlet type, services, project step, enquiry details) and ends as
   the enquiry docket that is sent by email. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const FNB = window.FNB = window.FNB || {};
  const hero = $('.hero');
  const hdr = $('.hdr');
  const lead = $('.docket.lead');
  const isPhone = () => innerWidth <= 760;

  // ---------------------------------------------------------------- state + docket printing
  const DEFAULT_FOR = $('[data-for-out]').textContent;
  const SERVICES = $$('.tick input').map((i) => i.value);
  const FOR_OPTS = $$('.for-row').map((b) => b.dataset.for);
  const WHEN_OPTS = ['As soon as possible', 'Within 3 months', '3 to 6 months', 'Just planning'];
  const state = { for: '', needs: new Set(), step: '', where: '', when: '', name: '', company: '', phone: '', email: '', note: '' };
  FNB.feed = 0;

  const orderEl = $('[data-order]');
  function lines() {
    const L = [];
    state.needs.forEach((n) => L.push(['n:' + n, '1x', n]));
    if (state.step) L.push(['step', 'AT', state.step]);
    if (state.where) L.push(['where', 'AREA', state.where]);
    if (state.when) L.push(['when', 'OPEN', state.when]);
    if (state.name) L.push(['name', 'NAME', state.name + (state.company ? ', ' + state.company : '')]);
    if (state.phone) L.push(['phone', 'TEL', state.phone]);
    return L;
  }
  function render() {
    $('[data-for-out]').textContent = state.for ? state.for.toUpperCase() : DEFAULT_FOR;
    const want = lines();
    const have = new Map($$('li', orderEl).map((li) => [li.dataset.k, li]));
    let added = false;
    want.forEach(([k, b, t], i) => {
      let li = have.get(k);
      if (!li) { li = document.createElement('li'); li.dataset.k = k; added = true; }
      const html = `<b>${b}</b>${esc(t.toUpperCase())}`;
      if (li.innerHTML !== html) li.innerHTML = html;
      if (orderEl.children[i] !== li) orderEl.insertBefore(li, orderEl.children[i] || null);
      have.delete(k);
    });
    have.forEach((li) => li.remove());
    if (added) FNB.feed = 16;
    const dn = document.querySelector('[data-dock-n]'); if (dn) dn.textContent = want.length + (want.length === 1 ? ' line' : ' lines');
    updateMail();
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------- reveals
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  $$('.rv, .sv-group, .mt-b').forEach((el) => io.observe(el));

  // ---------------------------------------------------------------- who we fit out
  const float = $('.for-float'), fImg = $('img', float), fCap = $('figcaption', float);
  let fx = 0, fy = 0, ftx = 0, fty = 0, fvx = 0, fOn = false;
  $$('.for-row').forEach((b) => {
    const ph = document.createElement('span'); ph.className = 'fr-ph';
    ph.innerHTML = `<img src="${b.dataset.img}" alt="${esc(b.dataset.cap)}" loading="lazy" style="aspect-ratio:${b.dataset.r}">`;
    b.appendChild(ph);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      fImg.src = b.dataset.img; fImg.style.aspectRatio = b.dataset.r; fCap.textContent = b.dataset.cap; float.classList.add('is-on'); fOn = true;
    });
    b.addEventListener('pointerleave', () => { float.classList.remove('is-on'); fOn = false; });
    b.addEventListener('click', () => setFor(state.for === b.dataset.for ? '' : b.dataset.for));
  });
  $('.for-list').addEventListener('pointermove', (e) => { ftx = e.clientX + 28; fty = e.clientY - 120; });
  function setFor(v) {
    state.for = v;
    $$('.for-row').forEach((b) => { const on = b.dataset.for === v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    syncOpts(); render();
  }

  // ---------------------------------------------------------------- services
  $$('.tick input').forEach((i) => i.addEventListener('change', () => { setNeed(i.value, i.checked); }));
  function setNeed(v, on) {
    if (on) state.needs.add(v); else state.needs.delete(v);
    $$('.tick input').forEach((i) => { i.checked = state.needs.has(i.value); });
    syncOpts(); render();
  }

  // ---------------------------------------------------------------- people
  $$('.pp').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    $$('.pp').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    b.setAttribute('aria-expanded', String(open));
  }));

  // ---------------------------------------------------------------- enquiry device
  const form = $('[data-enquiry]');
  const send = $('[data-send]');
  let pane = 1;
  function optHTML(group, v, multi) { return `<button type="button" class="opt" data-g="${group}" data-v="${esc(v)}" aria-pressed="false">${esc(v)}</button>`; }
  $('[data-opts="for"]').innerHTML = FOR_OPTS.concat('Not sure yet').map((v) => optHTML('for', v)).join('');
  $('[data-opts="needs"]').innerHTML = SERVICES.map((v) => optHTML('needs', v)).join('');
  $('[data-opts="when"]').innerHTML = WHEN_OPTS.map((v) => optHTML('when', v)).join('');
  form.addEventListener('click', (e) => {
    const o = e.target.closest('.opt'); if (!o) return;
    const g = o.dataset.g, v = o.dataset.v;
    if (g === 'for') setFor(state.for === v ? '' : v);
    if (g === 'needs') setNeed(v, !state.needs.has(v));
    if (g === 'when') { state.when = state.when === v ? '' : v; syncOpts(); render(); }
  });
  function syncOpts() {
    $$('.opt', form).forEach((o) => {
      const g = o.dataset.g, v = o.dataset.v;
      const on = g === 'for' ? state.for === v : g === 'needs' ? state.needs.has(v) : state.when === v;
      o.setAttribute('aria-pressed', String(on));
    });
  }
  form.addEventListener('input', (e) => {
    const n = e.target.name; if (!n) return;
    state[n] = e.target.value.trim(); render();
  });
  function showPane(n) {
    pane = clamp(n, 1, 4);
    $$('.dv-pane', form).forEach((p) => p.classList.toggle('is-on', +p.dataset.pane === pane));
    $('[data-step-n]').textContent = pane;
    $$('.dv-dots i').forEach((d, i) => d.classList.toggle('on', i < pane));
    $('[data-back]').disabled = pane === 1;
    form.classList.toggle('is-last', pane === 4);
  }
  $('[data-next]').addEventListener('click', () => showPane(pane + 1));
  $('[data-back]').addEventListener('click', () => showPane(pane - 1));
  showPane(1);
  function updateMail() {
    const body = [
      'Hi F&B Facilities,',
      '',
      'Here is my kitchen docket:',
      `Opening: ${state.for || 'not sure yet'}`,
      `Need: ${state.needs.size ? [...state.needs].join(', ') : 'please advise'}`,
      state.where ? `Location: ${state.where}` : '',
      state.when ? `Timing: ${state.when}` : '',
      '',
      state.name ? `Name: ${state.name}` : '',
      state.company ? `Company: ${state.company}` : '',
      state.phone ? `Phone: ${state.phone}` : '',
      state.email ? `Email: ${state.email}` : '',
      state.note ? `Note: ${state.note}` : '',
    ].filter((l, i, a) => l !== '' || (a[i - 1] !== '' && i > 0)).join('\n');
    const subject = `Kitchen enquiry: ${state.for || 'new project'}`;
    send.href = `mailto:info@fnb-facilities.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  render();

  // ---------------------------------------------------------------- flow: pinned rail of prints
  const flowSec = $('.flow');
  const track = $('[data-flow-track]');
  const stops = $$('.stop', track);
  const flowN = $('[data-flow-n]');
  let flowX = 0, flowP = 0, flowActive = false, flowDist = 0, stopVel = 0, lastFlowX = 0;
  const stopSw = stops.map(() => ({ th: 0, om: 0 }));
  function measureFlow() {
    const last = stops[stops.length - 1];
    flowDist = Math.max(0, last.offsetLeft + last.offsetWidth - track.clientWidth + parseFloat(getComputedStyle(track).paddingRight || 0));
  }
  let st = null;
  if (window.ScrollTrigger && window.gsap) {
    gsap.registerPlugin(ScrollTrigger);
    if (FNB.lenis) FNB.lenis.on('scroll', ScrollTrigger.update);
    measureFlow();
    st = ScrollTrigger.create({
      trigger: flowSec, start: 'top top', end: () => '+=' + Math.max(1, flowDist), pin: true, pinSpacing: true, invalidateOnRefresh: true,
      onRefresh: measureFlow,
      onUpdate: (s) => { flowP = s.progress; },
      onToggle: (s) => { flowActive = s.isActive; if (!s.isActive) { state.step = ''; render(); } },
    });
  }
  // drag the rail = scroll the page
  let fd = null;
  track.addEventListener('pointerdown', (e) => { if (!st) return; fd = { x: e.clientX, y0: scrollY, id: e.pointerId, moved: false }; });
  track.addEventListener('pointermove', (e) => {
    if (!fd || e.pointerId !== fd.id) return;
    const dx = e.clientX - fd.x;
    if (!fd.moved && Math.abs(dx) > 6) { fd.moved = true; track.setPointerCapture(e.pointerId); track.classList.add('is-drag'); }
    if (fd.moved) { const y = clamp(fd.y0 - dx * 1.2, st.start, st.end); FNB.lenis ? FNB.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }
  });
  const endFd = () => { fd = null; track.classList.remove('is-drag'); };
  track.addEventListener('pointerup', endFd); track.addEventListener('pointercancel', endFd);
  $$('img', track).forEach((i) => i.setAttribute('draggable', 'false'));

  // ---------------------------------------------------------------- work: prints you can move
  const prints = $$('.print');
  const printsBox = $('[data-prints]');
  let zTop = 10;
  prints.forEach((p) => {
    p.dataset.dx = 0; p.dataset.dy = 0;
    p.addEventListener('pointerdown', (e) => {
      if (isPhone()) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, dx0 = +p.dataset.dx, dy0 = +p.dataset.dy;
      p.setPointerCapture(e.pointerId); p.classList.add('is-drag'); p.style.zIndex = ++zTop;
      const mv = (ev) => { p.dataset.dx = dx0 + ev.clientX - sx; p.dataset.dy = dy0 + ev.clientY - sy; p.style.setProperty('--dx', p.dataset.dx + 'px'); p.style.setProperty('--dy', p.dataset.dy + 'px'); };
      const up = () => { p.classList.remove('is-drag'); p.removeEventListener('pointermove', mv); p.removeEventListener('pointerup', up); p.removeEventListener('pointercancel', up); };
      p.addEventListener('pointermove', mv); p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
    });
  });

  // ---------------------------------------------------------------- the thread
  const stations = $$('[data-station]').map((el) => ({ el, sec: el.closest('section'), rot: +(el.dataset.rot || 0), scale: +(el.dataset.scale || 1), name: el.dataset.station }));
  let threadOn = false, sw = 0, swOm = 0, lastY = scrollY, thVel = 0;
  const cur = { x: 0, y: 0, s: 1, r: 0, init: false };
  function stationRect(i, vh) {
    const S = stations[i];
    const r = S.el.getBoundingClientRect();
    const w0 = lead.offsetWidth;
    if (isPhone() && (S.el.offsetParent === null || S.name === 'flow' || r.width === 0)) {
      return { x: 10, y: vh - 50, s: 0.44, rot: 0, tab: true };
    }
    if (S.name === 'flow' && r.width === 0) return { x: 12, y: vh - 70, s: 0.5, rot: 0, tab: true };
    let s = Math.min(1, (r.width * S.scale) / w0);
    const h = lead.offsetHeight;
    const room = vh - r.top - 18;
    if (S.name !== 'story') s = Math.min(s, Math.max(0.42, room / h));
    return { x: isPhone() && S.name !== 'story' ? r.left + (r.width - w0 * s) / 2 : r.left, y: r.top, s, rot: S.rot };
  }
  function thread(now) {
    const vh = innerHeight;
    const heroEnd = hero.offsetTop + hero.offsetHeight;
    const on = scrollY >= heroEnd - 0.5;
    if (on !== threadOn) {
      threadOn = on; FNB.threadOn = on;
      lead.classList.toggle('is-thread', on);
      if (on) { lead.style.position = 'fixed'; lead.style.zIndex = 40; lead.style.setProperty('--dim', 0); lead.style.setProperty('--lit', 0); }
      else { lead.style.position = ''; lead.classList.remove('is-tab'); document.body.classList.remove('dock-on'); }
    }
    // phone: the story and enquiry stations hold the docket's height
    if (isPhone()) {
      const hh = Math.round(lead.offsetHeight + 24) + 'px';
      $$('.story .station-col, .enquiry .station-col').forEach((c) => { if (c.style.getPropertyValue('--st-h') !== hh) c.style.setProperty('--st-h', hh); });
    }
    const dkh = lead.offsetHeight + 'px';
    if (document.documentElement.style.getPropertyValue('--dk-h') !== dkh) document.documentElement.style.setProperty('--dk-h', dkh);
    const v = scrollY - lastY; lastY = scrollY;
    thVel = lerp(thVel, v, 0.2);
    if (threadOn) {
      const tops = stations.map((S) => S.sec.getBoundingClientRect().top);
      let k = 0;
      for (let i = 0; i < tops.length; i++) if (tops[i] <= vh * 0.4) k = i;
      const n = Math.min(k + 1, stations.length - 1);
      const t = n === k ? 0 : ease(clamp((vh * 0.92 - tops[n]) / (vh * 0.52), 0, 1));
      const A = stationRect(k, vh), B = stationRect(n, vh);
      let x = lerp(A.x, B.x, t), y = lerp(A.y, B.y, t), s = lerp(A.s, B.s, t), rot = lerp(A.rot, B.rot, t);
      // mid-journey the docket lifts a little, like paper carried across
      y -= Math.sin(Math.PI * t) * (A.x !== B.x ? 40 : 0);
      rot += Math.sin(Math.PI * t) * (B.x > A.x ? 0.06 : -0.06);
      const tab = (t < 0.5 ? A : B).tab;
      lead.classList.toggle('is-tab', !!tab);
      document.body.classList.toggle('dock-on', isPhone() && !!(A.tab || B.tab) && t > 0.05 || isPhone() && !!A.tab);
      // a little swing from the scroll
      if (!reduce) { swOm += ((clamp(-thVel * 0.004, -0.09, 0.09) - sw) * 30 - swOm * 6) / 60; sw += swOm / 60 * 6; } else sw = 0;
      FNB.feed *= 0.9;
      const w0 = lead.offsetWidth;
      const tx = x - w0 / 2 + s * w0 / 2, ty = y + 4 - 4 * s + FNB.feed;
      lead.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${(rot + sw).toFixed(4)}rad) scale(${s.toFixed(4)})`;
    }
    frame();
    requestAnimationFrame(thread);
  }
  lead.addEventListener('click', () => {
    if (lead.classList.contains('is-tab')) {
      const y = $('#enquiry').getBoundingClientRect().top + scrollY;
      FNB.lenis ? FNB.lenis.scrollTo(y) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
  });

  // ---------------------------------------------------------------- per-frame scroll effects
  const ink = $$('.ink-in > span');
  const storyPh = $('.story-photo .ph-frame');
  const storySec = $('.story');
  const sections = $$('.hero, .sec, .foot');
  function frame() {
    const vh = innerHeight;
    // story: the ink block rises in, the photo drifts
    const sr = storySec.getBoundingClientRect();
    const sp = clamp((vh - sr.top) / (vh * 0.9), 0, 1);
    ink.forEach((s, i) => s.style.setProperty('--ty', ((1 - ease(clamp(sp * 1.25 - i * 0.12, 0, 1))) * 82).toFixed(2) + '%'));
    if (storyPh) { const r = storyPh.getBoundingClientRect(); const p = clamp((vh - r.top) / (vh + r.height), 0, 1); storyPh.querySelector('img').style.setProperty('--py', (-14 + p * 14).toFixed(2) + '%'); }
    // floating photo in "who we fit out"
    if (fOn) { fx = lerp(fx || ftx, ftx, 0.16); fy = lerp(fy || fty, fty, 0.16); fvx = lerp(fvx, ftx - fx, 0.2); float.style.transform = `translate3d(${fx}px, ${fy}px, 0) rotate(${clamp(fvx * 0.08, -8, 8)}deg)`; }
    // flow: move the prints along the rail, swing them by speed
    if (st) {
      flowX = flowP * flowDist;
      const vel = flowX - lastFlowX; lastFlowX = flowX;
      stops.forEach((el, i) => {
        const S = stopSw[i];
        if (!reduce) { S.om += (-S.th * 0.08 - S.om * 0.12 + clamp(vel, -40, 40) * 0.0016 * (0.7 + i * 0.06)); S.th += S.om; } else S.th = 0;
        el.style.transform = `translate3d(${(-flowX).toFixed(1)}px,0,0) rotate(${S.th.toFixed(4)}rad)`;
      });
      const idx = Math.min(stops.length - 1, Math.round(flowP * (stops.length - 1)));
      const label = String(idx + 1).padStart(2, '0');
      if (flowN.textContent !== label) flowN.textContent = label;
      if (flowActive) { const want = `${label} ${stops[idx].dataset.step}`; if (state.step !== want) { state.step = want; render(); } }
    }
    // work prints: parallax at different speeds
    if (!isPhone() && printsBox) {
      const r = printsBox.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;
      prints.forEach((el) => el.style.setProperty('--par', (-p * parseFloat(getComputedStyle(el).getPropertyValue('--sp')) * 700).toFixed(1) + 'px'));
    }
    // header over light or dark
    let dark = true;
    for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) { dark = s.classList.contains('hero') || s.hasAttribute('data-dark'); break; } }
    hdr.classList.toggle('is-light', !dark);
  }

  addEventListener('resize', () => { measureFlow(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  addEventListener('load', () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  requestAnimationFrame(thread);
})();
