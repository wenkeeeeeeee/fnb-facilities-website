/* F&B Facilities, V3: the Cheras showroom's street window.
   One WebGL2 canvas draws the shopfront: the showroom photos behind glass, frosted vinyl lettering, aluminium
   frames, a sliding door, dusk reflections and passing headlights. The scroll walks the visitor in through the door.
   No WebGL2: the still (photo + name) stays. Reduced motion: lights on, no sweeps, no walk-in. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.hero');
  var canvas = document.getElementById('shopfront');
  var cue = document.querySelector('.cue');
  var inside = document.querySelector('.inside');
  var header = document.querySelector('.fascia');

  // Smooth scroll
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        var el = id === '#top' ? 0 : document.querySelector(id);
        if (el === null) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: 0, duration: 1.6 });
      });
    });
  }

  var gl = null;
  try { if (window.__glOK && window.__glOK()) gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false }); } catch (e) {}
  if (!gl) { runFallback(); return; }

  var VS = '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
  var FS = [
    '#version 300 es',
    'precision highp float;',
    'out vec4 o;',
    'uniform vec2 uRes; uniform float uDpr, uTime, uZoom, uZi, uOpen, uFade;',
    'uniform float uBay[4];',
    'uniform vec3 uSweep;',
    'uniform vec2 uMouse;',
    'uniform vec4 uL1; // a, b, m, transom',
    'uniform vec4 uL2; // top, bot, bar, fasciaH',
    'uniform vec2 uC; uniform float uFh;',
    'uniform vec2 uGx; uniform vec4 uPl, uRet; // glazing x range, plate rect, side-return glazing',
    'uniform sampler2D tK, tO, tV, tS, tF;',
    'uniform vec2 uPlates; // street plate on, frame plate on',
    'uniform vec2 sK, sO;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
    'vec2 W;',
    'float lit(float x){',
    '  float xi = x / W.x; float w = 0.05; float s = 0.0;',
    '  float e0=-1.0, e1=0.27, e2=0.5, e3=0.73, e4=2.0;',
    '  s += uBay[0]*(1.0 - smoothstep(e1-w,e1+w,xi));',
    '  s += uBay[1]*(smoothstep(e1-w,e1+w,xi) - smoothstep(e2-w,e2+w,xi));',
    '  s += uBay[2]*(smoothstep(e2-w,e2+w,xi) - smoothstep(e3-w,e3+w,xi));',
    '  s += uBay[3]*smoothstep(e3-w,e3+w,xi);',
    '  return s;',
    '}',
    'vec3 photo(sampler2D t, vec2 tsz, vec4 r, vec2 p, float bias){',
    '  float s = max(r.z/tsz.x, r.w/tsz.y)*1.14;',
    '  vec2 c = r.xy + r.zw*0.5;',
    '  vec2 uv = clamp((p - c)/(tsz*s) + 0.5, 0.002, 0.998);',
    '  return texture(t, uv, bias).rgb;',
    '}',
    // interior seen at screen point s, choosing the photo by the facade pane f
    'vec3 interior(vec2 s, vec2 f, float bias){',
    '  vec2 fi = uC + (s - uC)/uZi - uMouse*vec2(18.0,10.0);',
    '  float top = uL2.x, bot = uL2.y, b = uL1.y, g0 = uGx.x, g1 = uGx.y, gh = bot - top;',
    '  vec3 c = f.x > b ? photo(tO, sO, vec4(b, top, max(uRet.z - b, gh*1.2), gh), fi, bias) : photo(tK, sK, vec4(g0, top, mix(b - g0, uRet.z - g0, uOpen), gh), fi, bias);',
    '  c *= 0.86 + 0.14*smoothstep(bot, top, fi.y);',
    '  float L = lit(fi.x);',
    '  vec3 dark = c*vec3(0.05,0.06,0.1);',
    '  c = mix(dark, c*vec3(0.98,0.94,0.88), L);',
    '  return c;',
    '}',
    'vec3 refl(vec2 s){',
    '  vec2 r = s + uMouse*vec2(30.0,16.0);',
    '  float y = r.y / W.y;',
    '  vec3 sky = mix(vec3(0.11,0.14,0.24), vec3(0.025,0.03,0.045), smoothstep(0.05,0.95,y));',
    // reflected street lamps
    '  vec2 l1 = vec2(W.x*0.16, W.y*0.24), l2 = vec2(W.x*0.58, W.y*0.2), l3 = vec2(W.x*0.93, W.y*0.27);',
    '  float rr = W.y*0.05;',
    '  sky += vec3(1.0,0.62,0.25)*0.32*(exp(-dot(r-l1,r-l1)/(rr*rr)) + exp(-dot(r-l2,r-l2)/(rr*rr*0.6)) + exp(-dot(r-l3,r-l3)/(rr*rr*0.8)));',
    // a far building line across the reflection
    '  float bld = smoothstep(0.40,0.42,y)*(1.0-smoothstep(0.62,0.7,y));',
    '  sky *= 1.0 - 0.45*bld;',
    '  vec2 cell = floor(r/vec2(38.0,24.0)); vec2 cf = fract(r/vec2(38.0,24.0));',
    '  float win = step(0.62, hash(cell))*step(0.18,cf.x)*step(cf.x,0.82)*step(0.25,cf.y)*step(cf.y,0.75);',
    '  sky += vec3(1.0,0.72,0.4)*0.05*win*bld*(0.6+0.4*hash(cell+7.0));',
    '  vec3 plate = texture(tS, vec2(1.0 - r.x/W.x, clamp(r.y/W.y, 0.0, 1.0)), 3.0).rgb;',
    '  sky = mix(sky, plate*0.55, 0.28*uPlates.x);',
    // headlights and tail light of a passing car
    '  float band = (r.x - uSweep.x) + (r.y - W.y*0.5)*0.42;',
    '  sky += vec3(1.0,0.95,0.86)*uSweep.y*(0.5*exp(-pow(band/170.0,2.0)) + 0.9*exp(-pow(band/24.0,2.0)));',
    '  float tb = r.x - (uSweep.x - uSweep.z*W.x*0.22);',
    '  sky += vec3(1.0,0.1,0.06)*uSweep.y*0.7*exp(-pow(tb/110.0,2.0))*exp(-pow((y-0.8)/0.035,2.0));',
    '  return sky;',
    '}',
    'vec3 glass(vec3 col, vec2 s, vec2 f, vec2 v, float clear){',
    // v: where to read the vinyl; f: the facade point
    '  vec3 vin = texture(tV, v / W).rgb;',
    '  vec3 R = refl(s);',
    '  float y = s.y / W.y;',
    '  col = col*0.8 + R*(0.7 + 0.3*smoothstep(0.4,1.0,y));',
    '  float L = lit(uC.x + (s.x - uC.x)/uZi);',
    '  float gd = s.x*0.55 + s.y - W.x*0.62;',
    '  col += vec3(0.75,0.82,1.0)*(0.05*exp(-pow(gd/110.0,2.0)) + 0.035*exp(-pow((gd+170.0)/26.0,2.0)));',
    '  vec3 blur = interior(s, f, 4.5);',
    '  col += max(interior(s, f, 6.0) - 0.45, 0.0)*0.55;',
    '  vec3 milk = mix(blur*1.2, vec3(0.93,0.94,0.96), 0.68)*(0.2 + 0.8*L) + R*0.22;',
    '  vec3 navy = vec3(0.12,0.08,0.52)*(0.45 + 0.55*L) + R*0.18;',
    '  col = mix(col, milk*0.9, vin.b*0.95);',
    '  col = mix(col, navy, vin.g*(1.0 - vin.r));',
    '  col = mix(col, milk, vin.r);',
    '  return col;',
    '}',
    'vec3 alu(vec2 f, float along, float edge){',
    '  float n = hash(vec2(floor(along*0.7), 3.0))*0.06;',
    '  float sh = 0.55 + 0.45*sin(edge*3.14159);',
    '  vec3 c = vec3(0.12,0.125,0.14)*sh + n;',
    '  float band = (f.x - uSweep.x) + (f.y - W.y*0.5)*0.42;',
    '  c += vec3(0.9,0.88,0.82)*uSweep.y*0.35*exp(-pow(band/60.0,2.0));',
    '  return c;',
    '}',
    'void main(){',
    '  W = uRes / uDpr;',
    '  vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;',
    '  vec2 f = uC + (s - uC)/uZoom;',
    '  float a = uL1.x, b = uL1.y, m = uL1.z, tr = uL1.w;',
    '  float top = uL2.x, bot = uL2.y, bw = uL2.z;',
    '  float g0 = uGx.x, g1 = uGx.y;',
    '  float avgL = (uBay[0] + uBay[1] + uBay[2] + uBay[3])*0.25;',
    '  vec3 pl = texture(tF, clamp((f - uPl.xy)/uPl.zw, 0.001, 0.999)).rgb;',
    '  float bar = smoothstep(0.46, 0.32, dot(pl, vec3(0.299, 0.587, 0.114)));',
    '  vec3 plg = pow(pl, vec3(1.12))*vec3(0.6, 0.62, 0.7)*(0.72 + 0.28*avgL);',
    '  float dx = max(max(g0 - f.x, f.x - uRet.z), 0.0), dy = max(max(top - f.y, f.y - bot), 0.0);',
    '  plg += vec3(1.0, 0.78, 0.5)*0.09*avgL*exp(-length(vec2(dx, dy))/(W.y*0.14));',
    '  bool glazing = f.x >= g0 && f.x <= g1 && f.y >= top && f.y <= bot;',
    '  bool ret = f.x > uRet.x && f.x < uRet.z && f.y > uRet.y && f.y < uRet.w;',
    '  vec3 col;',
    '  if (glazing || ret) {',
    '    col = interior(s, f, 0.0);',
    '    bool doorZone = f.x > a && f.x < b && f.y > tr;',
    '    float sh = uOpen*(m - a)*0.98;',
    '    float st = bw*0.7;',
    '    if (f.y > tr) {',
    '      float lx0 = a - sh, lx1 = m - sh;',
    '      if (f.x > lx0 && f.x < lx1) {',
    '        col = glass(col, s, f, f + vec2(sh,0.0), 0.0);',
    '        float e = min(f.x - lx0, lx1 - f.x);',
    '        col = mix(col, vec3(0.75,0.8,0.86), 0.35*(1.0 - smoothstep(0.0, 1.6, e)));',
    '      }',
    '      float rx0 = m + sh, rx1 = b + sh;',
    '      if (f.x > rx0 && f.x < rx1) {',
    '        col = glass(col, s, f, f - vec2(sh,0.0), 0.0);',
    '        float e = min(f.x - rx0, rx1 - f.x);',
    '        col = mix(col, vec3(0.75,0.8,0.86), 0.35*(1.0 - smoothstep(0.0, 1.6, e)));',
    '      }',
    '    }',
    '    if (!doorZone) { col = mix(col, plg*1.15, bar); col = glass(col, s, f, f, 0.0); }',
    '    if (ret) col = col*0.7 + plg*0.12;',
    '  } else {',
    '    col = plg;',
    '    if (f.y > bot) {',
    '      float d = f.y - bot;',
    '      float band = (f.x - uSweep.x) + d*0.8*uSweep.z;',
    '      col += vec3(1.0,0.95,0.86)*uSweep.y*0.14*exp(-pow(band/160.0,2.0))*exp(-d/140.0);',
    '    }',
    '  }',
    // cursor glare, vignette, grain, fade
    '  vec2 mp = (uMouse*0.5+0.5)*W;',
    '  col += vec3(0.9,0.93,1.0)*0.035*exp(-dot(s-mp,s-mp)/(W.y*W.y*0.06));',
    '  vec2 q = s/W - 0.5;',
    '  col *= 1.0 - 0.55*dot(q*vec2(0.9,1.2), q*vec2(0.9,1.2));',
    '  col += (hash(s + fract(uTime)*91.0) - 0.5)*0.035;',
    '  o = vec4(col*uFade, 1.0);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { runFallback(); return; }
  var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); runFallback(); return; }
  gl.useProgram(prog);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {};
  ['uGx', 'uPl', 'uRet', 'uFh', 'tS', 'tF', 'uPlates', 'uRes', 'uDpr', 'uTime', 'uZoom', 'uZi', 'uOpen', 'uFade', 'uBay', 'uSweep', 'uMouse', 'uL1', 'uL2', 'uC', 'tK', 'tO', 'tV', 'sK', 'sO']
    .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  if (window.__glTrack) window.__glTrack({ dispose: function () {}, forceContextLoss: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } });

  function tex(unit) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 18, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  function upload(t, unit, src) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  var tK = tex(0), tO = tex(1), tV = tex(2), tS = tex(3), tF = tex(4);
  var plates = [0, 0];
  function plate(src, t, unit, i) { var im = new Image(); im.onload = function () { upload(t, unit, im); plates[i] = 1; }; im.src = src; }
  plate('assets/gen/street-blue-hour.jpg', tS, 3, 0);
  plate('assets/gen/five-foot-way.jpg', tF, 4, 1);
  var sizeK = [1280, 856], sizeO = [1052, 705];
  var loaded = 0;
  function img(src, t, unit, size) {
    var i = new Image(); i.decoding = 'async';
    i.onload = function () { size[0] = i.naturalWidth; size[1] = i.naturalHeight; upload(t, unit, i); loaded++; if (loaded === 2) start(); };
    i.onerror = function () { runFallback(); };
    i.src = src;
  }
  img('assets/showroom-kitchen-line.jpg', tK, 0, sizeK);
  img('assets/showroom-ovens-brand-wall.jpg', tO, 1, sizeO);

  // Layout of the shopfront in CSS px
  var Wd = 0, Ht = 0, dpr = 1, lay = {};
  // The five-foot way plate (1376x768): its glazed front, door, transom and side return, in plate pixels
  var PL = { w: 1376, h: 768, gx0: 279, gx1: 883, gy0: 229, gy1: 542, da: 600, db: 777, tr: 311, rx0: 888, ry0: 234, rx1: 986, ry1: 536 };
  function layout() {
    var fh = header.getBoundingClientRect().height;
    var wide = Wd / Ht > 1.05;
    var cover = Math.max(Wd / PL.w, Ht / PL.h);
    var s = wide ? Math.max(cover, 0.6 * Wd / (PL.gx1 - PL.gx0)) : cover;
    var fx = wide ? (PL.gx0 + PL.gx1) / 2 : (PL.da + PL.db) / 2, fy = (PL.gy0 + PL.gy1) / 2;
    var ox = Math.min(0, Math.max(Wd - PL.w * s, Wd / 2 - fx * s));
    var oy = Math.min(0, Math.max(Ht - PL.h * s, (Ht + fh) / 2 - fy * s));
    var X = function (x) { return ox + x * s; }, Y = function (y) { return oy + y * s; };
    lay = { a: X(PL.da), b: X(PL.db), tr: Y(PL.tr), top: Y(PL.gy0), bot: Y(PL.gy1), bar: Math.max(4, 5 * s), fh: fh, wide: wide,
      gx0: X(PL.gx0), gx1: X(PL.gx1), pl: [ox, oy, PL.w * s, PL.h * s], ret: [X(PL.rx0), Y(PL.ry0), X(PL.rx1), Y(PL.ry1)] };
    lay.m = (lay.a + lay.b) / 2; lay.pier = lay.gx0;
    lay.cx = lay.m; lay.cy = (lay.tr + lay.bot) / 2;
    lay.zEnd = Math.max(Wd / (lay.b - lay.a), Ht / (lay.bot - lay.tr)) * 1.08;
  }

  // Vinyl lettering: R = frosted face, G = navy keyline, B = frosted safety band
  var vin = document.createElement('canvas');
  function drawVinyl() {
    var S = Math.min(2, 4096 / Wd, 4096 / Ht);
    var w = Math.round(Wd * S), h = Math.round(Ht * S);
    function layer() { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.scale(S, S); x.textBaseline = 'alphabetic'; return x; }
    var F = layer(), L = layer(), B = layer();
    function font(x, wgt, size, stretch, fam) {
      var st = fam ? 'extra-expanded' : (stretch ? 'expanded' : 'normal');
      x.font = wgt + ' ' + st + ' ' + size + 'px ' + (fam || 'Archivo') + ', sans-serif';
      try { x.fontStretch = st; } catch (e) {}
    }
    var gh = lay.bot - lay.top;
    // the name, sized to the glazing
    var lines = lay.wide ? ['F&B FACILITIES'] : ['F&B', 'FACILITIES'];
    font(F, 900, 100, true, 'Anybody');
    var widest = Math.max.apply(null, lines.map(function (t) { return F.measureText(t).width; }));
    var span = Math.min(lay.gx1 - lay.gx0, Wd), cxv = lay.wide ? (lay.gx0 + lay.gx1) / 2 : Wd / 2;
    var size = 100 * (span * (lay.wide ? 0.86 : 0.8)) / widest;
    var lh = size * 1.0;
    var y0 = lay.wide ? lay.top + gh * 0.52 : lay.top + gh * 0.4;
    [F, L].forEach(function (x) { font(x, 900, size, true, 'Anybody'); x.textAlign = 'center'; });
    L.lineJoin = 'round'; L.lineWidth = size * 0.06; L.strokeStyle = '#fff';
    lines.forEach(function (t, i) {
      var y = y0 + i * lh;
      L.strokeText(t, cxv, y);
      F.fillStyle = '#fff'; F.fillText(t, cxv, y);
    });
    var after = y0 + (lines.length - 1) * lh;
    var P = Math.max(0, lay.gx0), inner = Math.min(Wd, lay.gx1) - P;
    // frosted band carrying their service line (profile cover line), printed navy
    var svc = ['DESIGN & PLANNING', 'FOODSERVICE EQUIPMENT', 'COMMERCIAL REFRIGERATION', 'STAINLESS STEEL FABRICATION'];
    var ss = lay.wide ? Math.max(10, span * 0.0125) : 10;
    var by = after + size * (lay.wide ? 0.36 : 0.42), bh = lay.wide ? ss * 3 : ss * 5.4;
    B.fillStyle = '#fff'; B.fillRect(P, by, inner, bh);
    font(L, 700, ss, true); L.textAlign = 'center'; L.textBaseline = 'middle'; L.fillStyle = '#fff';
    try { L.letterSpacing = (ss * 0.22) + 'px'; } catch (e) {}
    var svcW = lay.wide ? L.measureText(svc.join('   /   ')).width : Math.max(L.measureText(svc[0] + '  /  ' + svc[1]).width, L.measureText(svc[2] + '  /  ' + svc[3]).width);
    var fit = Math.min(1, inner * 0.92 / svcW);
    if (fit < 1) { ss *= fit; font(L, 700, ss, true); try { L.letterSpacing = (ss * 0.22) + 'px'; } catch (e) {} }
    if (lay.wide) L.fillText(svc.join('   /   '), cxv, by + bh * 0.52);
    else { L.fillText(svc[0] + '  /  ' + svc[1], cxv, by + bh * 0.33); L.fillText(svc[2] + '  /  ' + svc[3], cxv, by + bh * 0.7); }
    // street number on the transom glass
    var th = lay.tr - lay.top;
    font(F, 800, th * 0.5, true); F.textAlign = 'center';
    try { F.letterSpacing = '0px'; } catch (e) {}
    F.fillText('49', lay.m, lay.top + th * 0.72);
    font(F, 800, th * 0.5, true);
    var nw = F.measureText('49').width;
    font(F, 600, Math.max(9, th * 0.14), true); try { F.letterSpacing = (th * 0.03) + 'px'; } catch (e) {}
    F.textAlign = 'right'; F.fillText('NO.', lay.m - nw / 2 - 10, lay.top + th * 0.72);
    // small corner decals
    var cs = lay.wide ? Math.max(9, span * 0.0105) : 9.5;
    font(F, 700, cs, true); try { F.letterSpacing = (cs * 0.26) + 'px'; } catch (e) {}
    var ix = lay.gx0 + 18, iy = lay.top + Math.min(30, (lay.tr - lay.top) * 0.4);
    if (lay.wide) {
      F.textAlign = 'left';
      F.fillText('SINCE 1991', ix, iy);
      F.fillText('KUALA LUMPUR', ix, iy + cs * 1.9);
      F.textAlign = 'right';
      F.fillText('SHOWROOM', lay.gx1 - 18, iy);
      F.fillText('CHERAS', lay.gx1 - 18, iy + cs * 1.9);
    }
    // merge into one texture
    vin.width = w; vin.height = h;
    var out = vin.getContext('2d');
    var fd = F.getImageData(0, 0, w, h).data, ld = L.getImageData(0, 0, w, h).data, bd = B.getImageData(0, 0, w, h).data;
    var od = out.createImageData(w, h), o = od.data;
    for (var i = 0; i < o.length; i += 4) { o[i] = fd[i + 3]; o[i + 1] = ld[i + 3]; o[i + 2] = bd[i + 3]; o[i + 3] = 255; }
    out.putImageData(od, 0, 0);
    upload(tV, 2, vin);
  }

  function resize() {
    Wd = innerWidth; Ht = canvas.parentElement.getBoundingClientRect().height;
    dpr = Math.min(window.devicePixelRatio || 1, Wd < 800 ? 2 : 1.5);
    canvas.width = Math.round(Wd * dpr); canvas.height = Math.round(Ht * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    layout();
    drawVinyl();
  }

  // Lights, cars, pointer
  var t0 = 0, bays = [0, 0, 0, 0], bayAt = [0.4, 0.75, 1.1, 1.45];
  var sweep = { at: 2.9, dir: 1, dur: 1.9 };
  var mouse = [0, 0], mt = [0, 0], hasPointer = matchMedia('(hover: hover)').matches, moved = false;
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mt[0] = e.clientX / innerWidth * 2 - 1; mt[1] = e.clientY / innerHeight * 2 - 1; moved = true;
  }, { passive: true });

  function flick(t, i) {
    var k = t - bayAt[i];
    if (k < 0) return 0;
    if (k < 0.5) { var n = Math.sin(i * 12.9 + Math.floor(k * 22) * 78.2) * 43758.5; n = n - Math.floor(n); return n > 0.55 ? 0.35 + k : 0.04; }
    return Math.min(1, 0.6 + (k - 0.5) * 1.6);
  }

  var prog01 = 0, progS = 0, running = false, raf = 0;
  function scrollP() {
    if (reduce) return 0;
    var r = hero.getBoundingClientRect();
    var span = r.height - innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function smooth(e0, e1, x) { var t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var t = (now - t0) / 1000;
    var r = hero.getBoundingClientRect();
    if (r.bottom < -10) return; // hero off screen: nothing to draw
    prog01 = scrollP();
    progS += (prog01 - progS) * 0.14;
    var p = progS;

    for (var i = 0; i < 4; i++) bays[i] = reduce ? 1 : flick(t, i);
    var fade = reduce ? 1 : Math.min(1, t / 0.5);

    // passing car
    var sw = [-9999, 0, 1];
    if (!reduce) {
      var k = (t - sweep.at) / sweep.dur;
      if (k >= 0 && k <= 1) {
        var x0 = -0.35 * Wd, x1 = 1.35 * Wd;
        sw[0] = sweep.dir > 0 ? x0 + (x1 - x0) * k : x1 - (x1 - x0) * k;
        sw[1] = Math.sin(Math.PI * k) * 0.6; sw[2] = sweep.dir;
      } else if (k > 1) { sweep.at = t + 5 + Math.random() * 4.5; sweep.dir = -sweep.dir; sweep.dur = 1.6 + Math.random() * 0.7; }
    }
    // pointer, or a slow drift on touch screens
    if (!moved || !hasPointer) { mt[0] = Math.sin(t * 0.21) * 0.45; mt[1] = Math.sin(t * 0.16) * 0.25; }
    mouse[0] += (mt[0] - mouse[0]) * 0.05; mouse[1] += (mt[1] - mouse[1]) * 0.05;

    // the walk in
    var open = smooth(0.06, 0.5, p);
    var e = smooth(0.03, 0.97, p);
    var zoom = Math.exp(Math.log(lay.zEnd) * Math.pow(e, 1.25));
    var zi = Math.exp(Math.log(zoom) * 0.42);

    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uZoom, zoom);
    gl.uniform1f(U.uZi, zi);
    gl.uniform1f(U.uOpen, open);
    gl.uniform1f(U.uFade, fade);
    gl.uniform1fv(U.uBay, bays);
    gl.uniform3f(U.uSweep, sw[0], sw[1], sw[2]);
    gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.uniform4f(U.uL1, lay.a, lay.b, lay.m, lay.tr);
    gl.uniform4f(U.uL2, lay.top, lay.bot, lay.bar, lay.pier);
    gl.uniform2f(U.uC, lay.cx, lay.cy);
    gl.uniform1i(U.tK, 0); gl.uniform1i(U.tO, 1); gl.uniform1i(U.tV, 2); gl.uniform1i(U.tS, 3); gl.uniform1i(U.tF, 4);
    gl.uniform2f(U.uPlates, plates[0], plates[1]);
    gl.uniform1f(U.uFh, lay.fh);
    gl.uniform2f(U.uGx, lay.gx0, lay.gx1);
    gl.uniform4f(U.uPl, lay.pl[0], lay.pl[1], lay.pl[2], lay.pl[3]);
    gl.uniform4f(U.uRet, lay.ret[0], lay.ret[1], lay.ret[2], lay.ret[3]);
    gl.uniform2f(U.sK, sizeK[0], sizeK[1]); gl.uniform2f(U.sO, sizeO[0], sizeO[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // DOM around the scene
    cue.style.opacity = String(Math.max(0, 1 - p * 7) * Math.min(1, Math.max(0, (t - 2.2) / 0.8)));
    var io = smooth(0.8, 0.96, p);
    inside.style.opacity = String(io);
    inside.style.transform = 'translateY(' + ((1 - io) * 16).toFixed(1) + 'px)';
    if (reduce) { cancelAnimationFrame(raf); }
  }

  function start() {
    var go = function () {
      resize();
      document.documentElement.classList.add('gl');
      t0 = performance.now();
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('900 extra-expanded 100px Anybody'),
        document.fonts.load('600 expanded 12px Archivo'),
        document.fonts.load('800 expanded 40px Archivo')
      ]).then(go, go);
      setTimeout(function () { if (!running) go(); }, 2500);
    } else go();
  }

  var rt = 0;
  addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (!running) return; resize(); if (reduce) raf = requestAnimationFrame(frame); }, 150);
  });

  function runFallback() {
    document.documentElement.classList.remove('gl');
    if (cue) cue.style.opacity = '1';
  }
})();
