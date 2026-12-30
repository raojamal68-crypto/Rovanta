/* =====================================================================
   auth.js  –  LOADED ON EVERY PAGE
   Header buttons, mobile menu, login, sign-up, log out, role guard.
   ===================================================================== */

// Log out and go to the home page
function out() {
  S = null;
  save();
  location.href = 'index.html';
}

// Page guard: allow only the given role, otherwise go home
const role = r => {
  const u = me();
  if (u && u.role === r) return true;
  location.href = 'index.html';
  return false;
};

// Red alert bubble with the number of unread messages (customer: from admin, admin: from customers)
const nb = () => `<span class="nbadge" data-nb ${unread(me()) ? '' : 'hidden'}>${unread(me())}</span>`;
function paintBadge() {
  const n = unread(me());
  document.querySelectorAll('[data-nb]').forEach(e => { e.textContent = n; e.hidden = !n; });
}

// Runs on every page (called from main.js)
function common() {
  const u = me(), a = $('auth');

  // ---- Header buttons depend on who is logged in ----
  a.innerHTML = !u
    ? `<button type="button" class="login-btn" popovertarget="loginModal">Login</button>` +
      `<button type="button" class="signup-btn" popovertarget="signupModal">Sign Up</button>`
    : u.role === 'customer'
      ? `<a class="signup-btn" href="listings.html">Book a ride</a>` +
        `<a class="login-btn" href="account.html">My bookings${nb()}</a>` +
        `<button type="button" class="login-btn" onclick="out()">Log out</button>`
      : `<a class="signup-btn" href="${dash(u)}">Dashboard${nb()}</a>` +
        `<button type="button" class="login-btn" onclick="out()">Log out</button>`;

  // Small screens hide "My bookings" in the header, so it also sits in the menu
  if (u && u.role === 'customer')
    $('nav').insertAdjacentHTML('beforeend', '<a class="nav-mobile" href="account.html">My bookings${nb()}</a>');

  // ---- Mobile menu (hamburger) ----
  $('menuToggle').onclick = () => {
    const o = $('nav').classList.toggle('open');
    $('menuToggle').setAttribute('aria-expanded', o);
  };

  // Some pages (admin / agent) have no login modal
  if (!$('loginForm')) return;

  // ---- Login form ----
  $('loginForm').onsubmit = e => {
    e.preventDefault();
    const id = $('li').value.trim().toLowerCase();
    const pw = $('lp').value;
    const m = $('loginMsg');
    m.className = 'msg bad';

    const x = U.find(y => y.name.toLowerCase() === id || (y.email || '').toLowerCase() === id);
    if (!x) { m.textContent = 'User not found. Please sign up first, then log in.'; return; }
    if (x.pw !== pw) { m.textContent = 'Incorrect password. Please try again.'; return; }

    S = x.id;
    save();
    // Customers stay on the page, staff go to their dashboard
    x.role === 'customer' ? location.reload() : location.href = dash(x);
  };

  // ---- Sign-up form ----
  $('signupForm').onsubmit = e => {
    e.preventDefault();
    const n = $('sn').value.trim();   // username
    const m = $('se').value.trim();   // email
    const p = $('sp').value.trim();   // phone
    const a = $('s1').value;          // password
    const r = $('sMsg');
    r.className = 'msg bad';

    // Validation
    if (n.length < 3) { r.textContent = 'Username must be at least 3 characters.'; return; }
    if (!/^\S+@\S+\.\S+$/.test(m)) { r.textContent = 'Enter a valid email address.'; return; }
    if (!/^[+\d][\d\s\-()]{6,}$/.test(p)) { r.textContent = 'Enter a valid phone number.'; return; }
    if (a.length < 6) { r.textContent = 'Password needs at least 6 characters.'; return; }
    if (U.some(y => y.name.toLowerCase() === n.toLowerCase() || (y.email || '').toLowerCase() === m.toLowerCase())) {
      r.textContent = 'That username or email is already registered. Please log in.';
      return;
    }

    // Create the customer account
    U.push({ id: uid(), name: n, email: m, phone: p, pw: a, role: 'customer' });
    save();
    $('signupForm').reset();
    r.textContent = '';

    // Switch from the sign-up popup to the login popup
    try { $('signupModal').hidePopover(); $('loginModal').showPopover(); } catch (x) { }
    const l = $('loginMsg');
    l.className = 'msg ok';
    l.textContent = 'Account created! Please log in.';
  };
}


/* ---------- Contact page: messages go to the admin dashboard (no email app needed) ---------- */
PAGES.contact = function () {
  const f = document.querySelector('form.g2'), u = me();
  if (!f) return;
  f.removeAttribute('action');
  if (u) { $('cn').value = u.name; $('ce').value = u.email || ''; }
  f.onsubmit = e => {
    e.preventDefault();
    if (!u || u.role !== 'customer') {
      toast('Please log in to send a message');
      try { $('loginModal').showPopover(); } catch (x) {}
      return;
    }
    say({ bid: 0, uid: u.id, from: 'customer', kind: 'text', text: $('cm').value.trim() });
    save();
    location.href = 'account.html';
  };
};
