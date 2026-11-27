/* F&B Facilities, V1: everything below the hero, and the travelling thread */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = () => innerWidth > 760;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const G = typeof gsap !== 'undefined';

  /* ---------------- data (all from the client's site and profile) ---------------- */
  const SERVICES = [
    { name: 'Design and planning', img: 'design-dept-cad', w: 780, h: 532, cap: 'Design dept., CAD layout', text: 'Space planning and design to specification: equipment, electrical, plumbing, ventilation, fire suppression and every other need, for smooth and efficient operations.' },
    { name: 'Stainless steel fabrication', img: 'factory-welding-4', w: 1280, h: 700, cap: 'Fabrication floor', text: 'Well designed and fabricated with quality material and workmanship, for high durability and consistency.' },
    { name: 'Foodservice equipment', img: 'equipment-dough-mixer', w: 844, h: 395, cap: 'Spiral dough mixer, supplied', text: 'Supply and installation of imported and local foodservice equipment.' },
    { name: 'Cold rooms', img: 'kitchen-chillers-benches', w: 602, h: 402, cap: 'Chillers and benches, installed', text: 'Supply, installation and commissioning of walk-in chillers or freezers of various designs, specifications and capacity.' },
    { name: 'Refrigerators', img: 'factory-floor-3', w: 1280, h: 758, cap: 'Group factory, cabinet bodies', text: 'Manufacture and supply of refrigerators: counter-type, self-standing with solid or full glass doors, and chest freezers.' },
    { name: 'Merchandising showcases', img: 'glass-factory-curved-display', w: 850, h: 579, cap: 'Curved-glass display, glass factory', text: 'Refrigerated or non-refrigerated showcases and displays, with curved or designer glass and fine finishes.' },
    { name: 'Consultancy', img: 'training-session-2', w: 1078, h: 639, cap: 'Training day with clients', text: 'Feasibility studies, business plans, concepts, menu planning, pricing, manpower training, Ministry of Health certification and manuals, to assist the entrepreneur.' },
    { name: 'Used and refurbished equipment', img: 'showroom-ovens-brand-wall', w: 1052, h: 705, cap: 'Cheras showroom', text: 'A warehouse full of used and refurbished foodservice equipment for sale and rental.' },
    { name: 'Repair and maintenance', img: 'laundry-washers-install', w: 833, h: 564, cap: 'Commercial washers, installed', text: 'Equipment repair and preventive maintenance that is reliable, timely and affordable, by trained technicians.' },
  ];
  const OUTLETS = [
    { n: 'Berjaya Times Square', t: 'Food court', img: 'berjaya-times-square-foodcourt', w: 1400, h: 1050, c: '1 / span 5', m: 0 },
    { n: 'Coffee to Go', t: 'Café', img: 'coffee-to-go', w: 1400, h: 1050, c: '8 / span 4', m: 140 },
    { n: 'Kenny Rogers Roasters', t: 'QSR', img: 'kenny-rogers-roasters', w: 1400, h: 1050, c: '3 / span 4', m: 70 },
    { n: 'Fauchon Paris', t: 'Concept outlet', img: 'fauchon-paris', w: 1400, h: 1050, c: '8 / span 5', m: 160 },
    { n: 'Subway', t: 'QSR', img: 'subway', w: 1400, h: 1050, c: '1 / span 4', m: 40 },
    { n: 'The Coffee Bean', t: 'Café', img: 'the-coffee-bean', w: 1400, h: 1050, c: '6 / span 3', m: 220 },
    { n: 'The Olive Tree', t: 'Café', img: 'the-olive-tree', w: 1400, h: 1050, c: '9 / span 4', m: 60 },
    { n: 'Satay Club', t: 'Concept outlet', img: 'satay-club', w: 1400, h: 1050, c: '2 / span 5', m: 90 },
    { n: 'Snowflake', t: 'Café', img: 'snowflake', w: 1286, h: 854, c: '8 / span 4', m: 170 },
    { n: 'KL Sentral food court', t: 'Food court', img: 'kl-sentral-foodcourt', w: 1024, h: 768, c: '1 / span 3', m: 70 },
    { n: 'IKEA Restaurant & Café', t: 'Institutional', img: 'ikea-restaurant', w: 1357, h: 1016, c: '5 / span 5', m: 130 },
    { n: 'Chocz', t: 'Concept outlet', img: 'chocz', w: 1024, h: 768, c: '10 / span 3', m: 40 },
    { n: 'KLIA Food Garden', t: 'Airport', img: 'klia-food-garden', w: 640, h: 480, c: '3 / span 3', m: 90 },
  ];
  const RING = [
    ['factory-floor-1', 'Fabrication factory', 1280, 792], ['showroom-kitchen-line', 'Cheras showroom', 1280, 856], ['design-discussion', 'Design review', 865, 475],
    ['training-session-1', 'Training day', 1280, 607], ['culinaire-malaysia-hall', 'Culinaire Malaysia', 1334, 774], ['factory-fabrication-2', 'Benches in fabrication', 1280, 820],
    ['culinaire-chef-plating', 'Culinaire Malaysia', 540, 446], ['seminar-talk', 'Student seminar', 520, 381], ['catering-truck-desatera', 'Catering truck fit-out', 597, 383],
    ['kitchen-pass-heat-lamps', 'Pass, heat lamps', 591, 397], ['moe-canteen-training-group', 'Canteen operators course', 595, 444], ['outlet-uncle-lims-cafe', "Uncle Lim's café", 979, 714],
    ['demo-juicer-visitors', 'Equipment demo', 510, 408],
  ];
  const CLIENTS = ["Nando's", 'Subway', 'Kenny Rogers Roasters', '7-Eleven', 'PappaRich', 'Kyochon 1991', "Papa John's", 'Juice Works', 'English Hotbreads', 'Krispy Kreme',
    'Snowflake', 'Shell', 'Starbucks Coffee', 'TLJ', 'Pizza Hut', "Taylor's University", "Gloria Jean's Coffees", 'Hotel Equatorial', 'Traders Hotels', 'Impiana KLCC',
    'IKEA', 'PNS', 'Red Box', 'Cafe de Paris', 'Yoshinoya', "Uncle Lim's", 'Chocz', 'The Coffee Bean', 'Pancake House', 'Black Canyon'];
  const OUTLET_TYPES = ['Food court', 'QSR', 'Café', 'Concept outlet', 'Institutional', 'Airport', 'Hotel kitchen', 'Central kitchen', 'Catering truck', 'Something else'];
  const STAGES = ['Planning an outlet', 'Have a layout, need it built', 'Refitting an existing kitchen', 'Equipment or repair only'];

  /* ---------------- marks: what the visitor collects for the brief ---------------- */
  const marked = new Set();
  let lastSig = ''; // services leader-line cache
  const CL_PAR = .022; // client circles: parallax as a share of the screen height
  let outletType = '';
  const onMarks = [];
  const toggleMark = (name) => { marked.has(name) ? marked.delete(name) : marked.add(name); onMarks.forEach((f) => f()); };

  /* ---------------- sheet index ---------------- */
  const idxBtn = $('.top__idx'), idx = $('#index');
  idxBtn.addEventListener('click', () => { const open = idx.hidden; idx.hidden = !open; idxBtn.setAttribute('aria-expanded', String(open)); });
  idx.addEventListener('click', (e) => { if (e.target.closest('a')) { idx.hidden = true; idxBtn.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { idx.hidden = true; idxBtn.setAttribute('aria-expanded', 'false'); } });

  /* ================= 02 statement ================= */
  const big = $('.st__big');
  [...big.childNodes].forEach((n) => {
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((w) => {
      if (!w) return;
      if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w));
      else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); }
    });
    n.replaceWith(frag);
  });
  const ticks = $('.st__ticks');
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, r1 = 190, r2 = i % 6 ? 182 : 170;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 200 + Math.cos(a) * r1); l.setAttribute('y1', 200 + Math.sin(a) * r1);
    l.setAttribute('x2', 200 + Math.cos(a) * r2); l.setAttribute('y2', 200 + Math.sin(a) * r2);
    ticks.appendChild(l);
  }

  /* ================= 03 services ================= */
  const listA = $('.sv__list--a'), listB = $('.sv__list--b');
  SERVICES.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-i="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(s.name)}</span><span class="m" aria-hidden="true"></span></button>`;
    (i < 5 ? listA : listB).appendChild(li);
  });
  const svItems = $$('.sv__list li');
  const svImg = $('.sv__img'), svText = $('.sv__text'), svMark = $('.sv__mark');
  const svTiles = $('.sv__tiles');
  for (let i = 0; i < 48; i++) svTiles.appendChild(document.createElement('i'));
  const tilesArr = $$('.sv__tiles i');
  let svActive = -1;
  SERVICES.forEach((s) => { const im = new Image(); im.src = `assets/img/${s.img}.jpg`; });
  function setService(i, instant) {
    if (i === svActive) return;
    svActive = i;
    const s = SERVICES[i];
    svItems.forEach((li, k) => li.classList.toggle('on', k === i));
    $$('.sv__num').forEach((n) => n.textContent = String(i + 1).padStart(2, '0'));
    $$('.sv__capname').forEach((n, k) => n.textContent = k === 0 ? s.cap : s.name);
    svText.textContent = s.text;
    svMark.setAttribute('aria-pressed', String(marked.has(s.name)));
    svMark.querySelector('.lbl').textContent = marked.has(s.name) ? 'Marked for my brief' : 'Mark for my brief';
    lastSig = '';
    const swap = () => { svImg.src = `assets/img/${s.img}.jpg`; svImg.width = s.w; svImg.height = s.h; svImg.alt = `${s.name}: ${s.cap}`; };
    if (!G || reduce || instant) { swap(); return; }
    gsap.killTweensOf(tilesArr);
    const shuffled = tilesArr.slice().sort(() => Math.random() - .5);
    gsap.timeline()
      .to(shuffled, { opacity: 1, duration: .08, stagger: .003 })
      .add(swap)
      .to(shuffled, { opacity: 0, duration: .16, stagger: .004 }, '+=.03');
  }
  setService(0, true);
  svMark.addEventListener('click', () => toggleMark(SERVICES[svActive].name));
  onMarks.push(() => {
    svItems.forEach((li, k) => li.classList.toggle('marked', marked.has(SERVICES[k].name)));
    const on = marked.has(SERVICES[svActive].name);
    svMark.setAttribute('aria-pressed', String(on));
    svMark.querySelector('.lbl').textContent = on ? 'Marked for my brief' : 'Mark for my brief';
  });

  // leader lines: every label runs to the plate, like a parts list on a drawing
  const svSvg = $('.sv__leaders'), svPin = $('.sv__pin'), svPlate = $('.sv__frame');
  const px = (v) => Math.round(v) + .5; // crisp 1px lines
  function drawLeaders() {
    if (!desk()) return;
    const pr = svPin.getBoundingClientRect(), p = svPlate.getBoundingClientRect();
    const boxes = svItems.map((li) => li.querySelector('.m').getBoundingClientRect());
    const sig = [pr.width, pr.height, p.left - pr.left, p.top - pr.top, p.width, svActive, ...boxes.map((b) => Math.round(b.left - pr.left) + ':' + Math.round(b.top - pr.top))].join(',');
    if (sig === lastSig) return; lastSig = sig;
    svSvg.setAttribute('viewBox', `0 0 ${pr.width} ${pr.height}`);
    const pl = p.left - pr.left, pt = p.top - pr.top, pw = p.width, ph = p.height, prt = pl + pw;
    const A = boxes.slice(0, 5), B = boxes.slice(5);
    const aRight = Math.max(...A.map((b) => b.right - pr.left));
    const bLeft = Math.min(...B.map((b) => b.left - pr.left));
    const stepA = Math.max(6, Math.min(14, (pl - aRight - 36) / 5));
    const stepB = Math.max(6, Math.min(14, (bLeft - prt - 36) / 4));
    let out = '';
    boxes.forEach((m, k) => {
      const my = px(m.top - pr.top + m.height / 2);
      let pts, ex, ey;
      if (k < 5) { // bottom-left list: right from the box, up a bus, into the plate's left edge
        const sx = px(m.right - pr.left), bx = px(aRight + 18 + k * stepA);
        ex = px(pl); ey = px(pt + ph * (.34 + k * .085));
        pts = `${sx},${my} ${bx},${my} ${bx},${ey} ${ex},${ey}`;
      } else { // top-right list: left from the box, down a bus, into the plate's right edge
        const j = k - 5, sx = px(m.left - pr.left), bx = px(prt + 18 + j * stepB);
        ex = px(prt); ey = px(pt + ph * (.34 + j * .085));
        pts = `${sx},${my} ${bx},${my} ${bx},${ey} ${ex},${ey}`;
      }
      const on = k === svActive ? 'on' : '';
      out += `<polyline points="${pts}" class="${on}"/><circle cx="${ex}" cy="${ey}" r="2.5" class="${on}"/>`;
    });
    svSvg.innerHTML = out;
  }
  (function leaderLoop() {
    const r = svPin.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) drawLeaders();
    requestAnimationFrame(leaderLoop);
  })();

  /* ================= 05 work ================= */
  const grid = $('.wk__grid');
  grid.innerHTML = OUTLETS.map((o, i) => `
    <div class="wk__it" data-type="${esc(o.t)}" style="grid-column:${o.c};margin-top:${o.m}px" data-speed="${[0.06, -0.08, 0.1, -0.04, 0.12][i % 5]}">
      <figure><img class="photo" src="assets/img/${o.img}.jpg" alt="${esc(o.n)}, ${esc(o.t.toLowerCase())}" width="${o.w}" height="${o.h}" loading="lazy">
        <i class="cn cn1"></i><i class="cn cn2"></i><i class="cn cn3"></i><i class="cn cn4"></i><span class="wk__st"></span>
        <figcaption><span>${String(i + 1).padStart(2, '0')} &middot; ${esc(o.n)}</span><span>${esc(o.t)}</span></figcaption></figure>
    </div>`).join('');
  const wkItems = $$('.wk__it');
  let wkHot = null;
  wkItems.forEach((it) => {
    it.addEventListener('mouseenter', () => { wkHot = it; });
    it.addEventListener('mouseleave', () => { if (wkHot === it) wkHot = null; });
    it.addEventListener('click', () => { if (!desk()) { wkItems.forEach((x) => x.classList.toggle('hot', x === it)); wkHot = it; } });
  });
  const wkMark = $('.wk__mark');
  let wkType = 'all';
  $$('.wk__filter button').forEach((b) => b.addEventListener('click', () => {
    wkType = b.dataset.type;
    $$('.wk__filter button').forEach((x) => x.classList.toggle('on', x === b));
    wkItems.forEach((it) => it.classList.toggle('dim', wkType !== 'all' && it.dataset.type !== wkType));
    wkMark.hidden = wkType === 'all';
    renderTypeMark();
    const first = wkItems.find((it) => !it.classList.contains('dim'));
    if (first && wkType !== 'all') first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }));
  function renderTypeMark() {
    const on = wkType !== 'all' && outletType === wkType;
    wkMark.setAttribute('aria-pressed', String(on));
    wkMark.querySelector('.lbl').textContent = on ? `In my brief: ${wkType}` : `My outlet is a ${wkType.toLowerCase()}`;
  }
  wkMark.addEventListener('click', () => { outletType = outletType === wkType ? '' : wkType; renderTypeMark(); selects.outlet && selects.outlet.set(outletType); onMarks.forEach((f) => f()); });

  /* ================= 06 since 1991: the ring ================= */
  const ring = $('.yr__ring');
  ring.innerHTML = RING.map(([img, cap, w, h]) => `<figure class="yr__ph"><img class="photo" src="assets/img/${img}.jpg" alt="${esc(cap)}" width="${w}" height="${h}" loading="lazy"><span>${esc(cap)}</span></figure>`).join('');
  const ringPh = $$('.yr__ph');
  let ringRot = 0, ringDrag = 0, ringScroll = 0;
  function layoutRing() {
    const R = desk() ? Math.min(innerWidth * .4, innerHeight * .44) : Math.min(innerWidth * .62, innerHeight * .36);
    const w = desk() ? Math.min(innerWidth * .11, 190) : innerWidth * .26;
    ringPh.forEach((f, i) => { f.style.setProperty('--w', w + 'px'); f.dataset.a = (i / ringPh.length) * 360; f.dataset.r = R; });
    placeRing();
  }
  function placeRing() {
    const rot = ringScroll + ringDrag;
    ringPh.forEach((f) => {
      const a = (+f.dataset.a + rot) * Math.PI / 180, R = +f.dataset.r;
      const x = Math.cos(a) * R, y = Math.sin(a) * R;
      f.style.transform = `translate(${x - f.offsetWidth / 2}px, ${y - f.offsetHeight / 2}px) rotate(${(+f.dataset.a + rot + 90)}deg)`;
    });
  }
  // drag to turn (mouse or finger); vertical page scroll still works on touch
  const yrPin = $('.yr__pin');
  let dragX = null, dragStart = 0, vel = 0;
  yrPin.addEventListener('pointerdown', (e) => { dragX = e.clientX; dragStart = ringDrag; vel = 0; yrPin.classList.add('drag'); });
  addEventListener('pointermove', (e) => { if (dragX === null) return; const d = (e.clientX - dragX) * .25; vel = d - (ringDrag - dragStart); ringDrag = dragStart + d; placeRing(); });
  addEventListener('pointerup', () => {
    if (dragX === null) return; dragX = null; yrPin.classList.remove('drag');
    if (G && !reduce) { const o = { v: ringDrag }; gsap.to(o, { v: ringDrag + vel * 8, duration: 1.2, ease: 'power3.out', onUpdate: () => { ringDrag = o.v; placeRing(); } }); }
  });

  /* ================= 07 clients ================= */
  const field = $('.cl__field'), clSec = $('.cl');
  field.innerHTML = CLIENTS.map((n) => `<span class="cl__c"><span>${esc(n)}</span></span>`).join('');
  const clEls = $$('.cl__c', field);
  const clDrift = [];
  function placeClients() {
    clDrift.forEach((tw) => tw.kill()); clDrift.length = 0;
    clEls.forEach((el) => { el.style.transform = ''; el.firstElementChild.style.transform = ''; });
    if (!desk()) {
      if (G && !reduce) clEls.forEach((el, i) => clDrift.push(gsap.to(el.firstElementChild, { y: (i % 2 ? 3 : -3), duration: 2.6 + (i % 5) * .4, repeat: -1, yoyo: true, ease: 'sine.inOut' })));
      return;
    }
    const S = clSec.getBoundingClientRect();
    const keep = [$('.cl__title'), $('.cl__note')].map((e) => e.getBoundingClientRect())
      .map((r) => ({ l: r.left - S.left - 40, t: r.top - S.top - 40, r: r.right - S.left + 40, b: r.bottom - S.top + 40 }));
    // drift: own floating path; par: most a circle shifts on scroll (parallax). Both kept clear of the title and each other.
    const W = S.width, H = S.height, pad = 24, drift = 12 + Math.round(innerHeight * CL_PAR);
    let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const placed = [];
    clEls.forEach((el, i) => {
      let d = Math.round(96 + rnd() * 64);
      let x, y, ok = false;
      for (let tries = 0; tries < 1200 && !ok; tries++) {
        if (tries === 900) d = 66;
        if (tries === 300) d = 88;
        if (tries === 600) d = 76;
        x = pad + rnd() * (W - d - pad * 2); y = 120 + rnd() * (H - d - 160);
        const cx = x + d / 2, cy = y + d / 2, rr = d / 2 + drift;
        ok = keep.every((k) => cx + rr < k.l || cx - rr > k.r || cy + rr < k.t || cy - rr > k.b)
          && placed.every((q) => Math.hypot(cx - q.cx, cy - q.cy) > rr + q.rr + 6);
      }
      placed.push({ cx: x + d / 2, cy: y + d / 2, rr: d / 2 + drift });
      el.style.setProperty('--d', d + 'px'); el.style.setProperty('--f', (d > 136 ? 14 : 11) + 'px');
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.hidden = !ok;
      if (G && !reduce) {
        const inner = el.firstElementChild;
        clDrift.push(gsap.to(inner, { x: () => (rnd() * 2 - 1) * drift, duration: 4 + rnd() * 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: -rnd() * 4 }));
        clDrift.push(gsap.to(inner, { y: () => (rnd() * 2 - 1) * drift, duration: 5 + rnd() * 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: -rnd() * 4 }));
      }
    });
  }

  /* ================= 08 the brief (title block) ================= */
  $('[data-today]').textContent = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date()).toUpperCase();
  const chips = $('[data-marked]'), pick = $('[data-pick]'), count = $('[data-mark-count]');
  pick.innerHTML = SERVICES.map((s) => `<button type="button" data-name="${esc(s.name)}" aria-pressed="false">+ ${esc(s.name)}</button>`).join('');
  pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) toggleMark(b.dataset.name); });
  chips.addEventListener('click', (e) => { const b = e.target.closest('button[data-name]'); if (b) toggleMark(b.dataset.name); });
  onMarks.push(() => {
    count.textContent = marked.size;
    chips.innerHTML = marked.size ? [...marked].map((n) => `<span class="chipm">${esc(n)}<button type="button" data-name="${esc(n)}" aria-label="Remove ${esc(n)}">&times;</button></span>`).join('')
      : '<p class="tb__empty mono">Nothing marked yet: tap the services you need.</p>';
    $$('button', pick).forEach((b) => b.setAttribute('aria-pressed', String(marked.has(b.dataset.name))));
  });

  // custom selects, in the drawing's style
  const selects = {};
  function makeSelect(el, options) {
    const btn = $('.sel__btn', el), list = $('.sel__list', el), v = $('.sel__v', el);
    list.innerHTML = options.map((o, i) => `<li role="option" id="${el.dataset.select}-${i}" data-v="${esc(o)}" aria-selected="false">${esc(o)}</li>`).join('');
    const close = () => { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    const api = { value: '', set(val) { api.value = val; v.textContent = val || 'Choose'; $$('li', list).forEach((li) => li.setAttribute('aria-selected', String(li.dataset.v === val))); } };
    btn.addEventListener('click', (e) => { e.preventDefault(); const open = list.hidden; $$('.sel__list').forEach((l) => { l.hidden = true; }); list.hidden = !open; btn.setAttribute('aria-expanded', String(open)); });
    list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (!li) return; api.set(li.dataset.v); close(); if (el.dataset.select === 'outlet') { outletType = li.dataset.v; renderTypeMark(); onMarks.forEach((f) => f()); } });
    document.addEventListener('click', (e) => { if (!el.contains(e.target)) close(); });
    btn.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return api;
  }
  selects.outlet = makeSelect($('[data-select="outlet"]'), OUTLET_TYPES);
  selects.stage = makeSelect($('[data-select="stage"]'), STAGES);
  onMarks.push(() => { if (outletType !== selects.outlet.value) selects.outlet.set(outletType); });

  $('[data-brief]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const lines = [
      'Hi F&B Facilities, here is a brief for a kitchen project.', '',
      `Services: ${marked.size ? [...marked].join(', ') : 'not sure yet, please advise'}`,
      `Outlet type: ${selects.outlet.value || '-'}`,
      `Stage: ${selects.stage.value || '-'}`,
      `Location: ${f.get('location') || '-'}`, '',
      `Notes: ${f.get('note') || '-'}`, '',
      `Name: ${f.get('name') || '-'}`, `Company: ${f.get('company') || '-'}`, `Phone: ${f.get('phone') || '-'}`,
    ];
    const subject = `Kitchen project brief${f.get('company') ? ' - ' + f.get('company') : ''}`;
    location.href = `mailto:info@fnb-facilities.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  });

  /* ================= scroll motion (GSAP) ================= */
  const st = {};
  if (G && !reduce) {
    gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
    // statement: words ink in, chips open, cards drift, the dial turns
    gsap.to('.st__big .w', { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: '.st__big', start: 'top 85%', end: 'bottom 45%', scrub: .5 } });
    gsap.from('.st__big .chip', { width: 0, borderWidth: 0, stagger: .15, ease: 'none', scrollTrigger: { trigger: '.st__big', start: 'top 85%', end: 'bottom 50%', scrub: .5 } });
    gsap.to('.st__dial', { rotate: 120, ease: 'none', scrollTrigger: { trigger: '.st', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.from('.st__notes .anno', { opacity: 0, y: 30, stagger: .1, scrollTrigger: { trigger: '.st__notes', start: 'top 90%', end: 'top 60%', scrub: .5 } });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 761px)', () => {
      $$('[data-drift]').forEach((el) => gsap.fromTo(el, { y: () => -+el.dataset.drift }, { y: () => +el.dataset.drift, ease: 'none', scrollTrigger: { trigger: '.st', start: 'top bottom', end: 'bottom top', scrub: .6 } }));
      $$('[data-speed]').forEach((el) => gsap.to(el, { y: () => -innerHeight * +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } }));

      clEls.forEach((el, i) => { const s = CL_PAR * [1, -.6, .8, -1, .5][i % 5]; gsap.fromTo(el, { y: () => -innerHeight * s }, { y: () => innerHeight * s, ease: 'none', scrollTrigger: { trigger: '.cl', start: 'top bottom', end: 'bottom top', scrub: .8, invalidateOnRefresh: true } }); });
      // services: pinned; the scroll walks the parts list
      st.sv = ScrollTrigger.create({ trigger: '.sv', pin: '.sv__pin', start: 'top top', end: '+=420%', scrub: true,
        onUpdate: (s) => setService(Math.min(8, Math.floor(s.progress * 9))) });
      gsap.from('.sv__leaders', { opacity: 0, scrollTrigger: { trigger: '.sv', start: 'top 60%', end: 'top 10%', scrub: true } });
      gsap.from('.sv__list li', { opacity: 0, stagger: .05, scrollTrigger: { trigger: '.sv', start: 'top 70%', end: 'top 15%', scrub: .5 } });

      // process: the plan draws itself, then the built kitchen shows through
      const lines = $$('.pr__plan .ln');
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.pr', pin: '.pr__pin', start: 'top top', end: '+=300%', scrub: .6,
        onUpdate: (s) => prStage(s.progress) } });
      tl.from('.pr__plan .ax line', { drawSVG: '50% 50%', duration: .08, stagger: .005 }, 0)
        .from('.pr__plan .bub, .pr__plan .tx', { opacity: 0, duration: .04 }, .04)
        .from(lines, { drawSVG: 0, duration: .1, stagger: .62 / lines.length, ease: 'none' }, .06)
        .from('.pr__plan .lbl text', { opacity: 0, duration: .05, stagger: .02 }, .55)
        .to('.pr__fill', { scaleX: 1, duration: 1, ease: 'none' }, 0)
        .to('.pr__plan .eq, .pr__plan .fab, .pr__plan .cold, .pr__plan .hood, .pr__plan .lbl, .pr__plan .dim', { opacity: 0, duration: .1 }, .82)
        .to('.pr__photo', { clipPath: 'inset(0 0% 0 0)', duration: .12, ease: 'power2.inOut' }, .82)
        .to('.pr__cap-a', { opacity: 0, duration: .04 }, .84)
        .to('.pr__cap-b', { opacity: 1, duration: .04 }, .86);
      st.pr = tl.scrollTrigger;

      // since 1991: pinned ring turns, the numbers count through
      st.yr = ScrollTrigger.create({ trigger: '.yr', pin: '.yr__pin', start: 'top top', end: '+=240%', scrub: true,
        onUpdate: (s) => { ringScroll = s.progress * -150; placeRing(); yrStat(s.progress); } });

      return () => { st.sv = st.pr = st.yr = null; };
    });
    mm.add('(max-width: 760px)', () => {
      const lines = $$('.pr__plan .ln');
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.pr__sheet', start: 'top 85%', end: 'bottom 35%', scrub: .6 } });
      tl.from(lines, { drawSVG: 0, duration: .1, stagger: .6 / lines.length, ease: 'none' }, 0).to('.pr__fill', { scaleX: 1, duration: 1, ease: 'none' }, 0)
        .to('.pr__photo', { clipPath: 'inset(0 0% 0 0)', duration: .2, ease: 'power2.inOut' }, .8);
      $$('.pr__stages li').forEach((li) => li.classList.add('on'));
      ScrollTrigger.create({ trigger: '.yr__pin', start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: (s) => { ringScroll = s.progress * -120; placeRing(); yrStat(s.progress); } });
    });
  } else {
    $$('.pr__stages li').forEach((li) => li.classList.add('on'));
  }

  // services list: click jumps to that part
  $$('.sv__list button').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    if (st.sv && desk()) { const s = st.sv; scrollTo({ top: s.start + (s.end - s.start) * ((i + .5) / 9), behavior: reduce ? 'auto' : 'smooth' }); }
    else setService(i);
  }));

  function prStage(p) {
    $$('.pr__stages li').forEach((li, k, all) => {
      const at = +li.dataset.at, next = all[k + 1] ? +all[k + 1].dataset.at : 2;
      li.classList.toggle('on', p >= at && p < next);
    });
    $('.pr__tick').style.left = (p * 100) + '%';
  }
  prStage(0);
  $$('.pr__stages li').forEach((li) => li.addEventListener('click', () => {
    if (st.pr && desk()) { const s = st.pr; scrollTo({ top: s.start + (s.end - s.start) * (+li.dataset.at + .03), behavior: reduce ? 'auto' : 'smooth' }); }
  }));

  const stats = $$('.yr__stat');
  let statOn = 0;
  function yrStat(p) {
    const i = Math.min(stats.length - 1, Math.floor(p * stats.length * 1.05));
    if (i === statOn) return;
    const prev = stats[statOn]; statOn = i;
    if (G && !reduce) { gsap.to(prev, { opacity: 0, y: -24, duration: .35 }); gsap.fromTo(stats[i], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .45, delay: .1 }); }
    else { stats.forEach((s, k) => s.style.opacity = k === i ? 1 : 0); }
  }

  layoutRing();
  placeClients();
  let clW = innerWidth;
  addEventListener('resize', () => { layoutRing(); lastSig = ''; if (Math.abs(innerWidth - clW) > 40) { clW = innerWidth; placeClients(); } });
  addEventListener('load', () => { placeClients(); G && ScrollTrigger.refresh(); });
  document.fonts && document.fonts.ready.then(() => placeClients());
  setTimeout(() => { G && ScrollTrigger.refresh(); }, 2600);

  /* ================= the thread ================= */
  const thread = $('.thread'), tNode = $('.thread__node'), tTag = $('.thread__tag'), tLine = $('.thread__ln polyline');
  const tSheet = $('.thread__sheet'), tName = $('.thread__name'), tCount = $('.thread__count'), idxN = $('.top__idx-n');
  const sections = $$('[data-sheet]');
  const topBar = $('.top');
  onMarks.push(() => { tCount.textContent = marked.size || outletType ? `${marked.size} marked${outletType ? ' · ' + outletType : ''}` : ''; });
  function stationFor(sec) {
    switch (sec.id) {
      case 'top': return $('.hero .node.on') || $('.hero .n1');
      case 'services': return $('.sv__list li.on .m') || $('.sv__list .m');
      case 'work': {
        if (wkHot) return $('.wk__st', wkHot);
        const vis = wkItems.filter((it) => !it.classList.contains('dim'));
        let best = null, bd = 1e9;
        vis.forEach((it) => { const r = it.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < bd) { bd = d; best = it; } });
        return best ? $('.wk__st', best) : $('.wk__filter .on');
      }
      default: return $('[data-station]', sec);
    }
  }
  let nx = innerWidth / 2, ny = -40, tx = nx, ty = ny, cur = null;
  function frame() {
    const mid = innerHeight * .5;
    const sec = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || sections[sections.length - 1];
    if (sec !== cur) {
      cur = sec;
      tSheet.textContent = `Sheet ${sec.dataset.sheet}`; tName.textContent = sec.dataset.name; idxN.textContent = sec.dataset.sheet;
      thread.classList.toggle('dark', sec.id === 'since-1991');
    }
    const inHero = sec.id === 'top' && scrollY < innerHeight * .35;
    thread.classList.toggle('on', !inHero);
    topBar.classList.toggle('solid', scrollY > innerHeight * .8);
    const el = stationFor(sec);
    if (el) { const r = el.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top + r.height / 2; }
    const k = reduce ? 1 : .14;
    nx += (tx - nx) * k; ny += (ty - ny) * k;
    tNode.style.transform = `translate(${nx}px, ${ny}px)`;
    // tag sits up-right of the node, flipping when it would leave the screen
    const tw = tTag.offsetWidth, th = tTag.offsetHeight;
    const right = nx + 34 + tw < innerWidth - 12;
    const up = ny - 34 - th > 70;
    const ax = right ? nx + 34 : nx - 34 - tw, ay = up ? ny - 34 - th : ny + 34;
    tTag.style.transform = `translate(${ax}px, ${ay}px)`;
    const ex = right ? ax : ax + tw, ey = up ? ay + th : ay;
    tLine.setAttribute('points', `${nx},${ny} ${right ? nx + 18 : nx - 18},${up ? ny - 18 : ny + 18} ${ex},${ey}`);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  onMarks.forEach((f) => f());
})();
