// Rest of the page. The thread: the hotel wok-station photo from the hero wall leaves the wall and travels down the
// page as one card. It frames the showroom in "Since 1991", shows the service you point at (and counts the ones you
// tag), walks the six project steps, marks the active work filter, sits on the open person's file, takes a tile in the
// client wall, and lands on the enquiry form carrying the tagged services.
(function () {
  const IMG = 'assets/img/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const phone = () => innerWidth <= 760;
  const lenis = () => window.__lenis;
  const scrollToEl = (el) => (lenis() ? lenis().scrollTo(el, { offset: -10 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));

  const thread = document.getElementById('thread');
  const imgs = [...thread.querySelectorAll('img')];
  const label = document.getElementById('threadLabel');
  const badge = document.getElementById('threadBadge');
  const stations = [...document.querySelectorAll('[data-station]')];
  const PHONE_STATIONS = new Set(['since', 'services', 'process', 'contact']);
  stations.forEach((s) => { s._sec = s.closest('[data-sec]'); });

  // ---------------- Thread card ----------------
  let shown = 'kitchen-hotel-wok-station';
  let front = 0;
  function setImg(name) {
    if (!name || name === shown) return;
    shown = name;
    const next = imgs[1 - front], cur = imgs[front];
    next.onload = () => { next.style.opacity = 1; cur.style.opacity = 0; };
    next.src = IMG + name + '.webp';
    front = 1 - front;
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const docTop = (el) => el.getBoundingClientRect().top + scrollY;

  function stationList() {
    const list = stations.filter((s) => s.offsetParent !== null && (!phone() || PHONE_STATIONS.has(s._sec.id)));
    return list;
  }

  if (reduce) {
    document.documentElement.classList.add('no-thread');
    stations.forEach((s) => { s.style.backgroundImage = `url(${IMG}${s.dataset.img}.webp)`; });
  }

  function tick() {
    if (reduce) return;
    const vh = innerHeight, y = scrollY;
    const hero = document.querySelector('.card[data-key="kitchen-hotel-wok-station"]');
    const since = document.getElementById('since');
    const heroEnd = docTop(since) - vh;
    if (!hero || y < heroEnd - 2) {
      thread.style.opacity = 0;
      if (hero) hero.style.visibility = '';
      return;
    }
    hero.style.visibility = 'hidden';
    const list = stationList();
    // Each station: the card travels in from the previous one between `enter` and `settle`, then rides with it.
    const marks = list.map((s) => {
      const top = docTop(s._sec), bottom = top + s._sec.offsetHeight;
      const enter = Math.max(heroEnd, top - vh * 0.75);
      const settle = Math.min(enter + vh * 0.55, Math.max(enter + 1, bottom - vh * 0.6));
      return { s, enter, settle };
    });
    const all = [{ s: hero, enter: heroEnd, settle: heroEnd }, ...marks];
    let k = 0;
    while (k < all.length - 1 && y >= all[k + 1].enter) k++;
    const cur = all[k];
    let r, target, alpha = 1;
    if (k > 0 && y < cur.settle) {
      const prev = all[k - 1];
      const p = Math.min(1, Math.max(0, (y - cur.enter) / Math.max(1, cur.settle - cur.enter)));
      const a = rect(prev.s), b = rect(cur.s), e = ease(p);
      r = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e };
      target = p > 0.5 ? cur.s : prev.s;
      if (Math.abs((b.y + b.h / 2) - (a.y + a.h / 2)) > vh * 1.25) alpha = 1 - Math.sin(Math.PI * p);
    } else {
      r = rect(cur.s); target = cur.s;
    }
    thread.style.opacity = alpha;
    thread.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
    thread.style.width = r.w + 'px';
    thread.style.height = r.h + 'px';
    const isHero = target === hero;
    setImg(isHero ? 'kitchen-hotel-wok-station' : target.dataset.img);
    label.textContent = isHero ? '' : (target.dataset.label || '');
    const dark = !isHero && target._sec && target._sec.id === 'services';
    thread.classList.toggle('is-dim', dark);
    thread.classList.toggle('is-dark', dark);
    label.style.opacity = r.w < 60 ? 0 : 1;
  }
  if (!reduce && window.gsap) gsap.ticker.add(tick);
  else if (!reduce) (function loop() { tick(); requestAnimationFrame(loop); })();

  // ---------------- Services ----------------
  const svcList = document.getElementById('svcList');
  const svcBtns = [...svcList.querySelectorAll('button')];
  const svcStation = document.getElementById('svcStation');
  const svcText = document.getElementById('svcText');
  const tagged = new Set();
  function activateSvc(b) {
    svcBtns.forEach((x) => x.classList.toggle('is-on', x === b));
    svcStation.dataset.img = b.dataset.img;
    svcStation.dataset.label = b.querySelector('span').textContent;
    svcText.textContent = b.dataset.text;
    if (reduce) svcStation.style.backgroundImage = `url(${IMG}${b.dataset.img}.webp)`;
  }
  function syncTags() {
    const n = tagged.size;
    badge.textContent = n;
    thread.classList.toggle('has-badge', n > 0);
    document.querySelectorAll('#enqSvc input').forEach((c) => { c.checked = tagged.has(c.value) || c.checked && c.dataset.manual === '1'; });
    buildMail();
  }
  svcBtns.forEach((b) => {
    if (fine) b.addEventListener('mouseenter', () => activateSvc(b));
    b.addEventListener('focus', () => activateSvc(b));
    b.addEventListener('click', () => {
      activateSvc(b);
      const v = b.dataset.svc;
      const on = !b.classList.contains('is-tagged');
      b.classList.toggle('is-tagged', on);
      b.setAttribute('aria-pressed', on);
      // two buttons can share one enquiry purpose (cold rooms, refrigerators)
      const still = svcBtns.some((x) => x.dataset.svc === v && x.classList.contains('is-tagged'));
      if (still) tagged.add(v); else tagged.delete(v);
      syncTags();
    });
    b.setAttribute('aria-pressed', 'false');
  });
  activateSvc(svcBtns[0]);

  // ---------------- Process ----------------
  const procItems = [...document.querySelectorAll('#procList li')];
  const procStation = document.getElementById('procStation');
  let procIdx = -1;
  function setStep(i) {
    if (i === procIdx) return;
    procIdx = i;
    procItems.forEach((li, k) => li.classList.toggle('is-on', k === i));
    const li = procItems[i];
    procStation.dataset.img = li.dataset.img;
    procStation.dataset.label = li.querySelector('button').textContent.replace(/^(\d+)/, '$1 ');
    if (reduce) procStation.style.backgroundImage = `url(${IMG}${li.dataset.img}.webp)`;
  }
  setStep(0);

  // ---------------- Work filter ----------------
  const grid = document.getElementById('workGrid');
  const items = [...grid.children];
  const fBtns = [...document.querySelectorAll('.work__filters button')];
  const dock = document.querySelector('.work__dock');
  const count = document.getElementById('workCount');
  function applyFilter(f, animate) {
    const show = items.filter((li) => f === 'all' || li.dataset.t === f);
    const done = () => {
      items.forEach((li) => li.classList.toggle('is-out', !show.includes(li)));
      count.textContent = show.length;
      const first = show[0] && show[0].querySelector('img').getAttribute('src').replace(IMG, '').replace('.webp', '');
      if (first) dock.dataset.img = first;
      if (animate && window.gsap && !reduce) gsap.fromTo(show, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.03 });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    if (animate && window.gsap && !reduce) gsap.to(items.filter((li) => !li.classList.contains('is-out')), { opacity: 0, y: -10, duration: 0.22, ease: 'power2.in', onComplete: done });
    else done();
  }
  fBtns.forEach((b) => b.addEventListener('click', () => {
    fBtns.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    b.appendChild(dock);
    dock.dataset.label = b.firstChild.textContent.trim();
    applyFilter(b.dataset.f, true);
  }));
  fBtns.forEach((x) => { x.setAttribute('role', 'tab'); x.setAttribute('aria-selected', x.classList.contains('is-on')); });
  applyFilter('all', false);

  // ---------------- People files ----------------
  const files = [...document.querySelectorAll('.file')];
  const pplStation = document.getElementById('pplStation');
  files.forEach((f) => {
    const body = f.querySelector('.file__body');
    const inner = document.createElement('div');
    inner.className = 'file__inner';
    while (body.firstChild) inner.appendChild(body.firstChild);
    body.appendChild(inner);
    f.querySelector('.file__tab button').addEventListener('click', () => {
      files.forEach((g) => {
        const on = g === f;
        g.classList.toggle('is-open', on);
        g.querySelector('.file__tab button').setAttribute('aria-expanded', on);
      });
      pplStation.dataset.img = f.dataset.img;
      pplStation.dataset.label = f.dataset.label;
      if (reduce) pplStation.style.backgroundImage = `url(${IMG}${f.dataset.img}.webp)`;
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 750);
    });
  });

  // ---------------- Enquiry form (opens a filled-in email) ----------------
  const PURPOSES = ['New kitchen: design and build', 'Foodservice equipment', 'Cold room or refrigeration', 'Stainless steel fabrication', 'Merchandising showcase', 'Repair and maintenance', 'Used or refurbished equipment', 'Consultancy and training', 'Something else'];
  const enqSvc = document.getElementById('enqSvc');
  enqSvc.innerHTML = PURPOSES.map((p) => `<label><input type="checkbox" value="${p}"><span>${p}</span></label>`).join('');
  enqSvc.addEventListener('change', (e) => { e.target.dataset.manual = e.target.checked ? '1' : '0'; buildMail(); });
  const OPTIONS = {
    type: ['Hotel', 'Café or bakery', 'Restaurant or quick-service', 'Food court', 'Airport kiosk', 'Institutional or central kitchen', 'Something else'],
    when: ['As soon as possible', 'Within 3 months', '3 to 6 months', 'Just planning'],
  };
  const values = { type: '', when: '' };
  document.querySelectorAll('[data-select]').forEach((sel) => {
    const key = sel.dataset.select;
    const btn = sel.querySelector('.select__btn');
    const list = sel.querySelector('.select__list');
    list.innerHTML = OPTIONS[key].map((o, i) => `<li role="option" id="${key}-${i}" aria-selected="false">${o}</li>`).join('');
    const opts = [...list.children];
    let act = -1;
    const open = (v) => { sel.classList.toggle('is-open', v); btn.setAttribute('aria-expanded', v); };
    const pick = (li) => {
      opts.forEach((o) => o.setAttribute('aria-selected', o === li));
      values[key] = li.textContent; btn.firstElementChild.textContent = li.textContent;
      open(false); btn.focus(); buildMail();
    };
    const mark = (i) => { act = (i + opts.length) % opts.length; opts.forEach((o, k) => o.classList.toggle('is-active', k === act)); };
    btn.addEventListener('click', () => open(!sel.classList.contains('is-open')));
    opts.forEach((li) => li.addEventListener('click', () => pick(li)));
    btn.addEventListener('keydown', (e) => {
      const isOpen = sel.classList.contains('is-open');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!isOpen) open(true); mark(act + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if ((e.key === 'Enter' || e.key === ' ') && isOpen && act >= 0) { e.preventDefault(); pick(opts[act]); }
      else if (e.key === 'Escape') open(false);
    });
    document.addEventListener('click', (e) => { if (!sel.contains(e.target)) open(false); });
  });
  const form = document.getElementById('enq');
  const send = document.getElementById('enqSend');
  const preview = document.getElementById('enqPreview');
  function buildMail() {
    const f = form.elements;
    const svcs = [...enqSvc.querySelectorAll('input:checked')].map((c) => c.value);
    const lines = [
      'Hello F&B Facilities,', '', 'I would like to discuss a project.', '',
      `Need: ${svcs.length ? svcs.join(', ') : '-'}`,
      `Outlet: ${values.type || '-'}`,
      `When: ${values.when || '-'}`,
      `Area: ${f.area.value || '-'}`, '',
      f.note.value ? `About the project: ${f.note.value}` : null,
      f.note.value ? '' : null,
      `Name: ${f.name.value || '-'}`,
      f.company.value ? `Company: ${f.company.value}` : null,
      `Phone: ${f.phone.value || '-'}`,
    ].filter((l) => l !== null);
    const body = lines.join('\n');
    const subject = 'Website enquiry' + (svcs.length ? ': ' + svcs.slice(0, 2).join(', ') : '');
    preview.textContent = body;
    send.href = `mailto:info@fnb-facilities.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  form.addEventListener('input', buildMail);
  form.addEventListener('submit', (e) => { e.preventDefault(); location.href = send.href; });
  buildMail();

  // ---------------- Motion ----------------
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  // Since: the two headline lines slide up, the years count from 1991.
  gsap.from('.since__title .ln > span', { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.since__title', start: 'top 82%' } });
  gsap.from('.since__body, .since__facts, .since__circle', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.since__body', start: 'top 88%' } });
  const yrs = document.querySelector('[data-years]');
  const yObj = { v: 0 };
  gsap.to(yObj, { v: 35, duration: 1.6, ease: 'power2.out', onUpdate: () => { yrs.textContent = Math.round(yObj.v); }, scrollTrigger: { trigger: '.since__facts', start: 'top 90%' } });

  // Services: the names drift in line by line.
  gsap.from(svcBtns, { yPercent: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.04, scrollTrigger: { trigger: svcList, start: 'top 80%' } });

  // Process: pinned on desktop, the scroll walks the six steps; on a phone each row lights as it passes the middle.
  mm.add('(min-width: 761px)', () => {
    const st = ScrollTrigger.create({
      trigger: '.process__pin', start: 'top top', end: () => '+=' + innerHeight * 1.6, pin: true, invalidateOnRefresh: true,
      onUpdate: (self) => setStep(Math.min(5, Math.floor(self.progress * 6))),
    });
    procItems.forEach((li, i) => li.querySelector('button').onclick = () => {
      const target = st.start + (st.end - st.start) * ((i + 0.5) / 6);
      if (lenis()) lenis().scrollTo(target); else scrollTo({ top: target, behavior: 'smooth' });
    });
  });
  mm.add('(max-width: 760px)', () => {
    procItems.forEach((li, i) => {
      ScrollTrigger.create({ trigger: li, start: 'top 60%', end: 'bottom 60%', onToggle: (s) => s.isActive && setStep(i) });
      li.querySelector('button').onclick = () => setStep(i);
    });
  });
  gsap.from('.process__list li', { x: -20, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '.process__list', start: 'top 85%' } });

  // Work: tiles open from the bottom as they enter.
  ScrollTrigger.batch('.work__grid li', {
    start: 'top 92%',
    onEnter: (els) => gsap.fromTo(els, { clipPath: 'inset(18% 0% 0% 0%)', opacity: 0, y: 24 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, overwrite: true }),
  });

  // People: the files slide up into a stack.
  gsap.from('.file', { y: 70, duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.files', start: 'top 85%' } });

  // Clients: the tiles float at different speeds.
  document.querySelectorAll('.clients__wall > span').forEach((tile, i) => {
    const sp = [0, 40, -30, 70, 15, -50, 30][i % 7];
    gsap.fromTo(tile, { y: sp }, { y: -sp, ease: 'none', scrollTrigger: { trigger: '.clients__wall', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });

  // Contact: the values slide in from both sides.
  gsap.from('.contact__title span:first-child', { xPercent: -12, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 85%' } });
  gsap.from('.contact__title span:last-child', { xPercent: 12, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 85%' } });
  gsap.from('.foot__word', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
