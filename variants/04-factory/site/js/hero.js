/* F&B Facilities, V4 hero: a brushed stainless plate on the fabrication bench.
   On load a TIG torch welds F&B into it and FACILITIES is punched beside it; then the visitor takes the torch
   (drag / finger-drag to weld). Scrolling runs the seam weld off the plate: the thread of the page. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.querySelector('.stage');
  const cv = document.querySelector('.gl');
  const fx = document.querySelector('.fx');
  const torchEl = document.querySelector('.torch');
  const hint = document.querySelector('.hint');
  const flow = document.querySelector('.flow');
  const copy = document.querySelector('.copy');

  gsap.registerPlugin(ScrollTrigger);

  // ---------- smooth scroll ----------
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // ---------- copy reveal ----------
  gsap.set('h1 .ln > span', { yPercent: reduce ? 0 : 105 });
  gsap.set(['.copy .eyebrow', '.copy .sub', '.copy .ctas', '.cap'], { autoAlpha: reduce ? 1 : 0, y: reduce ? 0 : 14 });

  function revealCopy(delay) {
    if (reduce) return;
    gsap.to('h1 .ln > span', { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay });
    gsap.to(['.copy .eyebrow', '.copy .sub', '.copy .ctas', '.cap'], { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: delay + 0.15 });
  }

  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) {
    root.classList.add('no-gl');
    revealCopy(0.1);
    scrollText();
    return;
  }

  // ---------- shader ----------
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform vec2 uRes; uniform float uTime;
  uniform vec3 uCam, uFwd, uRight, uUp; uniform float uTan; uniform vec2 uShift;
  uniform sampler2D uPhoto, uBlur, uMark, uHeat, uStamp;
  uniform vec4 uPhotoXf;
  uniform vec2 uMouse; uniform float uMouseOn;
  uniform vec2 uTorch; uniform float uArc;
  uniform float uSeam; uniform vec3 uSeamGeo;
  uniform float uLights;
  uniform vec2 uTexel;
  out vec4 o;
  const vec2 P0 = vec2(-1.4, -.5), PS = vec2(2.8, 2.0);

  float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  vec3 W(vec2 uv){ vec2 q = P0 + uv*PS; return vec3(q.x, 0., q.y); }

  // the seam (scroll thread): a capsule-shaped bead in plate units, running toward the viewer
  float seamH(vec2 uv, out float tip, out float near){
    tip = 0.; near = 0.;
    if (uSeam <= .001) return 0.;
    vec3 q = W(uv);
    float w = .0165; float dx = abs(q.x - uSeamGeo.x);
    float z0 = uSeamGeo.y; float zE = mix(z0, uSeamGeo.z, uSeam);
    float dz = clamp(q.z, z0, zE);
    float d = length(vec2(dx, q.z - dz));
    near = exp(-max(d - w, 0.)/.03);
    if (d > w) return 0.;
    float prof = sqrt(max(0., 1. - (d/w)*(d/w)));
    float rip = .8 + .2*cos(6.2831*fract((q.z - dx*1.6)*72.));
    tip = smoothstep(.06, .0, zE - q.z);
    return prof*rip*.85;
  }
  float Hgt(vec2 uv){
    float t, n;
    return texture(uMark, uv).r*.9 - texture(uStamp, uv).r*.5 + seamH(uv, t, n);
  }
  float brush(vec2 uv){
    // fine grain fades out where it would alias (far side of the plate) instead of shimmering
    float fw = fwidth(uv.y);
    float ka = clamp(1.6 - fw*780.*1.4, 0., 1.), kb = clamp(1.6 - fw*2300.*1.4, 0., 1.);
    float a = mix(.5, vn(vec2(uv.x*5., uv.y*780.)), ka);
    float b = mix(.5, vn(vec2(uv.x*38., uv.y*2300.)), kb);
    float c = vn(uv*vec2(2.5, 6.));
    float d = vn(uv*vec2(14., 30.));
    return a*.5 + b*.25 + c*.15 + d*.1;
  }
  vec3 env(vec3 R, float rough){
    float u = .5 + R.x*.5;
    float v = clamp(.66 - R.y*.62, 0., 1.);
    vec3 acc = vec3(0.);
    for (int i = -3; i <= 3; i++) acc += texture(uBlur, vec2(u + float(i)*.004, v + float(i)*.03*rough)).rgb;
    return acc/7.;
  }
  vec3 haz(float t){
    vec3 c = mix(vec3(1.), vec3(1.,.84,.52), smoothstep(.0,.25,t));
    c = mix(c, vec3(.86,.5,.28), smoothstep(.25,.5,t));
    c = mix(c, vec3(.52,.3,.62), smoothstep(.5,.72,t));
    c = mix(c, vec3(.3,.45,.92), smoothstep(.72,.92,t));
    return c;
  }
  vec3 bb(float x){
    vec3 c = mix(vec3(.45,.02,0.), vec3(1.,.3,.03), smoothstep(0.,.4,x));
    c = mix(c, vec3(1.,.7,.3), smoothstep(.4,.78,x));
    c = mix(c, vec3(1.,.97,.9), smoothstep(.78,1.,x));
    return c;
  }
  vec3 soft(vec3 c){ return mix(c, 1. - exp(-c), smoothstep(.55, 1.4, c)); }

  void main(){
    vec2 fc = gl_FragCoord.xy; vec2 suv = fc/uRes; float asp = uRes.x/uRes.y;
    vec2 ndc = suv*2. - 1. + uShift;
    vec3 rd = normalize(uFwd + ndc.x*asp*uTan*uRight + ndc.y*uTan*uUp);

    // backdrop: their factory floor, soft focus
    vec2 buv = (vec2(suv.x, 1.-suv.y) - .5)*uPhotoXf.xy + .5 + uPhotoXf.zw;
    vec2 px = 1./vec2(1280., 820.);
    vec3 bg = texture(uPhoto, buv).rgb*.4 + (texture(uPhoto, buv+px*vec2(1.5,0)).rgb + texture(uPhoto, buv-px*vec2(1.5,0)).rgb
            + texture(uPhoto, buv+px*vec2(0,1.5)).rgb + texture(uPhoto, buv-px*vec2(0,1.5)).rgb)*.15;
    float lum = dot(bg, vec3(.299,.587,.114));
    bg = mix(vec3(lum), bg, .6)*vec3(1.,.96,.9);
    bg *= .4*uLights;
    bg += vec3(.5,.66,1.)*uArc*.035;
    vec3 col = bg;

    if (rd.y < -.0005) {
      float t = -uCam.y/rd.y; vec3 p = uCam + rd*t;
      vec2 uv = (p.xz - P0)/PS;
      float edge = min(min(uv.x, 1.-uv.x)*2., min(uv.y, 1.-uv.y));
      float aa = fwidth(uv.y)*1.2 + 1e-5;
      float inside = smoothstep(0., aa, edge);
      if (inside > 0.) {
        vec2 e = uTexel;
        float hx = Hgt(uv+vec2(e.x,0.)) - Hgt(uv-vec2(e.x,0.));
        float hz = Hgt(uv+vec2(0.,e.y)) - Hgt(uv-vec2(0.,e.y));
        float br = brush(uv);
        vec3 n = normalize(vec3(-hx*5., 1., -hz*5. + (br-.5)*.03));
        vec3 V = normalize(uCam - p);
        vec3 R = reflect(-V, n);
        vec4 m = texture(uMark, uv);
        float st = texture(uStamp, uv).r;
        float sTip, sNear; float sh = seamH(uv, sTip, sNear);
        float bead = max(smoothstep(.05, .32, m.r), smoothstep(.05, .3, sh));
        vec3 alb = vec3(.6,.62,.64)*(.78 + .32*br);
        float tint = clamp(m.g*.85 + sNear*.8, 0., 1.);
        alb = mix(alb, alb*haz(tint)*1.35, smoothstep(.05,.6,tint)*.7);
        // the cooled bead: bright, clean silver with a faint straw cast
        alb = mix(alb, vec3(.78,.76,.72)*(.92 + .1*br), bead*.75);
        alb *= 1. - st*.55;
        // contact shadow along the toe of the bead
        float toe = smoothstep(.0, .06, m.r) * (1. - bead);
        alb *= 1. - toe*.55;
        float rough = mix(1., .06, bead);
        vec3 ec = env(R, rough);
        float ndv = max(dot(n, V), 0.);
        float fres = .5 + .5*pow(1. - ndv, 3.);
        vec3 c = alb*ec*mix(1.5, 2.3, bead)*fres + alb*.03;
        // crisp highlights on each ripple of the bead from a fixed overhead strip light
        vec3 Lk = normalize(vec3(-.25, 1., -.55));
        float spk = pow(max(dot(n, normalize(Lk + V)), 0.), 90.);
        c += vec3(1.,.97,.92)*spk*bead*1.1;
        c += vec3(1.)*pow(max(dot(n, normalize(vec3(.4,1.,.3) + V)), 0.), 40.)*bead*.25;
        // the sheet's far edge catches the light
        c += vec3(.85,.88,.9)*smoothstep(.0035, .0, uv.y)*.7;
        vec3 T = normalize(vec3(1.,0.,0.) - n*n.x);
        // rake light that follows the cursor
        vec3 mw = W(uMouse);
        vec3 Lp = vec3(mw.x, .5, mw.z + .2);
        vec3 L = normalize(Lp - p); vec3 Hh = normalize(L + V);
        float th = dot(T, Hh);
        float an = pow(sqrt(max(0., 1. - th*th)), 110.);
        float dl = length(Lp - p);
        c += vec3(1.,.95,.88)*(an*.75*(.55 + .45*br) + max(dot(n,L),0.)*.06)*uMouseOn/(1. + dl*dl*3.);
        // the arc
        vec3 Ap = W(uTorch) + vec3(0.,.025,0.);
        vec3 La = Ap - p; float da = length(La); La /= da;
        vec3 Ha = normalize(La + V); float tha = dot(T, Ha);
        float anA = pow(sqrt(max(0., 1. - tha*tha)), 45.);
        c += vec3(.72,.84,1.)*uArc*(max(dot(n,La),0.)*alb*1.8 + anA*.7)/(1. + da*da*220.);
        // heat
        float hv = max(texture(uHeat, uv).r - .055, 0.)/.945;
        c += bb(hv)*hv*(bead*2.6 + .35);
        c += bb(.7 + .3*sTip)*sTip*bead*2.2;
        c *= mix(.25, 1., uLights);
        col = mix(col, c, inside);
      }
    }
    // keep the words readable: shade the top-left and the bottom
    float tl = smoothstep(1.05, .0, length((suv - vec2(0.,1.))*vec2(1.05, 1.5)));
    col *= 1. - .5*tl;
    col *= mix(.55, 1., smoothstep(0., .22, suv.y));
    col *= 1. - .35*pow(length(suv - .5)*1.15, 2.2);
    col = soft(col);
    col += (hash(fc + fract(uTime)*91.) - .5)*.025;
    o = vec4(col, 1.);
  }`;

  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) {
    console.warn(err);
    root.classList.add('no-gl'); revealCopy(0.1); scrollText(); return;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['uRes','uTime','uCam','uFwd','uRight','uUp','uTan','uShift','uPhoto','uBlur','uMark','uHeat','uStamp','uPhotoXf','uMouse','uMouseOn',
   'uTorch','uArc','uSeam','uSeamGeo','uLights','uTexel'].forEach(n => U[n] = gl.getUniformLocation(prog, n));

  function tex(unit, name) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0,0,0,255]));
    gl.uniform1i(U[name], unit);
    return { t, unit };
  }
  function upload(T, src, mip) {
    gl.activeTexture(gl.TEXTURE0 + T.unit); gl.bindTexture(gl.TEXTURE_2D, T.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (mip) {
      // mipmaps keep the far, foreshortened beads clean instead of sparkling
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
  }
  const tPhoto = tex(0, 'uPhoto'), tBlur = tex(1, 'uBlur'), tMark = tex(2, 'uMark'), tHeat = tex(3, 'uHeat'), tStamp = tex(4, 'uStamp');

  // ---------- canvases living on the plate (uv space, plate is 2:1) ----------
  const MW = 1792, MH = 1280, HW = 448, HH = 320;
  const PX0 = -1.4, PXW = 2.8, PZ0 = -0.5, PZD = 2.0; // plate bounds in plate units (matches the shader)
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); return [c, x]; };
  const [mark, mctx] = mk(MW, MH);
  const [heat, hctx] = mk(HW, HH);
  const [stamp, sctx] = mk(MW, MH);
  gl.uniform2f(U.uTexel, 1 / MW, 1 / MH);
  let markDirty = true, stampDirty = true, heatLive = 0;

  const BEAD = 10.5; // px radius on the mark canvas (about 0.014 plate units)
  function dotAt(u, v, hot) {
    const x = u * MW, y = v * MH;
    mctx.globalCompositeOperation = 'lighter';
    let g = mctx.createRadialGradient(x, y, 0, x, y, BEAD);
    g.addColorStop(0, 'rgb(74,0,0)'); g.addColorStop(0.5, 'rgb(60,0,0)'); g.addColorStop(0.85, 'rgb(20,0,0)'); g.addColorStop(1, 'rgb(0,0,0)');
    mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, BEAD, 0, 6.2832); mctx.fill();
    const R2 = BEAD * 2.8;
    g = mctx.createRadialGradient(x, y, 0, x, y, R2);
    g.addColorStop(0, 'rgb(0,12,0)'); g.addColorStop(1, 'rgb(0,0,0)');
    mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, R2, 0, 6.2832); mctx.fill();
    markDirty = true;
    if (hot) {
      const hx = u * HW, hy = v * HH, hr = BEAD * HW / MW * 1.4;
      hctx.globalCompositeOperation = 'lighter';
      g = hctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
      g.addColorStop(0, 'rgb(255,255,255)'); g.addColorStop(1, 'rgb(0,0,0)');
      hctx.fillStyle = g; hctx.beginPath(); hctx.arc(hx, hy, hr, 0, 6.2832); hctx.fill();
      heatLive = 3.5;
    }
  }
  // lay a bead from a to b (uv), dots every 0.42 of the radius
  function bead(a, b, hot) {
    const dx = (b[0] - a[0]) * MW, dy = (b[1] - a[1]) * MH;
    const d = Math.hypot(dx, dy), step = BEAD * 0.42;
    const n = Math.max(1, Math.floor(d / step));
    for (let i = 1; i <= n; i++) { const k = i / n; dotAt(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, hot); }
    return n;
  }

  // ---------- the wordmark: F&B welded, FACILITIES punched ----------
  const LETTERS = [
    { w: 56, strokes: ['M0 100 L0 0 L56 0', 'M0 47 L44 47'] },
    { w: 74, strokes: ['M74 100 L22 38 C8 21 14 0 34 0 C52 0 58 20 44 33 L16 57 C0 71 4 100 32 100 C50 100 63 88 70 66'] },
    { w: 60, strokes: ['M0 100 L0 0 L34 0 C62 0 62 47 34 47 L0 47', 'M34 47 C68 47 68 100 34 100 L0 100'] },
  ];
  const GAP = 26, CAP = 0.33;           // cap height in plate units
  const WCX = 0.3, WTOP = -0.3;         // word centre x and top z (plate units)
  const S = CAP / 100;
  const totalW = LETTERS.reduce((a, l) => a + l.w, 0) + GAP * (LETTERS.length - 1);
  const wordW = totalW * S;
  const toUV = (X, Z) => [(X - PX0) / PXW, (Z - PZ0) / PZD];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute'; svg.setAttribute('aria-hidden', 'true');
  document.body.appendChild(svg);
  const strokes = [];
  let ox = 0;
  LETTERS.forEach(l => {
    l.strokes.forEach(d => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d); svg.appendChild(p);
      const len = p.getTotalLength();
      const pts = [];
      const n = Math.ceil(len / 1.2);
      for (let i = 0; i <= n; i++) {
        const q = p.getPointAtLength(len * i / n);
        pts.push(toUV(WCX - wordW / 2 + (ox + q.x) * S, WTOP + q.y * S));
      }
      strokes.push({ pts, len: len * S });
    });
    ox += l.w + GAP;
  });
  svg.remove();
  const seamGeo = [WCX, WTOP + CAP + 0.25, 1.05]; // plate units: from under the stamps to the near edge

  const fontReady = Promise.race([
    Promise.all([document.fonts.load('900 80px "Big Shoulders Display"'), document.fonts.load('600 16px "JetBrains Mono"')]),
    new Promise(r => setTimeout(r, 2500)),
  ]).catch(() => {});

  const STAMP_WORD = 'FACILITIES';
  function stampLetter(i) {
    const capPx = 0.066 * MH / PZD;                         // FACILITIES cap height on the plate
    const fs = capPx / 0.72;
    sctx.font = `900 ${fs}px "Big Shoulders Display", "Arial Narrow", sans-serif`;
    const widths = [...STAMP_WORD].map(c => sctx.measureText(c).width);
    const span = wordW * 0.94 * MW / PXW;                      // same width as the welded F&B
    const gap = (span - widths.reduce((a, b) => a + b, 0)) / (STAMP_WORD.length - 1);
    let x = (toUV(WCX - wordW / 2, 0)[0]) * MW;
    for (let k = 0; k < i; k++) x += widths[k] + gap;
    const yBase = toUV(0, WTOP + CAP + 0.115)[1] * MH;
    sctx.fillStyle = '#fff';
    sctx.textBaseline = 'alphabetic';
    if ('filter' in sctx) sctx.filter = 'blur(1.2px)';
    sctx.fillText(STAMP_WORD[i], x, yBase);
    sctx.filter = 'none';
    stampDirty = true;
  }
  function stampLine() {
    // a maker's plate line punched under the word
    sctx.font = '600 13px "JetBrains Mono", monospace';
    sctx.fillStyle = '#fff';
    if ('filter' in sctx) sctx.filter = 'blur(.6px)';
    const x0 = toUV(WCX - wordW / 2, 0)[0] * MW;
    sctx.fillText('F&B FACILITIES SDN BHD  ·  STAINLESS STEEL FABRICATION', x0, toUV(0, WTOP + CAP + 0.165)[1] * MH);
    sctx.fillText('KUALA LUMPUR  ·  SINCE 1991', x0, toUV(0, WTOP + CAP + 0.19)[1] * MH);
    sctx.filter = 'none';
    stampDirty = true;
  }

  // ---------- images ----------
  const photo = new Image(); photo.src = 'assets/factory-fabrication-2.jpg';
  const reflImg = new Image(); reflImg.src = 'assets/factory-floor-1.jpg';
  const loaded = img => new Promise(r => { if (img.complete && img.naturalWidth) r(); else { img.onload = r; img.onerror = r; } });
  let photoReady = false;
  Promise.all([loaded(photo), loaded(reflImg)]).then(() => {
    upload(tPhoto, photo);
    // the reflection: the same factory, smeared like brushed steel sees it
    const [s1, x1] = mk(96, 60); x1.drawImage(reflImg, 0, 0, 96, 60);
    const [s2, x2] = mk(512, 320); x2.imageSmoothingQuality = 'high'; x2.drawImage(s1, 0, 0, 512, 320);
    upload(tBlur, s2);
    photoReady = true;
  });

  // ---------- camera ----------
  const cam = { pos: [0, 0, 0], fwd: [0, 0, -1], right: [1, 0, 0], up: [0, 1, 0], tan: Math.tan(19 * Math.PI / 180), shift: [0, 0] };
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp = (a, b, t) => a + (b - a) * t;
  let W = 1, H = 1, DPR = 1, aspect = 1;
  var scrollP = 0, parX = 0, parY = 0;
  function setCamera() {
    const e = gsap.parseEase('power2.inOut')(Math.min(1, scrollP / 0.85));
    const wide = aspect >= 1;
    // wide screens: the word sits right of centre under the copy; tall screens: centred, in the lower half
    const pitch = wide ? lerp(0.66, 1.02, e) : lerp(0.92, 1.12, e);
    const dist = wide ? lerp(1.72, 1.32, e) : lerp(2.25, 1.9, e);
    const tx = wide ? lerp(-0.02, WCX, e) + parX * 0.03 : WCX + parX * 0.02;
    const tz = wide ? lerp(0.06, 0.4, e) : lerp(0.02, 0.5, e);
    cam.pos = [tx, dist * Math.sin(pitch + parY * 0.02), tz + dist * Math.cos(pitch + parY * 0.02)];
    cam.fwd = norm([tx - cam.pos[0], -cam.pos[1], tz - cam.pos[2]]);
    cam.right = norm(cross(cam.fwd, [0, 1, 0]));
    cam.up = cross(cam.right, cam.fwd);
    cam.shift = wide ? [0, lerp(0.34, 0.1, e)] : [0, lerp(0.42, 0.08, e)];
    cam.tan = Math.tan((wide ? 19 : 27) * Math.PI / 180);
  }
  // screen px (css, stage-relative) -> plate uv, or null
  function pick(cx, cy) {
    const nx = (cx / W) * 2 - 1 + cam.shift[0], ny = (1 - cy / H) * 2 - 1 + cam.shift[1];
    const rd = norm([0, 1, 2].map(i => cam.fwd[i] + nx * aspect * cam.tan * cam.right[i] + ny * cam.tan * cam.up[i]));
    if (rd[1] >= -1e-4) return null;
    const t = -cam.pos[1] / rd[1];
    const X = cam.pos[0] + rd[0] * t, Z = cam.pos[2] + rd[2] * t;
    const uv = toUV(X, Z);
    return (uv[0] > 0.01 && uv[0] < 0.99 && uv[1] > 0.01 && uv[1] < 0.99) ? uv : null;
  }
  // plate uv -> screen px
  function project(uv) {
    const X = PX0 + uv[0] * PXW, Z = PZ0 + uv[1] * PZD;
    const d = [X - cam.pos[0], -cam.pos[1], Z - cam.pos[2]];
    const z = d[0] * cam.fwd[0] + d[1] * cam.fwd[1] + d[2] * cam.fwd[2];
    const x = (d[0] * cam.right[0] + d[1] * cam.right[1] + d[2] * cam.right[2]) / (z * cam.tan * aspect);
    const y = (d[0] * cam.up[0] + d[1] * cam.up[1] + d[2] * cam.up[2]) / (z * cam.tan);
    return [((x - cam.shift[0]) + 1) / 2 * W, (1 - ((y - cam.shift[1]) + 1) / 2) * H];
  }

  const fxc = fx.getContext('2d');
  function resize() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height); aspect = W / H;
    DPR = Math.min(window.devicePixelRatio || 1, W < 760 ? 2 : 1.6);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    fx.width = Math.round(W * DPR); fx.height = Math.round(H * DPR);
    gl.viewport(0, 0, cv.width, cv.height);
    // backdrop cover; nudge so the fabricators sit in the band above the plate
    const pa = 1280 / 820;
    let sx = 1, sy = 1;
    if (aspect > pa) sy = pa / aspect; else sx = aspect / pa;
    const zoom = aspect > 1 ? 0.92 : 0.8;
    gl.uniform4f(U.uPhotoXf, sx * zoom, sy * zoom, aspect > 1 ? 0.02 : 0.08, aspect > 1 ? (0.5 - sy * zoom / 2) * 0.35 + 0.02 : -0.05);
  }
  resize();
  addEventListener('resize', resize);

  // ---------- state ----------
  const S0 = { lights: reduce ? 1 : 0, arc: 0, torch: [0.5, 0.5], mouse: [0.5, 0.4], mouseOn: 0, mouseOnT: 0, seam: 0 };
  let firing = false, userLast = null, userEnabled = false, autoTorch = null, introDone = false;

  // ---------- sparks ----------
  const sparks = [];
  function emit(x, y, n, k = 1) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const sp = (160 + Math.random() * 620) * k;
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.35 + Math.random() * 0.9,
        floor: y + 8 + Math.random() * 46, hue: 28 + Math.random() * 22, w: 0.8 + Math.random() * 1.2 });
    }
    if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
  }
  function drawFx(dt) {
    fxc.setTransform(DPR, 0, 0, DPR, 0, 0);
    fxc.clearRect(0, 0, W, H);
    fxc.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life > s.max) { sparks.splice(i, 1); continue; }
      s.vy += 1500 * dt; s.vx *= 1 - 0.6 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y > s.floor && s.vy > 0) { s.y = s.floor; s.vy *= -0.32; s.vx *= 0.7; }
      const f = 1 - s.life / s.max;
      fxc.strokeStyle = `hsla(${s.hue},100%,${55 + f * 35}%,${Math.min(1, f * 1.4)})`;
      fxc.lineWidth = s.w;
      fxc.beginPath(); fxc.moveTo(s.x, s.y); fxc.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022); fxc.stroke();
    }
    if (S0.arc > 0.02) {
      const [x, y] = project(S0.torch);
      const a = S0.arc;
      let g = fxc.createRadialGradient(x, y, 0, x, y, 150);
      g.addColorStop(0, `rgba(190,215,255,${0.55 * a})`); g.addColorStop(0.15, `rgba(120,160,255,${0.22 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      fxc.fillStyle = g; fxc.fillRect(x - 150, y - 150, 300, 300);
      g = fxc.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      fxc.fillStyle = g; fxc.fillRect(x - 9, y - 9, 18, 18);
      // anamorphic streak
      fxc.save(); fxc.translate(x, y); fxc.scale(1, 0.03);
      g = fxc.createRadialGradient(0, 0, 0, 0, 0, 220);
      g.addColorStop(0, `rgba(170,200,255,${0.5 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      fxc.fillStyle = g; fxc.fillRect(-220, -220, 440, 440); fxc.restore();
    }
    fxc.globalCompositeOperation = 'source-over';
  }

  // ---------- intro: lights, weld F&B, punch FACILITIES ----------
  function lay(stroke, k0, k1) {
    const n = stroke.pts.length - 1;
    const i0 = Math.floor(k0 * n), i1 = Math.floor(k1 * n);
    for (let i = Math.max(1, i0 + 1); i <= i1; i++) bead(stroke.pts[i - 1], stroke.pts[i], true);
    return stroke.pts[Math.max(0, i1)];
  }
  function intro() {
    if (reduce) {
      strokes.forEach(s => { for (let i = 1; i < s.pts.length; i++) bead(s.pts[i - 1], s.pts[i], false); });
      for (let i = 0; i < STAMP_WORD.length; i++) stampLetter(i);
      stampLine();
      gsap.set(hint, { autoAlpha: 1 });
      userEnabled = true; introDone = true;
      return;
    }
    const tl = gsap.timeline();
    // fluorescent tubes striking
    tl.to(S0, { lights: 0.35, duration: 0.06 }, 0.15)
      .to(S0, { lights: 0.05, duration: 0.05 })
      .to(S0, { lights: 0.7, duration: 0.05 }, '+=0.12')
      .to(S0, { lights: 0.2, duration: 0.06 })
      .to(S0, { lights: 1, duration: 0.5, ease: 'power2.out' }, '+=0.08');
    tl.add(() => revealCopy(0), 0.5);
    tl.add(() => stampLine(), 0.6);
    let t = 1.05;
    const speed = 0.95; // plate units per second
    strokes.forEach((s, si) => {
      const o = { k: 0 }; let last = 0;
      const dur = s.len / speed;
      // torch travels (arc off) to the start of the stroke
      tl.add(() => { autoTorch = s.pts[0]; S0.torch = s.pts[0]; }, t);
      tl.to(o, {
        k: 1, duration: dur, ease: 'none',
        onStart: () => { firing = true; },
        onUpdate: () => { const p = lay(s, last, o.k); last = o.k; autoTorch = p; S0.torch = p; },
        onComplete: () => { firing = false; },
      }, t);
      t += dur + (si === 1 || si === 3 ? 0.22 : 0.12);
    });
    t += 0.15;
    [...STAMP_WORD].forEach((c, i) => {
      tl.add(() => {
        stampLetter(i);
        if (!reduce) gsap.fromTo(cv, { y: 1.8 }, { y: 0, duration: 0.14, ease: 'power2.out' });
      }, t + i * 0.075);
    });
    t += STAMP_WORD.length * 0.075 + 0.3;
    tl.add(() => {
      autoTorch = null; introDone = true; userEnabled = true;
      gsap.to(hint, { autoAlpha: 1, duration: 0.6 });
    }, t);
  }
  Promise.all([fontReady, loaded(photo)]).then(intro);

  // ---------- the visitor's torch ----------
  let pointerIn = false, hintGone = false;
  function local(e) { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function moveTorchEl(x, y, show) {
    torchEl.style.transform = `translate(${x}px,${y}px)`;
    torchEl.classList.toggle('on', show);
  }
  cv.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    const uv = pick(x, y);
    parX = (x / W - 0.5); parY = (y / H - 0.5);
    if (uv) { S0.mouse = uv; S0.mouseOnT = 1; } else S0.mouseOnT = 0;
    if (e.pointerType === 'mouse') moveTorchEl(x, y, !!uv);
    if (firing && userLast && uv && userEnabled) {
      const n = bead(userLast, uv, true);
      S0.torch = uv; userLast = uv;
      emit(x, y, Math.min(14, 2 + n), 1);
    } else if (firing && uv) { userLast = uv; S0.torch = uv; }
  });
  cv.addEventListener('pointerdown', e => {
    if (!userEnabled) return;
    const [x, y] = local(e);
    const uv = pick(x, y);
    if (!uv) return;
    firing = true; userLast = uv; S0.torch = uv;
    dotAt(uv[0], uv[1], true);
    torchEl.classList.add('firing');
    emit(x, y, 18, 1);
    if (!hintGone) { hintGone = true; gsap.to(hint, { autoAlpha: 0, duration: 0.5, delay: 1.2 }); }
  });
  const stop = () => { if (!autoTorch) firing = false; userLast = null; torchEl.classList.remove('firing'); };
  cv.addEventListener('pointerup', stop);
  cv.addEventListener('pointercancel', stop);
  cv.addEventListener('pointerleave', () => { stop(); S0.mouseOnT = 0; moveTorchEl(0, 0, false); });

  // ---------- scroll: copy out, the seam runs, the project line comes in ----------
  function scrollText() {
    const items = flow.querySelectorAll('li');
    gsap.set(items, { autoAlpha: 0, y: 24 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: reduce ? true : 0.6,
      onUpdate: self => { scrollP = self.progress; } } });
    tl.to(copy, { autoAlpha: 0, y: -60, duration: 0.3, ease: 'power2.in' }, 0.08)
      .to(hint, { autoAlpha: 0, duration: 0.1 }, 0.05)
      .set(flow, { autoAlpha: 1 }, 0.4)
      .fromTo('.flow-k', { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.12 }, 0.4)
      .to(items, { autoAlpha: 1, y: 0, duration: 0.12, stagger: 0.07 }, 0.44)
      .to({}, { duration: 0.1 });
  }
  scrollText();

  // ---------- render ----------
  let last = performance.now(), visible = true, prevSeam = 0, seamFire = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(stage);
  const setSeam = () => { seamGeo[0] = aspect >= 1 ? WCX + 0.1 : WCX + wordW * 0.43; gl.uniform3f(U.uSeamGeo, seamGeo[0], seamGeo[1], seamGeo[2]); };
  setSeam(); addEventListener('resize', setSeam);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    setCamera();
    // seam follows scroll (reversible), with sparks at its tip while it moves
    const seam = Math.max(0, Math.min(1, (scrollP - 0.18) / 0.6));
    S0.seam = seam;
    // where the seam leaves the screen: the page's thread picks it up there
    {
      let ex = project(toUV(seamGeo[0], seamGeo[2]))[0];
      for (let k = 0; k <= 24; k++) {
        const q = project(toUV(seamGeo[0], seamGeo[1] + (seamGeo[2] - seamGeo[1]) * k / 24));
        if (q[1] >= H) { ex = q[0]; break; }
      }
      window.__seamExitX = ex;
    }
    const moving = Math.abs(seam - prevSeam) > 0.0005 && seam > 0 && seam < 1;
    prevSeam = seam;
    seamFire = moving ? 1 : Math.max(0, seamFire - dt * 6);
    let arcTarget = firing ? 1 : 0;
    if (seamFire > 0 && !firing && introDone) {
      const tip = toUV(seamGeo[0], seamGeo[1] + (seamGeo[2] - seamGeo[1]) * seam);
      S0.torch = tip; arcTarget = seamFire;
      if (moving) { const [x, y] = project(tip); emit(x, y, 5, 0.8); }
    }
    S0.arc += ((arcTarget ? arcTarget * (0.72 + Math.random() * 0.28) : 0) - S0.arc) * Math.min(1, dt * 30);
    S0.mouseOn += ((S0.mouseOnT ? 1 : 0.6) - S0.mouseOn) * Math.min(1, dt * 4);
    // auto torch sparks
    if (autoTorch && firing) { const [x, y] = project(autoTorch); emit(x, y, 6, 1); }
    // heat cools
    if (heatLive > 0) {
      hctx.globalCompositeOperation = 'source-over';
      hctx.fillStyle = `rgba(0,0,0,${Math.min(0.5, 1.6 * dt)})`;
      hctx.fillRect(0, 0, HW, HH);
      upload(tHeat, heat);
      heatLive -= dt;
    }
    if (markDirty) { upload(tMark, mark, true); markDirty = false; }
    if (stampDirty) { upload(tStamp, stamp, true); stampDirty = false; }

    gl.uniform2f(U.uRes, cv.width, cv.height);
    gl.uniform1f(U.uTime, now / 1000);
    gl.uniform3fv(U.uCam, cam.pos); gl.uniform3fv(U.uFwd, cam.fwd); gl.uniform3fv(U.uRight, cam.right); gl.uniform3fv(U.uUp, cam.up);
    gl.uniform1f(U.uTan, cam.tan); gl.uniform2fv(U.uShift, cam.shift);
    gl.uniform2fv(U.uMouse, S0.mouse); gl.uniform1f(U.uMouseOn, S0.mouseOn);
    gl.uniform2fv(U.uTorch, S0.torch); gl.uniform1f(U.uArc, S0.arc);
    gl.uniform1f(U.uSeam, S0.seam);
    gl.uniform1f(U.uLights, photoReady ? S0.lights : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawFx(dt);
  }
  gsap.ticker.add(() => frame(performance.now()));

  // idle rake light drifts slowly across the plate until the visitor moves
  if (!reduce) {
    const drift = { u: 0.15 };
    gsap.to(drift, { u: 0.85, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1,
      onUpdate: () => { if (S0.mouseOnT === 0) S0.mouse = [drift.u, 0.35]; } });
  }

  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('no-gl'); });
})();
