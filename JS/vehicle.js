/* =====================================================================
   vehicle.js  –  vehicle.html (single vehicle details page)
   The booking box / form itself lives in booking.js.
   ===================================================================== */

/* ---------- Specifications + rental terms (shown under the car photo) ---------- */

// Body type when the vehicle has none of its own
const BODY_BY_TYPE = {
  'Luxury sedan': 'Sedan', 'Grand tourer': 'Coupe', 'Sports coupe': 'Coupe',
  'SUV': 'SUV', 'Compact sedan': 'Sedan', 'Van': 'Van'
};

// Rental terms – the same for every car. Edit the text here.
const RENTAL_TERMS = [
  ['Included mileage', '250 km / day'],
  ['Extra mileage', 'Confirmed before booking'],
  ['Security deposit', 'No deposit'],
  ['Pickup / Drop-off', 'Arranged when you book'],
  ['Minimum driver age', '21 years old'],
  ['Insurance', 'Full insurance included']
];

// One table of label / value rows
const specTable = (title, rows) => {
  const r = rows.filter(x => x[1]);
  return r.length
    ? `<section class="spec"><h2>${title}</h2>` +
      r.map(x => `<div class="srow"><span>${esc(x[0])}</span><b>${x[1].html || esc(x[1])}</b></div>`).join('') +
      `</section>`
    : '';
};

// Both tables for one vehicle
function vehicleDetails(v) {
  const brand = v.brand;
  const logo = brand && BRANDS[brand]
    ? `<img class="blogo" src="images/brands/${encodeURI(BRANDS[brand])}" alt="" onerror="this.remove()">` : '';
  return specTable('Vehicle specifications', [
    ['Brand', brand ? { html: `${logo}${esc(brand)}` } : ''],
    ['Body type', v.body || BODY_BY_TYPE[category(v.type)]],
    ['Transmission', v.trans || 'Automatic'],
    ['Generation', v.gen],
    ['Seats', `${v.seats} seats`],
    ['Power', v.hp ? `${v.hp} hp` : ''],
    ['Top speed', v.top ? `${v.top} km/h` : ''],
    ['Drive', v.drive],
    ['Fuel', v.fuel],
    ['Luggage', v.bags ? `${v.bags} bag${v.bags > 1 ? 's' : ''}` : '']
  ]) + specTable('Rental terms', RENTAL_TERMS);
}

/* ---------- 3D models ----------
   Put the .glb files in the /models folder. Add a line here for every car that has one
   (car name -> file name). A car can also have its own  model: "models/x.glb"  in core.js. */
const MODELS = {
  'Porsche 911 Carrera': 'porsche-911-carrera.glb',
  'BMW 7 Series 740i': 'bmw-7-series.glb',
  'Bentley Continental GT V8': 'bentley-continental-gt.glb',
  'Bentley Flying Spur V8': 'bentley-flying-spur.glb',
  'Toyota Fortuner 2.8 Diesel': 'toyota-fortuner.glb',
  'Toyota Corolla 2.0': 'toyota-corolla.glb',
  'Rolls-Royce Ghost': 'rolls-royce-ghost.glb',
  'Rolls-Royce Cullinan': 'rolls-royce-cullinan.glb',
  'Audi A6 55 TFSI': 'audi-a6.glb',
  'Audi R8 V10': 'audi-r8.glb',
  'Audi RS 6 Avant': 'audi-rs6-avant.glb',
  'Lamborghini Urus': 'lamborghini-urus.glb',
  'Lamborghini Aventador SVJ': 'lamborghini-aventador.glb',
  'Ferrari Roma': 'ferrari-roma.glb',
  'Ferrari F8 Tributo': 'ferrari-f8.glb',
  'McLaren 720S': 'mclaren-720s.glb',
  'Mercedes-AMG G 63': 'mercedes-g63.glb',
  'Lamborghini Huracán EVO' : 'Lamborghini-Huracán-EVO.glb',
  'Dodge Challenger SRT Hellcat' : 'dodge_challenger_srt_hellcat_redeye_widebody.glb',
  'Audi Q7 55 TFSI' : 'audi_q7.glb',
  'BMW i8' : '2019_bmw_i8_roadster.glb',
  'BMW M5' : 'bmw-7-series.glb',
  'Abarth 695 Biposto' : '2013_abarth_695_assetto_corse_evoluzione.glb',
  'Alfa Romeo Giulia Quadrifoglio' : 'alfa_romeo_giulia_quadrifoglio.glb',
  'Alfa Romeo 4C' : '2020_alfa_romeo_4c_spider_33_stradale_tributo.glb',
  'Bugatti Chiron' : '2017_bugatti_chiron.glb',
  'Bugatti Veyron 16.4' : '2009_bugatti_veyron_16.4.glb',
  'Bugatti Divo' : '2019_bugatti_divo.glb',
  'Cadillac Escalade' : '2015_cadillac_escalade_esv.glb',
  'Chevrolet Corvette Stingray' : 'chevrolet_corvette_c7_stingray_z51.glb',
  'Chevrolet Camaro ZL1' : '2018_hennessey_the_exorcist_camaro_zl1.glb',
  'Chevrolet Tahoe' : '2021_chevrolet_tahoe_rst-police.glb',
  'Dodge Challenger SRT Hellcat' : 'dodge_challenger_srt_hellcat_redeye_widebody.glb',
  'Dodge Charger SRT Hellcat' : 'dodge_charger_srt_hellcat__high_quality.glb',
  'Dodge Durango SRT Hellcat' : 'dodge_durango_srt_392.glb',
  'Ford Mustang GT' : '2015_ford_mustang_gt.glb',
  'Ford Mustang Shelby GT500' : '2020_ford_mustang_shelby_gt500.glb',
  'Ford F-150 Raptor' : 'ford_f150_raptor.glb',
  'Jaguar F-Type R' : '2021_jaguar_f-type_r_convertible.glb',
  'Jaguar F-Pace SVR' : 'jaguar_f-pace_svr.glb',
  'Maserati Ghibli Trofeo' : '2018 Maserati GranCabrio Sport.glb',
  'Maserati MC20' : '2023_maserati_mc20_cielo.glb',
  'Maserati Levante GTS' : '2017_maserati_levante.glb',
  'Tesla Model S Plaid' : '2023_tesla_model_s_plaid (1).glb',
  'Tesla Model X Plaid' : 'tesla_model_3.glb',
  'Tesla Model 3 Performance' : '2023_tesla_model_3_performance.glb',
  'Toyota Land Cruiser 300' : '2024_toyota_land_cruiser_lc300_vxr_409_tt.glb',
  'Range Rover Sport P400' : '2023_range_rover_sport-p400.glb'
  
};
const modelFor = v => v.model || (MODELS[v.name] ? 'models/' + MODELS[v.name] : '');

let mvLoaded = false;
function openViewer(v) {
  if (!mvLoaded) {
    mvLoaded = true;
    const s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
    document.head.appendChild(s);
  }
  const box = document.createElement('div');
  box.className = 'v3d';
  box.innerHTML =
    `<div class="v3d-card" role="dialog" aria-modal="true" aria-label="3D view of ${esc(v.name)}">` +
      `<div class="v3d-top"><b>${esc(v.name)}</b>` +
        `<div class="v3d-tabs" role="group" aria-label="View"><button type="button" class="on" data-v="out">Exterior</button><button type="button" data-v="in" disabled>Interior</button></div>` +
        `<span class="mut" id="v3dHint">Drag to rotate · scroll or pinch to zoom</span>` +
        `<button type="button" class="v3d-x" aria-label="Close 3D view">×</button></div>` +
      `<div class="v3d-stage">` +
        `<model-viewer src="${esc(encodeURI(modelFor(v)))}" alt="3D model of ${esc(v.name)}" camera-controls auto-rotate ` +
          `auto-rotate-delay="1500" shadow-intensity="1" exposure="1" environment-image="neutral" touch-action="pan-y" ` +
          `interaction-prompt="none"></model-viewer>` +
        // minimal loader: shown until the model has finished loading
        `<div class="v3d-load" role="status"><i></i><span id="v3dPct">Loading 3D model</span></div>` +
        `<p class="v3d-err" hidden>Sorry, the 3D model could not be loaded.</p>` +
      `</div>` +
    `</div>`;
  const close = () => { box.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') close(); };
  box.onclick = e => { if (e.target === box) close(); };
  box.querySelector('.v3d-x').onclick = close;

  const mv = box.querySelector('model-viewer'), load = box.querySelector('.v3d-load');
  const tabs = box.querySelectorAll('.v3d-tabs button');

  mv.addEventListener('progress', e => {
    const p = Math.round((e.detail.totalProgress || 0) * 100);
    if (p > 0 && p < 100) box.querySelector('#v3dPct').textContent = `Loading 3D model · ${p}%`;
  });
  mv.addEventListener('load', () => { load.hidden = true; tabs[1].disabled = false; });
  mv.addEventListener('error', () => {
    load.hidden = true;
    mv.hidden = true;
    box.querySelector('.v3d-err').hidden = false;
  });

  // Exterior = orbit around the car. Interior = put the camera inside the cabin and look around.
  // (The cabin spot is worked out from the model's size, so no per-car setup is needed.)
  const setView = k => {
    tabs.forEach(b => b.classList.toggle('on', b.dataset.v === k));
    if (k === 'in') {
      const c = mv.getBoundingBoxCenter(), d = mv.getDimensions();
      mv.autoRotate = false;
      mv.minCameraOrbit = 'auto auto 0.01m';
      mv.maxCameraOrbit = 'auto auto 0.3m';
      mv.fieldOfView = '85deg';
      mv.cameraTarget = `${c.x}m ${c.y + d.y * 0.12}m ${c.z}m`;
      mv.cameraOrbit = '180deg 82deg 0.05m';
    } else {
      mv.minCameraOrbit = mv.maxCameraOrbit = 'auto auto auto';
      mv.fieldOfView = 'auto';
      mv.cameraTarget = 'auto auto auto';
      mv.cameraOrbit = 'auto auto auto';
      mv.autoRotate = true;
    }
    box.querySelector('#v3dHint').textContent = k === 'in' ? 'Drag to look around the cabin' : 'Drag to rotate · scroll or pinch to zoom';
  };
  tabs.forEach(b => b.onclick = () => !b.disabled && setView(b.dataset.v));
  document.addEventListener('keydown', esc_);
  document.body.style.overflow = 'hidden';
  document.body.appendChild(box);
}

/* ---------- Photo gallery (main photo + extra photos from the "imgs" list) ---------- */

const galleryPhotos = v => [v.img, ...(v.imgs || [])].filter((x, i, a) => x && a.indexOf(x) === i);

// HTML: just the one photo if there is only one, otherwise photo + arrows + thumbnails
function gallery(v) {
  const p = galleryPhotos(v);
  if (p.length < 2) return `<div class="vpic big">${car(v)}</div>`;
  return `<div class="vpic big gmain">` +
      `<img id="gimg" src="${esc(p[0])}" alt="${esc(v.name)}" onerror="this.onerror=null;this.src='${NO_PHOTO}'">` +
      `<button type="button" class="gnav prev" aria-label="Previous photo">‹</button>` +
      `<button type="button" class="gnav next" aria-label="Next photo">›</button>` +
      `<span class="gcount" id="gcount">1 / ${p.length}</span>` +
    `</div>` +
    `<div class="gthumbs">` +
      p.map((x, i) => `<button type="button" class="gth${i ? '' : ' on'}" data-i="${i}" aria-label="Photo ${i + 1}">` +
        `<img src="${esc(x)}" alt="" onerror="this.onerror=null;this.src='${NO_PHOTO}'"></button>`).join('') +
    `</div>`;
}

// Make arrows and thumbnails work
function initGallery(v) {
  const p = galleryPhotos(v), img = $('gimg');
  if (!img) return;
  let i = 0;
  const show = n => {
    i = (n + p.length) % p.length;
    img.src = p[i];
    $('gcount').textContent = `${i + 1} / ${p.length}`;
    document.querySelectorAll('.gth').forEach((b, k) => b.classList.toggle('on', k === i));
  };
  document.querySelector('.gnav.prev').onclick = () => show(i - 1);
  document.querySelector('.gnav.next').onclick = () => show(i + 1);
  document.querySelectorAll('.gth').forEach(b => b.onclick = () => show(+b.dataset.i));
}

PAGES.vehicle = function () {
  const id = +new URLSearchParams(location.search).get('id');
  const v = live().find(l => l.id === id);
  const u = me();

  // Vehicle not found
  if (!v) {
    $('view').innerHTML =
      '<div class="container pad"><h1>We couldn’t find this vehicle</h1>' +
      '<p class="mut">It may have been removed.</p>' +
      '<a class="btn" href="listings.html">See the fleet</a></div>';
    return;
  }

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  // Main page content
  $('view').innerHTML =
    `<div class="container pad vd">` +
      `<div>` +
        gallery(v) +
        (modelFor(v) ? `<button type="button" class="btn v3d-btn" id="view3d">View in 3D <span aria-hidden="true">⟳</span></button>` : '') +
        vehicleDetails(v) +
      `</div>` +
      `<div>` +
        `<div class="crumbs"><a href="index.html">Home</a> / <a href="listings.html">Fleet</a> / ${esc(v.name)}</div>` +
        `<span class="vtype">${esc(v.type)}</span>` +
        `<h1>${esc(v.name)}</h1>` +
        `<p class="pr big-pr">$${v.price} <small>/ day</small></p>` +
        `<p class="mut">${v.seats} seats · Insured · Free cancellation</p>` +
        `<p>${esc(v.desc || '')}</p>` +
        `<div class="box">${bookingBox(u, today)}</div>` +
      `</div>` +
    `</div>`;

  // "You may also like" – up to 3 other vehicles
  const o = live().filter(l => l.id !== id).slice(0, 3);
  $('more').innerHTML = o.length
    ? `<div class="container"><h2>You may also like</h2><div class="vgrid">${o.map(card).join('')}</div></div>`
    : '';

  // Activate the booking form (if the customer is logged in)
  initBookingForm(v, u);
  initGallery(v);
  if ($('view3d')) $('view3d').onclick = () => openViewer(v);
};
