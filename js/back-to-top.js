/* Back-to-top button: fixed bottom-right, appears after the first screen of scrolling. */
(() => {
  const btn = document.querySelector('.to-top'); if (!btn) return;
  /* the button recolours itself for whatever is behind it (dark sections, maroon footer, light sections) */
  const lum = (r, g, b) => (.2126 * r + .7152 * g + .0722 * b) / 255;
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return isNaN(n) ? null : lum(n >> 16 & 255, n >> 8 & 255, n & 255); };
  const behindIsDark = () => {
    const b = btn.getBoundingClientRect();
    const els = document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    for (const el of els) {
      if (el === btn || btn.contains(el)) continue;
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (m && (m[3] === undefined || +m[3] > .5)) return lum(+m[0], +m[1], +m[2]) < .5;
      const f = el.getAttribute && el.getAttribute('data-fabric');
      if (f) { const l = hex(f); if (l !== null) return l < .5; }
      if (el.matches && el.matches('[data-dark], .dark')) return true;
    }
    return false;
  };
  const toggle = () => {
    btn.classList.toggle('is-on', (window.scrollY || document.documentElement.scrollTop) > Math.max(400, innerHeight * .6));
    if (btn.classList.contains('is-on')) btn.classList.toggle('on-dark', behindIsDark());
  };
  addEventListener('scroll', toggle, { passive: true });
  addEventListener('resize', toggle);
  toggle();
  /* cheap safety net for smooth-scroll engines / throttled scroll events */
  setInterval(toggle, 300);
  /* pages with a smooth-scroll engine handle a[href="#top"] themselves; this is the plain fallback */
  btn.addEventListener('click', e => { if (e.defaultPrevented) return; e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
})();
