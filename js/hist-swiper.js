/* Endless sideways card slider (Swiper for drag; our own drift, loop and previous / next so nothing jumps).
   Used by the History, Life at Mayur, Range, Capabilities, Community and Application sections.
   The cards are repeated 4 times; the position is always kept inside the 2nd set and moved by exactly one set width
   whenever it leaves it. A set is identical to the next, so the move is invisible and there is never an empty edge. */
(() => {
  const el = document.getElementById('histSwiper'), track = document.getElementById('histTrack');
  if (!el || !track || typeof Swiper === 'undefined' || !window.gsap) return;
  const bar = document.getElementById('histBar'), sec = el.closest('section');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const originals = [...track.children], n = originals.length;
  for (let k = 0; k < 3; k++) originals.forEach(c => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); d.querySelectorAll('a,button').forEach(x => x.tabIndex = -1); track.appendChild(d); });
  const gap = parseFloat(getComputedStyle(track).columnGap) || 40;
  const useCpad = el.hasAttribute('data-lead');                 /* full-bleed rail: cards start at the container edge */
  const lead = () => useCpad ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cpad')) || 0) : 0;
  const SPEED = +el.dataset.speed || 55;                         /* px per second; data-speed on the slider overrides it */
  const sw = new Swiper(el, {
    slidesPerView: 'auto', spaceBetween: gap, slidesOffsetBefore: lead(),
    freeMode: { enabled: true, momentum: false }, resistanceRatio: 0, touchStartPreventDefault: false
  });
  let loopW = 1, m0 = 0, visible = false, hover = false, touching = false, glideTw = null, goal = 0, resumeAt = 0;
  const slides = () => sw.slides;
  const geom = () => { const s = slides(); loopW = Math.max(1, s[n].offsetLeft - s[0].offsetLeft); m0 = lead() - s[0].offsetLeft; };
  const wrap = m => { let d = m0 - m; if (d < loopW || d >= 2 * loopW) { d = loopW + (((d - loopW) % loopW) + loopW) % loopW; return m0 - d; } return m; };
  const set = m => { sw.setTransition(0); sw.setTranslate(m); sw.updateProgress(); sw.updateSlidesClasses(); };
  const frac = () => ((((m0 - sw.translate) % loopW) + loopW) % loopW) / loopW;
  const paint = () => { if (bar) gsap.set(bar, { scaleX: .08 + frac() * .92 }); };
  const place = f => { sw.update(); geom(); set(m0 - loopW - f * loopW); paint(); };
  place(0);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const f = frac(); if (glideTw) { glideTw.kill(); glideTw = null; } place(f); }, 120); });
  addEventListener('load', () => place(frac()));
  sw.on('setTranslate', paint);
  sw.on('touchStart', () => { touching = true; if (glideTw) { glideTw.kill(); glideTw = null; } sw.setTransition(0); });
  sw.on('touchEnd', () => { touching = false; set(wrap(sw.translate)); resumeAt = performance.now() + 700; });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    el.addEventListener('pointerenter', () => { hover = true; });
    el.addEventListener('pointerleave', () => { hover = false; resumeAt = performance.now() + 300; });
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .1 }).observe(sec);
  gsap.ticker.add((t, dt) => {
    if (reduced || !visible || hover || touching || glideTw || performance.now() < resumeAt || document.hidden) return;
    set(wrap(sw.translate - SPEED * Math.min(dt, 100) / 1000));
  });
  const glide = dir => {
    const pitch = slides()[1].offsetLeft - slides()[0].offsetLeft;
    goal = (glideTw ? goal : sw.translate) - dir * pitch;
    if (glideTw) glideTw.kill();
    const from = { v: sw.translate };
    glideTw = gsap.to(from, { v: goal, duration: reduced ? 0 : .8, ease: 'power3.out',
      onUpdate: () => set(from.v),
      onComplete: () => { glideTw = null; set(wrap(sw.translate)); resumeAt = performance.now() + 1500; } });
  };
  document.getElementById('hPrev').addEventListener('click', () => glide(-1));
  document.getElementById('hNext').addEventListener('click', () => glide(1));
})();
