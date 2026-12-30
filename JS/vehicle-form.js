/* =====================================================================
   vehicle-form.js  –  admin.html + agent.html
   The add / edit vehicle form shared by admin and employees.
   ===================================================================== */

// <option> list that also keeps a saved value which is not in the standard list
const opts = (list, cur) => (cur && !list.includes(cur) ? [cur, ...list] : list)
  .map(x => `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('');

// emp = 1 when used by an employee (submits for approval)
// emp = 0 when used by the admin (publishes directly)
function lform(emp) {
  const l = L.find(x => x.id === EL) || { name: '', brand: '', type: TY[0], price: '', seats: 4, desc: '', img: '' };

  return `<div class="box">` +
    `<h3>${EL ? 'Edit' : 'Add'} vehicle</h3>` +
    `<form class="g2" onsubmit="saveL(event,${emp})">` +
      `<div class="f1"><label>Name</label><input id="ln" value="${esc(l.name)}"></div>` +
      `<div><label>Brand (optional)</label><select id="lbr"><option value="">— Select brand —</option>${Object.keys(BRANDS).map(b => `<option ${b === l.brand ? 'selected' : ''}>${b}</option>`).join('')}</select></div>` +
      `<div><label>Type</label><select id="lt">${opts(TY, l.type)}</select></div>` +
      `<div><label>Price per day ($)</label><input id="lpr" type="number" min="1" value="${l.price}"></div>` +
      `<div><label>Seats</label><input id="ls" type="number" min="1" value="${l.seats}"></div>` +
      `<div><label>Image path (optional)</label><input id="lim" value="${esc(l.img)}" placeholder="images/cars/s-class.jpg"></div>` +
      `<div class="f1"><label>More images (optional, comma separated – shows a slideshow)</label><input id="lims" value="${esc((l.imgs || []).join(', '))}" placeholder="images/cars/s-class-2.jpg, images/cars/s-class-3.jpg"></div>` +
      `<div><label>Body type (optional)</label><input id="lbody" value="${esc(l.body || '')}" placeholder="e.g. Coupe"></div>` +
      `<div><label>Transmission (optional)</label><input id="ltr" value="${esc(l.trans || '')}" placeholder="Automatic"></div>` +
      `<div><label>Generation (optional)</label><input id="lgen" value="${esc(l.gen || '')}" placeholder="e.g. 992 · 2019–present"></div>` +
      `<div><label>Power in hp (optional)</label><input id="lhp" type="number" min="1" value="${l.hp || ''}" placeholder="e.g. 379"></div>` +
      `<div><label>Drive (optional)</label><select id="ldr"><option value="">—</option>${opts(DRIVES, l.drive)}</select></div>` +
      `<div><label>Fuel (optional)</label><select id="lfu"><option value="">—</option>${opts(FUELS, l.fuel)}</select></div>` +
      `<div><label>Top speed in km/h (optional)</label><input id="ltop" type="number" min="1" value="${l.top || ''}" placeholder="e.g. 250"></div>` +
      `<div><label>Luggage – number of bags (optional)</label><input id="lbg" type="number" min="0" value="${l.bags || ''}" placeholder="e.g. 3"></div>` +
      `<div class="f1"><label>Description</label><input id="ld" value="${esc(l.desc)}"></div>` +
      (emp ? '' : `<label class="drv f1" for="lpop"><input id="lpop" type="checkbox" ${l.popular ? 'checked' : ''}> Popular – show on the home page</label>`) +
      `<div id="er" class="f1 bad"></div>` +
      `<div class="f1">` +
        `<button class="btn">${EL ? 'Update' : emp ? 'Submit for approval' : 'Add vehicle'}</button>` +
        `${EL ? ' <button type="button" class="btn g" onclick="EL=null;render()">Cancel</button>' : ''}` +
      `</div>` +
    `</form>` +
  `</div>`;
}

// Save the vehicle form (create or update)
function saveL(e, emp) {
  e.preventDefault();
  const u = me();
  const d = {
    name: $('ln').value.trim(),
    type: $('lt').value,
    price: +$('lpr').value,
    seats: +$('ls').value,
    brand: $('lbr').value,
    drive: $('ldr').value,
    fuel: $('lfu').value,
    bags: +$('lbg').value || 0,
    top: +$('ltop').value || 0,
    desc: $('ld').value.trim(),
    body: $('lbody').value.trim(),
    trans: $('ltr').value.trim(),
    gen: $('lgen').value.trim(),
    hp: +$('lhp').value || 0,
    img: $('lim').value.trim(),
    imgs: $('lims').value.split(',').map(x => x.trim()).filter(Boolean)
  };

  if (!emp) d.popular = $('lpop').checked;

  if (!d.name || !(d.price > 0) || !(d.seats > 0)) return er('Enter a name, a price and seats.');

  if (EL && !emp) Object.assign(L.find(x => x.id === EL), d, { edited: true });       // admin edits existing
  else L.push({ id: uid(), ...d, st: emp ? 'pending' : 'approved', by: u.name });     // new vehicle

  EL = null;
  save();
  render();
  toast(emp ? 'Submitted for admin approval' : 'Vehicle saved');
}
