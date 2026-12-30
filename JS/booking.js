/* =====================================================================
   booking.js  –  everything about bookings
   • Customer side: booking box + form on vehicle.html
   • Admin side:    approve / reject / delete a booking request
   ===================================================================== */


/* ---------- Customer: booking box on the vehicle page ---------- */

// HTML for the box: login prompt, staff notice, or the date form
function bookingBox(u, today) {
  if (!u) {
    return `<p>Log in to book this vehicle.</p>` +
      `<button class="btn" popovertarget="loginModal">Log in</button> ` +
      `<button class="btn g" popovertarget="signupModal">Sign up</button>`;
  }
  if (u.role !== 'customer') {
    return '<p class="mut">Staff accounts can’t book vehicles.</p>';
  }
  return `<form id="bf" class="g2">` +
    `<div><label for="b1">Pickup</label><input id="b1" type="date" min="${today}" value="${today}"></div>` +
    `<div><label for="b2">Return</label><input id="b2" type="date" min="${today}" value="${today}"></div>` +
    `<label class="drv f1" for="b3"><input id="b3" type="checkbox"> Add a professional driver <span class="mut">(+$${DRIVER_FEE} / day)</span></label>` +
    // ---- Trip: departure + destination (typed, or picked by clicking the real map) ----
    `<div class="f1 pair">` +
      `<div><label for="b4">Departure location *</label><input id="b4" required placeholder="e.g. Airport, hotel, home"></div>` +
      `<div><label for="b5">Destination *</label><input id="b5" required placeholder="e.g. Office, wedding hall"></div>` +
    `</div>` +
    `<div class="f1">` +
      `<div class="map-wrap" id="tmap"></div>` +
      `<p class="mut map-note">Click the map to set your departure (A), then your destination (B). Or type a place name and pick a suggestion. ` +
      `<button type="button" class="text-link" id="tclear">Clear pins</button></p>` +
    `</div>` +
    `<div id="tinfo" class="f1"></div>` +
    `<div id="bt" class="f1 mut"></div>` +
    `<div id="er" class="f1 bad"></div>` +
    `<button class="btn f1">Send booking request</button>` +
  `</form>`;
}

// Makes the form work (only exists for logged-in customers)
function initBookingForm(v, u) {
  if (!$('bf')) return;

  // Live "estimated total" under the date pickers
  // Price per day = car price (+ driver fee if the box is ticked)
  const perDay = () => v.price + ($('b3').checked ? DRIVER_FEE : 0);

  const tot = () => {
    const n = days($('b1').value, $('b2').value);
    $('bt').textContent = n > 0
      ? `${n} day(s) · estimated total $${n * perDay()}${$('b3').checked ? ' (driver included)' : ''}`
      : '';
  };
  $('b1').onchange = $('b2').onchange = $('b3').onchange = tot;
  tot();

  // Submit → store a "pending" booking and go to My bookings
  $('bf').onsubmit = e => {
    e.preventDefault();
    const a = $('b1').value, b = $('b2').value, n = days(a, b);
    if (!(n > 0)) return er('Return date must be on or after pickup.');

    const dep = $('b4').value.trim(), dest = $('b5').value.trim();
    if (!dep || !dest) return er('Departure location and destination are required for every booking.');

    B.push({
      id: uid(), uid: u.id, uname: u.name, email: u.email, phone: u.phone,
      lid: v.id, vname: v.name, from: a, to: b, st: 'pending',
      driver: $('b3').checked,          // true = customer wants a driver
      dep, dest,                        // departure + destination (text)
      total: n * perDay()
    });
    save();
    location.href = 'account.html?sent=1';
  };

  // The map is a bonus: if it fails, the form still works
  try { initTripMap(v); } catch (e) { console.error('Map error', e); }
}


/* ---------- Customer: the real map (OpenStreetMap via Leaflet) ---------- */
// Click the map: 1st click = departure (A), 2nd = destination (B), 3rd starts again.
// Place names come from OpenStreetMap's free Nominatim search; the road route from OSRM.

function initTripMap(v) {
  const el = $('tmap');
  if (!el) return;
  // NOTE: core.js already uses the name L for the vehicle list, so Leaflet is read from window.L
  const LF = window.L;
  if (!LF || !LF.tileLayer) {                // Leaflet failed to load (offline?)
    el.innerHTML = '<p class="mut" style="padding:16px">The map could not load. You can still type your departure and destination above.</p>';
    return;
  }

  const map = LF.map(el, { scrollWheelZoom: false }).setView([20, 0], 2);
  // Map pictures: the standard OpenStreetMap tiles.
  // They only work when the site is opened from a web address (for example VS Code Live Server,
  // http://127.0.0.1:5500), not by double-clicking the HTML file.
  LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    referrerPolicy: 'strict-origin-when-cross-origin',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  // Start near the visitor if they allow it
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => map.setView([pos.coords.latitude, pos.coords.longitude], 12),
      () => {}, { timeout: 5000 }
    );
  }

  const pinIcon = f => LF.icon({
    iconUrl: 'images/icons/' + f + '.png',
    iconSize: [34, 44], iconAnchor: [17, 44]      // tip of the pin = the spot
  });
  const icons = { a: pinIcon('pin-a'), b: pinIcon('pin-b') };
  const box = { a: $('b4'), b: $('b5') };          // the two text boxes
  const spot = { a: null, b: null };               // {lat, lng} of each pin
  const mark = { a: null, b: null };               // Leaflet markers
  const auto = { a: true, b: true };               // true while the box holds a map-made name
  let line = null, token = 0;

  // Remember the trip while browsing (so opening a suggested car keeps your A and B)
  const saveTrip = () => {
    try {
      sessionStorage.setItem('rv4trip', JSON.stringify({
        a: spot.a && { ll: spot.a, text: box.a.value },
        b: spot.b && { ll: spot.b, text: box.b.value }
      }));
    } catch (e) {}
  };

  // lat/lng -> readable place name
  async function nameOf(ll) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${ll.lat}&lon=${ll.lng}`);
      const j = await r.json();
      if (j && j.display_name) return j.display_name.split(',').slice(0, 3).join(',').trim();
    } catch (e) {}
    return `${ll.lat.toFixed(4)}, ${ll.lng.toFixed(4)}`;
  }

  // place name -> lat/lng
  async function find(q) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`);
      const j = await r.json();
      if (j && j[0]) return { lat: +j[0].lat, lng: +j[0].lon };
    } catch (e) {}
    return null;
  }

  // ---- Trip facts: distance, time for THIS car, weather, and car suggestions ----
  let route = null, itok = 0;

  const km2 = (p, q) => {                       // straight-line distance (fallback only)
    const r = Math.PI / 180, dLa = (q.lat - p.lat) * r, dLo = (q.lng - p.lng) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin(dLo / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const fmtTime = sec => {
    const m = Math.max(1, Math.round(sec / 60)), h = Math.floor(m / 60);
    return h ? `${h} h ${m % 60} min` : `${m} min`;
  };

  // Draw the road route and read its distance / duration from OSRM
  async function drawLine() {
    const my = ++token;
    if (line) { map.removeLayer(line); line = null; }
    route = null;
    if (!(spot.a && spot.b)) { refreshInfo(); return; }
    $('tinfo').innerHTML = '<p class="mut">Calculating route…</p>';

    let pts = [[spot.a.lat, spot.a.lng], [spot.b.lat, spot.b.lng]], r = null;
    try {
      const u = `https://router.project-osrm.org/route/v1/driving/${spot.a.lng},${spot.a.lat};${spot.b.lng},${spot.b.lat}?overview=full&geometries=geojson&steps=true`;
      const j = await (await fetch(u)).json();
      const rt = j.routes && j.routes[0];
      if (rt) {
        pts = rt.geometry.coordinates.map(c => [c[1], c[0]]);
        let tot = 0, mw = 0;                     // share of the route that is motorway
        (rt.legs || []).forEach(l => (l.steps || []).forEach(st => {
          tot += st.distance;
          if ((st.intersections || []).some(i => (i.classes || []).includes('motorway'))) mw += st.distance;
        }));
        r = { km: rt.distance / 1000, sec: rt.duration, road: true, mway: tot ? mw / tot : 0 };
      }
    } catch (e) {}
    if (my !== token) return;                    // pins changed meanwhile

    if (!r) {                                    // routing service down: rough estimate
      const km = km2(spot.a, spot.b) * 1.3;
      r = { km, sec: km / 55 * 3600, road: false, mway: 0 };
    }
    route = r;
    line = LF.polyline(pts, { color: '#e10600', weight: 5, opacity: 0.9 }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [40, 40] });
    refreshInfo();
  }

  // --- Weather (Open-Meteo, free, no key): forecast for the pickup date, else right now ---
  const WX = c => c === 0 ? ['Clear sky', 0] : c <= 3 ? ['Partly cloudy', 0]
    : (c === 45 || c === 48) ? ['Fog', 3]
    : (c >= 51 && c <= 57) ? ['Drizzle', 1]
    : c === 61 ? ['Light rain', 1] : (c === 63 || c === 65) ? ['Rain', 2]
    : (c === 66 || c === 67) ? ['Freezing rain', 3]
    : (c >= 71 && c <= 77) ? ['Snow', 3]
    : c === 80 ? ['Light showers', 1] : (c === 81 || c === 82) ? ['Heavy showers', 2]
    : (c === 85 || c === 86) ? ['Snow showers', 3]
    : c >= 95 ? ['Thunderstorm', 2] : ['Cloudy', 0];

  async function weatherAt(ll, date) {
    const base = `https://api.open-meteo.com/v1/forecast?latitude=${ll.lat.toFixed(3)}&longitude=${ll.lng.toFixed(3)}&timezone=auto&wind_speed_unit=kmh`;
    try {
      const d = (await (await fetch(`${base}&daily=weather_code,temperature_2m_max,precipitation_sum,wind_speed_10m_max&start_date=${date}&end_date=${date}`)).json()).daily;
      if (d && d.weather_code && d.weather_code[0] != null)
        return { code: d.weather_code[0], temp: d.temperature_2m_max[0], wind: d.wind_speed_10m_max[0], day: true };
    } catch (e) {}
    try {                                        // date too far ahead: use current weather
      const c = (await (await fetch(`${base}&current=weather_code,temperature_2m,wind_speed_10m`)).json()).current;
      if (c) return { code: c.weather_code, temp: c.temperature_2m, wind: c.wind_speed_10m, day: false };
    } catch (e) {}
    return null;
  }

  // --- How each kind of car copes with this trip ---
  // speed = rough time factor vs. a luxury sedan (below 1 = a little quicker)
  const SPEED = { 'Luxury sedan': 1, 'Grand tourer': 0.96, 'Sports coupe': 0.93, 'SUV': 1.05, 'Compact sedan': 1.08, 'Van': 1.12 };

  function timeFor(car) {
    const bad = route.wx ? route.wx.sev : 0;
    const wxF = bad >= 3 ? 1.3 : bad === 2 ? 1.15 : bad === 1 ? 1.07 : 1;   // slower in bad weather
    return route.sec * SPEED[category(car.type)] * wxF;
  }

  function fit(car) {
    const c = route.ctx, t = category(car.type), why = [];
    let sc = 50;
    const add = (n, text) => { sc += n; if (text) why.push(text); };

    if (t === 'Luxury sedan') {
      if (c.long) add(16, 'quiet and comfortable for a long drive');
      else add(6, 'smooth ride for city and business trips');
      if (c.wet) add(4);
    } else if (t === 'Grand tourer') {
      if (c.long) add(20, 'built for long, fast cruising');
      if (c.short) add(-8, 'more car than a short city hop needs');
      if (c.sev >= 2) add(-8, 'less ideal in heavy rain');
      if (c.sev >= 3) add(-14, 'risky on slippery roads');
    } else if (t === 'Sports coupe') {
      if (c.short) add(4, 'fun for a short trip');
      if (c.long) add(-8, 'only 2 seats and little luggage space');
      if (c.sev === 1) add(-10, 'rain reduces grip');
      if (c.sev >= 2) add(-18, 'not suited to heavy rain');
      if (c.sev >= 3) add(-30, 'unsafe on snow, ice or fog');
      if (c.windy) add(-5, 'strong wind');
    } else if (t === 'SUV') {
      if (c.sev >= 1) add(15, 'higher and grippier in rain');
      if (c.sev >= 3) add(10, 'best choice for snow, ice or fog');
      if (c.long) add(8, 'comfortable for long trips with luggage');
      if (c.windy) add(2);
      if (c.cold) add(4, 'confident in cold weather');
    } else if (t === 'Compact sedan') {
      if (c.short) add(18, 'easy to park and very economical');
      if (c.city) add(6, 'handy in busy streets');
      if (c.long) add(-5, 'less relaxing over a long distance');
      if (c.sev >= 3) add(-8);
    } else if (t === 'Van') {
      if (car.seats >= 6) add(6, `seats ${car.seats}, great for groups`);
      if (c.city) add(-8, 'bulky in busy streets');
      if (c.long) add(5, 'room for everyone and luggage');
    }
    // Extra details (only when the admin filled them in)
    if (/AWD|4WD/.test(car.drive)) {
      if (c.sev >= 1) add(8, 'all-wheel drive helps on wet or slippery roads');
      if (c.sev >= 3) add(6);
    }
    if (car.bags && c.long) { if (car.bags >= 4) add(5, `room for ${car.bags} bags`); else if (car.bags <= 1) add(-4, 'small luggage space for a long trip'); }
    if (car.fuel === 'Electric' && c.long && route.km > 300) add(-4, 'may need a charging stop');
    sc -= car.price / 1000;                      // tiny tie-breaker: cheaper wins
    const label = sc >= 68 ? ['Great fit', 'ok'] : sc >= 54 ? ['Good fit', 'ok'] : ['Not ideal', 'no'];
    return { sc, label, why: why.slice(0, 2).join(' · ') };
  }

  // --- Draw the info panel ---
  async function refreshInfo() {
    const my = ++itok, box2 = $('tinfo');
    if (!route) { box2.innerHTML = ''; return; }

    const date = $('b1').value;
    const [wa, wb] = await Promise.all([weatherAt(spot.a, date), weatherAt(spot.b, date)]);
    if (my !== itok || !route) return;

    const ws = [wa, wb].filter(Boolean);
    const worst = ws.reduce((m, w) => WX(w.code)[1] > (m ? WX(m.code)[1] : -1) ? w : m, null);
    const sev = worst ? WX(worst.code)[1] : 0;
    const avg = route.km / (route.sec / 3600);
    const share = route.mway;
    route.wx = ws.length ? { sev } : null;
    route.ctx = {
      sev, wet: sev >= 1,
      windy: ws.some(w => w.wind >= 45),
      cold: ws.some(w => w.temp <= 3),
      long: route.km >= 150,
      short: route.km < 40,
      city: avg < 40 && route.km < 80
    };
    const roadKind = !route.road ? 'Not measured (estimate)'
      : share >= 0.5 ? 'Mostly motorway / highway'
      : avg < 40 ? 'Mostly city streets'
      : 'Mixed roads';

    const wRow = (name, w) => w
      ? `<li><b>${name}:</b> ${esc(WX(w.code)[0])}, ${Math.round(w.temp)}°C, wind ${Math.round(w.wind)} km/h</li>`
      : `<li><b>${name}:</b> <span class="mut">weather unavailable</span></li>`;

    const mine = fit(v), mt = timeFor(v);
    const others = live().filter(x => x.id !== v.id)
      .map(x => ({ x, f: fit(x) })).sort((p, q) => q.f.sc - p.f.sc).slice(0, 3);

    box2.innerHTML =
      `<div class="tinfo">` +
        `<h3>Your trip</h3>` +
        `<div class="tstats">` +
          `<div><small>Distance</small><b>${route.km.toFixed(1)} km</b></div>` +
          `<div><small>Time in ${esc(v.name)}</small><b>${fmtTime(mt)}</b></div>` +
          `<div><small>Road</small><b>${roadKind}</b></div>` +
        `</div>` +
        `<ul class="twx">` +
          wRow('Departure', wa) + wRow('Destination', wb) +
        `</ul>` +
        `<p class="mut tnote">${worst && !worst.day ? 'Weather is the current weather (pickup date is too far ahead for a forecast). ' : ''}` +
          `Times are estimates without live traffic${route.road ? '' : ' (routing service unavailable, so distance is approximate)'}.</p>` +
        `<p class="tfit ${mine.label[1]}"><b>${esc(v.name)}: ${mine.label[0]}</b>` +
          `${mine.why ? ' — ' + esc(mine.why) : ''}</p>` +
        (others.length
          ? `<h4>Suggested for this trip</h4><div class="tsug">` +
            others.map(o =>
              `<a class="tcar" href="vehicle.html?id=${o.x.id}">` +
                `<div class="timg">${car(o.x)}</div>` +
                `<div class="ttxt">` +
                  `<b>${esc(o.x.name)}</b>` +
                  `<span class="mut">${esc(o.x.type)} · ${o.x.seats} seats · $${o.x.price}/day</span>` +
                  `<span>${fmtTime(route.sec * SPEED[category(o.x.type)] * (sev >= 3 ? 1.3 : sev === 2 ? 1.15 : sev === 1 ? 1.07 : 1))}</span>` +
                  `<em class="${o.f.label[1]}">${o.f.label[0]}${o.f.why ? ' — ' + esc(o.f.why) : ''}</em>` +
                `</div>` +
              `</a>`).join('') + `</div>`
          : '') +
      `</div>`;
  }

  // Put a pin down; fill the text box unless the person typed their own text
  async function place(k, ll, fillText = true) {
    spot[k] = ll;
    if (mark[k]) mark[k].setLatLng(ll);
    else mark[k] = LF.marker(ll, { icon: icons[k], keyboard: false }).addTo(map);
    if (fillText && (auto[k] || !box[k].value.trim())) {
      auto[k] = true;
      box[k].value = await nameOf(ll);
    }
    saveTrip();
    drawLine();
  }

  map.on('click', e => {
    if (spot.a && spot.b) clear();
    place(spot.a ? 'b' : 'a', e.latlng);
  });

  // ---- Suggestions while typing (Photon: free, made for search-as-you-type, OpenStreetMap data) ----
  const list = {}, hits = {}, cur = {}, seq = { a: 0, b: 0 }, timer = {};

  function label(pr) {
    const street = [pr.housenumber, pr.street].filter(Boolean).join(' ');
    const parts = [pr.name, street, pr.district, pr.city || pr.county, pr.state, pr.country].filter(Boolean);
    return parts.filter((x, i) => parts.indexOf(x) === i).join(', ');
  }

  function closeList(k) { list[k].hidden = true; hits[k] = []; cur[k] = -1; }

  function choose(k, i) {
    const h = hits[k][i];
    if (!h) return;
    auto[k] = false;                       // the text is ours now, keep it
    box[k].value = h.text;
    closeList(k);
    place(k, h.ll, false);
    if (!(spot.a && spot.b)) map.setView(h.ll, 15);
  }

  function show(k) {
    list[k].innerHTML = hits[k].map((h, i) =>
      `<li role="option" data-i="${i}" class="${i === cur[k] ? 'on' : ''}">${esc(h.text)}</li>`).join('');
    list[k].hidden = !hits[k].length;
  }

  async function suggest(k) {
    const q = box[k].value.trim(), my = ++seq[k];
    if (q.length < 3) return closeList(k);
    try {
      const c = map.getCenter();               // prefer places near the map view
      const u = `https://photon.komoot.io/api/?limit=6&q=${encodeURIComponent(q)}&lat=${c.lat}&lon=${c.lng}`;
      const j = await (await fetch(u)).json();
      if (my !== seq[k]) return;               // a newer search replaced this one
      hits[k] = (j.features || []).map(f => ({
        text: label(f.properties || {}),
        ll: { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }
      })).filter(h => h.text);
      cur[k] = -1;
      show(k);
    } catch (e) { closeList(k); }
  }

  ['a', 'b'].forEach(k => {
    list[k] = document.createElement('ul');
    list[k].className = 'sug';
    list[k].hidden = true;
    box[k].parentNode.appendChild(list[k]);
    box[k].setAttribute('autocomplete', 'off');
    hits[k] = []; cur[k] = -1;

    box[k].addEventListener('input', () => {
      auto[k] = false;
      clearTimeout(timer[k]);
      timer[k] = setTimeout(() => suggest(k), 350);   // wait until they pause typing
    });

    box[k].addEventListener('keydown', async e => {
      const n = hits[k].length;
      if (e.key === 'ArrowDown' && n) { e.preventDefault(); cur[k] = (cur[k] + 1) % n; show(k); return; }
      if (e.key === 'ArrowUp' && n)   { e.preventDefault(); cur[k] = (cur[k] - 1 + n) % n; show(k); return; }
      if (e.key === 'Escape') { closeList(k); return; }
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (cur[k] >= 0) return choose(k, cur[k]);       // a highlighted suggestion
      const q = box[k].value.trim();
      if (!q) return;
      clearTimeout(timer[k]); closeList(k);
      const ll = await find(q);                        // otherwise search what was typed
      if (!ll) return toast('Could not find that place');
      place(k, ll, false);
      if (!(spot.a && spot.b)) map.setView(ll, 14);
    });

    // mousedown (not click) so it fires before the box loses focus
    list[k].addEventListener('mousedown', e => {
      const li = e.target.closest('li');
      if (li) { e.preventDefault(); choose(k, +li.dataset.i); }
    });
    box[k].addEventListener('blur', () => setTimeout(() => closeList(k), 150));
  });

  function clear() {
    ++token;
    ['a', 'b'].forEach(k => {
      if (mark[k]) { map.removeLayer(mark[k]); mark[k] = null; }
      spot[k] = null;
      if (auto[k]) box[k].value = '';
      auto[k] = true;
    });
    if (line) { map.removeLayer(line); line = null; }
    route = null;
    saveTrip();
    refreshInfo();
  }
  $('tclear').onclick = clear;

  // Restore the trip from the previous vehicle page (same browser tab)
  try {
    const t = JSON.parse(sessionStorage.getItem('rv4trip') || 'null');
    if (t) ['a', 'b'].forEach(k => {
      if (!t[k]) return;
      auto[k] = false;
      box[k].value = t[k].text;
      place(k, t[k].ll, false);
    });
  } catch (e) {}

  $('b1').addEventListener('change', () => { if (route) refreshInfo(); });

  // The map sits inside a form that may still be laying out
  setTimeout(() => map.invalidateSize(), 200);
}


/* ---------- Admin: handle booking requests ---------- */

// Default wording for each decision (the admin can rewrite it before sending)
const defText = (b, act) => ({
  approved: `Hi ${b.uname}, good news! Your ROVANTA booking for ${b.vname} (${b.from} to ${b.to}${b.driver ? ', with driver' : ''}${b.dep && b.dest ? `, ${b.dep} to ${b.dest}` : ''}, total $${b.total}) is approved. We’ll be in touch with pickup details.`,
  rejected: `Hi ${b.uname}, sorry — we couldn’t confirm your ROVANTA booking for ${b.vname} (${b.from} to ${b.to}). Please reply here or contact us for alternatives.`,
  cancelled: `Hi ${b.uname}, we’re sorry — your ROVANTA booking for ${b.vname} (${b.from} to ${b.to}) has been cancelled. Reason: `,
  completed: `Hi ${b.uname}, thank you for riding with ROVANTA! Your booking for ${b.vname} is complete. We’d love to hear how it went — please leave a quick rating and comment.`
})[act];

// bk = open the "write your message" box for approve / reject / cancel / complete
function bk(id, s) {
  DC = { id, act: s };
  T = 'bookings';
  render();
  scrollTo({ top: 0, behavior: 'smooth' });
}

// decide = admin pressed "Send" in that box: change the status and message the customer
function decide(e) {
  e.preventDefault();
  const b = B.find(x => x.id === DC.id), act = DC.act, text = $('dm').value.trim();
  if (!text) return er('Please write a message for the customer.');
  const fields = $('df').value.split(',').map(x => x.trim()).filter(Boolean);
  b.st = act;
  say({ bid: b.id, uid: b.uid, from: 'admin', status: act, text, fields,
        kind: fields.length ? 'info' : act === 'completed' ? 'feedback' : 'decision' });
  DC = null;
  save();
  render();
  toast('Done — customer notified');
}

// db = delete a booking and its messages
const db = id => { B = B.filter(x => x.id !== id); M = M.filter(x => x.bid !== id); save(); render(); };
