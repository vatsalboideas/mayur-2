/* Turns off the "appear from below" entrance animations (page-load intros and scroll reveals).
   Loaded right after GSAP and before the page scripts. What it leaves alone:
   - scrubbed tweens (parallax, scroll-linked effects, pinned sections),
   - anything created after the page has booted without a scroll trigger (hover, slider, click motion).
   Skipped tweens simply leave the element in its final, natural state. */
(() => {
  if (!window.gsap) return;
  let booting = true;
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => { booting = false; }, 0));

  const scrubbed = v => !!(v && v.scrollTrigger && typeof v.scrollTrigger === 'object' && v.scrollTrigger.scrub);
  const reveal = v => !!(v && v.scrollTrigger && !scrubbed(v));
  const skip = v => !scrubbed(v) && (reveal(v) || booting);
  const finish = v => { if (v && typeof v.onComplete === 'function') { try { v.onComplete(); } catch (_) {} } };
  const DROP = ['scrollTrigger', 'duration', 'delay', 'ease', 'stagger', 'onComplete', 'onUpdate', 'onStart', 'overwrite', 'clearProps', 'immediateRender', 'paused', 'repeat', 'yoyo', 'repeatDelay'];
  const endState = to => { const o = {}; Object.keys(to || {}).forEach(k => { if (!DROP.includes(k)) o[k] = to[k]; }); return o; };
  const none = () => gsap.set({}, {});

  const from = gsap.from, fromTo = gsap.fromTo;
  gsap.from = function (t, v) { if (skip(v)) { finish(v); return none(); } return from.apply(this, arguments); };
  gsap.fromTo = function (t, a, b) { if (skip(b)) { gsap.set(t, endState(b)); finish(b); return none(); } return fromTo.apply(this, arguments); };

  const TL = gsap.core && gsap.core.Timeline && gsap.core.Timeline.prototype;
  if (TL) {
    const tFrom = TL.from, tFromTo = TL.fromTo;
    const live = tl => !scrubbed(tl.vars) && (booting || !!(tl.vars && tl.vars.scrollTrigger));
    TL.from = function (t, v) { if (live(this) && !scrubbed(v)) { finish(v); return this; } return tFrom.apply(this, arguments); };
    TL.fromTo = function (t, a, b) { if (live(this) && !scrubbed(b)) { gsap.set(t, endState(b)); finish(b); return this; } return tFromTo.apply(this, arguments); };
  }
})();
