/* F&B Facilities, V1 "drawn to plan": hero motion */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => innerWidth <= 760;
  const hasGsap = typeof gsap !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin);

  /* ---- stage scale: the 1440 x 900 drawing fits the screen ---- */
  const stageIn = $('.stage__in');
  let S = 1;
  const fit = () => {
    if (phone()) { S = 1; stageIn.style.removeProperty('--s'); return; }
    S = Math.min(innerWidth / 1440, innerHeight / 900);
    stageIn.style.setProperty('--s', S.toFixed(4));
  };
  fit(); addEventListener('resize', () => { fit(); syncLeaders(); });

  /* ---- Kuala Lumpur clock ---- */
  const clock = $('.clock');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date()).toUpperCase();
  };
  tick(); setInterval(tick, 15000);

  /* ---- blur tiles over the photo (7 x 5) ---- */
  const tilesEl = $('.tiles');
  for (let i = 0; i < 35; i++) tilesEl.appendChild(document.createElement('i'));
  const tiles = $$('.tiles i');
  const order = tiles.map((t, i) => i).sort(() => Math.random() - .5);

  /* ---- little pixel thumb in the register ---- */
  const bits = $('.flow__bits');
  const bitEls = [];
  for (let i = 0; i < 7; i++) { const b = document.createElement('i'); bits.appendChild(b); bitEls.push(b); }
  const moveBits = () => bitEls.forEach(b => {
    b.style.left = (Math.floor(Math.random() * 6) * 9) + 'px';
    b.style.top = (Math.floor(Math.random() * 10) * 9) + 'px';
    b.style.opacity = Math.random() > .35 ? 1 : 0;
  });
  moveBits(); if (!reduce) setInterval(moveBits, 900);

  /* ---- leaders follow their nodes (the plate drifts, the lines stay attached) ---- */
  const lines = $$('.leaders polyline');
  const nodes = $$('.node');
  const base = lines.map(l => l.getAttribute('points').trim().split(/\s+/));
  function syncLeaders() {
    if (phone()) return;
    const r = stageIn.getBoundingClientRect();
    nodes.forEach((n, i) => {
      const nr = n.getBoundingClientRect();
      const x = ((nr.left + nr.width / 2) - r.left) / S, y = ((nr.top + nr.height / 2) - r.top) / S;
      const pts = base[i].slice();
      const [bx, by] = pts[1].split(',').map(Number);
      // keep the first segment straight: vertical when the base was vertical, else horizontal
      const [ox, oy] = pts[0].split(',').map(Number);
      pts[0] = `${x.toFixed(1)},${y.toFixed(1)}`;
      pts[1] = ox === bx ? `${x.toFixed(1)},${by}` : `${bx},${y.toFixed(1)}`;
      lines[i].setAttribute('points', pts.join(' '));
    });
  }

  /* ---- notes: hover, focus or tap a node to read its note ---- */
  const notes = [$('.t1'), $('.t2'), $('.spec'), $('.t4')];
  const phoneNote = $('.phone-note');
  notes.forEach((n) => { n.dataset.txt = n.textContent.replace(/\s+/g, ' ').trim(); });
  let active = -1, idleTimer;
  const setActive = (i) => {
    active = i;
    nodes.forEach((n, k) => n.classList.toggle('on', k === i));
    notes.forEach((n, k) => n.classList.toggle('on', k === i));
    lines.forEach((l, k) => l.style.stroke = k === i ? 'var(--navy)' : '');
    if (i > -1) {
      const txt = notes[i].dataset.txt;
      phoneNote.textContent = `0${i + 1} — ${txt}`;
      if (hasGsap && !reduce) gsap.fromTo(phoneNote, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: .45 });
    }
  };
  const cycle = () => { clearInterval(idleTimer); idleTimer = setInterval(() => setActive((active + 1) % 4), 3400); };
  nodes.forEach((n, i) => {
    n.addEventListener('mouseenter', () => { clearInterval(idleTimer); setActive(i); });
    n.addEventListener('focus', () => { clearInterval(idleTimer); setActive(i); });
    n.addEventListener('mouseleave', cycle);
    n.addEventListener('click', () => { setActive(i); cycle(); });
  });

  /* ---- cursor: a drafting cross; the plate drifts toward it ---- */
  const cur = $('.cursor');
  const plate = $('.plate');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, dx = 0, dy = 0, seen = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; cx = mx; cy = my; cur.style.opacity = 1; }
  });
  document.addEventListener('mouseleave', () => cur.style.opacity = 0);
  document.addEventListener('mouseover', e => {
    const hot = e.target.closest('a, button');
    cur.style.width = cur.style.height = hot ? '34px' : '22px';
    cur.style.margin = hot ? '-17px 0 0 -17px' : '-11px 0 0 -11px';
  });
  const loop = () => {
    cx += (mx - cx) * .22; cy += (my - cy) * .22;
    cur.style.transform = `translate(${cx}px, ${cy}px)`;
    if (!phone() && !reduce) {
      const tx = (mx / innerWidth - .5), ty = (my / innerHeight - .5);
      dx += (tx - dx) * .06; dy += (ty - dy) * .06;
      plate.style.transform = `perspective(1400px) translate3d(${(dx * 16).toFixed(2)}px, ${(dy * 10).toFixed(2)}px, 0) rotateY(${(dx * 7).toFixed(2)}deg) rotateX(${(-dy * 5).toFixed(2)}deg)`;
      syncLeaders();
    }
    requestAnimationFrame(loop);
  };

  /* ---- loader, then the drawing assembles ---- */
  const loader = $('.loader');
  const pctEl = $('.loader__pct span');
  const blocksEl = $('.loader__blocks');

  function intro() {
    document.body.classList.remove('is-loading');
    requestAnimationFrame(loop);
    if (!hasGsap || reduce) { loader.remove(); tiles.forEach(t => t.style.opacity = 0); setActive(0); cycle(); return; }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut' })
      .set(loader, { display: 'none' })
      .from('.sheet .v', { scaleY: 0, duration: 1.4, stagger: .08, ease: 'power2.inOut' }, '-=.55')
      .from('.sheet .h', { scaleX: 0, duration: 1.4, stagger: .08, ease: 'power2.inOut' }, '<')
      .from('.sheet .x', { scale: 0, rotate: 90, duration: .6, stagger: .06 }, '-=.9')
      .from('.hero__title .ln > span', { yPercent: 105, duration: 1.1, stagger: .1 }, '-=1.3')
      .from('.top > *', { y: -14, opacity: 0, duration: .7, stagger: .08 }, '<')
      .from('.plate', { opacity: 0, y: 30, duration: 1.1 }, '-=1')
      .from('.corner', { scale: 2.4, opacity: 0, duration: .7, stagger: .05 }, '-=.8')
      .to(order.map(i => tiles[i]), { opacity: 0, duration: .35, stagger: { each: .03 } }, '-=.6')
      .from('.node', { scale: 0, duration: .45, stagger: .1, ease: 'back.out(2)' }, '-=1')
      .from(lines, { drawSVG: 0, duration: 1, stagger: .12, ease: 'power2.inOut' }, '-=.8')
      .from('.spec', { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'power2.inOut' }, '-=.7');
    $$('.note').forEach((n, i) => {
      const t = n.textContent;
      tl.from(n, { duration: 1.1, scrambleText: { text: '', chars: '01/\\+-_', speed: .5 } , onStart: () => n.textContent = t }, 2.7 + i * .15);
    });
    tl.from('.flow, .card', { opacity: 0, y: 20, duration: .8, stagger: .1 }, 2.6)
      .from('.flow li', { opacity: 0, x: -10, duration: .5, stagger: .08 }, '<+.2')
      .add(() => { setActive(0); cycle(); }, '>');

    scrollParts();
  }

  function scrollParts() {
    if (phone()) return;
    // the drawing lifts away slower than the page; tiles re-blur as it leaves (both ways)
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } })
      .to('.stage', { yPercent: -18, ease: 'none' }, 0)
      .to('.hero__title', { yPercent: -60, opacity: 0, ease: 'none' }, 0)
      .to('.note, .spec, .flow, .card', { opacity: 0, ease: 'none', duration: .5 }, 0)
      .fromTo(order.slice(0, 14).map(i => tiles[i]), { opacity: 0 }, { opacity: 1, stagger: .02, ease: 'none', immediateRender: false }, .1);
  }

  /* split title lines for the reveal */
  $$('.hero__title .ln').forEach(l => { l.innerHTML = `<span>${l.innerHTML}</span>`; });

  if (reduce || !hasGsap) { loader.remove(); intro(); return; }

  // pixel blocks over the wordmark, cleared as the photo loads
  const blocks = [];
  for (let i = 0; i < 26; i++) {
    const b = document.createElement('i');
    b.style.left = (Math.random() * 96) + '%';
    b.style.top = (Math.random() * 80) + '%';
    b.style.width = b.style.height = (8 + Math.round(Math.random() * 3) * 6) + 'px';
    blocksEl.appendChild(b); blocks.push(b);
  }
  const word = $('.loader__word');
  const p = { v: 0 };
  const img = $('.plate img');
  const ready = new Promise(res => (img.complete ? res() : (img.onload = img.onerror = res)));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  gsap.from(word, { duration: 1.2, scrambleText: { text: '', chars: '█▓▒ ', speed: .4 } });
  gsap.to(blocks, { opacity: 0, duration: .08, stagger: { each: .05, from: 'random', repeat: 1, yoyo: true }, delay: .2 });
  const count = gsap.to(p, { v: 92, duration: 1.4, ease: 'power1.out', onUpdate: () => { pctEl.textContent = Math.round(p.v); loader.style.setProperty('--p', p.v + '%'); $('.loader__pct').style.setProperty('--p', p.v + '%'); } });
  Promise.all([ready, fonts, new Promise(r => setTimeout(r, 1500))]).then(() => {
    count.kill();
    gsap.to(p, { v: 100, duration: .3, onUpdate: () => { pctEl.textContent = Math.round(p.v); $('.loader__pct').style.setProperty('--p', p.v + '%'); } });
    gsap.to(blocks, { opacity: 0, duration: .2, stagger: .01 });
    setTimeout(intro, 450);
  });
})();
