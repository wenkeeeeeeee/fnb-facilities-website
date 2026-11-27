// Hero: a white wall of F&B Facilities' own kitchens, factory and showroom around the name.
// Load: photos open in, name rises. Scroll: the wall zooms in from the centre, deeper layers faster.
(function () {
  const IMG = 'assets/img/';
  // [file, caption, desktop [cx%, cy%, width vw, w/h, layer], phone [cx%, cy%, width vw, w/h, layer] | null, object-position]
  const CARDS = [
    ['showroom-kitchen-line', 'Showroom, Cheras', [8, 22, 13, 0.9, 1], [28, 18, 50, 0.9, 1], '38% 50%'],
    ['kitchen-hotel-wok-station', 'Hotel wok station', [24, 14, 14, 1.3, 0], [78, 14, 38, 1.1, 0], '50% 50%'],
    ['design-discussion', 'Reviewing drawings', [40, 8, 12, 1.4, 0], null, '62% 50%'],
    ['factory-welding-4', 'Fabrication floor', [57, 12, 15, 1.6, 1], null, '50% 50%'],
    ['kitchen-pass-heat-lamps', 'Pass with heat lamps', [76, 22, 12.5, 0.8, 2], [76, 36, 36, 0.95, 2], '50% 50%'],
    ['design-dept-cad', 'Design department', [93, 14, 12, 1.05, 0], [18, 40, 26, 1.1, 0], '40% 50%'],
    ['equipment-dough-mixer', 'Bakery equipment', [44, 29, 7.5, 1.2, 2], null, '40% 50%'],
    ['factory-floor-1', 'Stainless workshop', [36, 67, 5.6, 0.6, 1], null, '50% 50%'],
    ['training-session-2', 'Training day', [3.5, 60, 8, 0.9, 0], null, '55% 50%'],
    ['laundry-washers-install', 'Laundry install', [97, 55, 9, 0.8, 0], null, '50% 50%'],
    ['kitchen-wok-range-line', 'Wok range line', [19, 77, 13, 0.8, 2], [26, 66, 46, 0.82, 2], '60% 50%'],
    ['kitchen-hotel-sinks-line', 'Hotel sink line', [36, 87, 13, 1.4, 1], [74, 80, 40, 1.3, 0], '50% 50%'],
    ['glass-factory-curved-display', 'Curved-glass display', [53, 85, 11, 1.47, 0], null, '50% 50%'],
    ['kitchen-prep-benches', 'Prep benches', [69, 78, 13.5, 1.15, 2], [77, 60, 38, 1.1, 1], '50% 50%'],
    ['kitchen-chillers-benches', 'Chillers and benches', [87, 85, 13, 1.5, 1], null, '50% 50%'],
    ['factory-fabrication-2', 'Bench fabrication', [2, 92, 7, 1.0, 0], null, '50% 50%'],
  ];

  const stage = document.getElementById('stage');
  const layers = [...stage.querySelectorAll('.layer')];
  const word = document.getElementById('word');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => innerWidth <= 760;

  // Split the name into letters (kept on one line).
  const text = word.textContent;
  word.textContent = '';
  for (const c of text) {
    const s = document.createElement('span');
    s.className = c === ' ' ? 'ch sp' : 'ch';
    s.textContent = c === ' ' ? '' : c;
    word.appendChild(s);
  }

  const els = [];
  CARDS.forEach(([file, cap, d, m, pos], i) => {
    const fig = document.createElement('figure');
    fig.className = 'card';
    fig.dataset.key = file;
    fig.innerHTML = `<div class="card__img"><img src="${IMG}${file}.webp" alt="${cap}, F&amp;B Facilities" loading="eager" decoding="async" style="object-position:${pos}"></div><figcaption class="card__cap">${cap}</figcaption>`;
    els.push({ fig, d, m });
  });

  function place() {
    const W = innerWidth, H = stage.clientHeight, P = phone();
    word.style.fontSize = P ? (W * 0.074) + 'px' : '';
    els.forEach(({ fig, d, m }) => {
      const spec = P ? m : d;
      if (!spec) { fig.style.display = 'none'; return; }
      fig.style.display = '';
      const [cx, cy, wv, ar, layer] = spec;
      const k = P ? 1 : 1.28; const w = W * wv * k / 100, h = w / ar;
      fig.style.width = w + 'px';
      fig.style.height = h + 'px';
      fig.style.left = (W * cx / 100 - w / 2) + 'px';
      fig.style.top = (H * cy / 100 - h / 2) + 'px';
      if (fig.parentNode !== layers[layer]) layers[layer].appendChild(fig);
    });
  }
  place();
  addEventListener('resize', () => { place(); ScrollTrigger.refresh(); });

  const figs = els.map((e) => e.fig);
  const chars = [...word.querySelectorAll('.ch')];

  if (reduce || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll
  const lenis = new Lenis({ lerp: 0.1 });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const t = id.length > 1 && document.querySelector(id);
    if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -10 }); }
  }));

  // Load-in: white page, then the photos open one by one and the name rises.
  const order = figs.slice().sort(() => Math.random() - 0.5);
  gsap.set(figs, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 });
  gsap.set(chars, { yPercent: 110, opacity: 0 });
  gsap.set(['#line', '#cue'], { opacity: 0, y: 10 });
  const tl = gsap.timeline({ delay: 0.45 });
  tl.to(order, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'expo.out', stagger: 0.05 }, 0)
    .to(chars, { yPercent: 0, opacity: 1, duration: 1.0, ease: 'expo.out', stagger: 0.028 }, 0.25)
    .to(['#line', '#cue'], { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.9);

  // Scroll: the wall zooms in from the centre; the name grows between the photos.
  const depths = layers.map((l) => Number(l.dataset.depth));
  const zoom = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + innerHeight * 1.3, pin: true, scrub: 0.6, invalidateOnRefresh: true },
  });
  layers.forEach((l, i) => zoom.to(l, { scale: 1 + 0.95 * depths[i], ease: 'none' }, 0));
  zoom.to(word, { scale: 1.55, ease: 'none' }, 0)
    .to(['#line', '#cue'], { opacity: 0, y: 12, ease: 'none', duration: 0.25 }, 0);

  // Cursor: the layers drift a few pixels by depth (desktop only).
  if (matchMedia('(pointer: fine)').matches) {
    const qx = layers.map((l) => gsap.quickTo(l, 'x', { duration: 1.1, ease: 'power3.out' }));
    const qy = layers.map((l) => gsap.quickTo(l, 'y', { duration: 1.1, ease: 'power3.out' }));
    addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      layers.forEach((l, i) => { qx[i](-nx * 16 * depths[i]); qy[i](-ny * 12 * depths[i]); });
    });
  }
})();
