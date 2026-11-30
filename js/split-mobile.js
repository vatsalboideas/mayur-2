/* Split sections (Vision/Mission, Culture, 5P, Facilities, Materials, Process, Industries) on phones and tablets:
   the pinned two-column layout is replaced by a stack of cards. Each card gets its picture or icon, a number,
   the title and the copy. Desktop is untouched (everything added here is hidden above 1100px). */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.split').forEach(sec => {
    const slides = [...sec.querySelectorAll('.split-copy .slide')];
    if (!slides.length) return;
    const layers = [...sec.querySelectorAll('.split-img .layer')];
    const btns = [...sec.querySelectorAll('.split-list button')];
    const copy = sec.querySelector('.split-copy');
    sec.classList.add('split-cards');

    slides.forEach((sl, i) => {
      const num = '0' + (i + 1);
      /* title */
      if (!sl.querySelector('.mob-t') && btns[i]) {
        sl.insertAdjacentHTML('afterbegin', `<span class="h2 mob-t">${btns[i].textContent.replace('→', '').trim()}</span>`);
      }
      /* picture (markets already build their own .mob-img) */
      const own = sl.querySelector('.mob-img');
      if (own) {
        own.insertAdjacentHTML('beforeend', `<span class="mob-n">${num}</span>`);
      } else if (layers[i]) {
        const L = layers[i], media = document.createElement('div');
        media.className = 'mob-media';
        const src = L.querySelector('.inner') || (L.hasAttribute('data-img') ? L : null);
        const icon = L.querySelector('img');
        if (src) {
          media.classList.add('is-photo');
          const sync = () => { if (src.style.backgroundImage) media.style.backgroundImage = src.style.backgroundImage; };
          sync();
          new MutationObserver(sync).observe(src, { attributes: true, attributeFilter: ['style', 'class'] });
        } else if (icon) {
          media.classList.add('is-icon');
          const c = icon.cloneNode(); c.alt = ''; media.appendChild(c);
        }
        media.insertAdjacentHTML('beforeend', `<span class="mob-n">${num}</span>`);
        sl.prepend(media);
      }
    });

    /* the same sentence on every slide (Culture): show it once above the cards */
    const texts = slides.map(sl => [...sl.children].filter(c => c.matches('p')).map(p => p.textContent.trim()).join('|'));
    if (slides.length > 1 && texts[0] && texts.every(t => t === texts[0])) {
      sec.classList.add('mob-dup');
      const lead = document.createElement('p');
      lead.className = 'h3 mob-lead';
      lead.textContent = texts[0];
      copy.prepend(lead);
    }

    /* gentle rise-in as each card scrolls into view */
    if (!reduced && 'IntersectionObserver' in window) {
      sec.classList.add('js-reveal');
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
      slides.forEach(sl => io.observe(sl));
    }
  });
})();
