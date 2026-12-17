/* Footer copyright year. (The page-transition curtain has been removed: pages now load directly.) */
(() => {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('.copy-year').forEach(el => { el.textContent = year; });
})();
