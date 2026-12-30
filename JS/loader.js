/* =====================================================================
   loader.js  –  index.html only (load it BEFORE core.js)
   Cinematic intro:
     1. light sweep + tachometer draws in
     2. your car drives left → right along the centre line; its position
        IS the loading progress (0% = at the left edge, 100% = fully crossed) (real assets), headlights throw a beam,
        the line lights up behind it and reveals the ROVANTA wordmark
     3. car exits, needle slams to redline, flash
     4. steel doors split open, the loader's ROVANTA flies into the hero
        and becomes the hero watermark, the hero pulls back and drives in

   Tweak here:
*/
(function () {
  const MIN_MS = 4500; // shortest the loading phase may take
  const MAX_WAIT = 9000; // never hold the visitor longer than this for assets
  // Images that matter for the first screen. Missing files are fine – they count as "done".
  const CRITICAL = ['images/hero-road.png', 'images/hero-car-top.png', 'assects/logo.png'];

  const root = document.documentElement;
  const ld = document.getElementById('ld');
  if (!ld) return;
  if (!root.classList.contains('ld-live')) {
    ld.remove();
    return;
  }

  const $ = s => ld.querySelector(s);
  const cv = $('.ld-cv'),
    ctx = cv.getContext('2d'),
    elCount = $('.ld-num'),
    elStatus = $('.ld-status'),
    elSkip = $('.ld-skip'),
    elCar = $('.ld-car'),
    elBrand = $('.ld-brand'),
    heroBrand = document.querySelector('.hero-brand');
  window.scrollTo(0, 0); // the hero must be in view so the text can land on it
  const inertEls = [document.querySelector('.header'), document.querySelector('main')].filter(Boolean);
  inertEls.forEach(e => (e.inert = true));

  /* ---------- helpers ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const eo = x => 1 - Math.pow(1 - x, 3);
  const ei = x => x * x * x;
  const eio = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
  const lerpKeys = (k, x) => {
    if (x <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++)
      if (x <= k[i][0]) {
        const [a, av] = k[i - 1],
          [b, bv] = k[i];
        return av + ((bv - av) * (x - a)) / (b - a);
      }
    return k[k.length - 1][1];
  };

  /* ---------- film grain texture (generated, no asset needed) ---------- */
  (function grain() {
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    const g = c.getContext('2d'),
      d = g.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    $('.ld-grain').style.backgroundImage = 'url(' + c.toDataURL() + ')';
  })();

  /* ---------- real asset progress ---------- */
  let done = 0;
  const total = CRITICAL.length + 1; // + web font
  const tick = () => done++;
  CRITICAL.forEach(src => {
    const im = new Image();
    im.onload = im.onerror = tick;
    im.src = src;
  });
  Promise.race([
    document.fonts && document.fonts.load ? document.fonts.load('700 40px "Bricolage Grotesque"') : Promise.resolve(),
    new Promise(r => setTimeout(r, 3000)),
  ]).then(tick, tick);
  const domReady = new Promise(r =>
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r) : r()
  );
  let isDomReady = false;
  domReady.then(() => (isDomReady = true));

  /* ---------- canvas setup ---------- */
  let W, H, DPR, cx, cy, R, L = 420, carX = -9999;
  const A0 = 0.75 * Math.PI,
    SW = 1.5 * Math.PI; // tach sweep: 135° → 405°
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    cx = W / 2;
    cy = H / 2;
    R = Math.min(W * 0.43, H * 0.34);
    L = clamp(W * 0.17, 130, 260); // car length on screen
    elCar.style.setProperty('--L', L + 'px');
  }
  size();
  window.addEventListener('resize', size);


  /* ---------- state ---------- */
  let t0 = 0,
    last = 0,
    raf = 0,
    disp = 0, // displayed progress 0..1
    nv = 0, // needle value 0..8
    nvel = 0,
    ign = -1, // time ignition started (ms), -1 = not yet
    stageOpen = false,
    stageGone = false,
    skipped = false;
  const blips = [0.3, 0.62, 0.86];
  let lastP = 0;

  const STATUS = [
    [0.0, 'Cold start'],
    [0.26, 'Systems check'],
    [0.56, 'Syncing the fleet'],
    [0.86, 'Ready to roll'],
  ];
  let statusI = 0;
  function setStatus(i) {
    if (i === statusI) return;
    statusI = i;
    elStatus.classList.add('swap');
    setTimeout(() => {
      elStatus.textContent = STATUS[i][1];
      elStatus.classList.remove('swap');
    }, 220);
  }

  /* ---------- drawing ---------- */
  function draw(t, tI) {
    const c = ctx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, H);

    const out = tI < 0 ? 1 : 1 - eio(clamp((tI - 850) / 450));
    const intro = eo(clamp((t - 150) / 1500));
    const hl = 0; // headlights now belong to the car
    const energy = clamp(nv / 8) * 0.8 + hl * 0.5;
    const zoom = tI < 0 ? 1 : 1 + 0.95 * ei(clamp((tI - 780) / 750));
    const shake = tI >= 0 && tI < 520 ? (1 - tI / 520) * 3.2 : 0;

    c.globalAlpha = out;
    c.globalCompositeOperation = 'lighter';

    /* ambient red glow, breathes with revs */
    let g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 2);
    g.addColorStop(0, `rgba(225,6,0,${(0.04 + 0.17 * energy) * intro})`);
    g.addColorStop(1, 'rgba(225,6,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    /* opening light sweep (anamorphic streak crossing the frame) */
    const sw = clamp((t - 100) / 1600);
    if (sw > 0 && sw < 1) {
      const x = -W * 0.3 + W * 1.6 * eio(sw),
        L = W * 0.38,
        a = Math.sin(Math.PI * sw);
      g = c.createLinearGradient(x - L, 0, x + L, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, `rgba(255,235,230,${0.85 * a})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(x - L, cy - 1, L * 2, 2);
      g = c.createRadialGradient(x, cy, 0, x, cy, R * 0.9);
      g.addColorStop(0, `rgba(255,70,50,${0.22 * a})`);
      g.addColorStop(1, 'rgba(255,70,50,0)');
      c.fillStyle = g;
      c.fillRect(x - R, cy - R, R * 2, R * 2);
    }
    /* idle streak that grows with revs */
    {
      const L = W * (0.1 + 0.4 * energy) * intro;
      g = c.createLinearGradient(cx - L, 0, cx + L, 0);
      g.addColorStop(0, 'rgba(255,60,40,0)');
      g.addColorStop(0.5, `rgba(255,120,100,${0.16 + 0.3 * energy})`);
      g.addColorStop(1, 'rgba(255,60,40,0)');
      c.fillStyle = g;
      c.fillRect(cx - L, cy - 0.75, L * 2, 1.5);
    }

    /* ---------- tachometer ---------- */
    c.save();
    c.translate(cx + (Math.random() - 0.5) * shake, cy + (Math.random() - 0.5) * shake);
    c.scale(zoom, zoom);
    c.translate(-cx, -cy);

    // faint rails
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = 1;
    c.strokeStyle = `rgba(255,255,255,${0.07 * intro})`;
    c.beginPath();
    c.arc(cx, cy, R * 1.06, A0, A0 + SW);
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, R * 0.6, A0, A0 + SW);
    c.stroke();

    // sweep trail behind the needle
    const na = A0 + (clamp(nv, 0, 8.2) / 8) * SW;
    if (c.createConicGradient && na - A0 > 0.02) {
      const cg = c.createConicGradient(A0, cx, cy);
      cg.addColorStop(0, 'rgba(225,6,0,0)');
      cg.addColorStop(clamp((na - A0) / (Math.PI * 2), 0.002, 0.999), `rgba(255,50,36,${0.34 * intro})`);
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = cg;
      c.lineWidth = R * 0.2;
      c.beginPath();
      c.arc(cx, cy, R * 0.86, A0, na);
      c.stroke();
    }

    // ticks (0.1 steps), revealed in sequence, lit as the needle passes
    const N = 80;
    c.lineCap = 'round';
    for (let i = 0; i <= N; i++) {
      const vis = clamp(intro * (N + 14) - i);
      if (vis <= 0) continue;
      const v = i / 10,
        ang = A0 + (v / 8) * SW,
        co = Math.cos(ang),
        si = Math.sin(ang);
      const major = i % 10 === 0,
        mid = i % 5 === 0;
      const len = R * (major ? 0.115 : mid ? 0.075 : 0.042);
      const lit = v <= nv + 0.02,
        red = v >= 6.5;
      const x1 = cx + co * R,
        y1 = cy + si * R,
        x2 = cx + co * (R - len),
        y2 = cy + si * (R - len);
      if (lit) {
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = red ? `rgba(255,30,20,${0.22 * vis})` : `rgba(255,255,255,${0.12 * vis})`;
        c.lineWidth = major ? 7 : 5;
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = lit
        ? red
          ? `rgba(255,70,55,${vis})`
          : `rgba(255,255,255,${0.95 * vis})`
        : red
          ? `rgba(225,6,0,${0.38 * vis})`
          : `rgba(255,255,255,${0.17 * vis})`;
      c.lineWidth = major ? 2.4 : mid ? 1.6 : 1;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }

    // numerals
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `500 ${Math.max(10, R * 0.068)}px "DM Sans", system-ui, sans-serif`;
    for (let k = 0; k <= 8; k++) {
      const vis = clamp(intro * 22 - k * 1.4 - 6);
      if (vis <= 0) continue;
      const ang = A0 + (k / 8) * SW,
        lit = k <= nv + 0.05,
        red = k >= 7;
      c.fillStyle = lit ? (red ? `rgba(255,90,76,${vis})` : `rgba(255,255,255,${0.9 * vis})`) : `rgba(255,255,255,${0.22 * vis})`;
      c.fillText(String(k), cx + Math.cos(ang) * R * 0.76, cy + Math.sin(ang) * R * 0.76);
    }

    // needle: crisp core + red bloom
    const nc = Math.cos(na),
      ns = Math.sin(na);
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    c.strokeStyle = `rgba(255,40,28,${0.45 * intro})`;
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(cx + nc * R * 0.66, cy + ns * R * 0.66);
    c.lineTo(cx + nc * R * 1.04, cy + ns * R * 1.04);
    c.stroke();
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = `rgba(255,255,255,${intro})`;
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(cx + nc * R * 0.7, cy + ns * R * 0.7);
    c.lineTo(cx + nc * R * 1.04, cy + ns * R * 1.04);
    c.stroke();
    c.restore();

    /* ---------- the car: just a soft headlight glow ---------- */
    if (carX > -L && carX < W + L) {
      const Hc = L * 0.667,
        nose = carX + L * 0.5,
        a = intro * out;
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 1;
      for (const s2 of [-1, 1]) {
        const hx = nose - L * 0.115,
          hy = cy + s2 * Hc * 0.24;
        g = c.createRadialGradient(hx, hy, 0, hx, hy, L * 0.12);
        g.addColorStop(0, `rgba(240,247,255,${0.7 * a})`);
        g.addColorStop(1, 'rgba(150,180,255,0)');
        c.fillStyle = g;
        c.fillRect(hx - L * 0.12, hy - L * 0.12, L * 0.24, L * 0.24);
      }
      c.globalAlpha = out;
    }

    /* ---------- flash ---------- */
    if (tI >= 0) {
      const f = tI < 650 ? 0 : tI < 900 ? 0.95 * ei(clamp((tI - 650) / 250)) : tI < 1050 ? 0.95 : 0.95 * (1 - eio(clamp((tI - 1050) / 600)));
      if (f > 0.002) {
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = `rgba(255,246,238,${f})`;
        c.fillRect(0, 0, W, H);
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- main loop ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!t0) {
      t0 = last = now;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now - t0;
    const tI = ign < 0 ? -1 : now - ign;

    /* progress: never ahead of the real assets, never faster than the eased clock */
    if (ign < 0) {
      const tn = clamp((t - 350) / MIN_MS);
      const real = Math.min(1, done / total) * (isDomReady ? 1 : 0.9);
      const forced = t > MAX_WAIT ? 1 : 0;
      const target = Math.max(Math.min(tn, real), forced ? tn : 0);
      disp += (target - disp) * (1 - Math.exp(-dt * 7));
      if (target >= 1 && disp > 0.995) disp = 1;
      if (disp > 0.9995) disp = 1;
      for (const b of blips) if (lastP < b && disp >= b) nvel += 5.5; // rev blip
      lastP = disp;
      if (disp >= 1) {
        ign = now;
        nvel += 22; // slam
        ld.classList.add('is-lit');
        setStatus(STATUS.length - 1);
        elStatus.textContent = 'Ignition';
      }
    }

    /* needle spring */
    const flutter = Math.sin(t * 0.013) * 0.1 + Math.sin(t * 0.031) * 0.05;
    const target =
      ign < 0 ? 0.12 + disp * 6.2 + (disp > 0.01 ? flutter * (0.5 + disp) : 0) : 7.7 + flutter * 0.4;
    const k = ign < 0 ? 62 : 150,
      cd = ign < 0 ? 9 : 11;
    nvel += (k * (target - nv) - cd * nvel) * dt;
    nv = clamp(nv + nvel * dt, 0, 8.3);

    /* the car: drives from just off the left edge to just off the right edge as loading completes */
    const startX = L * 0.5, endX = W + L * 0.5; // 0% → sitting at the left edge, 100% → completely off the right edge
    carX = startX + disp * (endX - startX);
    elCar.style.transform = `translate3d(${carX.toFixed(1)}px,0,0)`;

    /* DOM readouts */
    const pct = Math.round(disp * 100);
    elCount.textContent = String(pct).padStart(3, '0');
    ld.style.setProperty('--p', clamp(carX / W).toFixed(4));
    if (ign < 0) {
      let si = 0;
      STATUS.forEach((s, i) => disp >= s[0] && (si = i));
      setStatus(si);
    }

    draw(t, tI);

    /* ignition timeline */
    if (tI >= 0) {
      if (tI > 780 && !ld.classList.contains('is-zoom')) ld.classList.add('is-zoom');
      if (tI > 1000 && !stageOpen) openDoors();
      if (tI > 1050 && !morph && !stageGone) startMorph(now);
      if (morph && !morph.done) stepMorph(now);
      if (tI > 1250 && root.classList.contains('is-loading')) root.classList.remove('is-loading');
      if (tI > 2800 && !stageGone) finish();
    }
  }

  /* The loader's ROVANTA flies into the hero and BECOMES the hero watermark:
     same font/size, so we only move + scale it onto the hero text's live position
     (it keeps tracking it while the hero's camera pull-back is still settling). */
  let morph = null;
  function startMorph(now) {
    if (!heroBrand) {
      elBrand.style.transition = 'opacity .6s';
      elBrand.style.opacity = 0;
      return;
    }
    morph = { t: now, b: elBrand.getBoundingClientRect(), done: false };
    ld.classList.add('is-morph');
  }
  function stepMorph(now) {
    const u = clamp((now - morph.t) / 1500),
      e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
      b = morph.b,
      g = heroBrand.getBoundingClientRect(),
      sc = 1 + (g.height / b.height - 1) * e,
      dx = (g.left + g.width / 2 - (b.left + b.width / 2)) * e,
      dy = (g.top + g.height / 2 - (b.top + b.height / 2)) * e;
    elBrand.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${sc.toFixed(4)})`;
    elBrand.style.opacity = (1 - 0.91 * e).toFixed(3); // white → the watermark's 9% tone
    if (u >= 1) {
      morph.done = true;
      root.classList.add('ld-brand-done'); // real hero text appears in the same spot…
      elBrand.style.visibility = 'hidden'; // …and the loader copy disappears
    }
  }

  function openDoors() {
    stageOpen = true;
    ld.classList.add('is-open');
    root.classList.add('ld-open');
    inertEls.forEach(e => (e.inert = false));
  }

  function finish() {
    stageGone = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', size);
    window.removeEventListener('keydown', onKey);
    root.classList.remove('is-loading', 'ld-live');
    ld.remove();
    setTimeout(() => root.classList.remove('ld-open'), 3200);
  }

  /* ---------- skip (button, Escape, or Enter/Space on the button) ---------- */
  function skip() {
    if (skipped || stageGone) return;
    skipped = true;
    ld.classList.add('is-skip');
    root.classList.add('ld-open');
    root.classList.remove('is-loading');
    root.classList.add('ld-brand-done');
    inertEls.forEach(e => (e.inert = false));
    setTimeout(() => {
      stageGone = true;
      cancelAnimationFrame(raf);
      root.classList.remove('ld-live');
      ld.remove();
      setTimeout(() => root.classList.remove('ld-open'), 3200);
    }, 520);
  }
  const onKey = e => e.key === 'Escape' && skip();
  elSkip.addEventListener('click', skip);
  window.addEventListener('keydown', onKey);

  // wait for a click: browsers only allow sound after one
  const gate = document.createElement('button');
  gate.type = 'button';
  gate.className = 'fx-start';
  gate.innerHTML =
    '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="track" cx="100" cy="100" r="88"/>' +
    '<g class="trail a"><circle cx="100" cy="100" r="88"/></g><g class="trail b"><circle cx="100" cy="100" r="76"/></g></svg>' +
    '<span>click to start</span>';
  const g = window.gsap;
  let spins = [];
  if (g) {
    spins = [['.a', 360, 2.6], ['.b', -360, 3.8]].map(([sel, rot, d]) =>
      g.to(gate.querySelector(sel), { rotation: rot, svgOrigin: '100 100', duration: d, ease: 'none', repeat: -1 }));
    g.from(gate.querySelectorAll('svg, span'), { opacity: 0, scale: 0.85, duration: 1, stagger: 0.15, ease: 'power3.out' });
    const rev = speed => spins.forEach(s => g.to(s, { timeScale: speed, duration: 0.8 }));
    gate.addEventListener('pointerenter', () => rev(3.5));
    gate.addEventListener('pointerleave', () => rev(1));
  }
  document.body.appendChild(gate);
  root.classList.add('rv-gate');
  window.rvGate = true;
  gate.addEventListener('click', () => {
    const go = () => {
      spins.forEach(s => s.kill());
      gate.remove();
    };
    gate.style.pointerEvents = 'none';
    root.classList.remove('rv-gate');
    if (g) {
      g.to(gate.querySelector('svg'), { scale: 4, opacity: 0, duration: 0.7, ease: 'power3.in' });
      g.to(gate, { opacity: 0, duration: 0.5, delay: 0.3, onComplete: go });
    } else go();
    raf = requestAnimationFrame(frame);
    // safety net: never leave the visitor stuck behind the intro
    setTimeout(() => {
      if (!stageGone) skip();
    }, 15000);
  });
})();
