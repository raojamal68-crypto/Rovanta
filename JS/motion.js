/* =====================================================================
   motion.js  –  LOADED ON EVERY PAGE (after main.js)
   Small UX touches: header shadow on scroll, active nav link,
   back-to-top button.
   ===================================================================== */

(function () {
  // ---- Header: add border/shadow once the page is scrolled ----
  const header = document.querySelector('.header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // ---- Active nav link ----
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });

  // ---- Close mobile menu on link click or Escape ----
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('menuToggle');
  const closeMenu = () => {
    if (!nav) return;
    nav.classList.remove('open');
    toggle && toggle.setAttribute('aria-expanded', 'false');
  };
  nav && nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // ---- Back to top ----
  document.querySelectorAll('.to-top').forEach(b =>
    b.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }))
  );

})();
