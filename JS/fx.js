/* fx.js – engine sound (with on/off button) and a drifting cursor car.
   All sound is synthesised, so no audio files are needed. */
(function () {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- sound ---------- */
  let lastLevel = 0, ac, analyser, master, osc1, osc2, filter, screech;
  let on = true;
  try { on = localStorage.getItem('rv-sound') !== 'off'; } catch (e) {}

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'fx-sound';
  document.body.appendChild(btn);
  const running = () => ac && ac.state === 'running';
  const wave = document.createElement('canvas');
  wave.width = 144;
  wave.height = 48;
  btn.appendChild(wave);
  const w = wave.getContext('2d');
  const samples = new Uint8Array(1024);
  function label() {
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    btn.title = on ? 'Sound on' : 'Sound off';
  }
  // one hairline "string" that vibrates with the engine
  let amp = 0;
  function waves(now) {
    let level = 0;
    if (on && running()) {
      analyser.getByteTimeDomainData(samples);
      for (const v of samples) level = Math.max(level, Math.abs(v - 128) / 128);
    }
    amp += (Math.min(9, level * 90) - amp) * 0.15; // ease, so it never jitters
    w.clearRect(0, 0, 144, 48);
    w.beginPath();
    for (let x = 4; x <= 140; x += 2) {
      const pin = Math.sin((Math.PI * (x - 4)) / 136); // ends stay still
      const y = 24 + pin * pin * amp * 2 * Math.sin(x * 0.09 - now * 0.012);
      x > 4 ? w.lineTo(x, y) : w.moveTo(x, y);
    }
    w.setLineDash(on ? [] : [2, 8]);
    w.strokeStyle = on ? 'rgba(255,255,255,0.85)' : 'rgba(150,150,150,0.7)';
    w.lineWidth = 2;
    w.lineCap = 'round';
    w.stroke();
  }

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (ac || !AC) return;
    ac = new AC();
    ac.onstatechange = label;
    master = ac.createGain();
    master.gain.value = 0;
    analyser = ac.createAnalyser();
    analyser.fftSize = 1024;
    master.connect(analyser).connect(ac.destination);
    filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.connect(master);
    osc1 = ac.createOscillator();
    osc2 = ac.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.connect(filter);
    osc2.connect(filter);
    osc1.start();
    osc2.start();
    // tyre screech: looping noise through a band-pass filter
    const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1700;
    bp.Q.value = 6;
    screech = ac.createGain();
    screech.gain.value = 0;
    noise.connect(bp).connect(screech).connect(master);
    noise.start();
  }
  function wake() {
    if (!on) return;
    build();
    if (ac) ac.resume().then(label);
  }
  btn.addEventListener('click', () => {
    // first click on a blocked page starts the sound instead of muting it
    if (on && !running()) return wake();
    on = !on;
    try { localStorage.setItem('rv-sound', on ? 'on' : 'off'); } catch (e) {}
    if (on) wake();
    label();
  });
  const unlock = e => { if (!btn.contains(e.target)) wake(); };
  window.addEventListener('click', unlock);
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  wake(); // works straight away only if the browser allows autoplay
  label();

  function audio(rpm, level, slide) {
    if (!ac) return;
    const t = ac.currentTime;
    const hz = 45 + rpm * 120;
    osc1.frequency.setTargetAtTime(hz, t, 0.05);
    osc2.frequency.setTargetAtTime(hz * 0.502, t, 0.05);
    filter.frequency.setTargetAtTime(300 + rpm * 1800, t, 0.05);
    const next = on && !document.hidden ? level : 0;
    if (next !== lastLevel) {
      // quick to rise, slow to die away
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(next, t, next < lastLevel ? 0.6 : 0.08);
      lastLevel = next;
    }
    screech.gain.setTargetAtTime(slide * 0.5, t, 0.05);
  }
  document.addEventListener('visibilitychange', () => {
    if (ac) document.hidden ? ac.suspend() : on && ac.resume();
  });

  /* ---------- car ---------- */
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'fx-car';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const c = cv.getContext('2d');
  let W, H;
  function size() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = W * r;
    cv.height = H * r;
    c.setTransform(r, 0, 0, r, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  const car = { x: 100, y: window.innerHeight - 140, a: 0, vx: 0, vy: 0, drift: false, wheels: null };
  let target = null;
  const marks = [];
  const LEN = 110; // car length in pixels
  const photo = new Image();
  photo.src = 'images/hero-car-top.png'; // same photo as the hero and loader
  const aim = e => (target = { x: e.clientX, y: e.clientY });
  window.addEventListener('pointermove', aim);
  window.addEventListener('pointerdown', aim);

  function step(dt) {
    let diff = 0, want = 0;
    const speed = Math.hypot(car.vx, car.vy);
    if (target) {
      const dx = target.x - car.x, dy = target.y - car.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 50) {
        diff = Math.atan2(dy, dx) - car.a;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff)); // shortest turn
        want = Math.min(900, (dist - 50) * 3) * Math.max(0.35, Math.cos(diff));
      }
    }
    car.a += clamp(diff * 6, -5, 5) * Math.min(1, speed / 140 + (want ? 0.15 : 0)) * dt;
    const fx = Math.cos(car.a), fy = Math.sin(car.a);
    let fwd = car.vx * fx + car.vy * fy;
    let side = -car.vx * fy + car.vy * fx;
    fwd += clamp((want - fwd) * 3, -1500, 800) * dt;
    // losing grip: a sharp turn at speed starts a drift, which holds until the slide dies out
    if (speed > 260 && Math.abs(diff) > 0.7) car.drift = true;
    else if (Math.abs(side) < 45) car.drift = false;
    side *= Math.exp(-(car.drift ? 2.2 : 9) * dt);
    car.vx = fx * fwd - fy * side;
    car.vy = fy * fwd + fx * side;
    car.x += car.vx * dt;
    car.y += car.vy * dt;

    // tyre prints from the two rear wheels, stored in page coordinates
    const wheels = [-18, 18].map(o => [car.x - fx * LEN * 0.3 - fy * o, car.y - fy * LEN * 0.3 + fx * o + window.scrollY]);
    if (car.drift && car.wheels)
      wheels.forEach((w, i) => marks.push([...car.wheels[i], ...w, performance.now()]));
    car.wheels = wheels;
    return car.drift ? clamp(Math.abs(side) / 300, 0, 1) : 0;
  }

  function draw(now) {
    c.clearRect(0, 0, W, H);
    while (marks.length && (now - marks[0][4] > 6000 || marks.length > 1600)) marks.shift();
    c.lineWidth = 5;
    c.lineCap = 'butt';
    const sy = window.scrollY;
    for (const [x1, y1, x2, y2, t] of marks) {
      c.strokeStyle = `rgba(130,130,130,${0.55 * (1 - (now - t) / 6000)})`;
      c.beginPath();
      c.moveTo(x1, y1 - sy);
      c.lineTo(x2, y2 - sy);
      c.stroke();
    }
    if (photo.complete && photo.naturalWidth) {
      const h = LEN, wd = (LEN * photo.naturalWidth) / photo.naturalHeight;
      c.save();
      c.translate(car.x, car.y);
      c.rotate(car.a + Math.PI / 2); // the photo points nose-up
      c.drawImage(photo, -wd / 2, -h / 2, wd, h);
      c.restore();
    }
  }

  let last = performance.now(), lit = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    waves(now);
    const ld = document.getElementById('ld');
    if (ld && !ld.classList.contains('is-skip')) {
      // loading screen: revs climb with progress, then one big rev at ignition
      const p = parseFloat(ld.style.getPropertyValue('--p')) || 0;
      if (ld.classList.contains('is-lit')) lit = lit || now;
      const fade = lit ? clamp(1 - (now - lit - 700) / 1500, 0.2, 1) : 1;
      audio(lit ? 1 : 0.1 + p * 0.7, 0.12 * fade, 0);
      c.clearRect(0, 0, W, H);
      return;
    }
    if (calm) return audio(0, 0, 0);
    const slide = step(dt);
    draw(now);
    const rpm = clamp(Math.hypot(car.vx, car.vy) / 900, 0, 1);
    audio(rpm, rpm > 0.03 ? 0.02 + rpm * 0.065 : 0, slide);
  }
  requestAnimationFrame(frame);
})();
