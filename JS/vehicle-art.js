/* =====================================================================
   vehicle-art.js  –  Fleet page and Vehicle page
   Builds the vehicle card using a normal photo (<img>). No SVG.
   ===================================================================== */

// Shown when a car has no photo, or its photo file can't be found
const NO_PHOTO = 'assects/logo.png';

// The photo of one car
function car(v) {
  return `<img src="${esc(v.img || NO_PHOTO)}" alt="${esc(v.name)}" loading="lazy" decoding="async" ` +
    `onerror="this.onerror=null;this.src='${NO_PHOTO}'">`;
}

// Brand logo for a car (matches the start of its name when no brand is set)
const brandLogo = v => {
  const b = v.brand || Object.keys(BRANDS).find(k => v.name.startsWith(k));
  return b && BRANDS[b] ? `<img class="blogo" src="images/brands/${encodeURI(BRANDS[b])}" alt="" onerror="this.remove()">` : '';
};

// One vehicle card (used on the Fleet page and "You may also like")
const card = v =>
  `<a class="vcard" href="vehicle.html?id=${v.id}">` +
    `<div class="vpic">${car(v)}</div>` +
    `<div class="vb">` +
      `<span class="vtype">${esc(v.type)}</span>` +
      `<div class="vhead">${brandLogo(v)}<h3>${esc(v.name)}</h3></div>` +
      `<span class="mut">${v.seats} seats</span>` +
      `<div class="vrow">` +
        `<span class="pr">$${v.price}<small> / day</small></span>` +
        `<span class="vgo">View ↗</span>` +
      `</div>` +
    `</div>` +
  `</a>`;
