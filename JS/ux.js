/* ux.js – smooth scrolling (Lenis), scroll progress bar and magnetic buttons (GSAP).
   Skipped for reduced motion, or if a library fails to load. */
(function () {
  const g = window.gsap;
  if (!g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;

  // start smooth scrolling only once the intro has finished
  (function start() {
    if (root.classList.contains('ld-live')) return setTimeout(start, 200);
    if (!window.Lenis) return;
    const lenis = new Lenis({ lerp: 0.09, allowNestedScroll: true });
    g.ticker.add(t => lenis.raf(t * 1000));
  })();

  const bar = document.createElement('div');
  bar.className = 'fx-bar';
  document.body.appendChild(bar);
  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    g.set(bar, { scaleX: max > 0 ? scrollY / max : 0 });
  };
  addEventListener('scroll', progress, { passive: true });

  // buttons lean gently towards the cursor
  if (!matchMedia('(pointer: fine)').matches) return;
  const state = new WeakMap();
  const lean = (el, x, y) => {
    const p = state.get(el) || { x: 0, y: 0 };
    state.set(el, p);
    g.to(p, { x, y, duration: 0.4, overwrite: true, onUpdate: () => (el.style.translate = p.x + 'px ' + p.y + 'px') });
  };
  let current = null;
  addEventListener('pointermove', e => {
    const el = e.target.closest ? e.target.closest('.btn, .login-btn, .signup-btn') : null;
    if (current && current !== el) lean(current, 0, 0);
    current = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    lean(el, (e.clientX - r.left - r.width / 2) * 0.18, (e.clientY - r.top - r.height / 2) * 0.3);
  });
})();
