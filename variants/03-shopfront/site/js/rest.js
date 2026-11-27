/* Below the hero. The thread is one pane of the showroom's glass (.pane, fixed): it sits on each section's
   station ([data-st]) and travels between them with the scroll, changing what is seen through it. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = 'assets/img/';

  var BRANDS = ['Rational', 'Convotherm', 'Hobart', 'Winterhalter', 'Rinnai', 'Frymaster', 'Dean', 'Manitowoc', 'Scotsman', 'Electrolux',
    'TurboChef', 'Middleby Marshall', 'Rotisol', 'Roband', 'Therma-Tek', 'MKN', 'Nu-Vu', 'Star', 'CTX', 'Maxel', 'Fagor', 'Anvil', 'T&S',
    'Cambro', 'Roller Grill', 'Blanco', 'Carter-Hoffmann', 'Besser Vacuum', 'Hatco', 'Cecilware', 'Dipo Induction', 'CookTek',
    'Toastmaster', 'Friulinox', 'Sinmag', 'Prince Castle', 'Crown'];
  var PRODUCTS = [
    { img: 'p-manitowoc-ice-machine', name: 'Ice machine', brand: 'Manitowoc' },
    { img: 'p-robot-coupe-blixer', name: 'Blixer', brand: 'Robot Coupe' },
    { img: 'p-santos-juicer-n50', name: 'Juicer N50', brand: 'Santos' },
    { img: 'p-rowlett-toaster', name: 'Premier toaster', brand: 'Rowlett' },
    { img: 'p-sirman-tc12e-mincer', name: 'TC 12E meat mincer', brand: 'Sirman' },
    { img: 'p-cecilware', name: 'CL-75 & CL-100 coffee urns', brand: 'Cecilware' },
    { img: 'p-kitchenaid-mixer', name: 'Mixer K5SS & KSM150', brand: 'KitchenAid' },
    { img: 'p-robot-coupe-mini-hand-mixer', name: 'Mini hand mixer MP 170/220', brand: 'Robot Coupe' },
    { img: 'p-spark-range', name: 'Range', brand: 'Spark' }
  ];
  var SERVICES = [
    ['Design and planning', 'Space planning, and specifications for equipment, electrical, plumbing, ventilation and fire suppression.', 'design-dept-cad'],
    ['Stainless steel fabrication', 'Well designed and fabricated with quality material and workmanship, for durability and consistency.', 'factory-welding-4'],
    ['Foodservice equipment', 'Supply and installation of imported and local foodservice equipment.', 'showroom-kitchen-line'],
    ['Cold rooms', 'Walk-in chillers and freezers of various designs and capacities, supplied, installed and commissioned.', 'kitchen-chillers-benches'],
    ['Refrigerators', 'Counter-type and self-standing, with solid or full glass doors, and chest freezers.', 'kitchen-prep-benches'],
    ['Merchandising showcases', 'Refrigerated or not, with curved or designer glass and fine finishes.', 'outlet-chocz-display'],
    ['Consultancy', 'Feasibility studies, business plans, menu planning, manpower training and health certification.', 'design-discussion'],
    ['Used and refurbished equipment', 'A warehouse full of used and refurbished foodservice equipment, for sale and rental.', 'equipment-dough-mixer'],
    ['Repair and maintenance', 'Reliable, timely and affordable, by trained technicians.', 'training-session-1']
  ];
  var FLOW = [
    ['Drawings', 'design-dept-cad'], ['Procurement', 'showroom-ovens-brand-wall'], ['Fabrication', 'factory-welding-4'],
    ['Logistics', 'factory-floor-1'], ['Installation', 'kitchen-hotel-wok-station'], ['Testing & commissioning', 'kitchen-pass-heat-lamps']
  ];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- render data ----
  var bw = document.querySelector('[data-brands]');
  if (bw) bw.innerHTML = BRANDS.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
  function pickCard(p) {
    var label = p.brand + ' ' + p.name;
    return '<article class="pick"><div class="pick-img"><img src="' + IMG + p.img + '.webp" alt="' + esc(label) + '" loading="lazy"></div>' +
      '<p class="pick-n">' + esc(p.name) + '</p><p class="pick-b">' + esc(p.brand) + '</p>' +
      '<button type="button" class="add" data-add="' + esc(label) + '" aria-pressed="false"><span class="add-t">Add to enquiry</span></button></article>';
  }
  var picks = document.querySelector('[data-picks]');
  if (picks) picks.innerHTML = PRODUCTS.slice(0, 6).map(pickCard).join('');
  var eq = document.querySelector('[data-equipment]');
  if (eq) eq.innerHTML = PRODUCTS.map(pickCard).join('');
  var rows = document.querySelector('[data-services]');
  if (rows) rows.innerHTML = SERVICES.map(function (s, i) {
    return '<li data-img="' + IMG + s[2] + '.webp" data-n="' + String(i + 1).padStart(2, '0') + '" data-name="' + esc(s[0]) + '">' +
      '<span class="r-n">' + String(i + 1).padStart(2, '0') + '</span><h3 class="r-t">' + esc(s[0]) + '</h3><p class="r-d">' + esc(s[1]) + '</p>' +
      '<button type="button" class="add" data-add="' + esc(s[0]) + '" aria-pressed="false"><span class="add-t">Add to enquiry</span></button></li>';
  }).join('');
  var flowList = document.querySelector('[data-flow]');
  if (flowList) flowList.innerHTML = FLOW.map(function (s, i) { return '<li><span class="fs-n">0' + (i + 1) + '</span><span class="fs-t">' + esc(s[0]) + '</span></li>'; }).join('');
  if (window.__enq) window.__enq.render();

  // ---- reveals ----
  var rv = document.querySelectorAll('.kick, .big, .mid, .bw-intro, .picks-lede, .rows li, .co, .collage figure, .fact, .prow li, .give, .contact-form form, .out-lede, .page-head .lede, .eq-grid .pick');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  // ---- the pane ----
  var pane = document.querySelector('.pane');
  if (!pane) return;
  var pa = pane.querySelector('.pa'), pb = pane.querySelector('.pb'), strip = pane.querySelector('.pane-strip');
  var vk = pane.querySelector('.pv-k'), vt = pane.querySelector('.pv-t');
  strip.innerHTML = FLOW.map(function (s) { return '<img src="' + IMG + s[1] + '.webp" alt="" loading="lazy">'; }).join('');
  pa.classList.add('off'); pb.classList.add('off');
  var cur = '', front = pa;
  function setImg(src) {
    if (!src || src === cur) return;
    cur = src;
    var next = front === pa ? pb : pa, prev = front;
    next.onload = function () { next.classList.remove('off'); prev.classList.add('off'); };
    next.src = src;
    if (next.complete && next.naturalWidth) next.onload();
    front = next;
  }
  function setLabel(k, t) { if (vk.textContent !== k) vk.textContent = k; if (vt.textContent !== t) vt.textContent = t; }

  var stations = Array.prototype.slice.call(document.querySelectorAll('[data-st]'));
  var serviceRows = Array.prototype.slice.call(document.querySelectorAll('[data-services] li'));
  var flowSec = document.querySelector('.s-flow'), flowItems = Array.prototype.slice.call(document.querySelectorAll('[data-flow] li'));
  var brandItems = Array.prototype.slice.call(document.querySelectorAll('.s-show [data-brands] li'));
  var showSec = document.querySelector('.s-show'), track = document.querySelector('[data-picks]');
  var outSec = document.querySelector('.s-out'), cols = Array.prototype.slice.call(document.querySelectorAll('.collage .col'));
  var coPics = Array.prototype.slice.call(document.querySelectorAll('.co-pic img'));
  var flowStage = Array.prototype.slice.call(document.querySelectorAll('.flow-steps, .flow-head'));
  var lastActive = null, switchAt = 0;
  var flowIdx = 0, flowP = 0, flowPs = 0, svcIdx = 0;

  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function tick() {
    requestAnimationFrame(tick);
    var vh = innerHeight, vw = innerWidth, mid = vh * 0.5, phone = vw <= 860;

    // services: the row at the middle of the screen is the one in the pane
    if (serviceRows.length) {
      var best = 0, bd = 1e9;
      serviceRows.forEach(function (li, i) { var r = li.getBoundingClientRect(); var d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== svcIdx || !serviceRows[best].classList.contains('on')) {
        serviceRows.forEach(function (li, i) { li.classList.toggle('on', i === best); });
        svcIdx = best;
      }
    }
    // flow: six steps slide through the pane
    if (flowSec) {
      var fr = flowSec.getBoundingClientRect();
      flowP = clamp(-fr.top / Math.max(1, fr.height - vh), 0, 1);
      flowPs += (flowP - flowPs) * 0.12;
      var n = FLOW.length, pos = flowPs * (n - 1);
      flowIdx = Math.round(pos);
      strip.style.transform = 'translateX(' + (-pos * 100).toFixed(2) + '%)';
      flowItems.forEach(function (li, i) { li.classList.toggle('on', i === flowIdx); li.classList.toggle('done', i < flowIdx); });
      // the stage clears its words as it leaves, so the pane can pass
      var leave = clamp((vh - fr.bottom) / (vh * 0.35), 0, 1);
      flowStage.forEach(function (el) { el.style.opacity = String(1 - leave); });
    }
    // brand wall: the names at the middle of the screen light up, like the showroom's signs
    brandItems.forEach(function (li) { var r = li.getBoundingClientRect(); var c = r.top + r.height / 2; li.classList.toggle('on', reduce || (c > vh * 0.3 && c < vh * 0.7)); });
    // picks: the floor slides past as you scroll (desktop); a swipe row on phones
    if (track && showSec && !phone && !reduce) {
      var tr = track.parentElement.getBoundingClientRect();
      var p = clamp((vh - tr.top) / (vh + tr.height), 0, 1);
      var span = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
      track.style.transform = 'translateX(' + (-(p * 1.3 - 0.15) * span).toFixed(1) + 'px)';
    } else if (track) track.style.transform = '';
    // outlets: the columns drift at their own speeds
    if (outSec && !reduce) {
      var or = outSec.getBoundingClientRect(), op = (vh - or.top) / (vh + or.height) - 0.5;
      cols.forEach(function (c, i) { c.style.transform = 'translateY(' + (op * [-90, 70, -150][i]).toFixed(1) + 'px)'; });
    }
    coPics.forEach(function (img) { var r = img.parentElement.getBoundingClientRect(); img.style.setProperty('--py', ((r.top + r.height / 2 - mid) / vh * -40 - 20).toFixed(1) + 'px'); });

    // ---- the pane between its stations ----
    var vis = [], rects = [];
    stations.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.height > 0 && r.width > 0) { vis.push(s); rects.push(r); } });
    if (!vis.length) return;
    var centers = rects.map(function (r) { return r.top + r.height / 2; });
    var i = -1; for (var k = 0; k < vis.length; k++) if (centers[k] <= mid) i = k;
    var A, B, t, active, op2 = 1, rect, ex = 0;
    if (phone || reduce) {
      // phones: the pane sits on whichever station shows most, and fades across when that changes
      var bi = 0, bo = -1;
      rects.forEach(function (r, k) { var ov = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.min(r.height, vh); if (ov > bo) { bo = ov; bi = k; } });
      active = vis[bi]; rect = rects[bi];
      if (active !== lastActive) { lastActive = active; switchAt = performance.now(); }
      op2 = Math.min(1, (performance.now() - switchAt) / 380) * smooth(0.04, 0.2, bo);
    } else if (i < 0) {
      A = B = 0; t = 0; active = vis[0]; rect = rects[0];
      var enter = clamp((vh - rects[0].top) / (vh * 0.75), 0, 1);
      ex = (1 - smooth(0, 1, enter)) * (vw - rects[0].left + 60);
      op2 = enter > 0.01 ? 1 : 0;
    } else if (i >= vis.length - 1) {
      active = vis[vis.length - 1]; rect = rects[vis.length - 1];
    } else {
      t = clamp((mid - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
      var a = rects[i], b = rects[i + 1];
      if (phone || reduce) {
        rect = t < 0.5 ? a : b;
        op2 = 1 - smooth(0.36, 0.5, t) + smooth(0.5, 0.64, t);
      } else {
        var e = smooth(0.3, 0.7, t);
        rect = { left: lerp(a.left, b.left, e), top: lerp(a.top, b.top, e), width: lerp(a.width, b.width, e), height: lerp(a.height, b.height, e) };
      }
      active = t < 0.5 ? vis[i] : vis[i + 1];
    }
    pane.style.width = rect.width.toFixed(1) + 'px';
    pane.style.height = rect.height.toFixed(1) + 'px';
    pane.style.transform = 'translate3d(' + (rect.left + ex).toFixed(1) + 'px,' + rect.top.toFixed(1) + 'px,0)';
    pane.style.opacity = String(op2);
    pane.style.setProperty('--sh', ((scrollY * 0.03) % 160 - 40).toFixed(1) + '%');

    var mode = active.getAttribute('data-mode') || '';
    pane.classList.toggle('flow', mode === 'flow');
    pane.classList.toggle('curve', mode === 'curve');
    pane.classList.toggle('door', mode === 'door');
    if (mode === 'services' && serviceRows[svcIdx]) {
      var row = serviceRows[svcIdx];
      setImg(row.getAttribute('data-img'));
      setLabel(row.getAttribute('data-n'), row.getAttribute('data-name'));
    } else if (mode === 'flow') {
      setLabel('Step 0' + (flowIdx + 1), FLOW[flowIdx][0]);
    } else {
      setImg(active.getAttribute('data-img'));
      setLabel(active.getAttribute('data-k') || '', active.getAttribute('data-t') || '');
    }
  }
  requestAnimationFrame(tick);
})();
