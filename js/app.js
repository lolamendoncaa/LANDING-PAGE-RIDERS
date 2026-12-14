/* RIDERS — landing · G31 Mendonca y Zeiguer
   Un solo archivo para las dos páginas: cada bloque se ejecuta solo si su sección existe. */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { azul: '#1428C0', lima: '#D7ED32', rosa: '#ED8DBD', fucsia: '#DF008C', turq: '#45C6AC', blanco: '#F4F4EF', tinta: '#141416', madera: '#C8955C' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var mouse = { x: innerWidth / 2, y: innerHeight / 2, still: 0 };
  function onVisible(el, cb, opts) {
    if (!el) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); }); }, opts || { threshold: 0 }).observe(el);
  }

  /* ---------- cursor ---------- */
  var cur = $('#cur'), ring = $('#curRing'), rx = mouse.x, ry = mouse.y;
  addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.still = 0;
    if (cur) cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
  }, { passive: true });
  if (ring) (function loop() {
    rx = lerp(rx, mouse.x, 0.18); ry = lerp(ry, mouse.y, 0.18);
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', function (e) {
    if (!ring) return;
    var big = e.target.closest && e.target.closest('.zoom, .fgrid button, .tilt, .hcard img');
    ring.classList.toggle('big', !!big); ring.textContent = big ? 'VER' : '';
  });

  /* ---------- barra de recorrido + nav ---------- */
  var routeI = $('#route i'), nav = $('nav.top'), lastY = 0, hasHero = !!$('#hero');
  function onScroll() {
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (routeI) routeI.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    if (nav) {
      if (hasHero) nav.classList.toggle('solid', y > innerHeight * 0.7);
      nav.classList.toggle('hide', y > lastY && y > innerHeight);
    }
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var links = $$('nav.top ul a[href^="#"]');
  links.forEach(function (a) {
    onVisible($(a.getAttribute('href')), function (v) {
      if (v) { links.forEach(function (l) { l.classList.remove('on'); }); a.classList.add('on'); }
    }, { rootMargin: '-45% 0px -50% 0px' });
  });

  /* ---------- revelados y contadores ---------- */
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$('.rv').forEach(function (el) { rio.observe(el); });
  function countUp(el) {
    var to = parseFloat(el.dataset.count), pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now(), dur = RM ? 1 : 1400;
    (function step(t) {
      var k = clamp((t - t0) / dur, 0, 1); k = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(to * k).toLocaleString('es-AR') + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  /* ---------- GEOMETRÍA DEL MÓDULO RIDERS (la misma en logo, animaciones y diagramas) ----------
     Dos piezas iguales giradas 180°: diagonal a 45° con un escalón en cada punta.
     Caja de cada pieza: 92 × 76. Unidas, quedan separadas por una junta de 8 sobre la diagonal. */
  var UB = [[0, 0], [37, 0], [37, 12], [92, 64], [92, 76], [0, 76]];      // pieza inferior-izquierda
  var UA = [[92, 76], [55, 76], [55, 64], [0, 12], [0, 0], [92, 0]];      // pieza superior-derecha (B girada 180°)
  var UO = 45, UW = 92 + UO, UH = 76;                                     // en la unión, A va corrida 45 a la derecha
  function tf(pts, ox, oy, s) { return pts.map(function (p) { return [ox + p[0] * s, oy + p[1] * s]; }); }
  function ptsStr(a, dx, dy) { return a.map(function (p) { return (p[0] + (dx || 0)).toFixed(1) + ',' + (p[1] + (dy || 0)).toFixed(1); }).join(' '); }
  function mixPts(a, b, k) { return a.map(function (p, i) { return [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]; }); }
  // un par unido (eslabón) con su caja en (ox, oy) y escala s
  function pairSvg(ox, oy, s, cB, cA, extra) { return '<polygon ' + (extra || '') + ' points="' + ptsStr(tf(UB, ox, oy, s)) + '" fill="' + cB + '"/><polygon ' + (extra || '') + ' points="' + ptsStr(tf(UA, ox + UO * s, oy, s)) + '" fill="' + cA + '"/>'; }

  /* ---------- VIDEO: aviso si todavía no está el archivo ---------- */
  (function video() {
    var box = $('#vid'); if (!box) return;
    var v = $('video', box), srcs = $$('source', v);
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', function () { box.classList.add('nofile'); });
    v.addEventListener('error', function () { box.classList.add('nofile'); });
  })();

  /* ---------- 04 · DEL CUADRO AL MÓDULO (animación con el scroll) ---------- */
  (function origen() {
    var sec = $('#origen'), svg = $('#origenSvg'); if (!sec || !svg) return;
    var A = [290, 400], B = [430, 215], Cc = [650, 195], D = [672, 262], E = [470, 410];
    var MBE = [lerp(B[0], E[0], 0.5), lerp(B[1], E[1], 0.5)], M2 = [lerp(B[0], E[0], 0.15), lerp(B[1], E[1], 0.15)];
    var frB = [B, B, B, MBE, E, A], frA = [D, E, E, M2, B, Cc];          // triángulo trasero → pieza B, delantero → pieza A
    var s = 3.6, ux = 500 - UW * s / 2, uy = 310 - UH * s / 2;
    var modB = tf(UB, ux, uy, s), modA = tf(UA, ux + UO * s, uy, s);
    var f = 800 / 1137, lx = 100, ly = 310 - 261 * f / 2;
    var logoA = tf(UA, lx + 1045 * f, ly, f), logoB = tf(UB, lx, ly + 185 * f, f);
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    function mixC(a, b, k) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(lerp(v, y[i], k)); }).join(',') + ')'; }
    var spokes = '';
    [[290, 400], [710, 400]].forEach(function (w) { for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; spokes += '<line x1="' + w[0] + '" y1="' + w[1] + '" x2="' + (w[0] + Math.cos(a) * 112) + '" y2="' + (w[1] + Math.sin(a) * 112) + '" pathLength="1"/>'; } });
    var bike = '<g id="oBike" fill="none" stroke="' + C.azul + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="290" cy="400" r="120" stroke-width="10" pathLength="1"/><circle cx="710" cy="400" r="120" stroke-width="10" pathLength="1"/>' +
      '<g stroke-width="1.5">' + spokes + '</g>' +
      '<line x1="672" y1="262" x2="710" y2="400" stroke-width="7" pathLength="1"/>' +
      '<line x1="430" y1="215" x2="438" y2="182" stroke-width="6" pathLength="1"/><line x1="410" y1="178" x2="470" y2="178" stroke-width="9" pathLength="1"/>' +
      '<line x1="650" y1="195" x2="660" y2="162" stroke-width="6" pathLength="1"/><line x1="645" y1="160" x2="695" y2="154" stroke-width="7" pathLength="1"/>' +
      '<circle cx="470" cy="410" r="24" stroke-width="4" pathLength="1"/><line x1="470" y1="410" x2="488" y2="448" stroke-width="5" pathLength="1"/></g>';
    var burst = '<g id="oBurst" stroke="' + C.fucsia + '" stroke-width="6" stroke-linecap="square" opacity="0">';
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var cx = 500 + d[0] * 300, cy = 310 + d[1] * 170; burst += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + d[0] * 40) + '" y2="' + (cy + d[1] * 40) + '"/>'; });
    burst += '</g>';
    // cadena: eslabones unidos por listones que salen de los lados RECTOS (vertical derecho de A → vertical izquierdo de B)
    // cadena: un eslabón, listones rectos desde su lado recto, una pieza de unión y, desde su diagonal, listones a 45° hasta otro módulo
    var cs = 1.45, chain = '<g id="oChain" opacity="0">', slatData = [], cy0 = 330, ox1 = 70, px2 = 520;
    chain += pairSvg(ox1, cy0, cs, C.azul, C.lima);
    var sx0 = ox1 + UW * cs, sh = 12, sp = 21.3;
    for (var k = 0; k < 5; k++) { slatData.push(px2 - sx0); chain += '<rect class="slat" x="' + sx0.toFixed(1) + '" y="' + (cy0 + 6 + k * sp).toFixed(1) + '" width="0" height="' + sh + '" fill="' + C.madera + '"/>'; }
    chain += '<polygon points="' + ptsStr(tf(UB, px2, cy0, cs)) + '" fill="' + C.lima + '"/>';
    var d0 = [px2 + 37 * cs, cy0 + 12 * cs], d1 = [px2 + 92 * cs, cy0 + 64 * cs], mx = (d0[0] + d1[0]) / 2, my = (d0[1] + d1[1]) / 2;
    var ang = Math.atan2(d1[1] - d0[1], d1[0] - d0[0]) * 180 / Math.PI - 90, L = 230;
    chain += '<g transform="translate(' + mx.toFixed(1) + ',' + my.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">';
    for (var q = 0; q < 5; q++) { slatData.push(L); chain += '<rect class="slat" x="2" y="' + (-48 + q * sp).toFixed(1) + '" width="0" height="' + sh + '" fill="' + C.madera + '"/>'; }
    chain += '<polygon class="endp" points="' + ptsStr(tf(UB, L, -38 * cs, cs)) + '" fill="' + C.azul + '"/></g>';
    chain += '<text x="500" y="540" text-anchor="middle" font-family="Roboto Mono" font-size="16" fill="' + C.tinta + '">los listones salen de los lados rectos y, a 45°, desde el lado de la unión</text></g>';
    svg.innerHTML = bike +
      '<polygon id="oB" fill="' + C.azul + '" fill-opacity="0" stroke="' + C.azul + '" stroke-width="7" stroke-linejoin="round" pathLength="1"/>' +
      '<polygon id="oA" fill="' + C.lima + '" fill-opacity="0" stroke="' + C.azul + '" stroke-width="7" stroke-linejoin="round" pathLength="1"/>' +
      burst + chain +
      '<text id="oTxt" x="' + (lx + 105 * f).toFixed(1) + '" y="' + (ly + 185 * f).toFixed(1) + '" font-family="Panchang, sans-serif" font-weight="700" font-size="' + (168 * f).toFixed(1) + '" textLength="' + (940 * f).toFixed(1) + '" lengthAdjust="spacingAndGlyphs" fill="#fff" opacity="0">RIDERS</text>';
    var bikeEls = $$('#oBike line, #oBike circle', svg), oBike = $('#oBike', svg), oB = $('#oB', svg), oA = $('#oA', svg), oBurst = $('#oBurst', svg), oChain = $('#oChain', svg), slats = $$('.slat', svg), oTxt = $('#oTxt', svg);
    bikeEls.concat([oB, oA]).forEach(function (el) { el.setAttribute('stroke-dasharray', '1'); });
    var steps = $$('#ostep li'), bar = $('#obar');
    function draw(p) {
      var k1 = RM ? 1 : seg(p, 0, 0.12);
      bikeEls.forEach(function (el) { el.setAttribute('stroke-dashoffset', 1 - k1); });
      oB.setAttribute('stroke-dashoffset', 1 - k1); oA.setAttribute('stroke-dashoffset', 1 - k1);
      oBike.setAttribute('opacity', lerp(1, 0.1, seg(p, 0.14, 0.24)) * (1 - seg(p, 0.3, 0.4)));
      var km = ease(seg(p, 0.27, 0.42)), kf = seg(p, 0.40, 0.47);
      var d = 46 * (ease(seg(p, 0.48, 0.54)) - ease(seg(p, 0.55, 0.61)));   // se separan en diagonal y vuelven a encastrar
      var kc = seg(p, 0.64, 0.70), kb = seg(p, 0.80, 0.84), kl = ease(seg(p, 0.85, 0.95));
      var shB = kl > 0 ? mixPts(modB, logoB, kl) : mixPts(frB, modB, km), shA = kl > 0 ? mixPts(modA, logoA, kl) : mixPts(frA, modA, km);
      oB.setAttribute('points', ptsStr(shB, -d, d)); oA.setAttribute('points', ptsStr(shA, d, -d));
      [oB, oA].forEach(function (el) { el.setAttribute('fill-opacity', kf); el.setAttribute('stroke-width', lerp(7, 0, kf)); });
      oB.setAttribute('fill', mixC(C.azul, '#ffffff', kl)); oA.setAttribute('fill', mixC(C.lima, '#ffffff', kl));
      var mainOp = p < 0.8 ? 1 - kc : kb; oB.setAttribute('opacity', mainOp); oA.setAttribute('opacity', mainOp);
      oBurst.setAttribute('opacity', Math.sin(seg(p, 0.58, 0.64) * Math.PI));
      oChain.setAttribute('opacity', kc * (1 - kb));
      slats.forEach(function (sl, i) { sl.setAttribute('width', (slatData[i] * ease(seg(p, 0.68 + (i % 5) * 0.006, 0.76 + (i % 5) * 0.006))).toFixed(1)); });
      oTxt.setAttribute('opacity', seg(p, 0.92, 0.99));
      sec.classList.toggle('dark', p > 0.82);
      var idx = p < 0.13 ? 0 : p < 0.26 ? 1 : p < 0.47 ? 2 : p < 0.63 ? 3 : p < 0.82 ? 4 : 5;
      steps.forEach(function (li, i) { li.classList.toggle('on', i === idx); });
      if (bar) bar.style.width = (p * 100) + '%';
    }
    function upd() { var r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight; draw(clamp(-r.top / total, 0, 1)); }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  /* ---------- 05 · SISTEMA DE PIEZAS ---------- */
  (function piezas() {
    var subsBox = $('#subs'), box = $('#piece'); if (!subsBox) return;
    var SV = {
      nodo: (function () {
        var sc = 1.5, ox = 300 - UW * sc / 2, oy = 200 - UH * sc / 2, xr = ox + UW * sc, s = '<svg viewBox="0 0 600 420" aria-hidden="true"><rect width="600" height="420" fill="#ECECE6"/>';
        for (var k = 0; k < 6; k++) { s += '<rect x="' + xr + '" y="' + (oy + 4 + k * 18.5) + '" width="' + (590 - xr) + '" height="12" fill="' + C.madera + '"/><rect x="10" y="' + (oy + 4 + k * 18.5) + '" width="' + (ox - 10) + '" height="12" fill="' + C.madera + '"/>'; }
        // salida a 45° desde el lado de la unión (esquina inferior derecha del par)
        var cx45 = ox + UW * sc - 10, cy45 = oy + UH * sc - 4;
        s += '<g transform="translate(' + cx45 + ',' + cy45 + ') rotate(45)">';
        for (var q = 0; q < 6; q++) s += '<rect x="0" y="' + (-55 + q * 18.5) + '" width="190" height="12" fill="' + C.madera + '" opacity=".95"/>';
        s += '</g>';
        s += pairSvg(ox, oy, sc, C.azul, C.lima);
        s += '<g font-family="Roboto Mono" font-size="15" fill="' + C.tinta + '"><text x="460" y="' + (oy - 14) + '">lado recto → listones</text><text x="20" y="' + (oy - 14) + '">listones ← lado recto</text><text x="' + (cx45 - 30) + '" y="' + (cy45 + 70) + '" text-anchor="end">a 45° desde la unión →</text></g></svg>';
        return s;
      })(),
      tacho: '<svg viewBox="0 0 600 420" aria-hidden="true"><rect width="600" height="420" fill="#ECECE6"/><path d="M240,110 L360,110 L360,330 L240,330 Z" fill="' + C.azul + '"/><path d="M228,96 L372,96 L372,110 L228,110 Z" fill="' + C.lima + '"/><path d="M240,110 L300,170 L360,110" fill="none" stroke="#fff" stroke-width="3"/><text x="300" y="380" text-anchor="middle" font-family="Roboto Mono" font-size="15" fill="' + C.tinta + '">en desarrollo</text></svg>',
      alerta: '<svg viewBox="0 0 600 420" aria-hidden="true"><rect width="600" height="420" fill="#1B1B1F"/><path d="M60,250 Q300,190 540,250" fill="none" stroke="#888" stroke-width="14" stroke-linecap="round"/><rect x="250" y="168" width="100" height="70" rx="6" fill="' + C.azul + '"/><circle cx="300" cy="203" r="14" fill="' + C.lima + '"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle><g fill="none" stroke="' + C.lima + '" stroke-width="3"><circle cx="300" cy="203" r="60"><animate attributeName="r" values="50;120" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.4s" repeatCount="indefinite"/></circle></g><g stroke="#fff" stroke-width="3"><line x1="236" y1="178" x2="222" y2="170"><animate attributeName="x2" values="222;216;222" dur=".15s" repeatCount="indefinite"/></line><line x1="364" y1="178" x2="378" y2="170"><animate attributeName="x2" values="378;384;378" dur=".15s" repeatCount="indefinite"/></line></g><text x="300" y="370" text-anchor="middle" font-family="Roboto Mono" font-size="15" fill="#fff">vibración + luz</text></svg>'
    };
    var data = [
      { s: 'Mobiliario modular', c: C.lima, items: [
        { n: '01', t: 'Módulo de asiento', img: 'img/bancos.jpg', d: 'La unidad básica para sentarse. Dos módulos de chapa perforada sostienen el asiento de listones; se repite y se encadena para armar los recorridos de espera. Admite respaldo y bandeja de guardado.', dl: [['Material', 'Listones de madera plástica sobre módulos de chapa perforada plegada'], ['Medidas', 'Tramo de 1,40 × 0,45 m · asiento a 0,45 m'], ['Variantes', 'Con respaldo (h 0,85 m) · con bandeja a 0,15 m']] },
        { n: '02', t: 'Módulo de unión angular y lineal', imgs: ['img/union-90.jpg', 'img/union-recta.jpg'], d: 'Las dos piezas del módulo encastradas. Los listones salen de sus lados rectos y también a 45° desde el lado de la unión: los tramos de banco se encadenan en recta, en esquina a 90° o girados a 45°, y la unión se lee como parte del banco.', dl: [['Material', 'Chapa perforada plegada de 4 mm'], ['Salidas', 'Recta · 90° · 45° desde la unión'], ['Color', 'Gris claro, en contraste con la estructura azul']] },
        { n: '03', t: 'Módulo de transición entre alturas', img: 'img/transicion.jpg', d: 'Lleva el sistema de la altura de asiento a la de apoyo: dos módulos apilados por lado para esperar de pie, con estantes para mochilas y cascos.', dl: [['Alturas', 'Asiento 0,45 m → apoyo 0,90 m'], ['Guardado', 'Estantes a 0,30 y 0,60 m']] },
        { n: '04', t: 'Gradas', img: 'img/gradas.jpg', d: 'Escalones para sentarse a distintas alturas y mirar la plaza. Sostienen las esperas informales y en grupo, y rematan en canteros.', dl: [['Material', 'Hormigón · canteros con vegetación'], ['Medidas', '4 niveles de ≈0,55 m · envolvente ≈6,60 × 5,15 m · h 2,15 m']] }
      ] },
      { s: 'Equipamiento complementario', c: C.turq, items: [
        { n: '05', t: 'Bicicletero con anclaje', img: 'img/anclaje.jpg', d: 'Asegura la bici sin candado: la rueda pasa por el hueco y el anclaje del tubo de dirección entra en la boca. Se traba solo y se libera desde la app; cada puesto informa si está libre.', dl: [['Material', 'Poste de chapa de acero plegada · cerrojo inoxidable'], ['Medidas', 'h 0,95 m · planta 0,65 × 0,11 m · boca a 0,75 m'], ['Traba', 'Pasadores horizontales Ø10, falla segura']] },
        { n: '06', t: 'Bebedero', img: 'img/parklet-hidratacion.jpg', d: 'Dos versiones de la misma familia: directo, para tomar del pico, y de recarga, con el cabezal volado para que entre la botella.', dl: [['Material', 'Chapa de acero plegada · cabezal inoxidable'], ['Medidas', 'Directo h 1,05 m, salida ≈1,00 m · botellas h 1,30 m, salida ≈1,25 m'], ['Uso', 'Pulsador']] },
        { n: '07', t: 'Herramientero', img: 'img/herramientero.jpg', d: 'Columna con herramientas sujetas por cable, brazos para colgar la bici e inflador. Arriba, la chapa sigue hasta la cubierta.', dl: [['Alturas de uso', 'Herramientas 0,60–1,15 m · soporte ≈1,30 m · inflador ≈0,75 m'], ['Altura total', '3,05 m']] },
        { n: '08', t: 'Cesto de basura', img: 'img/cesto.jpg', d: 'Cesto de chapa perforada abierto arriba, tomado entre dos laterales anclados al piso. Acompaña bancos y apoyos para que los residuos de la espera no queden en el piso.', dl: [['Medidas', '0,93 × 0,31 m · h 0,95 m · ≈150 L'], ['Material', 'Chapa perforada inox · laterales de acero plegado']] },
        { n: '09', t: 'Sanitarios y sector de lavado', img: 'img/banos.jpg', d: 'Cabinas sanitarias y una bacha comunitaria con agua, sobre un deck de madera plástica, para el cuidado personal durante la jornada.', dl: [['Componentes', 'Cabinas · bacha comunitaria · deck'], ['Color', 'Envolvente azul · bacha fucsia']] },
        { n: '10', t: 'Luminaria en Y', img: 'img/luminaria.jpg', d: 'Poste de acero que se abre en Y sobre los bancos: ilumina el recorrido y mantiene vivo el espacio en el pico de la noche.', dl: [['Altura', '3,00 m'], ['Energía', 'Panel solar integrado']] },
        { n: '11', t: 'Paneles solares', img: 'img/carga.jpg', d: 'Estructura con paneles fotovoltaicos que alimenta la iluminación y la carga de celulares del nodo.', dl: [['Altura', '3,15 m'], ['Alimenta', 'Luminarias · carga de celulares']] },
        { n: '12', t: 'Módulo mínimo', img: 'img/modulo-minimo.jpg', pos: '14% 50%', d: 'La pieza mínima para la espera fugaz: ancla la bici sin candado y da un apoyo isquiático para esperar parado. Se repite en los márgenes de la vereda, sin cortar el paso.', dl: [['Medidas', 'h 1,00 m · cuerpo 0,55 × 0,46 m · con bicicletero 0,78 × 0,51 m'], ['Apoyo isquiático', '0,66–0,96 m'], ['Material', 'Chapa perforada de 4 mm · planchuela de acero']] }
      ] },
      { s: 'Comunicación', c: C.rosa, items: [
        { n: '13', t: 'Señalética', img: 'img/cartel-nodo-verde.jpg', d: 'Señales de chapa plegada que abrazan el poste y anuncian la distancia al próximo nodo; en cada nodo, un cartel con pictogramas de lo que ofrece. Marcan el radio de aviso del grip y la app.', dl: [['Material', 'Chapa plegada'], ['Tipografía', 'Panchang Bold · Roboto Mono']] }
      ] },
      { s: 'Tecnología', c: C.fucsia, items: [
        { n: '14', t: 'Grip de alertas', img: 'img/grip.jpg', fit: 3, d: 'Reemplaza el puño del manubrio. Cerca de una señal RIDERS, el anillo se enciende con el color del nodo y el grip vibra: avisa sin tener que mirar el celular. Lo activa la app por Bluetooth.', dl: [['Medidas', 'Ø42,4 × 123 mm · agarre Ø31–33 mm, 30 estrías'], ['Aviso', 'Anillo de luz 360° + vibración · GPS del celular y Bluetooth LE'], ['Prototipo', 'Funcional, impreso en 3D, con Arduino']] },
        { n: '15', t: 'Aplicación RIDERS', img: 'img/app/app-2.jpg', fit: 2, d: 'Conecta nodos, comercios responsables y repartidores: mapa de la red, lugares libres en vivo, qué ofrece cada punto, avisos de la comunidad y preguntas firmadas. No es una app de reparto.', dl: [['Funciones', 'Mapa · anclajes libres · cerca tuyo · preguntas · comunidad'], ['Datos', 'Prototipo con datos demostrativos']] }
      ] }
    ];
    // fichas técnicas de cada pieza (número de página del juego de fichas)
    var FICH = { '01': [1, 2, 3], '02': [], '03': [4, 5], '04': [6], '05': [11, 12], '06': [7, 8], '07': [9], '08': [10], '10': [13], '11': [14], '12': [15], '14': [16] };
    var FN = ['', '01 Módulo de bancos', '02 Banco con respaldo', '03 Banco con guardado', '04 Apoyo', '05 Apoyo con guardado', '06 Gradas', '07A Bebedero directo', '07B Bebedero de botellas', '08 Herramientero', '09 Cesto de basura', '10A Bicicletero con anclaje', '10B Sistema de anclaje', '11 Luminaria', '12 Paneles solares', '13 Módulo mínimo', '14 Grip de alertas'];
    var html = '', all = [];
    data.forEach(function (g) {
      html += '<div class="sub"><h3><i style="background:' + g.c + '"></i>' + g.s + '</h3>';
      g.items.forEach(function (it) { it.c = g.c; it.s = g.s; all.push(it); html += '<button aria-pressed="false" data-n="' + it.n + '"><b>' + it.n + '</b>' + it.t + '</button>'; });
      html += '</div>';
    });
    subsBox.innerHTML = html;
    function fich(n) {
      var f = FICH[n] || [];
      if (!f.length) return '';
      return '<div class="pfichas"><span class="small">Ficha' + (f.length > 1 ? 's' : '') + ' técnica' + (f.length > 1 ? 's' : '') + '</span><div>' + f.map(function (i) { return '<button class="zoom" aria-label="Ampliar ficha ' + FN[i] + '"><img src="img/fichas/ficha-' + (i < 10 ? '0' : '') + i + '.jpg" alt="Ficha técnica ' + FN[i] + '" loading="lazy"><span>' + FN[i] + '</span></button>'; }).join('') + '</div></div>';
    }
    function show(n) {
      var it = all.filter(function (x) { return x.n === n; })[0];
      $$('button', subsBox).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.n === n); });
      var media = it.svg ? SV[it.svg] : it.imgs ? '<div class="duo">' + it.imgs.map(function (src, i) { return '<img src="' + src + '" alt="' + it.t + (i ? ' en recta' : ' a 90°') + '">'; }).join('') + '</div>' : '<img src="' + it.img + '" alt="' + it.t + '"' + (it.fit === 1 ? ' style="object-fit:contain;padding:4%;background:#fff"' : it.fit === 2 ? ' style="object-fit:contain;padding:4%;background:#E9E9F7"' : it.fit === 3 ? ' style="object-fit:contain;background:#2b2d36"' : it.pos ? ' style="object-position:' + it.pos + '"' : '') + '>';
      box.innerHTML = '<div class="im">' + media + '</div><div class="tx"><span class="small" style="display:flex;gap:8px;align-items:center"><i style="width:12px;height:12px;background:' + it.c + ';display:inline-block"></i>' + it.s + '</span><span class="num">' + it.n + '</span><h3>' + it.t + '</h3><p style="margin:0">' + it.d + '</p><dl>' + it.dl.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' + fich(it.n) + '</div>';
    }
    subsBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(b.dataset.n); });
    show('01');
  })();

  /* ---------- 05.1 · CONFIGURADOR DEL MÓDULO (a escala real) ---------- */
  (function modulo() {
    var svg = $('#modSvg'); if (!svg) return;
    var S = 170, GY = 330, VW = 700;                 // 170 px = 1 m
    var defs = '<defs><pattern id="perf" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + C.azul + '"/><circle cx="5" cy="5" r="1.8" fill="#24242a"/></pattern><pattern id="perfR" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + C.rosa + '"/><circle cx="5" cy="5" r="1.8" fill="#24242a"/></pattern><pattern id="slat" width="20" height="8" patternUnits="userSpaceOnUse"><rect width="20" height="8" fill="' + C.madera + '"/><rect y="6" width="20" height="2" fill="#8a6038"/></pattern></defs>';
    var ids = ['back', 'mL', 'mR', 'mL2', 'mR2', 'tray', 'sh1', 'sh2', 'seat'];
    var fills = { back: 'url(#perfR)', mL: 'url(#perf)', mR: 'url(#perf)', mL2: 'url(#perf)', mR2: 'url(#perf)', tray: C.fucsia, sh1: C.fucsia, sh2: C.fucsia, seat: 'url(#slat)' };
    var h = defs + '<line x1="0" x2="' + VW + '" y1="' + GY + '" y2="' + GY + '" stroke="' + C.lima + '" stroke-width="2"/>';
    ids.forEach(function (id) { h += '<rect id="r_' + id + '" fill="' + fills[id] + '" x="0" y="' + GY + '" width="0" height="0"/>'; });
    h += '<line id="dimL" stroke="#fff" stroke-width="1.5"/><text id="dimT" fill="' + C.lima + '" font-family="Roboto Mono" font-size="16" font-weight="700"></text>';
    svg.innerHTML = h;
    function R(x, y0, w, hh) { return { x: x * S, y: GY - (y0 + hh) * S, w: w * S, h: hh * S, o: 1 }; }
    function cfg(name) {
      // medidas de las fichas técnicas 01–05: tramo 1,40 m · asiento 0,45 · bandeja 0,15 · respaldo 0,85 · apoyo 0,90 · estantes 0,30 / 0,60
      var c = {}, Lb = 1.40, x0 = 1.2, T = 0.04, ap = name === 'apoyo' || name === 'apoyog';
      ids.forEach(function (id) { c[id] = { x: (x0 + Lb / 2) * S, y: GY, w: 0, h: 0, o: 0 }; });
      if (ap) {
        c.mL = R(x0, 0, 0.25, 0.43); c.mR = R(x0 + Lb - 0.25, 0, 0.25, 0.43);
        c.mL2 = R(x0, 0.43, 0.25, 0.43); c.mR2 = R(x0 + Lb - 0.25, 0.43, 0.25, 0.43);
        c.seat = R(x0, 0.90 - T, Lb, T); c.dim = { h: 0.90, x: x0 + Lb + 0.1 };
        if (name === 'apoyog') { c.sh1 = R(x0 + 0.25, 0.28, Lb - 0.5, 0.02); c.sh2 = R(x0 + 0.25, 0.58, Lb - 0.5, 0.02); }
      } else {
        c.mL = R(x0, 0, 0.25, 0.45 - T); c.mR = R(x0 + Lb - 0.25, 0, 0.25, 0.45 - T);
        c.seat = R(x0, 0.45 - T, Lb, T); c.dim = { h: 0.45, x: x0 + Lb + 0.1 };
      }
      if (name === 'guardado') { c.tray = R(x0 + 0.25, 0.13, Lb - 0.5, 0.02); c.dim = { h: 0.15, x: x0 + Lb + 0.1 }; }
      if (name === 'respaldo') { c.back = R(x0 + 0.03, 0.45, Lb - 0.06, 0.40); c.dim = { h: 0.85, x: x0 + Lb + 0.1 }; }
      return c;
    }
    function apply(c) {
      ids.forEach(function (id) { var r = $('#r_' + id, svg), v = c[id]; r.setAttribute('x', v.x); r.setAttribute('y', v.y); r.setAttribute('width', Math.max(v.w, 0)); r.setAttribute('height', Math.max(v.h, 0)); r.setAttribute('opacity', v.o); });
      var dx = c.dim.x * S, dy = GY - c.dim.h * S, l = $('#dimL', svg), t = $('#dimT', svg);
      l.setAttribute('x1', dx); l.setAttribute('x2', dx); l.setAttribute('y1', GY); l.setAttribute('y2', dy);
      t.setAttribute('x', dx + 8); t.setAttribute('y', dy + 6); t.textContent = 'h ' + c.dim.h.toFixed(2).replace('.', ',') + ' m';
    }
    var curC = cfg('banco'), anim;
    function go(name) {
      var from = curC, to = cfg(name), t0 = performance.now(), dur = RM ? 1 : 700; cancelAnimationFrame(anim);
      (function step(t) {
        var kk = ease(clamp((t - t0) / dur, 0, 1)), c = { dim: { h: lerp(from.dim.h, to.dim.h, kk), x: lerp(from.dim.x, to.dim.x, kk) } };
        ids.forEach(function (id) {
          var a = from[id], b = to[id], A = a.o ? a : { x: b.x, y: GY, w: b.w, h: 0, o: 0 }, B = b.o ? b : { x: a.x, y: GY, w: a.w, h: 0, o: 0 };
          c[id] = { x: lerp(A.x, B.x, kk), y: lerp(A.y, B.y, kk), w: lerp(A.w, B.w, kk), h: lerp(A.h, B.h, kk), o: lerp(a.o, b.o, kk) };
        });
        apply(c); if (kk < 1) anim = requestAnimationFrame(step); else curC = to;
      })(t0);
    }
    apply(curC);
    $$('#configurar .opts button').forEach(function (b) {
      b.addEventListener('click', function () { $$('#configurar .opts button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); go(b.dataset.m); });
    });
  })();

  /* ---------- 05.2 · recorrido horizontal ---------- */
  (function horiz() {
    var sec = $('#horiz'), track = $('#track'), bar = $('#hbar'); if (!sec) return;
    function upd() {
      if (innerWidth <= 760 || RM) return;
      var r = sec.getBoundingClientRect(), p = clamp(-r.top / (sec.offsetHeight - innerHeight), 0, 1);
      track.style.transform = 'translateX(' + (-p * (track.scrollWidth - innerWidth)) + 'px)'; bar.style.width = (p * 100) + '%';
    }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  /* ---------- 06 · escalas ---------- */
  (function escalas() {
    var s = $('#wait'); if (!s) return;
    var cards = $$('.node'), out = $('#waitN');
    function upd() { var v = +s.value; out.textContent = v; var idx = cards.findIndex(function (c) { return v <= +c.dataset.max; }); cards.forEach(function (c, i) { c.classList.toggle('on', i === idx); }); }
    s.addEventListener('input', upd); upd();
  })();

  /* ---------- demanda cualitativa (mapa y curva) ---------- */
  function g(h, c, s) { var d = Math.min(Math.abs(h - c), 24 - Math.abs(h - c)); return Math.exp(-(d * d) / (2 * s * s)); }
  function demand(h) { return clamp(0.06 + 0.12 * g(h, 9, 1.2) + 0.62 * g(h, 13, 1.25) + 0.95 * g(h, 21.3, 1.5), 0, 1); }
  function online(h) { return clamp(0.12 + 0.55 * g(h, 13, 2.6) + 0.85 * g(h, 21, 3.0) + 0.25 * g(h, 17, 2.5), 0.08, 1); }
  function phase(h) { if (h < 6.5) return 'Madrugada'; if (h < 11) return 'Mañana'; if (h < 15) return 'Pico del mediodía'; if (h < 19.3) return 'Valle: la espera más larga'; if (h < 23.6) return 'Pico de la noche'; return 'Cierre'; }
  function hhmm(h) { var H = Math.floor(h), M = Math.floor((h - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }

  /* ---------- 06.1 · MAPA ---------- */
  (function map() {
    var cv = $('#mapCanvas'); if (!cv || !window.CABA) return;
    var ctx = cv.getContext('2d'), Mt = CABA.meta, MW = Mt.W, MH = Mt.H, scale = 1, ox = 0, oy = 0, W, H;
    function ll(lat, lon) { return [(lon * Mt.k - Mt.minx) * Mt.s, (-lat - Mt.miny) * Mt.s]; }
    var paths = CABA.b.map(function (b) { return { n: b.n, p: new Path2D(b.d), c: b.c }; });
    var off = document.createElement('canvas').getContext('2d');
    function inside(x, y) { for (var i = 0; i < paths.length; i++) if (off.isPointInPath(paths[i].p, x, y)) return true; return false; }
    var hubs = [['Palermo Soho', -34.5885, -58.4300, 1.4], ['Palermo Hollywood', -34.5825, -58.4370, 1.1], ['Recoleta', -34.5905, -58.3960, 1.0], ['Belgrano', -34.5625, -58.4565, 1.2], ['Núñez', -34.5460, -58.4620, 0.6], ['Villa Urquiza', -34.5730, -58.4870, 0.7], ['Villa Crespo', -34.5985, -58.4410, 0.8], ['Almagro', -34.6035, -58.4140, 0.8], ['Caballito', -34.6190, -58.4410, 1.0], ['Microcentro', -34.6040, -58.3780, 0.9], ['Flores', -34.6280, -58.4630, 0.7], ['San Telmo', -34.6210, -58.3720, 0.5], ['Colegiales', -34.5750, -58.4500, 0.5], ['Villa Devoto', -34.6010, -58.5120, 0.3]]
      .map(function (h) { var p = ll(h[1], h[2]); return { n: h[0], x: p[0], y: p[1], w: h[3], waiting: 0 }; });
    var nodes = [['Parque Centenario', -34.6064, -58.4357], ['Plaza Armenia', -34.5887, -58.4294], ['Barrancas de Belgrano', -34.5604, -58.4497], ['Parque Rivadavia', -34.6185, -58.4345], ['Plaza Las Heras', -34.5866, -58.4049], ['Plaza Lavalle', -34.6012, -58.3850], ['Parque Los Andes', -34.5869, -58.4523], ['Plaza Flores', -34.6286, -58.4637]]
      .map(function (n) { var p = ll(n[1], n[2]); return { n: n[0], x: p[0], y: p[1], t: 'v' }; })
      .concat(hubs.filter(function (h) { return h.w >= 0.7; }).map(function (h) { return { n: h.n, x: h.x + 7, y: h.y - 7, t: 'p' }; }))
      .concat([['Tienda invisible Palermo', -34.5852, -58.4262], ['Tienda invisible Villa Crespo', -34.5968, -58.4462], ['Tienda invisible Almagro', -34.6072, -58.4196], ['Tienda invisible Barrio Norte', -34.5941, -58.4032], ['Tienda invisible Congreso', -34.6093, -58.3925], ['Tienda invisible Belgrano', -34.5655, -58.4520]]
        .map(function (n) { var p = ll(n[1], n[2]); return { n: n[0], x: p[0], y: p[1], t: 't' }; }))
      .concat([[-34.5960, -58.4210], [-34.5800, -58.4330], [-34.5700, -58.4450], [-34.6120, -58.4300], [-34.6000, -58.4000], [-34.5900, -58.4130], [-34.6150, -58.4500], [-34.5780, -58.4700], [-34.6100, -58.3850], [-34.5620, -58.4650], [-34.6230, -58.4560], [-34.5850, -58.4500]]
        .map(function (n) { var p = ll(n[0], n[1]); return { n: 'Módulo mínimo', x: p[0], y: p[1], t: 'm' }; }));
    var KM = 1000 / 17.9, totalW = hubs.reduce(function (a, h) { return a + h.w; }, 0);
    function pickHub() { var r = Math.random() * totalW; for (var i = 0; i < hubs.length; i++) { r -= hubs[i].w; if (r <= 0) return hubs[i]; } return hubs[0]; }
    function nearHub(x, y) { var best = hubs[0], bd = 1e9; hubs.forEach(function (h) { var d = Math.hypot(h.x - x, h.y - y) / (0.6 + h.w); if (d < bd) { bd = d; best = h; } }); return best; }
    function jit(h) { var a = Math.random() * 6.28, r = Math.random() * 10; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r]; }
    var N = 480, ag = [];
    for (var i = 0; i < N; i++) { var hb = pickHub(), j = jit(hb); ag.push({ id: i, st: 'wait', hub: hb, x: j[0], y: j[1], t: 0, tr: [] }); }
    function curve(a, dest, spread) { var mx = (a.x + dest[0]) / 2 + (Math.random() - 0.5) * spread, my = (a.y + dest[1]) / 2 + (Math.random() - 0.5) * spread; a.p0 = [a.x, a.y]; a.p1 = [mx, my]; a.p2 = dest; a.t = 0; a.len = Math.hypot(dest[0] - a.x, dest[1] - a.y) + 1; }
    function dispatch(a) { var dest, n = 0; do { var an = Math.random() * 6.28, d = (0.8 + Math.random() * 3.2) * KM; dest = [a.hub.x + Math.cos(an) * d, a.hub.y + Math.sin(an) * d]; n++; } while (!inside(dest[0], dest[1]) && n < 12); if (n >= 12) return; a.st = 'go'; curve(a, dest, 60); }
    function goBack(a) { a.hub = nearHub(a.x, a.y); a.st = 'back'; curve(a, jit(a.hub), 50); }
    function bez(a, t) { var u = 1 - t; return [u * u * a.p0[0] + 2 * u * t * a.p1[0] + t * t * a.p2[0], u * u * a.p0[1] + 2 * u * t * a.p1[1] + t * t * a.p2[1]]; }
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; var pad = 24; scale = Math.min((W - pad * 2) / MW, (H - pad * 2) / MH); ox = (W - MW * scale) / 2; oy = (H - MH * scale) / 2; }
    size(); addEventListener('resize', size);
    var hour = 12, playing = !RM, layers = { flow: true, wait: true, nodes: true }, vis = false, hover = null, mm = null;
    var slider = $('#hour'), clock = $('#clock'), lbl = $('#clockLbl'), playBtn = $('#play'), radN = $('#radN'), tip = $('#mapTip');
    slider.addEventListener('input', function () { hour = +slider.value; });
    function setPlay() { playBtn.setAttribute('aria-pressed', playing); playBtn.textContent = playing ? '❚❚ Pausa' : '▶ Reproducir'; }
    playBtn.addEventListener('click', function () { playing = !playing; setPlay(); }); setPlay();
    $$('.lay').forEach(function (b) { b.addEventListener('click', function () { var l = b.dataset.l; layers[l] = !layers[l]; b.setAttribute('aria-pressed', layers[l]); }); });
    onVisible(cv, function (v) { vis = v; });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(); mm = [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale];
      hover = null; for (var i = 0; i < paths.length; i++) if (off.isPointInPath(paths[i].p, mm[0], mm[1])) { hover = paths[i]; break; }
      tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.textContent = hover ? hover.n : ''; tip.style.opacity = hover ? 1 : 0;
    });
    cv.addEventListener('pointerleave', function () { mm = null; hover = null; tip.style.opacity = 0; });
    var sp = $('#spark'), pl = [];
    for (var hh = 0; hh <= 24; hh += 0.25) pl.push((hh / 24 * 240).toFixed(1) + ',' + (56 - demand(hh) * 50).toFixed(1));
    sp.innerHTML = '<polyline points="' + pl.join(' ') + '" fill="none" stroke="' + C.lima + '" stroke-width="2"/><line id="spk" x1="0" x2="0" y1="0" y2="60" stroke="#fff" stroke-width="1.5"/>';
    var wTot = $('#waitTot'), wBar = $('#waitBar'), wLvl = $('#waitLvl'), wMeter = $('#waitMeter');
    var spk = $('#spk'), labels = ['Palermo', 'Recoleta', 'Belgrano', 'Caballito', 'San Nicolás', 'Flores', 'Núñez', 'Villa Urquiza', 'Almagro', 'Boca', 'Villa Lugano', 'Villa Devoto', 'Mataderos'], last = performance.now();
    function frame(t) {
      requestAnimationFrame(frame);
      var dt = Math.min((t - last) / 1000, 0.05); last = t; if (!vis) return;
      if (playing) { hour = (hour + dt * 0.25) % 24; slider.value = hour.toFixed(1); }
      clock.textContent = hhmm(hour); lbl.textContent = phase(hour); spk.setAttribute('x1', hour / 10); spk.setAttribute('x2', hour / 10);
      spk.setAttribute('x1', hour / 24 * 240); spk.setAttribute('x2', hour / 24 * 240);
      var dem = demand(hour), onl = Math.round(N * online(hour));
      hubs.forEach(function (h) { h.waiting = 0; });
      ag.forEach(function (a) {
        a.on = a.id < onl;
        if (a.st === 'wait') { if (a.on) a.hub.waiting++; if (a.on && Math.random() < dem * 0.55 * dt) dispatch(a); }
        else { a.t += 70 * dt / a.len; var p = bez(a, Math.min(a.t, 1)); a.x = p[0]; a.y = p[1]; if (a.t >= 1) { if (a.st === 'go') goBack(a); else { a.st = 'wait'; a.tr = []; } } }
        if (a.st !== 'wait') { a.tr.push([a.x, a.y]); if (a.tr.length > 14) a.tr.shift(); }
      });
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.setTransform(DPR * scale, 0, 0, DPR * scale, DPR * ox, DPR * oy);
      paths.forEach(function (b) { ctx.fillStyle = b === hover ? 'rgba(215,237,50,0.16)' : 'rgba(255,255,255,0.035)'; ctx.fill(b.p); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.8 / scale; ctx.stroke(b.p); });
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = (9 / scale) + 'px "Roboto Mono",monospace'; ctx.textAlign = 'center';
      paths.forEach(function (b) { if (labels.indexOf(b.n) > -1) ctx.fillText(b.n.toUpperCase(), b.c[0], b.c[1]); });
      ctx.textAlign = 'left';
      if (layers.flow) ag.forEach(function (a) {
        if (!a.on || a.st === 'wait') return;
        if (a.tr.length > 1) { ctx.strokeStyle = a.st === 'go' ? 'rgba(215,237,50,0.45)' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.4 / scale; ctx.beginPath(); ctx.moveTo(a.tr[0][0], a.tr[0][1]); for (var k = 1; k < a.tr.length; k++) ctx.lineTo(a.tr[k][0], a.tr[k][1]); ctx.stroke(); }
        ctx.fillStyle = a.st === 'go' ? C.lima : '#ffffff'; ctx.beginPath(); ctx.arc(a.x, a.y, 2.2 / scale, 0, 7); ctx.fill();
      });
      if (layers.wait) {
        // la espera se ve: cuanto más riders esperando, más grande, brillante y rápido late el foco
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        hubs.forEach(function (h) {
          if (!h.waiting) return;
          var k = clamp(h.waiting / 40, 0, 1), r = 8 + Math.sqrt(h.waiting) * 6.5 * (1 + k * 0.8), beat = 1 + Math.sin(t / (520 - 320 * k) + h.x) * (0.06 + 0.12 * k);
          var g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * beat);
          g.addColorStop(0, 'rgba(255,255,255,' + (0.25 + 0.65 * k) + ')'); g.addColorStop(0.25, 'rgba(255,95,180,' + (0.35 + 0.55 * k) + ')'); g.addColorStop(1, 'rgba(223,0,140,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, r * beat, 0, 7); ctx.fill();
          if (k > 0.35) { var ph = ((t / (1400 - 800 * k)) + h.x * 0.01) % 1; ctx.strokeStyle = 'rgba(255,140,200,' + ((1 - ph) * k) + ')'; ctx.lineWidth = (2 + 2 * k) / scale; ctx.beginPath(); ctx.arc(h.x, h.y, r * (0.6 + ph * 1.4), 0, 7); ctx.stroke(); }
        });
        ctx.restore();
        ctx.font = '700 ' + (10 / scale) + 'px "Roboto Mono",monospace';
        hubs.forEach(function (h) {
          if (h.waiting < 12) return;
          var txt = h.n + ' · ' + h.waiting + (h.waiting >= 28 ? ' · ESPERA ALTA' : ''), w = ctx.measureText(txt).width, pad = 4 / scale;
          ctx.fillStyle = h.waiting >= 28 ? '#DF008C' : 'rgba(13,15,42,.8)'; ctx.fillRect(h.x + 12 / scale + 8, h.y - 9 / scale, w + pad * 2, 13 / scale);
          ctx.fillStyle = '#fff'; ctx.fillText(txt, h.x + 12 / scale + 8 + pad, h.y + 1 / scale);
        });
        var tot = hubs.reduce(function (a, h) { return a + h.waiting; }, 0), share = tot / Math.max(onl, 1), lvl = share > 0.72 ? 2 : share > 0.5 ? 1 : 0;
        if (wTot) { wTot.textContent = tot; wBar.style.width = Math.round(share * 100) + '%'; wLvl.textContent = ['Espera baja', 'Espera media', 'Espera alta: los riders se acumulan'][lvl]; wMeter.className = 'wait-meter l' + lvl; }
        if (lvl === 2) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(223,0,140,0)'); vg.addColorStop(1, 'rgba(223,0,140,' + (0.18 + 0.08 * Math.sin(t / 300)) + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.setTransform(DPR * scale, 0, 0, DPR * scale, DPR * ox, DPR * oy); }
      }
      if (layers.nodes) nodes.forEach(function (n) {
        var s = { v: 12, p: 8, t: 8, m: 4.5 }[n.t], col = { v: C.azul, p: C.turq, t: C.fucsia, m: C.lima }[n.t];
        ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = col; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.strokeStyle = n.t === 'v' ? '#fff' : '#0d0f2a'; ctx.lineWidth = n.t === 'v' ? 1.6 : 1.2; ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore();
        if (n.t === 'v') { ctx.fillStyle = '#AEB8FF'; ctx.font = (9 / scale) + 'px "Roboto Mono",monospace'; ctx.fillText(n.n, n.x + 10, n.y - 8); }
      });
      if (mm) {
        var cnt = 0; ag.forEach(function (a) { if (a.on && Math.hypot(a.x - mm[0], a.y - mm[1]) < KM) cnt++; }); radN.textContent = cnt;
        ctx.strokeStyle = C.lima; ctx.lineWidth = 1.5 / scale; ctx.setLineDash([5 / scale, 5 / scale]); ctx.beginPath(); ctx.arc(mm[0], mm[1], KM, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- 07 · modos de uso ---------- */
  (function uso() {
    var list = $('#usoList'); if (!list) return;
    var btns = $$('button', list), imgs = $$('#usoView img'), cap = $('#usoCap'), prog = $('#usoProg'), cur = 0, t0 = performance.now(), vis = false, DUR = 5200;
    var caps = ['La app RIDERS: el mapa de la red con los anclajes libres de cada nodo.', 'Cada puesto del bicicletero informa si está libre.', 'Reparación entre pares, bajo techo y con herramientas a mano.', 'Bancos, apoyos y gradas que se encadenan: la unión hace la fuerza.', 'El grip se enciende con el color del nodo y vibra: un lugar cerca, sin mirar el celular.'];
    function set(i) { cur = i; t0 = performance.now(); btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); }); cap.textContent = caps[i]; }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { set(i); }); });
    onVisible($('#usoView'), function (v) { vis = v; if (v) t0 = performance.now(); }, { threshold: 0.4 });
    (function loop(t) { requestAnimationFrame(loop); if (!vis || RM) return; var k = (t - t0) / DUR; prog.style.width = Math.min(k, 1) * 100 + '%'; if (k >= 1) set((cur + 1) % btns.length); })(performance.now());
  })();

  /* ---------- tilt, fichas y visor ---------- */
  $$('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = 'rotateY(' + (x * 16) + 'deg) rotateX(' + (-y * 16) + 'deg) scale(1.03)'; });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });
  (function fichas() {
    var grid = $('#fgrid');
    if (grid) {
      var names = ['01 Módulo de bancos', '02 Banco con respaldo', '03 Banco con guardado', '04 Apoyo', '05 Apoyo con guardado', '06 Gradas', '07A Bebedero directo', '07B Bebedero de botellas', '08 Herramientero', '09 Cesto de basura', '10A Bicicletero con anclaje', '10B Sistema de anclaje', '11 Luminaria', '12 Paneles solares', '13 Módulo mínimo', '14 Grip de alertas', 'Sistema completo'], h = '';
      names.forEach(function (n, i) { h += '<button aria-label="Ampliar ficha: ' + n + '"><img src="img/fichas/ficha-' + (i < 9 ? '0' : '') + (i + 1) + '.jpg" alt="Ficha técnica: ' + n + '" loading="lazy"></button>'; });
      grid.innerHTML = h;
    }
    var lb = $('#lb'); if (!lb) return;
    var lbi = $('img', lb), lastF;
    function open(src, alt) { lastF = document.activeElement; lbi.src = src; lbi.alt = alt || ''; lb.classList.add('on'); $('button', lb).focus(); }
    function close() { lb.classList.remove('on'); if (lastF) lastF.focus(); }
    document.addEventListener('click', function (e) { var b = e.target.closest('.fgrid button, .zoom'); if (b) { var im = $('img', b); open(im.src, im.alt); return; } if (e.target.closest('#lb')) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  })();

  /* ================= CAPA CONCEPTUAL ================= */
  /* título: el módulo unido se abre en las esquinas del logo y aparece RIDERS */
  (function intro() {
    var sec = $('#intro'), svg = $('#introSvg'); if (!sec || !svg) return;
    var cx = 568.5, cy = 130.5, s0 = 2.3;
    var startB = tf(UB, cx - UW * s0 / 2, cy - UH * s0 / 2, s0), startA = tf(UA, cx - UW * s0 / 2 + UO * s0, cy - UH * s0 / 2, s0);
    var endA = tf(UA, 1045, 0, 1), endB = tf(UB, 0, 185, 1);
    svg.innerHTML = '<defs><clipPath id="ridClip"><rect id="ridRect" x="568" y="-40" width="0" height="340"/></clipPath></defs>' +
      '<g clip-path="url(#ridClip)"><text x="105" y="185" font-family="Panchang, sans-serif" font-weight="700" font-size="168" textLength="940" lengthAdjust="spacingAndGlyphs" fill="#fff">RIDERS</text></g>' +
      '<polygon id="inB"/><polygon id="inA"/>';
    var pB = $('#inB', svg), pA = $('#inA', svg), rr = $('#ridRect', svg), t0 = null, DUR = 2600;
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    function mixC(a, b, k) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(lerp(v, y[i], k)); }).join(',') + ')'; }
    function draw(t) {
      var k = ease(seg(t, 0.25, 0.75)), kt = ease(seg(t, 0.4, 0.85)), kc = seg(t, 0.55, 0.9);
      var breath = Math.sin(seg(t, 0, 0.25) * Math.PI) * 10;           // las piezas se separan apenas antes de abrirse
      pB.setAttribute('points', ptsStr(mixPts(startB, endB, k), -breath, breath)); pA.setAttribute('points', ptsStr(mixPts(startA, endA, k), breath, -breath));
      pB.setAttribute('fill', mixC(C.lima, '#ffffff', kc)); pA.setAttribute('fill', mixC(C.fucsia, '#ffffff', kc));
      var w = 1240 * kt; rr.setAttribute('x', 568 - w / 2); rr.setAttribute('width', w);
      sec.classList.toggle('done', t >= 0.9);
    }
    function play() { t0 = null; sec.classList.remove('done'); requestAnimationFrame(function step(ts) { if (t0 === null) t0 = ts; var t = RM ? 1 : clamp((ts - t0) / DUR, 0, 1); draw(t); if (t < 1) requestAnimationFrame(step); }); }
    draw(0); setTimeout(play, 300);
    svg.addEventListener('click', play);
  })();

  /* síntesis: el manifiesto se completa al leerlo */
  (function manif() {
    var p = $('#manif'); if (!p) return;
    var hl = ['unión', 'fuerza.', 'propio:'];
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w' + (hl.indexOf(w) > -1 ? ' hl' : '') + '">' + w + '</span>'; }).join(' ');
    var ws = $$('.w', p);
    function upd() { var r = p.getBoundingClientRect(), k = RM ? 1 : clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1), n = Math.round(k * ws.length); ws.forEach(function (w, i) { w.classList.toggle('on', i < n); }); }
    addEventListener('scroll', upd, { passive: true }); upd();
  })();

  /* problemática: una hora de trabajo, casi todo es espera */
  (function hourLine() {
    var svg = $('#hourSvg'); if (!svg) return;
    var X = function (m) { return 40 + m / 60 * 1120; }, peds = [[9, 21], [37, 49]], s = '';
    s += '<rect x="40" y="62" width="1120" height="36" fill="' + C.fucsia + '" opacity=".16"/>';
    peds.forEach(function (q) { s += '<rect x="' + X(q[0]) + '" y="58" width="' + (X(q[1]) - X(q[0])) + '" height="44" fill="' + C.azul + '"/><text x="' + ((X(q[0]) + X(q[1])) / 2) + '" y="85" text-anchor="middle" font-family="Roboto Mono" font-weight="700" font-size="14" fill="#fff">PEDIDO</text>'; });
    [[0, 9], [21, 37], [49, 60]].forEach(function (q) { s += '<text x="' + ((X(q[0]) + X(q[1])) / 2) + '" y="85" text-anchor="middle" font-family="Roboto Mono" font-size="13" fill="' + C.fucsia + '" font-weight="700">espera</text>'; });
    for (var m = 0; m <= 60; m += 10) s += '<text x="' + X(m) + '" y="130" text-anchor="middle" font-family="Roboto Mono" font-size="12" fill="#555">' + m + "'</text>";
    s += '<line id="hDot" x1="40" x2="40" y1="44" y2="114" stroke="' + C.tinta + '" stroke-width="3"/>';
    svg.innerHTML = s;
    var dot = $('#hDot', svg), outM = $('#hourMin'), outP = $('#hourPed'), vis = false, t0 = 0, DUR = 12000;
    onVisible(svg, function (v) { vis = v; if (v) t0 = performance.now(); }, { threshold: 0.5 });
    (function loop(t) {
      requestAnimationFrame(loop); if (!vis) return;
      var mm = RM ? 60 : Math.min(((t - t0) % (DUR + 2000)) / DUR * 60, 60);
      dot.setAttribute('x1', X(mm)); dot.setAttribute('x2', X(mm));
      var w = 0, n = 0; [[0, 9], [21, 37], [49, 60]].forEach(function (q) { w += clamp(mm - q[0], 0, q[1] - q[0]); }); peds.forEach(function (q) { if (mm >= q[1]) n++; });
      outM.textContent = (w < 10 ? '0' : '') + Math.floor(w); outP.textContent = n;
    })(performance.now());
  })();

  /* conceptos de forma: unión, continuidad, modularidad */
  (function concepts() {
    var box = $('#concepts'); if (!box) return;
    var sc = 1.25, ox = 150 - UW * sc / 2, oy = 85 - UH * sc / 2;
    var row = '', cs = 0.5;
    for (var i = 0; i < 7; i++) {
      var x = -20 + i * 120, y = 85 - UH * cs / 2;
      row += pairSvg(x, y, cs, i % 2 ? C.lima : C.azul, i % 2 ? C.fucsia : C.lima);
      for (var k = 0; k < 4; k++) row += '<rect x="' + (x + UW * cs).toFixed(1) + '" y="' + (y + 3 + k * 9) + '" width="' + (120 - UW * cs).toFixed(1) + '" height="5" fill="' + C.madera + '"/>';
    }
    var cs3 = [
      { t: 'Unión', d: 'Dos piezas iguales, giradas, que solas no funcionan. Encastradas sobre la diagonal, sostienen. Es el concepto rector: la unión hace la fuerza.',
        svg: '<polygon class="ap" style="animation-name:unL" points="' + ptsStr(tf(UB, ox, oy, sc)) + '" fill="' + C.azul + '"/><polygon class="ap" style="animation-name:unR" points="' + ptsStr(tf(UA, ox + UO * sc, oy, sc)) + '" fill="' + C.fucsia + '"/>' },
      { t: 'Continuidad', d: 'Los listones salen de los lados rectos del módulo, y también a 45° desde el lado de la unión, y lo encadenan con el siguiente: los bancos se leen como un recorrido continuo.',
        svg: '<g style="animation:slide 4s linear infinite">' + row + '</g>' },
      { t: 'Modularidad', d: 'Recto, a 45° o a 90°: la misma unión resuelve tramos, esquinas y giros, y el sistema crece sin cambiar de pieza.',
        svg: '<g transform="translate(150 85) scale(.8) translate(-150 -85)"><g class="ap" style="animation-name:rot;animation-duration:6s"><polygon points="' + ptsStr(tf(UB, ox, oy, sc)) + '" fill="' + C.azul + '"/><polygon class="solo45" points="' + ptsStr(tf(UA, ox + UO * sc, oy, sc)) + '" fill="' + C.lima + '"/></g></g>' }
    ];
    box.innerHTML = cs3.map(function (c, i) { return '<div class="concept rv' + (i ? ' d' + i : '') + '"><svg viewBox="0 0 300 170" aria-hidden="true" style="overflow:hidden">' + c.svg + '</svg><b>' + c.t + '</b><p>' + c.d + '</p></div>'; }).join('');
    $$('.concept', box).forEach(function (el) { rio.observe(el); });
  })();


  /* ================= CAPA COMUNICATIVA ================= */
  /* el rider que recorre la página */
  (function rider() {
    var el = $('#rider'), who = $('#riderWho'), bub = $('#riderBub'); if (!el) return;
    $('svg', who).innerHTML =
      '<g fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".9"><circle cx="14" cy="40" r="10"/><circle cx="56" cy="40" r="10"/><path d="M14,40 L31,40 L26,24 Z M31,40 L50,22 L26,24"/></g>' +
      '<g class="wheel"><circle cx="14" cy="40" r="10" fill="none" stroke="' + C.tinta + '" stroke-width="3"/><line x1="14" y1="31" x2="14" y2="49" stroke="' + C.tinta + '" stroke-width="1.5"/></g>' +
      '<g class="wheel"><circle cx="56" cy="40" r="10" fill="none" stroke="' + C.tinta + '" stroke-width="3"/><line x1="56" y1="31" x2="56" y2="49" stroke="' + C.tinta + '" stroke-width="1.5"/></g>' +
      '<path d="M14,40 L31,40 L26,24 Z M31,40 L50,22 L26,24 M50,22 L56,40 M50,22 L52,16 L58,16" fill="none" stroke="' + C.azul + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<g class="crank"><line x1="31" y1="40" x2="31" y2="47" stroke="' + C.tinta + '" stroke-width="2.5"/><line x1="31" y1="40" x2="31" y2="33" stroke="' + C.tinta + '" stroke-width="2.5"/></g>' +
      '<path d="M27,22 L36,8 L50,17 M36,8 L31,38" fill="none" stroke="' + C.tinta + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="38" cy="3.5" r="4.5" fill="' + C.tinta + '"/><rect x="18" y="2" width="14" height="14" fill="' + C.fucsia + '" stroke="#fff" stroke-width="1.5"/>';
    var lines = { c1: 'Pedido entregado. ¿Y ahora dónde espero?', c2: 'Mi bici… ¿es un banco?', c3: 'Todo encastra.', c4: '¿Cuánto falta para el próximo pedido?', c5: '¡Ahí está la señal RIDERS!', c6: 'Juntos es mejor.', sumate: 'Sumate, que somos más.' };
    var chs = $$('.chap, #sumate'), cur = null, lastY = scrollY, idleT = 0, bubT, x = 0, intro = $('#intro');
    function say(t, ms) { bub.textContent = t; bub.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(function () { bub.classList.remove('on'); }, ms || 2800); }
    function upd() {
      var max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
      x = p * (innerWidth - 110) + 10; who.style.transform = 'translateX(' + x + 'px)';
      var flip = x > innerWidth - 360; bub.style.left = flip ? 'auto' : '20px'; bub.style.right = flip ? '20px' : 'auto'; bub.style.borderRadius = flip ? '12px 12px 2px 12px' : '12px 12px 12px 2px';
      el.classList.toggle('off', !intro || scrollY < intro.offsetHeight * 0.6);
      var c = null; chs.forEach(function (ch) { var r = ch.getBoundingClientRect(); if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3) c = ch.id; });
      if (c && c !== cur && lines[c]) say(lines[c]); cur = c;
      if (Math.abs(scrollY - lastY) > 1) { el.classList.add('moving'); el.classList.remove('idle'); idleT = performance.now(); }
      lastY = scrollY;
    }
    addEventListener('scroll', upd, { passive: true }); upd();
    setInterval(function () {
      if (performance.now() - idleT > 450) el.classList.remove('moving');
      if (performance.now() - idleT > 2600 && !el.classList.contains('idle') && !el.classList.contains('off')) { el.classList.add('idle'); say('Pausa. Me tomo un respiro.', 2200); }
    }, 200);
  })();

  /* un día con RIDERS */
  (function dia() {
    var line = $('#dayline'), cards = $('#daycards'); if (!line) return;
    var H0 = 8, H1 = 24, X = function (h) { return (h - H0) / (H1 - H0) * 100; };
    var stops = [
      { h: 10.33, lbl: '10:20', fase: 'Mañana', t: 'Módulo mínimo', m: '4 min', img: 'img/modulo-minimo.jpg', d: 'Espera fugaz frente a una farmacia: ancla la bici sin candado y se apoya un momento hasta que entra el pedido.' },
      { h: 12.67, lbl: '12:40', fase: 'Pico del mediodía', t: 'Comercio responsable', m: '8 min', img: 'img/app/app-4.jpg', d: 'Dos pedidos seguidos. Entre uno y otro: agua y baño en el café adherido, sin consumir.' },
      { h: 16.5, lbl: '16:30', fase: 'Valle', t: 'Espacio verde', m: '60 min', img: 'img/riders-reparando.jpg', d: 'La espera más larga del día: ajusta la cadena, carga el celular y descansa con otros riders.' },
      { h: 21.17, lbl: '21:10', fase: 'Pico de la noche', t: 'Parklet de comida rápida', m: '12 min', img: 'img/parklet.jpg', d: 'Espera activa frente a la pizzería: la bici adentro del parklet, apoyo, mochila guardada y agua, listo para salir.' }
    ];
    var h = '';
    for (var t = 8; t <= 24; t += 2) h += '<span class="tick" style="left:' + X(t) + '%">' + (t < 10 ? '0' : '') + t + ':00</span>';
    stops.forEach(function (s, i) { h += '<button class="stop" style="left:' + X(s.h) + '%" data-i="' + i + '" aria-label="' + s.lbl + ' ' + s.t + '"><span>' + (i + 1) + '</span></button>'; });
    line.insertAdjacentHTML('beforeend', h);
    cards.innerHTML = stops.map(function (s, i) { return '<div class="dcard" data-i="' + i + '"><img src="' + s.img + '" alt="' + s.t + '"><div class="t"><span class="h">' + s.lbl + '</span><span class="small" style="display:block">' + s.fase + ' · espera de ' + s.m + '</span><b>' + s.t + '</b>' + s.d + '</div></div>'; }).join('');
    var btns = $$('.stop', line), cs = $$('.dcard', cards), fill = $('#dayFill'), dot = $('#dayDot'), playB = $('#dayPlay'), hour = 8, playing = !RM, vis = false, last = performance.now();
    function hhmm(x) { var H = Math.floor(x), M = Math.floor((x - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
    function render() {
      fill.style.width = X(hour) + '%'; dot.style.left = X(hour) + '%'; dot.textContent = hhmm(hour);
      var on = -1; stops.forEach(function (s, i) { if (hour >= s.h) on = i; });
      btns.forEach(function (b, i) { b.classList.toggle('on', i === on); }); cs.forEach(function (c, i) { c.classList.toggle('on', i === on); });
    }
    function setPlay() { playB.setAttribute('aria-pressed', playing); playB.textContent = playing ? '❚❚ Pausa' : '▶ Reproducir'; }
    playB.addEventListener('click', function () { playing = !playing; if (playing && hour >= 23.9) hour = 8; setPlay(); }); setPlay();
    btns.forEach(function (b) { b.addEventListener('click', function () { playing = false; setPlay(); hour = stops[+b.dataset.i].h + 0.01; render(); }); });
    onVisible(line, function (v) { vis = v; }, { threshold: 0.5 });
    (function loop(t) { requestAnimationFrame(loop); var dt = Math.min((t - last) / 1000, 0.05); last = t; if (!vis || !playing) return; hour += dt * 0.9; if (hour >= 24) { hour = 24; playing = false; setPlay(); } render(); })(performance.now());
    render();
  })();

  /* app navegable */
  (function appDemo() {
    var scr = $('#appScr'), tabs = $('#appTabs'); if (!scr) return;
    var steps = [['Mapa de la red', 'Cada nodo con su color y sus anclajes libres en vivo.'], ['Qué hay en cada nodo', 'Anclajes libres, horarios y servicios antes de llegar.'], ['Aviso en ruta', 'Al pasar cerca de una señal, un aviso breve: qué hay y a cuántos metros.'], ['Cerca tuyo', 'Del más cercano al más lejano, filtrado por lo que necesitás.'], ['Preguntas firmadas', 'Entre riders, con nombre y apellido: sin anonimato.'], ['La comunidad ya existía', 'Encuentros y reportes de otros riders en la red.']];
    scr.innerHTML = steps.map(function (s, i) { return '<img src="img/app/app-' + (i + 1) + '.jpg" alt="Pantalla ' + (i + 1) + ' de la app RIDERS: ' + s[0] + '" style="transform:translateX(' + (i ? 100 : 0) + '%)">'; }).join('');
    tabs.innerHTML = steps.map(function (s, i) { return '<button aria-pressed="' + (i === 0) + '"><b>0' + (i + 1) + ' · ' + s[0] + '</b><span>' + s[1] + '</span></button>'; }).join('');
    var imgs = $$('img', scr), bs = $$('button', tabs), cur = 0;
    function go(i) { i = (i + steps.length) % steps.length; imgs.forEach(function (im, k) { im.style.transform = 'translateX(' + ((k - i) * 100) + '%)'; }); bs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); cur = i; }
    bs.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    $('#appPrev').addEventListener('click', function () { go(cur - 1); }); $('#appNext').addEventListener('click', function () { go(cur + 1); });
    var sec = $('#appdemo'), inV = false; onVisible(sec, function (v) { inV = v; });
    addEventListener('keydown', function (e) { if (!inV) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
  })();

  /* sumate: distintivo de comercio responsable (simulado) */
  (function sumate() {
    var f = $('#joinForm'); if (!f) return;
    var badge = $('#badge');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($('#jName').value || '').trim() || 'Tu local', barrio = $('#jBarrio').value;
      var rec = $$('.chk input', f).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      badge.innerHTML = '';
      var logo = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); logo.setAttribute('viewBox', '0 0 1137 261'); logo.innerHTML = '<use href="#logo"/>';
      var k = document.createElement('div'); k.className = 'small'; k.style.cssText = 'letter-spacing:.14em;text-transform:uppercase;font-weight:700;margin-top:10px'; k.textContent = 'Comercio responsable';
      var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = name;
      var br = document.createElement('div'); br.className = 'small'; br.textContent = barrio + ' · se suma a la red';
      var ch = document.createElement('div'); ch.className = 'chips';
      (rec.length ? rec : ['A definir']).forEach(function (r) { var sp = document.createElement('span'); sp.textContent = r; ch.appendChild(sp); });
      [logo, k, nm, br, ch].forEach(function (n) { badge.appendChild(n); });
      badge.classList.remove('on'); void badge.offsetWidth; badge.classList.add('on');
    });
  })();

  /* ========== página de investigación ========== */
  (function calc() {
    var box = $('#dots'); if (!box) return;
    var h = ''; for (var i = 0; i < 460; i++) h += '<i></i>'; box.innerHTML = h;
    var dots = $$('i', box), timer;
    function set(n) {
      $('#calcN').textContent = n; $('#calcD').textContent = Math.round(n / 25); clearInterval(timer);
      dots.forEach(function (d) { d.classList.remove('on'); }); if (RM) { dots.forEach(function (d, i) { d.classList.toggle('on', i < n); }); return; }
      var k = 0; timer = setInterval(function () { for (var s = 0; s < 12 && k < n; s++, k++) dots[k].classList.add('on'); if (k >= n) clearInterval(timer); }, 16);
    }
    $$('.calc .opts button').forEach(function (b) { b.addEventListener('click', function () { $$('.calc .opts button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); set(+b.dataset.n); }); });
    var done = false; onVisible(box, function (v) { if (v && !done) { done = true; set(453); } }, { threshold: 0.3 });
  })();

  (function curveSec() {
    var svg = $('#curve'); if (!svg) return;
    var W = 1200, H = 380, L = 40, R = 20, T = 30, B = 50, pw = W - L - R, ph = H - T - B;
    function X(h) { return L + h / 24 * pw; } function Y(v) { return T + ph - v * ph; }
    var d = '', dOn = '';
    for (var h = 0; h <= 24.001; h += 0.1) { d += (h ? 'L' : 'M') + X(h).toFixed(1) + ',' + Y(demand(h)).toFixed(1); dOn += (h ? 'L' : 'M') + X(h).toFixed(1) + ',' + Y(online(h) * 0.95).toFixed(1); }
    var s = '<defs><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.fucsia + '" stop-opacity=".5"/><stop offset="1" stop-color="' + C.fucsia + '" stop-opacity="0"/></linearGradient></defs>';
    s += '<rect x="' + X(15) + '" y="' + T + '" width="' + (X(19.3) - X(15)) + '" height="' + ph + '" fill="' + C.lima + '" opacity=".4"/><text x="' + ((X(15) + X(19.3)) / 2) + '" y="' + (T + ph - 12) + '" text-anchor="middle" font-family="Roboto Mono" font-size="13" font-weight="700" fill="#141416">VALLE · ESPERA LARGA</text>';
    for (var k = 0; k <= 24; k += 3) s += '<line x1="' + X(k) + '" x2="' + X(k) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#141416" stroke-opacity=".08"/><text x="' + X(k) + '" y="' + (H - 18) + '" text-anchor="middle" font-family="Roboto Mono" font-size="13">' + (k < 10 ? '0' : '') + k + ' h</text>';
    s += '<path d="' + d + 'L' + X(24) + ',' + Y(0) + 'L' + X(0) + ',' + Y(0) + 'Z" fill="url(#gF)"/><path id="cvLine" d="' + d + '" fill="none" stroke="' + C.fucsia + '" stroke-width="4"/><path d="' + dOn + '" fill="none" stroke="' + C.azul + '" stroke-width="2" stroke-dasharray="6 6"/>';
    s += '<g font-family="Roboto Mono" font-size="12"><rect x="' + (L + 20) + '" y="' + (T + 4) + '" width="14" height="4" fill="' + C.fucsia + '"/><text x="' + (L + 40) + '" y="' + (T + 10) + '">Pedidos (demanda)</text><rect x="' + (L + 20) + '" y="' + (T + 24) + '" width="14" height="4" fill="' + C.azul + '"/><text x="' + (L + 40) + '" y="' + (T + 30) + '">Repartidores conectados</text></g>';
    s += '<g id="cvH" style="opacity:0"><line id="cvL" y1="' + T + '" y2="' + (T + ph) + '" stroke="#141416" stroke-width="1.5"/><circle id="cvC" r="8" fill="' + C.lima + '" stroke="#141416" stroke-width="2"/><rect id="cvR" width="260" height="56" fill="#141416"/><text id="cvT1" fill="' + C.lima + '" font-family="Roboto Mono" font-size="15" font-weight="700"></text><text id="cvT2" fill="#fff" font-family="Roboto Mono" font-size="12"></text></g>';
    svg.innerHTML = s;
    var line = $('#cvLine', svg), len = line.getTotalLength();
    if (!RM) { line.style.strokeDasharray = len; line.style.strokeDashoffset = len; line.style.transition = 'stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1)'; }
    onVisible(svg, function (v) { if (v) line.style.strokeDashoffset = 0; }, { threshold: 0.4 });
    var hg = $('#cvH', svg);
    svg.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), hx = clamp(((e.clientX - r.left) / r.width * W - L) / pw * 24, 0, 23.99), v = demand(hx), y = Y(v), wt = online(hx) / Math.max(v, 0.08);
      hg.style.opacity = 1; ['x1', 'x2'].forEach(function (a) { $('#cvL', svg).setAttribute(a, X(hx)); }); $('#cvC', svg).setAttribute('cx', X(hx)); $('#cvC', svg).setAttribute('cy', y);
      var bx = X(hx) + 14 > W - 280 ? X(hx) - 274 : X(hx) + 14, by = y - 70 < T ? y + 14 : y - 70;
      $('#cvR', svg).setAttribute('x', bx); $('#cvR', svg).setAttribute('y', by);
      var t1 = $('#cvT1', svg), t2 = $('#cvT2', svg); t1.setAttribute('x', bx + 12); t1.setAttribute('y', by + 22); t1.textContent = hhmm(hx) + ' · ' + phase(hx);
      t2.setAttribute('x', bx + 12); t2.setAttribute('y', by + 44); t2.textContent = 'Demanda ' + (v > 0.6 ? 'alta' : v > 0.3 ? 'media' : 'baja') + ' · espera ' + (wt > 2.2 ? 'larga' : wt > 1.2 ? 'media' : 'corta');
    });
    svg.addEventListener('pointerleave', function () { hg.style.opacity = 0; });
  })();

  (function types() {
    var f = $('#tFijo'); if (!f) return;
    var base = '<rect width="300" height="120" fill="#fff"/>';
    for (var i = 0; i < 300; i += 30) base += '<line x1="' + i + '" x2="' + i + '" y1="0" y2="120" stroke="#141416" stroke-opacity=".06"/>';
    for (var j = 0; j < 120; j += 30) base += '<line y1="' + j + '" y2="' + j + '" x1="0" x2="300" stroke="#141416" stroke-opacity=".06"/>';
    f.innerHTML = base + '<circle cx="150" cy="60" r="10" fill="none" stroke="' + C.fucsia + '" stroke-width="2"><animate attributeName="r" values="8;34" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2s" repeatCount="indefinite"/></circle><circle cx="150" cy="60" r="7" fill="' + C.fucsia + '"/>';
    $('#tZonal').innerHTML = base + '<path d="M90,40 L210,40 L190,90 L110,85 Z" fill="none" stroke="' + C.azul + '" stroke-dasharray="4 5"/><circle r="7" fill="' + C.azul + '"><animateMotion dur="5s" repeatCount="indefinite" path="M90,40 L210,40 L190,90 L110,85 Z"/></circle>';
    $('#tMovil').innerHTML = base + '<path d="M10,100 L70,100 L70,40 L160,40 L160,80 L240,80 L240,20 L290,20" fill="none" stroke="' + C.turq + '" stroke-width="2" stroke-dasharray="4 5"/><circle r="7" fill="' + C.turq + '"><animateMotion dur="4s" repeatCount="indefinite" path="M10,100 L70,100 L70,40 L160,40 L160,80 L240,80 L240,20 L290,20"/></circle>';
  })();

  (function chat() {
    var c = $('#chat'); if (!c) return;
    var bs = $$('.bubble', c), done = false;
    onVisible(c, function (v) { if (!v || done) return; done = true; bs.forEach(function (b, i) { setTimeout(function () { b.classList.add('in'); }, RM ? 0 : 400 + i * 900); }); }, { threshold: 0.4 });
  })();


  /* ---------- 05.1 · el módulo se combina (axonometrías de las fichas) ---------- */
  (function modImgs() {
    var box = $('#modImgs'); if (!box) return;
    var imgs = $$('img', box), bs = $$('#configurar .opts button');
    bs.forEach(function (b) { b.addEventListener('click', function () {
      bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      imgs.forEach(function (im) { im.classList.toggle('on', im.dataset.m === b.dataset.m); });
    }); });
  })();
})();
