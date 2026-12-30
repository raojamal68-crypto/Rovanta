/* =====================================================================
   admin.js  –  admin.html (admin dashboard)
   Tabs: overview, listings, bookings, users, messages.
   Uses lform()/saveL() from vehicle-form.js and bk()/db() from booking.js.
   ===================================================================== */


/* ---------- Tabs (P = panels) – each returns the HTML for one tab ---------- */
const P = {

  // Tab 1: numbers at a glance
  overview() {
    const rev = B.filter(b => b.st === 'approved' || b.st === 'completed').reduce((s, b) => s + b.total, 0);
    const stats = [
      [live().length, 'Live vehicles'],
      [L.filter(l => l.st === 'pending').length, 'Vehicles to approve'],
      [B.filter(b => b.st === 'pending').length, 'Pending requests'],
      [unread(me()), 'Unread messages'],
      [B.filter(b => b.driver).length, 'Bookings with driver'],
      ['$' + rev, 'Approved revenue'],
      [U.filter(u => u.role === 'employee').length, 'Employees'],
      [U.filter(u => u.role === 'customer').length, 'Customers']
    ];
    return `<div class="stats">${stats.map(x => `<div class="box"><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`;
  },

  // Tab 2: add / approve / edit / delete vehicles
  listings() {
    return lform(0) +
      `<div class="box"><h3>All vehicles</h3>` +
      `<p class="mut">Popular vehicles appear on the home page (approved ones only). ${live().filter(l => l.popular).length} selected.</p>` +
      tb(
        ['Name', 'Popular', 'Brand', 'Type', '$/day', 'Seats', 'Status', 'By', ''],
        L.map(l => `<tr>` +
          `<td>${esc(l.name)}</td>` +
          `<td><button class="btn s ${l.popular ? '' : 'g'}" aria-pressed="${!!l.popular}" onclick="pop(${l.id})">${l.popular ? '★ Popular' : '☆ Add'}</button></td>` +
          `<td>${esc(l.brand || '—')}</td><td>${esc(l.type)}</td><td>$${l.price}</td><td>${l.seats}</td>` +
          `<td>${tag(l.st)}</td><td>${esc(l.by)}</td>` +
          `<td>` +
            `${l.st === 'pending' ? `<button class="btn k s" onclick="lst(${l.id})">Approve</button>` : ''}` +
            `<button class="btn g s" onclick="EL=${l.id};render()">Edit</button>` +
            `<button class="btn d s" onclick="dl(${l.id})">Delete</button>` +
          `</td></tr>`),
        'No vehicles.'
      ) + `</div>`;
  },

  // Tab 3: approve / reject / cancel / complete bookings (each decision comes with a message)
  bookings() {
    const act = { approved: 'Approve', rejected: 'Reject', cancelled: 'Cancel', completed: 'Complete' };
    const b0 = DC && B.find(x => x.id === DC.id);
    const composer = !b0 ? '' :
      `<div class="box"><h3>${act[DC.act]} booking — ${esc(b0.uname)}, ${esc(b0.vname)}</h3>` +
      `<p class="mut">This message is delivered to the customer’s “My bookings” page, where they can reply.</p>` +
      `<form class="g2" onsubmit="decide(event)">` +
        `<div class="f1"><label>Message to customer</label><textarea id="dm" rows="4">${esc(defText(b0, DC.act))}</textarea></div>` +
        `<div class="f1"><label>Need details from the customer? (optional, comma separated)</label><input id="df" placeholder="e.g. Driving licence number, ID card number, Pickup address"></div>` +
        `<div id="er" class="f1 bad"></div>` +
        `<div class="f1"><button class="btn ${DC.act === 'approved' || DC.act === 'completed' ? 'k' : 'd'}">Send &amp; ${act[DC.act].toLowerCase()}</button> ` +
        `<button type="button" class="btn g" onclick="DC=null;render()">Back</button></div>` +
      `</form></div>`;

    return composer + `<div class="box"><h3>Booking requests</h3>` +
      tb(
        ['Customer', 'Contact', 'Vehicle', 'Driver', 'Dates', 'Total', 'Status', 'Details / feedback', ''],
        [...B].reverse().map(b => {
          const n = thread(b.id, b.uid, 'a').filter(m => m.from === 'customer' && !m.read).length;
          const info = Object.entries(b.info || {}).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>');
          return `<tr>` +
            `<td>${esc(b.uname)}</td>` +
            `<td>${esc(b.email)}<br><span class="mut">${esc(b.phone)}</span></td>` +
            `<td>${esc(b.vname)}</td><td>${b.driver ? '<span class="tag pe">Driver +$' + DRIVER_FEE + '/day</span>' : '<span class="mut">No driver</span>'}${b.dep || b.dest ? `<br><span class="mut">${esc(b.dep || '?')} → ${esc(b.dest || '?')}</span>` : ''}</td><td>${b.from} → ${b.to}</td><td>$${b.total}</td><td>${tag(b.st)}${b.cx ? '<br><span class="mut">by customer</span>' : ''}</td>` +
            `<td class="wr">${info ? `<span class="mut">${info}</span>` : ''}${b.fb ? `<br><b class="star">${stars(b.fb.rating)}</b> ${esc(b.fb.text)}` : b.st === 'completed' ? '<br><span class="mut">No feedback yet</span>' : ''}${!info && !b.fb && b.st !== 'completed' ? '<span class="mut">—</span>' : ''}</td>` +
            `<td>` +
              (b.st === 'pending'
                ? `<button class="btn k s" onclick="bk(${b.id},'approved')">Approve</button><button class="btn d s" onclick="bk(${b.id},'rejected')">Reject</button>`
                : b.st === 'approved'
                ? `<button class="btn k s" onclick="bk(${b.id},'completed')">Complete</button><button class="btn d s" onclick="bk(${b.id},'cancelled')">Cancel</button>`
                : '') +
              `${b.st === 'completed' && !b.fb ? `<button class="btn s" onclick="askFb(${b.id})">Ask feedback</button>` : ''}` +
              `<button class="btn g s" onclick="msgB(${b.id})">Message${n ? ' (' + n + ')' : ''}</button>` +
              `<button class="btn g s" onclick="db(${b.id})">Delete</button>` +
            `</td></tr>`;
        }),
        'No booking requests yet.'
      ) + `</div>`;
  },

  // Tab 4: employees and customers
  users() {
    const eu = U.find(x => x.id === EU) || { name: '', pw: '' };

    // Add / edit employee form
    const form =
      `<div class="box"><h3>${EU ? 'Edit' : 'Add'} employee</h3>` +
      `<form class="g2" onsubmit="saveE(event)">` +
        `<div><label>Login name</label><input id="en" value="${esc(eu.name)}"></div>` +
        `<div><label>Password</label><input id="ep" value="${esc(eu.pw)}"></div>` +
        `<div id="er" class="f1 bad"></div>` +
        `<div class="f1">` +
          `<button class="btn">${EU ? 'Update' : 'Create employee'}</button>` +
          `${EU ? ' <button type="button" class="btn g" onclick="EU=null;render()">Cancel</button>' : ''}` +
        `</div>` +
      `</form></div>`;

    // Employees table
    const employees =
      `<div class="box"><h3>Employees</h3>` +
      tb(
        ['Login name', 'Password', ''],
        U.filter(x => x.role === 'employee').map(x => `<tr>` +
          `<td>${esc(x.name)}</td><td>${esc(x.pw)}</td>` +
          `<td><button class="btn g s" onclick="EU=${x.id};render()">Edit</button>` +
          `<button class="btn d s" onclick="du(${x.id})">Delete</button></td></tr>`),
        'No employees yet.'
      ) + `</div>`;

    // Customers table
    const customers =
      `<div class="box"><h3>Customers</h3>` +
      tb(
        ['Username', 'Email', 'Phone', ''],
        U.filter(x => x.role === 'customer').map(x => `<tr>` +
          `<td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${esc(x.phone)}</td>` +
          `<td><button class="btn d s" onclick="du(${x.id})">Delete</button></td></tr>`),
        'No customers yet.'
      ) + `</div>`;

    return form + employees + customers;
  },

  // Tab 5: messages – one inbox for every booking + general chats, with replies
  messages() {
    const rows = [];
    B.forEach(b => rows.push({ k: 'b' + b.id, t: `${b.uname} · ${b.vname}`, s: b.st, bid: b.id, cu: b.uid, b }));
    U.filter(x => x.role === 'customer').forEach(c => rows.push({ k: 'u' + c.id, t: `${c.name} · general`, s: '', bid: 0, cu: c.id }));
    rows.forEach(r => {
      const th = thread(r.bid, r.cu, 'a');
      r.n = th.filter(m => m.from === 'customer' && !m.read).length;
      r.ts = th.length ? th[th.length - 1].ts : 0;
    });
    rows.sort((x, y) => y.ts - x.ts || y.bid - x.bid);
    const cur = rows.find(r => r.k === MC) || rows[0];
    if (!cur) return `<div class="box"><p class="mut">No customers or bookings yet.</p></div>`;

    const list = rows.map(r =>
      `<button class="cv ${r === cur ? 'on' : ''}" onclick="openC('${r.k}')">` +
        `<b>${esc(r.t)}</b>${r.n ? `<span class="nbadge">${r.n}</span>` : ''}` +
        `<small>${r.bid ? esc(r.s) : 'Direct message'}</small></button>`).join('');

    const th = thread(cur.bid, cur.cu, 'a'), cu = U.find(x => x.id === cur.cu) || {}, b = cur.b;
    const head = `<h3>${esc(cur.t)}</h3><p class="mut">${esc(cu.email || '')} · ${esc(cu.phone || '')}` +
      (b ? ` · ${b.from} → ${b.to} · $${b.total} · ${tag(b.st)}` : '') + `</p>` +
      (b && b.info ? `<p class="mut"><b>Details from customer:</b> ${Object.entries(b.info).map(([k, v]) => esc(k) + ': ' + esc(v)).join(' · ')}</p>` : '') +
      (b && b.fb ? `<p><b>Feedback:</b> <b class="star">${stars(b.fb.rating)}</b> ${esc(b.fb.text)}</p>` : '');

    const bubbles = th.length ? th.map(m =>
      `<div class="bub ${m.from === 'admin' ? 'out' : 'in'}"><small class="bm"><span>${m.from === 'admin' ? 'You' : esc(cu.name)} · ${esc(m.date)}</span><button type="button" class="bdel" onclick="delMsg(${m.id},'a')">Delete</button></small>` +
      `<p>${esc(m.text)}</p>` +
      (m.kind === 'info' ? `<small>${m.done ? '✓ Answered' : '⏳ Waiting for: ' + m.fields.map(esc).join(', ')}</small>` : '') +
      (m.kind === 'feedback' ? `<small>Feedback requested</small>` : '') + `</div>`).join('')
      : '<p class="mut">No messages yet. Write the first one below.</p>';

    return `<div class="chat"><div class="cvl">${list}</div><div class="box" style="margin:0">${head}` +
      `<div class="thr" id="thr">${bubbles}</div>` +
      `<form class="g2" onsubmit="adminSend(event,${cur.bid},${cur.cu})">` +
        `<div class="f1"><label>Message</label><textarea id="am" rows="3" placeholder="Write anything you want to tell the customer…"></textarea></div>` +
        `<div class="f1"><label>Need details from the customer? (optional, comma separated)</label><input id="af" placeholder="e.g. Driving licence number, Flight number"></div>` +
        `<div id="er" class="f1 bad"></div>` +
        `<div class="f1"><button class="btn">Send</button>` +
        `${b && b.st === 'completed' && !b.fb ? ` <button type="button" class="btn g" onclick="askFb(${b.id},true)">Ask for feedback</button>` : ''}</div>` +
      `</form></div></div>`;
  }
};


/* ---------- Draw the admin dashboard ---------- */
function render() {
  // c = number of pending items shown as a badge on a tab
  const c = {
    listings: L.filter(l => l.st === 'pending').length,
    bookings: B.filter(b => b.st === 'pending').length,
    messages: unread(me())
  };

  $('adm').innerHTML =
    `<div class="tabs">` +
      Object.keys(P).map(t =>
        `<button class="tab ${T === t ? 'on' : ''}" onclick="T='${t}';EL=EU=DC=null;render()">${t}${c[t] ? ' (' + c[t] + ')' : ''}</button>`
      ).join('') +
    `</div>` +
    P[T]();
  const t = $('thr');
  if (t) t.scrollTop = t.scrollHeight;   // newest message in view
}


/* ---------- Actions (called from onclick="") ---------- */

// lst = approve a pending vehicle
const lst = id => { L.find(x => x.id === id).st = 'approved'; save(); render(); toast('Vehicle approved'); };

// pop = show / hide a vehicle in "Popular cars" on the home page
const pop = id => {
  const v = L.find(x => x.id === id);
  v.popular = !v.popular;
  save();
  render();
  toast(v.popular ? 'Added to Popular cars' : 'Removed from Popular cars');
};

// dl = delete a vehicle
const dl = id => { L = L.filter(x => x.id !== id); save(); render(); };

// du = delete a user (employee or customer)
const du = id => { U = U.filter(x => x.id !== id); save(); render(); };

// saveE = save the employee form (create or update)
function saveE(e) {
  e.preventDefault();
  const n = $('en').value.trim();
  const p = $('ep').value.trim();

  if (n.length < 3 || p.length < 6) return er('Name needs 3+ characters and password 6+.');
  if (U.some(x => x.name.toLowerCase() === n.toLowerCase() && x.id !== EU)) return er('That login name is already taken.');

  if (EU) Object.assign(U.find(x => x.id === EU), { name: n, pw: p });
  else U.push({ id: uid(), name: n, pw: p, email: '', phone: '', role: 'employee' });

  EU = null;
  save();
  render();
  toast('Employee saved');
}

// Messaging actions
const readC = (bid, cuid) => { thread(bid, cuid, 'a').forEach(m => { if (m.from === 'customer') m.read = true; }); save(); };

// openC = open a conversation in the messages tab
function openC(k) {
  MC = k;
  const id = +k.slice(1);
  k[0] === 'b' ? readC(id) : readC(0, id);
  render();
}

// msgB = jump from a booking to its conversation
const msgB = id => { T = 'messages'; EL = EU = DC = null; openC('b' + id); };

// adminSend = send a message (optionally asking the customer for details)
function adminSend(e, bid, cuid) {
  e.preventDefault();
  const text = $('am').value.trim();
  const fields = $('af').value.split(',').map(x => x.trim()).filter(Boolean);
  if (!text && !fields.length) return er('Write a message first.');
  say({ bid, uid: cuid, from: 'admin', fields, kind: fields.length ? 'info' : 'text',
        text: text || 'Please send us the following details so we can finish your booking.' });
  save();
  render();
  toast('Message sent');
}

// askFb = ask the customer for feedback after a completed booking
function askFb(id, fromChat) {
  const b = B.find(x => x.id === id), box = fromChat && $('am');
  say({ bid: id, uid: b.uid, from: 'admin', kind: 'feedback',
        text: (box && box.value.trim()) || `Hi ${b.uname}, we hope you enjoyed the ${b.vname}! Please take a minute to rate your ride and leave feedback.` });
  save();
  render();
  toast('Feedback request sent');
}

PAGES.admin = function () {
  role('admin') && render();
};
