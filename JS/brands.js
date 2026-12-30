/* =====================================================================
   brands.js  –  brands.html (all brands, not cars)
   Groups the live cars by brand. Clicking a brand opens its cars.
   ===================================================================== */

// Brand logo, or a letter badge when the logo file is missing
const brandMark = (name) => {
  const file = BRANDS[name] || BRANDS[name === "Mercedes" ? "Mercedes-Benz" : name] || "";
  return `<span class="bmk"><img src="images/brands/${encodeURI(file)}" alt="" ` +
    `onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${name[0]}'}))"></span>`;
};

PAGES.brands = function () {
  const groups = {};
  live().forEach((v) => { const k = brandKey(v); if (k) (groups[k] = groups[k] || []).push(v); });
  const names = Object.keys(groups).sort((a, b) => a.localeCompare(b));

  function draw() {
    const q = $("bq").value.trim().toLowerCase();
    const list = names.filter((n) => n.toLowerCase().includes(q));
    $("count").textContent = list.length + (list.length === 1 ? " brand" : " brands");
    $("grid").innerHTML = list.map((n) =>
      `<a class="bcard" href="listings.html?q=${encodeURIComponent(n)}">${brandMark(n)}<h3>${esc(n)}</h3>` +
      `<span class="mut">${groups[n].length} ${groups[n].length === 1 ? "car" : "cars"}</span>` +
      `<ul>${groups[n].slice(0, 3).map((v) => `<li>${esc(v.name)}</li>`).join("")}</ul></a>`).join("") ||
      '<p class="mut">No brands match your search.</p>';
  }
  $("bq").addEventListener("input", draw);
  draw();
};
