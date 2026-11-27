/* F&B Facilities: the kitchen handbook that reads itself, then travels down the page. */
(() => {
  const CH = [
    { no: '01', tab: 'Plan', title: 'Design & planning', c: 'var(--blue)', need: 'Design & planning',
      text: 'Space planning and design to specifications: the equipment, electrical, plumbing, ventilation and fire suppression, so the kitchen runs smoothly and efficiently.',
      list: ['Kitchen layout', 'M&E specifications', 'Shop drawings'],
      img: 'design-dept-cad.jpg', cap: 'Design department', capText: 'A kitchen layout drawn up on CAD.',
      note: 'The plan comes before anything is built.',
      pics: [['design-discussion.jpg', 865, 475, 'Two staff reviewing kitchen drawings at a laptop']],
      line: 'Layouts and M&E specifications drawn before anything is built.' },
    { no: '02', tab: 'Build', title: 'Stainless steel fabrication', c: 'var(--red)', need: 'Stainless steel fabrication',
      text: 'Well designed and fabricated with quality material and workmanship: high durability and consistency, made in the group’s own factory.',
      list: ['Benches & sinks', 'Hoods & splashbacks', 'Made to your layout'],
      img: 'factory-welding-4.jpg', cap: 'AR Manufacturing', capText: 'The group’s stainless fabrication floor.',
      note: 'Built to fit your floor, not the other way round.', r: '1.4deg',
      pics: [['factory-floor-1.jpg', 1280, 792, 'Workers at stainless benches on the factory floor'], ['factory-fabrication-2.jpg', 1280, 820, 'Stainless sheet stock and racks in the factory']],
      line: 'Benches, sinks and hoods made at AR Manufacturing, a group company.' },
    { no: '03', tab: 'Equip', title: 'Foodservice equipment', c: 'var(--green)', need: 'Foodservice equipment',
      text: 'Supply and installation of imported and local foodservice equipment, to see and compare in the Cheras showroom.',
      list: ['Combi ovens & ranges', 'Fryers & mixers', 'Ice machines'],
      img: 'showroom-kitchen-line.jpg', cap: 'The showroom', capText: 'Desa Tun Razak, Cheras.',
      note: 'See it working before you buy it.',
      pics: [['showroom-ovens-brand-wall.jpg', 1052, 705, 'Combi ovens and a rack trolley in the showroom'], ['equipment-dough-mixer.jpg', 844, 395, 'A spiral dough mixer']],
      line: 'Imported and local equipment, supplied and installed.' },
    { no: '04', tab: 'Cold', title: 'Cold rooms & refrigeration', c: 'var(--white)', tc: 'var(--ink)', need: 'Cold room or refrigeration',
      text: 'Supply, installation and commissioning of walk-in chillers and freezers of various designs, specifications and capacity, plus counter and upright refrigerators.',
      list: ['Walk-in chillers', 'Walk-in freezers', 'Refrigerators & showcases'],
      img: 'kitchen-chillers-benches.jpg', cap: 'Installed kitchen', capText: 'Upright chillers beside the prep benches.',
      note: 'Cold storage sized to the menu.', r: '0.8deg',
      pics: [['glass-factory-curved-display.jpg', 850, 579, 'A curved-glass display case from the group’s glass factory']],
      line: 'Walk-in chillers and freezers, refrigerators and curved-glass showcases.' },
    { no: '05', tab: 'Train', title: 'Consultancy & training', c: 'var(--yellow)', tc: 'var(--ink)', need: 'Consultancy & training',
      text: 'Feasibility studies, business plans, menu planning, pricing, manpower training and Ministry of Health certification, to assist the entrepreneur.',
      list: ['Business plans', 'Menu & pricing', 'Staff training & manuals'],
      img: 'training-session-2.jpg', cap: 'Training session', capText: 'Operators learning on the equipment.',
      note: 'Customer is and will always be our no. 1 priority.',
      pics: [['training-session-1.jpg', 1280, 607, 'Staff and clients gathered around equipment at a training session']],
      line: 'From the business plan and menu to the crew who will cook it.' },
    { no: '06', tab: 'Care', title: 'Repair & maintenance', c: 'var(--brown)', need: 'Repair & maintenance',
      text: 'Reliable, timely and affordable repair and maintenance by trained technicians, and a warehouse of used and refurbished equipment for sale and rental.',
      list: ['Preventive maintenance', 'Repairs', 'Used & refurbished'],
      img: 'kitchen-hotel-wok-station.jpg', cap: 'Hotel kitchen', capText: 'A stainless wok station and combi oven.',
      note: 'A kitchen is only finished when it keeps running.', r: '-0.6deg',
      pics: [['kitchen-dishwash-sinks.jpg', 602, 400, 'A stainless dishwash and sink line'], ['laundry-washers-install.jpg', 833, 564, 'Three commercial washers installed']],
      line: 'Trained technicians, plus used and refurbished equipment to buy or rent.' },
    { no: '07', tab: 'Flow', title: 'How a project runs', c: '#8e949c', kind: 'flow',
      text: 'A one-stop solution, in six steps.',
      list: ['Drawings', 'Procurement', 'Fabrication', 'Logistics', 'Installation', 'Testing & commissioning'],
      img: 'kitchen-hotel-sinks-line.jpg', cap: 'Installation', capText: 'A hotel kitchen sink line, in place.',
      note: 'One team from the first drawing to the day it opens.' },
    { no: '08', tab: 'Fitted', title: 'Kitchens fitted', c: 'var(--brand)', kind: 'fitted',
      text: 'For clients regardless of their origin, brand, size or budget.',
      list: ['Airport concession kiosks', 'Quick-serve restaurants', 'Cafés', 'Concept outlets', 'Institutional set-ups', 'Food courts'],
      img: 'outlet-uncle-lims-cafe.jpg', cap: 'A finished outlet', capText: 'Uncle Lim’s café.',
      note: 'Every outlet starts as a plan on paper.', r: '1deg' },
  ];
  const N = CH.length + 1; // leaves: the cover + one per chapter
  const SERVICES = 6;

  const run = (left) => `<div class="run"><span>${left ? 'F&amp;B Facilities' : 'Kitchen handbook'}</span><span>${left ? 'Since 1991' : 'Kuala Lumpur'}</span></div>`;
  const photoPage = (ch, folio) => `
    <div class="page" style="--c:${ch.c}">${run(true)}
      <figure class="plate" style="--c:${ch.c}">
        <div class="plate__print" style="--r:${ch.r || '-1.2deg'}"><img src="assets/${ch.img}" alt="${ch.cap}: ${ch.capText}"></div>
        <figcaption class="plate__cap"><b>Fig. ${ch.no} · ${ch.cap}</b>${ch.capText}</figcaption>
        <p class="plate__note">${ch.note}</p>
      </figure><span class="folio">${folio}</span></div>`;
  const lessonPage = (ch, folio) => `
    <div class="page" style="--c:${ch.c}">${run(false)}
      <div class="lesson">
        <span class="lesson__no">${ch.no}</span>
        <h2 class="lesson__title">${ch.title}</h2>
        <p class="lesson__text">${ch.text}</p>
        <ul class="lesson__list${ch.kind === 'fitted' ? ' lesson__list--kinds' : ''}">${ch.list.map((l, j) => `<li style="transition-delay:${ch.kind ? 0 : 0.5 + j * 0.35}s">${l}</li>`).join('')}</ul>
      </div><span class="folio">${folio}</span></div>`;
  const coverPage = `
    <div class="page page--cover"><div class="linen"></div>
      <div class="cover">
        <img class="cover__mark" src="assets/logo-mark.png" alt="" width="97" height="108">
        <span class="cover__kind">Kitchen handbook</span>
        <h1 class="cover__name">F<span class="cover__amp">&amp;</span>B<br>Facilities</h1>
        <div class="cover__rule"></div>
        <div class="cover__svc"><span>Design &amp; planning</span><span>Stainless fabrication</span><span>Foodservice equipment</span><span>Cold rooms</span><span>Consultancy &amp; training</span><span>Maintenance</span></div>
        <div class="cover__foot"><span>Kuala Lumpur</span><span>Est. 1991</span></div>
      </div>
      <span class="label">Since 1991</span></div>`;
  const closePage = `
    <div class="page">${run(true)}
      <div class="close">
        <h2 class="close__title">Planning a kitchen?</h2>
        <p class="close__text">Talk it through with us first: one team from the drawings to the day it is commissioned, and after.</p>
        <div class="brief" id="brief"><b>Your notes</b><span id="briefText">Nothing added yet. Tap “Add to my enquiry” beside any chapter.</span></div>
        <p class="close__quote">“Well thought practical solutions, quality, service and affordability.”<cite>Our philosophy</cite></p>
      </div><span class="folio">${N * 2}</span></div>`;

  // build the leaves
  const leavesEl = document.getElementById('leaves');
  const leaves = [];
  const tabs = [];
  for (let i = 0; i < N; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    const front = i === 0 ? coverPage : lessonPage(CH[i - 1], i * 2);
    const back = i < CH.length ? photoPage(CH[i], i * 2 + 1) : closePage;
    leaf.innerHTML = `<div class="face face--front">${front}<div class="shade"></div></div>
      <div class="face face--back">${back}<div class="shade"></div></div>`;
    if (i > 0) {
      const ch = CH[i - 1];
      const tab = document.createElement('button');
      tab.className = 'tab';
      tab.type = 'button';
      tab.setAttribute('aria-label', `Chapter ${ch.no}: ${ch.title}`);
      tab.style.cssText = `--c:${ch.c};--t:${0.6 + (i - 1) * 12.3}%;height:calc(var(--ph) * .1225);${ch.tc ? `--tc:${ch.tc}` : ''}`;
      tab.innerHTML = `<span class="tab__f"><span>${ch.tab}</span></span><span class="tab__f tab__f--b"><span>${ch.tab}</span></span>`;
      tab.addEventListener('click', (e) => { e.stopPropagation(); openChapter(i); });
      leaf.appendChild(tab);
      tabs[i] = tab;
    }
    leavesEl.appendChild(leaf);
    leaves.push({ el: leaf, shades: leaf.querySelectorAll('.shade'), lists: leaf.querySelectorAll('.face--front .lesson__list li') });
  }

  const $ = (s) => document.querySelector(s);
  const book = $('#book');
  const carrier = $('#carrier');
  const bshadow = book.querySelector('.bshadow');
  const thickL = book.querySelector('.thick--l');
  const hero = $('.hero');
  const coverEl = leaves[0].el.querySelector('.page--cover');
  const nameEl = leaves[0].el.querySelector('.cover__name');
  const nowNum = $('#nowNum'), nowTitle = $('#nowTitle'), nowBar = $('#nowBar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => innerWidth <= 760;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (x) => x * x * (3 - 2 * x);
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- chapter panels beside the handbook ----------
  const panelsEl = $('#panels');
  const idxEl = $('#chIndex');
  const chosen = new Set();
  CH.slice(0, SERVICES).forEach((ch, k) => {
    const p = document.createElement('article');
    p.className = 'panel';
    p.style.setProperty('--c', ch.c);
    p.innerHTML = `<div class="panel__pics">${ch.pics.map(([src, w, h, alt]) => `<img src="assets/${src}" width="${w}" height="${h}" alt="${alt}" loading="lazy">`).join('')}</div>
      <div class="panel__txt"><span class="panel__no">${ch.no}</span><h3 class="panel__title">${ch.title}</h3><p class="panel__line">${ch.line}</p>
      <button class="add" type="button" aria-pressed="false" data-add="${k + 1}"><i></i>Add to my enquiry</button></div>`;
    panelsEl.appendChild(p);
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" style="--c:${ch.c}">${ch.no} ${ch.tab}</button>`;
    li.firstChild.addEventListener('click', () => openChapter(k + 1));
    idxEl.appendChild(li);
  });
  const panels = [...panelsEl.children];
  const idxBtns = [...idxEl.querySelectorAll('button')];

  // ---------- stations ----------
  const S = { intro: reduce ? 1 : 0, mx: 0, my: 0, auto: 0, P: 0, chap: 1, flow: 0, work: 0 };
  const stations = [...document.querySelectorAll('[data-station]')].map((el) => ({ el, name: el.dataset.station }));
  const progressOf = (sec) => {
    const r = sec.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  };
  const secChapters = $('#chapters'), secFlow = $('#flow'), secWork = $('#work');
  const OFF_PHONE = new Set(['flow', 'work', 'people']);
  // per station: the page the handbook shows and how flat it lies
  const look = {
    hero: () => ({ P: S.auto, tilt: 24 }),
    chapters: () => ({ P: S.chap, tilt: 14 }),
    flow: () => ({ P: 7, tilt: 12 }),
    work: () => ({ P: 8, tilt: 12 }),
    people: () => ({ P: 0, tilt: 16 }),
    contact: () => ({ P: N, tilt: 14 }),
  };

  function stationRect(st) {
    const r = st.el.getBoundingClientRect();
    if (phone() && OFF_PHONE.has(st.name)) {
      const sr = st.el.closest('section').getBoundingClientRect();
      return { x: 0, y: 0, w: innerWidth, h: innerHeight * 0.5, off: true, cy: sr.top + sr.height / 2 };
    }
    return { x: r.left, y: r.top, w: r.width, h: r.height, cy: r.top + r.height / 2 };
  }

  function chapterFloat(pr) {
    const f = pr * SERVICES; // six chapters: hold, then turn
    const i = Math.min(SERVICES - 1, Math.floor(f));
    const fr = f - i;
    return 1 + i + (i < SERVICES - 1 ? smooth(clamp((fr - 0.62) / 0.38)) : 0);
  }

  let place = { x: 0, y: 0, s: 1, P: 0, tilt: 24, at: 'hero' };
  function measure() {
    S.chap = chapterFloat(progressOf(secChapters));
    S.flow = progressOf(secFlow.querySelector('.flow__body') ? secFlow : secFlow);
    S.work = progressOf(secWork);
    const vc = innerHeight / 2;
    const rs = stations.map((st) => ({ st, r: stationRect(st) }));
    // find the pair around the viewport centre
    let a = rs[0], b = rs[0], t = 0;
    if (rs[0].r.cy >= vc) { a = b = rs[0]; }
    else if (rs[rs.length - 1].r.cy <= vc) { a = b = rs[rs.length - 1]; }
    else {
      for (let i = 0; i < rs.length - 1; i++) {
        if (rs[i].r.cy <= vc && rs[i + 1].r.cy >= vc) { a = rs[i]; b = rs[i + 1]; t = (vc - rs[i].r.cy) / Math.max(1, rs[i + 1].r.cy - rs[i].r.cy); break; }
      }
    }
    // phone: the handbook leaves upwards with the page and comes back from below
    if (a.r.off && b.r.off) { b = a; t = 0; a.r.y = -innerHeight * 1.3; }
    else if (b.r.off) { b.r.y = -innerHeight * 1.3 - b.r.h; }
    else if (a.r.off) { a.r.y = innerHeight * 1.3; }
    // sticky stations sit at the centre for their whole pin: hold there, travel only in the gap
    t = smooth(clamp(t));
    const la = look[a.st.name](), lb = look[b.st.name]();
    const fit = (r, P) => {
      const pw = book.offsetWidth / 2, ph = book.offsetHeight;
      const open = clamp(P);
      const visW = phone() ? pw * 1.18 : pw * (1 + open) + ph * 0.14;
      let s = Math.min(r.w / visW, r.h / (ph * (phone() ? 1.12 : 1.02)));
      if (a.st.name === 'hero' || r === undefined) s = Math.min(s, 1);
      return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, s: Math.min(s, 1.15) };
    };
    const Pnow = lerp(la.P, lb.P, t);
    const fa = fit(a.r, Pnow), fb = fit(b.r, Pnow);
    if (a.st.name === 'hero') fa.s = Math.min(fa.s, 1);
    place = {
      cx: lerp(fa.cx, fb.cx, t), cy: lerp(fa.cy, fb.cy, t), s: lerp(fa.s, fb.s, t),
      P: lerp(la.P, lb.P, t), tilt: lerp(la.tilt, lb.tilt, t), at: t < 0.5 ? a.st.name : b.st.name, t,
    };
  }

  // ---------- render every frame ----------
  let lastSettled = -1;
  function render() {
    measure();
    const w = book.offsetWidth / 2, h = book.offsetHeight;
    const P = clamp(place.P, 0, N);
    S.P = P;
    carrier.style.transform = `translate3d(${place.cx - w}px, ${place.cy - h / 2}px, 0) scale(${place.s})`;
    const open = clamp(P);
    const shift = phone() ? lerp(-w / 2, w / 2, clamp(P - (N - 1))) : (open - 1) * w / 2;
    const k = 1 - S.intro;
    const tiltX = place.tilt + k * 34 + S.my * -4;
    book.style.transform = `translate3d(${shift}px, ${k * 60}px, 0) rotateX(${tiltX}deg) rotateY(${S.mx * 6}deg) scale(${1 - k * 0.06})`;
    book.style.opacity = Math.min(1, S.intro * 1.6);
    const vis = Math.min(1, open * 2);
    bshadow.style.left = `${(1 - vis) * w}px`;
    bshadow.style.width = `${w * (1 + vis)}px`;
    thickL.style.opacity = open > 0.5 ? 1 : 0;

    leaves.forEach((L, i) => {
      const p = clamp(P - i);
      const z0 = (N - i) * 0.9, z1 = -(i + 1) * 0.9;
      L.el.style.transform = `rotateY(${-180 * p}deg) translateZ(${z0 + (z1 - z0) * p + Math.sin(Math.PI * p) * 2}px)`;
      const s = Math.sin(Math.PI * p) * 0.9;
      L.shades[0].style.opacity = s; L.shades[1].style.opacity = s;
    });

    // checklists: a settled service chapter ticks itself; the flow page ticks with the steps; the fitted page lights the kind on screen
    const settled = Math.abs(P - Math.round(P)) < 0.04 ? Math.round(P) : -1;
    if (settled !== lastSettled) {
      for (let i = 1; i <= SERVICES; i++) leaves[i].lists.forEach((li) => li.classList.toggle('is-on', i === settled));
      lastSettled = settled;
      setNow(settled);
    }
    const fl = leaves[7].lists;
    const flowSteps = phone() ? 0 : Math.floor(clamp((S.flow - 0.08) / 0.8) * 6.999);
    fl.forEach((li, j) => li.classList.toggle('is-on', j < flowSteps || (S.flow > 0.9)));
    const kinds = leaves[8].lists;
    const kind = currentKind();
    kinds.forEach((li, j) => li.classList.toggle('is-on', j + 1 === kind));

    // panels beside the handbook, in step with its pages
    panels.forEach((p, j) => {
      const d = S.chap - (j + 1);
      const o = clamp(1 - Math.abs(d) * 2.4);
      p.style.opacity = o;
      p.style.transform = `translate3d(0, ${-d * 70}px, 0)`;
      p.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      p.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
    });
    const cur = Math.round(S.chap);
    idxBtns.forEach((b, j) => b.classList.toggle('is-on', j + 1 === cur));

    // the outlet strip
    if (track) {
      const max = Math.max(0, track.scrollWidth - trackWrap.clientWidth + 40);
      track.style.transform = `translate3d(${-clamp((S.work - 0.06) / 0.88) * max}px, 0, 0)`;
    }
  }

  // ---------- outlets strip ----------
  const track = $('#track');
  const trackWrap = track && track.parentElement;
  function currentKind() {
    if (!track) return 0;
    const wr = trackWrap.getBoundingClientRect();
    const mid = wr.left + wr.width * 0.45;
    let best = 0, bd = 1e9;
    track.querySelectorAll('li[data-kind]').forEach((li) => {
      const r = li.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bd) { bd = d; best = +li.dataset.kind; }
    });
    return best;
  }

  // ---------- hero autoplay ----------
  function setNow(settled) {
    if (place.at !== 'hero') return;
    const s = settled < 0 ? Math.round(S.auto) : settled;
    if (s === 0) { nowNum.textContent = 'Cover'; nowTitle.textContent = 'Kitchen handbook'; }
    else if (s <= CH.length) { nowNum.textContent = `${CH[s - 1].no} / 0${CH.length}`; nowTitle.textContent = CH[s - 1].title; }
    else { nowNum.textContent = 'Back'; nowTitle.textContent = 'Call 03-9173 8200'; }
  }
  let autoTween = null;
  function turnTo(target) {
    target = clamp(target, 0, N);
    if (autoTween) autoTween.kill();
    const steps = Math.abs(target - S.auto);
    autoTween = gsap.to(S, { auto: target, duration: reduce ? 0.01 : steps > 1.5 ? 0.35 + steps * 0.22 : 1.15, ease: steps > 1.5 ? 'power1.inOut' : 'power2.inOut' });
  }
  const HOLD = { cover: 2.4, chapter: 3.8, back: 4.2 };
  let auto = null, pausedUntil = 0;
  function schedule() {
    if (auto) auto.kill();
    if (reduce) return;
    const at = Math.round(S.auto);
    const h = (at === 0 ? HOLD.cover : at >= N ? HOLD.back : HOLD.chapter) + (at === 0 ? 0 : 1.1);
    gsap.fromTo(nowBar, { scaleX: 0 }, { scaleX: 1, duration: h, ease: 'none', overwrite: true });
    auto = gsap.delayedCall(h, () => {
      if (place.at !== 'hero' || document.hidden || performance.now() < pausedUntil) { schedule(); return; }
      turnTo(at >= N ? 0 : at + 1);
      schedule();
    });
  }
  function user() { pausedUntil = performance.now() + 9000; schedule(); }

  // a tab or index entry: in the hero the page turns there; elsewhere the page scrolls to that chapter
  function openChapter(i) {
    if (place.at === 'hero' && place.t < 0.2 && scrollY < innerHeight * 0.3) { user(); turnTo(i); return; }
    let y;
    if (i <= SERVICES) {
      const top = secChapters.offsetTop, span = secChapters.offsetHeight - innerHeight;
      y = top + ((i - 1) / SERVICES) * span + span / SERVICES * 0.25;
    } else y = (i === 7 ? secFlow : secWork).offsetTop + (i === 7 ? innerHeight * 0.6 : innerHeight * 0.2);
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  // clicks and swipes on the pages, in the hero only
  let down = null;
  book.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  book.addEventListener('pointerup', (e) => {
    if (!down || e.target.closest('.tab') || place.at !== 'hero') { down = null; return; }
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    const at = Math.round(S.auto);
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { user(); turnTo(at + (dx < 0 ? 1 : -1)); return; }
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) return;
    const r = book.getBoundingClientRect();
    const mid = phone() ? innerWidth / 2 : r.left + r.width / 2;
    user();
    turnTo(at + (at === 0 || e.clientX >= mid ? 1 : -1));
  });
  addEventListener('keydown', (e) => {
    if (place.at !== 'hero' || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { user(); turnTo(Math.round(S.auto) + 1); }
    if (e.key === 'ArrowLeft') { user(); turnTo(Math.round(S.auto) - 1); }
  });

  // pointer: the handbook leans to the cursor, the light follows
  const qx = gsap.quickTo(S, 'mx', { duration: 0.9, ease: 'power3.out' });
  const qy = gsap.quickTo(S, 'my', { duration: 0.9, ease: 'power3.out' });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
    qx((x * 2 - 1) * 0.8); qy((y * 2 - 1) * 0.8);
    hero.style.setProperty('--lx', `${x * 100}%`);
    hero.style.setProperty('--ly', `${y * 100}%`);
    coverEl.style.setProperty('--sx', `${100 - x * 100}%`);
    coverEl.style.setProperty('--sy', `${y * 100}%`);
    nameEl.style.setProperty('--gx', `${x * 120 - 10}%`);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { qx(0); qy(0); });

  // ---------- the enquiry the handbook collects ----------
  const NEEDS = ['Design & planning', 'Stainless steel fabrication', 'Foodservice equipment', 'Cold room or refrigeration', 'Consultancy & training', 'Repair & maintenance', 'Used or refurbished equipment', 'Something else'];
  const KINDS = ['Café', 'Quick-serve restaurant', 'Food court', 'Airport kiosk', 'Hotel kitchen', 'Institutional', 'Concept outlet', 'Other'];
  const needChips = $('#needChips'), kindChips = $('#kindChips');
  const chip = (label, parent) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = label; b.setAttribute('aria-pressed', 'false'); parent.appendChild(b); return b; };
  const needBtns = NEEDS.map((n) => chip(n, needChips));
  const kindBtns = KINDS.map((n) => chip(n, kindChips));
  const needs = new Set();
  let kindPick = '';
  function syncNeeds() {
    needBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(needs.has(NEEDS[i]))));
    document.querySelectorAll('[data-add]').forEach((b) => {
      const ch = CH[+b.dataset.add - 1];
      const on = needs.has(ch.need);
      b.setAttribute('aria-pressed', String(on));
      b.lastChild.textContent = on ? 'Added to my enquiry' : 'Add to my enquiry';
    });
    for (let i = 1; i <= SERVICES; i++) tabs[i].classList.toggle('is-chosen', needs.has(CH[i - 1].need));
    const list = [...needs];
    $('#briefText').textContent = list.length ? list.join(' · ') : 'Nothing added yet. Tap “Add to my enquiry” beside any chapter.';
  }
  needBtns.forEach((b, i) => b.addEventListener('click', () => { needs.has(NEEDS[i]) ? needs.delete(NEEDS[i]) : needs.add(NEEDS[i]); syncNeeds(); }));
  kindBtns.forEach((b, i) => b.addEventListener('click', () => {
    kindPick = kindPick === KINDS[i] ? '' : KINDS[i];
    kindBtns.forEach((x, j) => x.setAttribute('aria-pressed', String(KINDS[j] === kindPick)));
  }));
  document.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => {
    const n = CH[+b.dataset.add - 1].need;
    needs.has(n) ? needs.delete(n) : needs.add(n);
    syncNeeds();
  }));
  const form = $('#enq');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const name = (f.get('name') || '').trim();
    const nameField = form.querySelector('[name="name"]').closest('.field');
    nameField.classList.toggle('is-bad', !name);
    if (!name) { $('#enqHint').textContent = 'Please add your name so we know who to reply to.'; form.querySelector('[name="name"]').focus(); return; }
    const lines = [
      'Hello F&B Facilities,', '',
      `I'd like to talk about a kitchen.`, '',
      `Need: ${needs.size ? [...needs].join(', ') : 'Not sure yet'}`,
      `Outlet: ${kindPick || 'Not sure yet'}`,
      f.get('area') ? `Where: ${f.get('area')}` : '',
      f.get('note') ? `\n${f.get('note')}\n` : '',
      '', `${name}${f.get('company') ? `, ${f.get('company')}` : ''}`,
      f.get('phone') ? `Phone: ${f.get('phone')}` : '',
    ].filter((l, i, a) => l !== '' || a[i - 1] !== '');
    const subject = `Kitchen enquiry${f.get('company') ? ` from ${f.get('company')}` : ` from ${name}`}`;
    location.href = `mailto:info@fnb-facilities.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    $('#enqHint').textContent = 'Your email app should open with the message ready. If not, call 03-9173 8200.';
  });
  syncNeeds();

  // ---------- step reveals and header ----------
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({ trigger: hero, start: 'bottom 72px', end: 'max', toggleClass: { targets: '.bar', className: 'is-solid' } });
  if (!reduce) {
    gsap.utils.toArray('.step, .who, .teach figure, .reach a').forEach((el) => {
      gsap.fromTo(el, { y: 50, opacity: 0.001 }, { y: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 72%', scrub: 0.5 } });
    });
    gsap.utils.toArray('.step img, .teach img').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(0 0 96% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 60%', scrub: 0.5 } });
    });
    gsap.fromTo('.foot__name', { yPercent: 40, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 40%', scrub: 0.5 } });
  }

  gsap.ticker.add(render);
  if (reduce) { S.auto = 1; return; }
  gsap.to(S, { intro: 1, duration: 1.6, ease: 'expo.out', delay: 0.15, onComplete: schedule });
})();
