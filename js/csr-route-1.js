/* CSR design route 1: doors, sliding sheets, hero drift. Helpers come from js/csr-routes.js */
(() => {
const { $, $$, reduced, autoplay } = window.CSR;

/* focus areas: the door under the pointer or keyboard focus opens */
const doors = $$('.door');
const openDoor = d => doors.forEach(x => x.classList.toggle('on', x === d));
doors.forEach(d => { d.addEventListener('pointerenter', () => openDoor(d)); d.addEventListener('focus', () => openDoor(d)); });
/* they also open one after another on their own (on small screens every door is already open) */
autoplay($('#doors'), 5200, () => openDoor(doors[(doors.findIndex(d => d.classList.contains('on')) + 1) % doors.length]));

/* sheets: one taller than the screen holds only once its last line is showing */
const sheets = $$('.ch');
const setStick = () => sheets.forEach(s => s.style.setProperty('--stick', `${Math.min(0, innerHeight - s.offsetHeight)}px`));
setStick(); addEventListener('resize', setStick);
const ro = new ResizeObserver(setStick); sheets.forEach(s => ro.observe(s));

if (reduced) return;
gsap.fromTo('.p-hero .bg', { yPercent: 0 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } });
})();
