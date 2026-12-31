/* CSR design route 2: following index, education tabs, caption gallery, hero drift. Helpers come from js/csr-routes.js */
(() => {
const { $, $$, reduced, autoplay } = window.CSR;

/* index: marks the area being read and fills its line as the area goes by */
const bar = $('#rail ol'), links = $$('#rail a'), areas = links.map(a => $(a.getAttribute('href')));
let cur = -1;
const track = () => {
  const line = innerHeight * .4; let now = 0;
  areas.forEach((s, i) => {
    const r = s.getBoundingClientRect();
    if (r.top <= line) now = i;
    links[i].style.setProperty('--p', Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3));
  });
  if (now === cur) return; cur = now;
  links.forEach((a, i) => { a.classList.toggle('on', i === now); if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: links[now].offsetLeft - 24, behavior: reduced ? 'auto' : 'smooth' });
};
track(); addEventListener('scroll', track, { passive: true }); addEventListener('resize', track);

/* education tabs */
const tabs = $$('.tabs [role="tab"]');
const pick = t => {
  tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  ScrollTrigger.refresh(); track();
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(t));
  t.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const n = tabs[(i + 1) % tabs.length]; pick(n); n.focus(); });
});

/* gallery: the picture follows the caption under the pointer or keyboard focus */
const caps = $$('#gx .pic');
const show = c => caps.forEach(x => x.classList.toggle('on', x === c));
caps.forEach(c => { c.addEventListener('pointerenter', () => show(c)); c.addEventListener('focus', () => show(c)); });
/* it also moves on by itself; on small screens the strip slides along until the reader touches it */
const gx = $('#gx');
const endAuto = autoplay(gx, 3200, () => {
  const n = caps[(caps.findIndex(c => c.classList.contains('on')) + 1) % caps.length]; show(n);
  if (gx.scrollWidth > gx.clientWidth + 1) gx.scrollTo({ left: n.parentElement.offsetLeft - caps[0].parentElement.offsetLeft, behavior: 'smooth' });
});
gx.addEventListener('touchstart', endAuto, { once: true, passive: true });

if (reduced) return;
$$('.r-col').forEach(c => gsap.to(c, { yPercent: +c.dataset.drift, ease: 'none', scrollTrigger: { trigger: '.r-hero', start: 'top top', end: 'bottom top', scrub: true } }));
})();
