/* =====================================================================
   account.js  –  account.html (customer's "My bookings & messages")
   Every booking has its own conversation with the admin. Customers can
   reply, answer information requests and leave feedback after a ride.
   ===================================================================== */

let redraw = () => {};   // set by PAGES.account (used by the onclick handlers below)
let CXO = null;          // id of the booking whose cancel form is open
let FBO = null;          // id of the booking whose feedback form is open
let fresh = new Set();   // ids of messages that were unread when the page opened

// Chat bubbles for a list of messages (b = the booking, if any)
function bubbles(list, b) {
  return `<div class="thr">` + list.map(m => {
    let extra = '';
    if (m.kind === 'info' && m.fields && m.fields.length) {
      extra = m.done ? '<small>✓ You sent these details</small>'
        : `<form class="infoq" onsubmit="ansInfo(event,${m.id})">` +
          m.fields.map((f, i) => `<label for="a${m.id}_${i}">${esc(f)}</label><input id="a${m.id}_${i}" required>`).join('') +
          `<button class="btn s">Send details</button></form>`;
    }
    if (m.kind === 'feedback' && b && !b.fb && FBO !== b.id)
      extra = `<button type="button" class="btn s" onclick="openFb(${b.id})">Give feedback</button>`;
    const mine = m.from === 'customer';
    return `<div class="bub ${mine ? 'out' : 'in'} ${fresh.has(m.id) ? 'new' : ''}">` +
      `<small class="bm"><span>${mine ? 'You' : 'Rovanta'} · ${esc(m.date)}</span><button type="button" class="bdel" onclick="delMsg(${m.id},'c')">Delete</button></small>` +
      `<p>${esc(m.text)}</p>${extra}</div>`;
  }).join('') + `</div>`;
}

const replyForm = bid =>
  `<form class="reply" onsubmit="sendRep(event,${bid})"><input id="r${bid}" placeholder="Write a reply…" required><button class="btn s">Send</button></form>`;

// Feedback: finished form, button, or the rating form
function fbBlock(b) {
  if (b.fb) return `<p>Your feedback: <b class="star">${stars(b.fb.rating)}</b>${b.fb.text ? ' — ' + esc(b.fb.text) : ''}</p>`;
  if (b.st !== 'completed') return '';
  if (FBO !== b.id) return `<p><button type="button" class="btn s" onclick="openFb(${b.id})">Give feedback</button></p>`;
  return `<form class="infoq" onsubmit="sendFb(event,${b.id})">` +
    `<label for="fr">Your rating</label><select id="fr">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${stars(n)} (${n})</option>`).join('')}</select>` +
    `<label for="ft">Comment (optional)</label><textarea id="ft" rows="3"></textarea>` +
    `<div><button class="btn s">Send feedback</button> <button type="button" class="btn g s" onclick="FBO=null;redraw()">Cancel</button></div></form>`;
}

// Customer can cancel a booking that is still pending or already approved
function cancelBlock(b) {
  if (b.st !== 'pending' && b.st !== 'approved') return '';
  if (CXO !== b.id) return `<p class="cx"><button type="button" class="btn g s" onclick="CXO=${b.id};redraw()">Cancel booking</button></p>`;
  return `<form class="infoq cx" onsubmit="doCancel(event,${b.id})">` +
    `<label for="cxr">Cancel this booking? Tell us why (optional)</label><input id="cxr" placeholder="e.g. Plans changed">` +
    `<div><button class="btn d s">Yes, cancel booking</button> <button type="button" class="btn g s" onclick="CXO=null;redraw()">Keep it</button></div></form>`;
}

function doCancel(e, id) {
  e.preventDefault();
  const b = B.find(x => x.id === id), why = $('cxr').value.trim();
  b.st = 'cancelled';
  b.cx = 'customer';
  say({ bid: id, uid: b.uid, from: 'customer', kind: 'text', text: 'I cancelled this booking.' + (why ? '\nReason: ' + why : '') });
  CXO = null;
  save(); redraw(); toast('Booking cancelled');
}

function bookingCard(b) {
  const th = thread(b.id, b.uid, 'c'), n = th.filter(m => fresh.has(m.id)).length;
  const info = Object.entries(b.info || {});
  return `<div class="box">` +
    `<div class="bk-h"><div><h3>${esc(b.vname)}</h3><span class="mut">${b.from} → ${b.to} · $${b.total}` +
      `${b.driver ? ' · with driver' : ''}${b.dep || b.dest ? ` · ${esc(b.dep || '?')} → ${esc(b.dest || '?')}` : ''}</span></div>` +
      `<div>${n ? `<span class="pill-new">${n} new</span>` : ''}${tag(b.st)}</div></div>` +
    (info.length ? `<p class="mut">Details you sent: ${info.map(([k, v]) => esc(k) + ': ' + esc(v)).join(' · ')}</p>` : '') +
    fbBlock(b) +
    cancelBlock(b) +
    (th.length ? bubbles(th, b) : `<p class="mut">${b.st === 'pending' ? 'Waiting for the admin to review your request.' : 'No messages yet.'}</p>`) +
    replyForm(b.id) + `</div>`;
}

const openFb = id => { FBO = id; redraw(); };

function sendRep(e, bid) {
  e.preventDefault();
  const text = $('r' + bid).value.trim();
  if (!text) return;
  say({ bid, uid: me().id, from: 'customer', kind: 'text', text });
  save(); redraw(); toast('Reply sent');
}

function ansInfo(e, id) {
  e.preventDefault();
  const m = M.find(x => x.id === id), b = B.find(x => x.id === m.bid);
  const vals = m.fields.map((f, i) => [f, $('a' + id + '_' + i).value.trim()]);
  if (b) b.info = { ...(b.info || {}), ...Object.fromEntries(vals) };
  m.done = true;
  say({ bid: m.bid, uid: m.uid, from: 'customer', kind: 'text', text: 'Details sent:\n' + vals.map(v => v[0] + ': ' + v[1]).join('\n') });
  save(); redraw(); toast('Details sent to Rovanta');
}

function sendFb(e, id) {
  e.preventDefault();
  const b = B.find(x => x.id === id), rating = +$('fr').value, text = $('ft').value.trim();
  b.fb = { rating, text, date: new Date().toLocaleString() };
  say({ bid: id, uid: b.uid, from: 'customer', kind: 'text', text: `Feedback: ${stars(rating)}${text ? '\n' + text : ''}` });
  FBO = null;
  save(); redraw(); toast('Thank you for your feedback!');
}

PAGES.account = function () {
  const u = me();
  if (!u || u.role !== 'customer') { location.href = 'index.html'; return; }

  // Remember what is new, then mark it as read (this clears the header alert)
  fresh = new Set(M.filter(m => m.uid === u.id && m.from === 'admin' && !m.read).map(m => m.id));
  if (fresh.size) { M.forEach(m => { if (fresh.has(m.id)) m.read = true; }); save(); paintBadge(); }

  redraw = () => {
    const sent = new URLSearchParams(location.search).get('sent');
    const my = B.filter(b => b.uid === u.id).reverse();
    const gen = thread(0, u.id, 'c');
    $('acc').innerHTML =
      (sent ? '<p class="ok">Request sent to the admin. You’ll get a message here (and an alert on “My bookings”) once it’s reviewed.</p>' : '') +
      (fresh.size ? `<div class="note">🔔 You have ${fresh.size} new message${fresh.size > 1 ? 's' : ''} from Rovanta.</div>` : '') +
      (my.length ? my.map(bookingCard).join('') : '<p class="mut">No bookings yet. <a href="listings.html"><u>Browse the fleet</u></a></p>') +
      (gen.length ? `<div class="box"><h3>Messages from Rovanta</h3>${bubbles(gen)}${replyForm(0)}</div>` : '');
    document.querySelectorAll('.thr').forEach(t => { t.scrollTop = t.scrollHeight; });
  };
  redraw();
};
