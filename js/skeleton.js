/* Skeleton loader for every image on the site.
   The shimmer appears ONLY when a picture is slow: if it arrives within DELAY ms (cached or a fast
   connection) it simply shows, with no placeholder and no artificial wait. Once a slow picture
   arrives the shimmer fades straight away.
   Covers <img> tags and inline style="background-image:url(...)" holders. Decorative SVGs, header logos, hero cut-outs and
   anything marked data-no-skel are skipped. */
(() => {
  const SKIP = 'a.logo img, .cut, [data-no-skel]';
  const DELAY = 150;      // ms a picture may take before the shimmer is shown
  const FADE = 300;       // ms for the shimmer to fade once the picture is in
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* start watching an element: the shimmer is only switched on if it is still loading after DELAY */
  const pending = el => {
    if (el.hasAttribute('data-skel-now')) { el.setAttribute('data-skel', ''); return; }
    el._skelT = setTimeout(() => { el._skelT = 0; el.setAttribute('data-skel', ''); }, DELAY);
  };

  /* the picture has arrived (or failed): cancel the pending shimmer, or fade it out if it is showing */
  const done = el => {
    if (el._skelT) { clearTimeout(el._skelT); el._skelT = 0; return; }
    if (!el.hasAttribute('data-skel')) return;
    if (el.tagName === 'IMG') { el.removeAttribute('data-skel'); el.classList.add('skel-done'); return; }
    if (reduced) { el.removeAttribute('data-skel'); return; }
    el.classList.add('skel-out');
    setTimeout(() => { el.removeAttribute('data-skel'); el.classList.remove('skel-out'); }, FADE);
  };

  const watchImg = img => {
    if (img._skel || img.matches(SKIP) || /\.svg(\?|$)/i.test(img.currentSrc || img.src || '')) return;
    img._skel = 1;
    if (img.complete && img.naturalWidth) return;
    pending(img);
    const fin = () => done(img);
    img.addEventListener('load', fin, { once: true });
    img.addEventListener('error', fin, { once: true });
  };

  const urlOf = el => {
    const m = (el.getAttribute('style') || '').match(/url\(\s*["']?([^"')]+)["']?\s*\)/);
    return m ? m[1] : null;
  };

  /* inline style="background-image:url(...)": the browser is already fetching it; this Image() reuses that request */
  const watchBg = el => {
    if (el._skel || el.matches(SKIP)) return;
    /* split sections hold a desktop and a mobile picture set: don't download the one this screen isn't showing */
    if (el.closest('.mob-img, .split-img') && !el.getClientRects().length) return;
    el._skel = 1;
    const src = urlOf(el);
    if (!src) return;
    const im = new Image();
    im.src = src;
    if (im.complete && im.naturalWidth) return;
    pending(el);
    im.onload = im.onerror = () => done(el);
  };

  const scan = root => {
    root.querySelectorAll('img').forEach(watchImg);
    root.querySelectorAll('[style*="background-image"]').forEach(watchBg);
  };

  /* run before the page scripts so every holder is watched before its picture can arrive */
  const init = () => {
    scan(document);
    new MutationObserver(list => list.forEach(r => r.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.tagName === 'IMG') watchImg(n);
      else if (n.matches('[style*="background-image"]')) watchBg(n);
      scan(n);
    }))).observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
