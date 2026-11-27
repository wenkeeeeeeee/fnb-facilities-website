/* F&B Facilities V4: everything below the hero (reveals, the services index, the factory seam, the installed rail,
   clients, showroom, plates, the brief form). The weld seam that runs through it all is js/thread.js. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);
  const lenis = () => window.__lenis;

  // ---------- header, menu, anchors ----------
  const hdr = $('.hdr');
  const solid = () => hdr.classList.toggle('solid', scrollY > innerHeight * 0.9);
  addEventListener('scroll', solid, { passive: true }); solid();
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis()) open ? lenis().stop() : lenis().start();
  }
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  addEventListener('resize', () => { if (!menu.hidden && innerWidth > 1100) setMenu(false); });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const t = id.length > 1 && $(id);
    if (!menu.hidden) setMenu(false);
    if (!t) return;
    e.preventDefault();
    if (lenis()) lenis().scrollTo(t, { offset: id === '#top' ? 0 : -10, duration: 1.4 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ---------- headings: words rise out of a slot, both ways ----------
  $$('.split').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    if (reduce) return;
    gsap.fromTo($$('.w > span', h), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.04,
      scrollTrigger: { trigger: h, start: 'top 88%', toggleActions: 'play none none reverse' } });
  });
  $$('.lede, .kicker, .svc-row, .circle li, .give-grid figure, .stats > div, .plate, .con-list, .note, .names, .cmp, .cli-frame').forEach(el => el.classList.add('rv'));
  ScrollTrigger.batch('.rv', {
    start: 'top 92%',
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, overwrite: true }),
  });

  // ---------- 01 services: weld line under each row, a peek photo, picks go into the brief ----------
  const rows = $$('.svc-row');
  rows.forEach(r => {
    gsap.fromTo(r, { '--w': 0 }, { '--w': 1, ease: 'none', scrollTrigger: { trigger: r, start: 'top 82%', end: 'top 52%', scrub: reduce ? false : 0.4 } });
  });
  const peek = $('.peek'), peekImg = $('.peek img');
  if (fine && !reduce) {
    let px = 0, py = 0, tx = 0, ty = 0;
    rows.forEach(r => {
      r.addEventListener('pointerenter', () => {
        if (!r.dataset.img) { peek.classList.remove('on'); return; }
        peekImg.src = r.dataset.img; peek.classList.add('on');
      });
      r.addEventListener('pointerleave', () => peek.classList.remove('on'));
    });
    addEventListener('pointermove', e => { tx = e.clientX + 28; ty = e.clientY - 120; });
    gsap.ticker.add(() => {
      px += (tx - px) * 0.16; py += (ty - py) * 0.16;
      const w = peek.offsetWidth;
      peek.style.transform = `translate(${Math.min(px, innerWidth - w - 16)}px,${py}px) rotate(${(tx - px) * 0.02}deg)`;
    });
  } else {
    // touch: tap a row to open its photo inline
    rows.forEach(r => {
      if (!r.dataset.img) return;
      const box = document.createElement('div'); box.className = 'svc-inl';
      box.innerHTML = `<img alt="" loading="lazy" src="${r.dataset.img}">`;
      r.appendChild(box);
      r.addEventListener('click', e => {
        if (e.target.closest('.pick')) return;
        const open = !r.classList.contains('open');
        r.classList.toggle('open', open);
        box.style.height = open ? box.scrollHeight + 'px' : '0px';
        setTimeout(() => ScrollTrigger.refresh(), 500);
      });
    });
  }

  // picks <-> brief chips
  const chipSet = $('.chip-set');
  const services = rows.map(r => r.dataset.name).concat(['Something else']);
  const picked = new Set();
  services.forEach(n => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = n; b.dataset.name = n; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => toggle(n));
    chipSet.appendChild(b);
  });
  function toggle(n, on = !picked.has(n)) {
    on ? picked.add(n) : picked.delete(n);
    rows.forEach(r => {
      if (r.dataset.name !== n) return;
      r.classList.toggle('picked', on);
      const p = $('.pick', r); p.setAttribute('aria-pressed', on); p.firstElementChild.textContent = on ? '✓ In your brief' : '+ Add to brief';
    });
    $$('.chip', chipSet).forEach(c => { if (c.dataset.name === n) c.setAttribute('aria-pressed', on); });
  }
  rows.forEach(r => $('.pick', r).addEventListener('click', () => {
    toggle(r.dataset.name);
    if (window.__sparks && picked.has(r.dataset.name)) {
      const b = r.getBoundingClientRect();
      window.__sparks(window.__rail ? window.__rail() : 30, b.top + b.height / 2, 26);
    }
  }));

  // ---------- 02 factory: drag the weld seam between the factory floor and the finished line ----------
  const cmp = $('.cmp'), range = $('.cmp-range');
  let lastV = 50;
  function setCmp(v, spark) {
    cmp.style.setProperty('--x', v + '%');
    if (spark && window.__sparks && Math.abs(v - lastV) > 0.2) {
      const b = cmp.getBoundingClientRect();
      window.__sparks(b.left + b.width * v / 100, b.top + b.height / 2, Math.min(16, 3 + Math.abs(v - lastV) * 2));
    }
    lastV = v;
  }
  range.addEventListener('input', () => setCmp(+range.value, true));
  if (!reduce) {
    const o = { v: 50 };
    gsap.timeline({ scrollTrigger: { trigger: cmp, start: 'top 70%', once: true } })
      .to(o, { v: 74, duration: 0.9, ease: 'power2.inOut', onUpdate: () => { range.value = o.v; setCmp(o.v, true); } })
      .to(o, { v: 30, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { range.value = o.v; setCmp(o.v, true); } })
      .to(o, { v: 50, duration: 0.7, ease: 'power2.out', onUpdate: () => { range.value = o.v; setCmp(o.v, false); } });
  }

  // ---------- 03 installed: the line slides with the scroll and can be dragged ----------
  const rail = $('.rail'), track = $('.track'), bar = $('.rail-bar');
  let maxX = 0, drag = 0, dragT = 0, scrollX = 0, down = false, sx = 0, sd = 0, vel = 0, lastX = 0;
  const measure = () => { maxX = Math.max(0, track.scrollWidth - rail.clientWidth); };
  measure(); addEventListener('resize', measure);
  $$('img', track).forEach(i => i.addEventListener('load', measure));
  ScrollTrigger.create({ trigger: '.work', start: 'top bottom', end: 'bottom top', onUpdate: s => { scrollX = s.progress * 0.55; } });
  rail.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sd = dragT; lastX = e.clientX; vel = 0; rail.classList.add('grabbing'); rail.setPointerCapture(e.pointerId); });
  rail.addEventListener('pointermove', e => {
    if (!down) return;
    dragT = sd + (e.clientX - sx); vel = e.clientX - lastX; lastX = e.clientX;
  });
  const up = () => { if (!down) return; down = false; rail.classList.remove('grabbing'); dragT += vel * 12; };
  rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
  gsap.ticker.add(() => {
    const base = -scrollX * maxX;
    const minD = -maxX - base, maxD = -base;
    dragT = Math.max(minD, Math.min(maxD, dragT));
    drag += (dragT - drag) * (reduce ? 1 : 0.12);
    const x = Math.max(-maxX, Math.min(0, base + drag));
    track.style.transform = `translate3d(${x}px,0,0)`;
    bar.style.setProperty('--p', maxX ? (-x / maxX).toFixed(4) : 0);
  });

  // ---------- 04 clients: the name answers with its outlet ----------
  const frame = $('.cli-frame'), fImg = $('img', frame), fCap = $('figcaption', frame);
  let cur = null;
  $$('.names li[data-img]').forEach((li, i) => {
    li.tabIndex = 0; li.setAttribute('role', 'button');
    const pre = new Image();
    const show = () => {
      if (cur === li) return;
      if (cur) cur.classList.remove('on');
      cur = li; li.classList.add('on');
      if (!pre.src) pre.src = li.dataset.img;
      gsap.fromTo(fImg, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.6, ease: 'expo.out',
        onStart: () => { fImg.src = li.dataset.img; fImg.alt = li.textContent + ' outlet'; fCap.textContent = li.textContent; } });
    };
    li.addEventListener('pointerenter', show); li.addEventListener('focus', show); li.addEventListener('click', show);
    if (i === 0) { cur = li; li.classList.add('on'); }
  });
  $$('.stats dt').forEach(dt => {
    const n = parseInt(dt.textContent, 10); if (reduce || !n || n > 1000) return;
    const o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: dt, start: 'top 85%', once: true },
      onUpdate: () => { dt.textContent = Math.round(o.v); } });
  });

  // ---------- 05 showroom: photo drifts, brand names run with the scroll ----------
  if (!reduce) {
    gsap.fromTo('.show-img img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.show-img', start: 'top bottom', end: 'bottom top', scrub: true } });
    const rowsM = $$('.marq-row');
    rowsM.forEach(r => { r.innerHTML = r.innerHTML + r.innerHTML; });
    ScrollTrigger.create({ trigger: '.marq', start: 'top bottom', end: 'bottom top', onUpdate: s => {
      const skew = Math.max(-8, Math.min(8, s.getVelocity() / -300));
      rowsM.forEach((r, i) => {
        const w = r.firstElementChild.offsetWidth;
        const x = (i ? -1 + s.progress : -s.progress) * w * 0.9;
        r.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
      });
    } });
  }

  // ---------- 06 plates catch the light ----------
  if (fine && !reduce) $$('.plate').forEach(p => {
    p.addEventListener('pointermove', e => {
      const b = p.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      p.style.setProperty('--mx', x * 100 + '%'); p.style.setProperty('--my', y * 100 + '%');
      p.style.setProperty('--ry', (x - 0.5) * 8 + 'deg'); p.style.setProperty('--rx', (0.5 - y) * 6 + 'deg');
    });
    p.addEventListener('pointerleave', () => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
  });

  // ---------- 08 the brief: custom select, then a filled-in email ----------
  const sel = $('.sel'), selBtn = $('.sel-btn', sel), selList = $('.sel-list', sel);
  let selVal = '';
  selBtn.classList.add('empty');
  const openSel = o => { selList.hidden = !o; selBtn.setAttribute('aria-expanded', o); if (o) (selList.querySelector('[aria-selected="true"]') || selList.firstElementChild).focus(); };
  selBtn.addEventListener('click', () => openSel(selList.hidden));
  $$('li', selList).forEach(li => {
    const pick = () => {
      selVal = li.textContent; $('b', selBtn).textContent = selVal; selBtn.classList.remove('empty');
      $$('li', selList).forEach(x => x.setAttribute('aria-selected', x === li)); openSel(false); selBtn.focus();
    };
    li.addEventListener('click', pick);
    li.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); (li.nextElementSibling || li).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (li.previousElementSibling || li).focus(); }
      if (e.key === 'Escape') { openSel(false); selBtn.focus(); }
    });
  });
  document.addEventListener('click', e => { if (!sel.contains(e.target)) openSel(false); });

  const form = $('#brief'), out = $('.brief-out');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const need = ['name', 'phone'].filter(k => !String(f.get(k) || '').trim());
    $$('.fld', form).forEach(l => l.classList.toggle('bad', need.includes($('input,textarea', l)?.name)));
    if (need.length) { out.textContent = 'Please add your name and a phone number.'; $(`[name="${need[0]}"]`, form).focus(); return; }
    const lines = [
      'Hello F&B Facilities,', '',
      'I would like to talk about a kitchen project.', '',
      'What I need: ' + (picked.size ? [...picked].join(', ') : '(not chosen yet)'),
      'Type of outlet: ' + (selVal || '-'),
      'Where: ' + (f.get('where') || '-'), '',
      String(f.get('msg') || '').trim(), '',
      'Name: ' + f.get('name'),
      'Company / outlet: ' + (f.get('company') || '-'),
      'Phone: ' + f.get('phone'),
      'Email: ' + (f.get('email') || '-'),
    ];
    const subject = 'Kitchen enquiry' + (f.get('company') ? ' - ' + f.get('company') : '');
    out.textContent = 'Opening your email app with the brief filled in. Or call 03-9173 8200.';
    if (window.__sparks) { const b = $('.send').getBoundingClientRect(); window.__sparks(b.right, b.top + b.height / 2, 40); }
    location.href = `mailto:info@fnb-facilities.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  // safety: anything still hidden once it is on screen gets shown
  setInterval(() => { document.querySelectorAll('.rv').forEach(el => { if (getComputedStyle(el).opacity === '0' && el.getBoundingClientRect().top < innerHeight) gsap.to(el, { opacity: 1, y: 0, duration: 0.6 }); }); }, 1200);
})();
