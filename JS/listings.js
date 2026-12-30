/* =====================================================================
   listings.js  –  listings.html (the Fleet page)

   HOW THIS PAGE WORKS:
   1. The list of cars is NOT in this file. It lives in JS/core.js
      (the "let L = ..." list) and in the Admin panel.
   2. This file takes that list, applies search / type / sort,
      and draws one card per car (the card itself is built by
      card() in JS/vehicle-art.js, using a normal <img> photo).

   WHERE TO ADD A NEW CAR:
   A) Easy way  -> log in as admin -> admin.html -> "listings" tab ->
      fill the "Add vehicle" form. In "Image path" type the photo path,
      for example:  images/cars/bmw-7-series.png
   B) In code   -> open JS/core.js and add one line inside "let L = ...".
   ===================================================================== */

PAGES.listings = function () {
  const searchBox = $('fq');
  const typeBox   = $('fType');
  const sortBox   = $('fSort');

  // ---- Fill the "type" dropdown (All types, Luxury sedan, SUV ...) ----
  typeBox.innerHTML =
    '<option value="all">All types</option>' +
    TY.map(t => `<option>${t}</option>`).join('');

  // ---- Pre-fill from the web address, e.g. listings.html?type=SUV ----
  const params = new URLSearchParams(location.search);
  if (params.get('type')) typeBox.value = params.get('type');
  if (params.get('q'))    searchBox.value = params.get('q');

  // ---- Draw the cars (runs again every time a filter changes) ----
  function draw() {
    const text = searchBox.value.toLowerCase();
    const type = typeBox.value;
    const sort = sortBox.value;

    // 1. Keep only the cars that match the search and type
    //    live() = all approved cars (from core.js + the admin panel)
    const cars = live().filter(c =>
      (type === 'all' || (c.type === type || category(c.type) === type)) &&
      (c.name + ' ' + (c.brand || '')).toLowerCase().includes(text)
    );

    // 2. Sort by price if asked
    if (sort === 'low')  cars.sort((a, b) => a.price - b.price);
    if (sort === 'high') cars.sort((a, b) => b.price - a.price);

    // 3. Show the count, the cards, and the "no results" message
    $('count').textContent = cars.length + (cars.length === 1 ? ' vehicle' : ' vehicles');
    $('grid').innerHTML = cars.map(card).join('');
    $('empty').hidden = cars.length > 0;
  }

  ['fq', 'fType', 'fSort'].forEach(id => $(id).addEventListener('input', draw));
  draw();
};
