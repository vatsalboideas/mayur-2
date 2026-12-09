/* Split sections on phones and tablets show as a stack of cards (the card markup is in the HTML and
   hidden above 1100px). This only adds a gentle rise-in as each card scrolls into view. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.split-cards').forEach(sec => {
    sec.classList.add('js-reveal');
    sec.querySelectorAll('.split-copy .slide').forEach(sl => io.observe(sl));
  });
})();
