/* =====================================================================
   employee.js  –  agent.html (employee portal)
   Employees add vehicles; the admin approves them before they go live.
   Uses lform() from vehicle-form.js.
   ===================================================================== */

// Draw the employee portal (called by the shared form after saving)
function render() {
  const u = me();
  const my = L.filter(l => l.by === u.name);

  $('adm').innerHTML =
    `<p class="mut">Add vehicles here. Every new listing is reviewed by an admin before it goes live.</p>` +
    lform(1) +
    `<h3>My listings</h3>` +
    tb(
      ['Name', 'Type', 'Seats', 'Status'],
      my.map(l => `<tr><td>${esc(l.name)}</td><td>${esc(l.type)}</td><td>${l.seats}</td><td>${tag(l.st)}</td></tr>`),
      'You haven’t added any vehicles yet.'
    );
}

PAGES.agent = function () {
  role('employee') && render();
};
