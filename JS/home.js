/* =====================================================================
   home.js  –  index.html (home page)
   Draws "Popular cars" (chosen in Admin > listings) and runs its arrows.
   ===================================================================== */

const popularCard = v =>
  `<article class="pcard">` +
    `<div class="pc-head">${brandLogo(v)}<h3>${esc(v.name)}</h3></div>` +
    `<p class="pc-type">${esc(v.type)}</p>` +
    `<div class="pc-media">${car(v)}</div>` +
    `<p class="pc-meta">${v.seats} seats · Insured</p>` +
    `<p class="pc-price">$${v.price}<small> / day</small></p>` +
    `<p class="pc-meta pc-base">Base rate · Rental terms apply</p>` +
    `<div class="pc-actions">` +
      `<a class="pill dark" href="vehicle.html?id=${v.id}">View car</a>` +
      `<a class="pill wa" href="contact.html"><img class="pill-icon" src="images/icons/chat.png" alt="">Enquire</a>` +
    `</div>` +
  `</article>`;

PAGES.index = function () {
  // Add the newer brands to the scrolling strip (and its looping copy)
  const track = document.querySelector('.brand-track'), copy = track && track.querySelector('.brand-copy');
  ['Bugatti', 'Tesla', 'Abarth', 'Dodge', 'Jaguar', 'Ford', 'Chevrolet', 'Alfa Romeo'].forEach(n => {
    const a = `<a class="brand" href="listings.html?q=${encodeURIComponent(n)}"><span class="blogo mono" aria-hidden="true">` +
      `<img src="images/brands/${encodeURI(BRANDS[n])}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${n[0]}'}))"></span><span>${n}</span></a>`;
    if (copy) copy.insertAdjacentHTML('beforebegin', a);
    if (copy) copy.insertAdjacentHTML('beforeend', a.replace('class="brand"', 'class="brand" tabindex="-1"'));
  });

  const tr = $('popular');
  const list = live().filter(v => v.popular);
  tr.innerHTML = list.length
    ? list.map(popularCard).join('')
    : '<p class="mut">No popular cars picked yet. <a href="listings.html"><u>See the whole fleet</u></a></p>';

  // Arrows scroll one card at a time
  const step = () => { const c = tr.querySelector('.pcard'); return c ? c.offsetWidth + 20 : 300; };
  const upd = () => {
    $('popPrev').disabled = tr.scrollLeft < 4;
    $('popNext').disabled = tr.scrollLeft > tr.scrollWidth - tr.clientWidth - 4;
  };
  $('popPrev').onclick = () => tr.scrollBy({ left: -step(), behavior: 'smooth' });
  $('popNext').onclick = () => tr.scrollBy({ left: step(), behavior: 'smooth' });
  tr.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
};
