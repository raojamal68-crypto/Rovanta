/* =====================================================================
   main.js  –  LOADED ON EVERY PAGE (last)
   Starts the app: shared header/login first, then the current page.
   ===================================================================== */

common(); // header buttons, mobile menu, login + sign-up forms

// Run the start function of the current page (<body data-page="...">)
// Pages without one (about, faqs, contact…) simply do nothing more.
(PAGES[PG] || (() => { }))();
