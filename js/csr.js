(() => {
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
if (reduced) root.classList.add('reduced');
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- word splitting ---------- */
$$('[data-words]').forEach(el => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
});

/* ---------- mobile nav ---------- */
const mBtn = $('#menuBtn'), mNav = $('#mnav');
mBtn.addEventListener('click', () => { const o = mNav.hidden; mNav.hidden = !o; mBtn.setAttribute('aria-expanded', o); mBtn.textContent = o ? 'Close' : 'Menu'; $('#hdr').classList.toggle('on-dark', o); });
$$('a', mNav).forEach(a => a.addEventListener('click', () => { mNav.hidden = true; mBtn.textContent = 'Menu'; mBtn.setAttribute('aria-expanded', false); }));

/* ---------- count-up: every .num reads its own text ("41,000+", "₹1.5 Cr", "80+ kW") ---------- */
const parts = el => { const m = el.textContent.trim().match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/); return m && { pre: m[1], n: parseFloat(m[2].replace(/,/g, '')), dec: (m[2].split('.')[1] || '').length, suf: m[3] }; };
const fmt = (n, dec) => dec ? n.toFixed(dec) : Math.round(n).toLocaleString('en-IN');
const nums = $$('.num').map(el => ({ el, p: parts(el) })).filter(x => x.p);
const countUp = ({ el, p }) => {
  if (el.dataset.done) return; el.dataset.done = 1;
  const o = { v: 0 };
  gsap.to(o, { v: p.n, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = p.pre + fmt(o.v, p.dec) + p.suf; }, onComplete: () => { el.textContent = p.pre + fmt(p.n, p.dec) + p.suf; } });
};

/* ================= WebGL: one coated-fabric surface for the whole page ================= */
const fabric = { color: new THREE.Color('#EAE5DD'), amp: { v: 1 }, scroll: 0, mx: 0, my: 0 };
let glOK = false;
try {
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
  camera.position.set(0, 0, 6);
  const uniforms = {
    uTime: { value: 0 }, uAmp: { value: 1 }, uScroll: { value: 0 },
    uColor: { value: fabric.color }, uMouse: { value: new THREE.Vector2() }, uLight: { value: new THREE.Vector3(.4, .6, .9) }
  };
  const noise = `
    vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
    vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
    vec4 perm(vec4 x){return mod289(((x*34.)+1.)*x);}
    vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
    float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
      vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
      vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
      i=mod289(i);vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
      float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
      vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
      vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
      return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
  const vert = noise + `
    uniform float uTime,uAmp,uScroll; uniform vec2 uMouse;
    varying vec3 vN; varying vec2 vUv; varying float vH;
    float h(vec2 p){
      float t=uTime*.05; vec2 q=p+vec2(0.,uScroll*1.6);
      float f=snoise(vec3(q*.28,t))*.6+snoise(vec3(q*.62+3.,t*1.3))*.2+snoise(vec3(q*1.3-7.,t*1.6))*.05;
      float d=length(p-uMouse*vec2(3.2,1.8)); f+=.18*exp(-d*d*.9);
      return f*uAmp;}
    void main(){ vUv=uv; vec3 p=position; float e=.04;
      float c=h(p.xy); float dx=h(p.xy+vec2(e,0.))-c; float dy=h(p.xy+vec2(0.,e))-c;
      vN=normalize(vec3(-dx/e,-dy/e,1.)); vH=c; p.z+=c*.9;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const frag = noise + `
    precision highp float; uniform vec3 uColor,uLight; uniform float uTime;
    varying vec3 vN; varying vec2 vUv; varying float vH;
    void main(){
      // pebble grain of coated fabric / artificial leather
      vec2 g=vUv*vec2(260.,150.); float gr=snoise(vec3(g,1.))*.5+snoise(vec3(g*2.1,4.))*.25;
      vec3 n=normalize(vN*vec3(.55,.55,1.)+vec3(gr*.035,gr*.03,0.));
      vec3 L=normalize(uLight); float dif=clamp(dot(n,L),0.,1.);
      float lum=dot(uColor,vec3(.299,.587,.114));
      float spec=pow(clamp(dot(reflect(-L,n),vec3(0.,0.,1.)),0.,1.),24.)*mix(.12,.035,lum);
      float shade=mix(.88,1.035,dif)+vH*.03;
      vec3 col=uColor*shade+spec;
      col=mix(col,uColor,.18*smoothstep(.3,.95,lum));
      float vig=smoothstep(1.25,.25,length(vUv-.5)); col*=mix(.94,1.,vig);
      gl_FragColor=vec4(col,1.);}`;
  const geo = new THREE.PlaneGeometry(12, 7, 220, 130);
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag });
  const mesh = new THREE.Mesh(geo, mat); mesh.rotation.x = -.18; scene.add(mesh);
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    const s = Math.max(1, (w / h) / 1.6); mesh.scale.set(s * 1.05, 1.05 * Math.max(1, 1.2 / (w / h)), 1); camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);
  const mouse = new THREE.Vector2();
  addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); });
  let t0 = performance.now();
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    uniforms.uTime.value = reduced ? 0 : t;
    uniforms.uMouse.value.lerp(mouse, .04);
    uniforms.uAmp.value = fabric.amp.v;
    uniforms.uScroll.value += (fabric.scroll - uniforms.uScroll.value) * .08;
    uniforms.uLight.value.set(.4 + uniforms.uMouse.value.x * .5, .6 + uniforms.uMouse.value.y * .4, .9);
    mesh.rotation.y = uniforms.uMouse.value.x * .05; mesh.rotation.x = -.18 + uniforms.uMouse.value.y * .04;
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);
  glOK = true;
} catch (e) { root.classList.add('no-webgl'); }
$$('[data-fabric]').forEach(s => s.style.setProperty('--sec-bg', s.dataset.fabric));


/* ================= Smooth scroll + GSAP ================= */
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduced && window.Lenis) {
  lenis = new Lenis({ lerp: .085, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id);
  if (t === null) return; e.preventDefault();
  lenis ? lenis.scrollTo(t, { duration: 1.6 }) : (t === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' }));
}));

/* header: hide on scroll down, tint over dark sections */
const hdr = $('#hdr'); let lastY = scrollY;
if (lastY > 80) hdr.classList.add('is-solid');
requestAnimationFrame(() => hdr.classList.add('hdr-ready'));
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => {
  const y = self.scroll(), dy = y - lastY;
  if (Math.abs(dy) >= 160) hdr.classList.remove('hdr-ready');
  hdr.classList.toggle('is-solid', y > 80);
  if (Math.abs(dy) >= 160) { void hdr.offsetWidth; hdr.classList.add('hdr-ready'); }
  if (mNav.hidden && y > 300 && dy > 0 && dy < 160) hdr.classList.add('is-hidden');
  else if (dy < -4 || y <= 80) hdr.classList.remove('is-hidden');
  lastY = y;
  fabric.scroll = self.progress;
}});
$$('[data-dark]').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 60px', end: 'bottom 60px', toggleClass: { targets: hdr, className: 'on-dark' } }));

/* fabric re-tint: whichever section sits under the viewport centre */
const fabSecs = $$('[data-fabric]'); let activeFab = null;
const pickFabric = () => {
  const mid = innerHeight * .5; let s = fabSecs[0];
  for (const el of fabSecs) { const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { s = el; break; } if (r.top <= mid) s = el; }
  if (s === activeFab) return; activeFab = s;
  const c = new THREE.Color(s.dataset.fabric);
  gsap.to(fabric.color, { r: c.r, g: c.g, b: c.b, duration: 1.2, ease: 'power2.out', overwrite: true });
  gsap.to(fabric.amp, { v: +s.dataset.amp, duration: 1.6, ease: 'power2.out', overwrite: true });
};
gsap.ticker.add(pickFabric);

/* ---------- focus areas: the picture follows the row under the pointer or keyboard focus ---------- */
const areas = $$('.area');
const showArea = a => areas.forEach(x => x.classList.toggle('on', x === a));
areas.forEach(a => { a.addEventListener('pointerenter', () => showArea(a)); a.addEventListener('focus', () => showArea(a)); });

/* ---------- gallery viewer: any picture opens at full size, with previous / next and the arrow keys ---------- */
const lanes = $$('.lane'), viewer = $('#viewer'), vImg = $('#vImg');
const pics = $$('.shot button').sort((a, b) => a.dataset.i - b.dataset.i).map(b => ({ src: $('img', b).getAttribute('src'), alt: $('img', b).alt, cap: $('.shot-cap', b).textContent }));
let vCur = 0;
const showPic = i => {
  vCur = (i + pics.length) % pics.length; const p = pics[vCur];
  vImg.src = p.src; vImg.alt = p.alt; $('#vCap').textContent = p.cap; $('#vCount').textContent = `${vCur + 1} / ${pics.length}`;
};
$('#lanes').addEventListener('click', e => { const b = e.target.closest('.shot button'); if (!b) return; showPic(+b.dataset.i); viewer.showModal(); lenis && lenis.stop(); });
$('#vPrev').addEventListener('click', () => showPic(vCur - 1));
$('#vNext').addEventListener('click', () => showPic(vCur + 1));
$('#vClose').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => lenis && lenis.start());
viewer.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPic(vCur - 1); if (e.key === 'ArrowRight') showPic(vCur + 1); });
/* the rows clip their pictures, which defeats lazy loading: fetch them all as the section gets close */
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); $$('.shot img').forEach(i => { i.loading = 'eager'; }); } }, { rootMargin: '900px 0px' }).observe($('#gallery'));

if (reduced) return;

/* numbers start at zero and count up as they come into view */
nums.forEach(x => {
  const { el, p } = x; el.textContent = p.pre + fmt(0, p.dec) + p.suf;
  ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(x) });
});

/* ---------- hero: the framed picture opens to the full width as you scroll ---------- */
const frame = $('.v-hero-frame'), open = { v: 0 };
const cpad = () => parseFloat(getComputedStyle($('.v-hero-head')).paddingLeft) || 0;
let pad = cpad();
const paintFrame = () => { frame.style.clipPath = `inset(0 ${pad * (1 - open.v)}px round ${20 * (1 - open.v)}px)`; };
addEventListener('resize', () => { pad = cpad(); paintFrame(); });
gsap.to(open, { v: 1, ease: 'none', onUpdate: paintFrame, scrollTrigger: { trigger: '.v-hero', start: 'top top', end: 'bottom 45%', scrub: true } });
gsap.fromTo('.v-hero-frame .bg', { yPercent: 0 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.v-hero', start: 'top top', end: 'bottom top', scrub: true } });

/* ---------- generic reveals ---------- */
$$('.rv-h').forEach(h => {
  h.innerHTML = `<span class="line-mask"><span>${h.innerHTML}</span></span>`;
  gsap.from(h.querySelector('.line-mask>span'), { yPercent: 105, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
});
$$('main .eyebrow').forEach(e => { gsap.from(e, { opacity: 0, x: -16, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%' } }); });

/* word-by-word scrub */
$$('[data-words]').forEach(el => gsap.to(el.querySelectorAll('.w'), { opacity: 1, stagger: .1, ease: 'none',
  scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true } }));

/* ---------- sports: picture drifts inside its frame ---------- */
gsap.fromTo('.v-sports-media .bg', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.v-sports-media', start: 'top bottom', end: 'bottom top', scrub: true } });

/* ---------- gallery rows: endless drift in opposite directions; hover or keyboard focus pauses a row, drag moves it ---------- */
const DRIFT = 105;                                               /* px per second, same as the other sliders (js/hist-swiper.js) */
let galleryOn = false;
new IntersectionObserver(es => { galleryOn = es[0].isIntersecting; }).observe($('#lanes'));
const rows = lanes.map(el => {
  const track = $('.lane-track', el), own = [...track.children], dir = +el.dataset.dir;
  for (let k = 0; k < 2; k++) own.forEach(c => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); $('button', d).tabIndex = -1; track.appendChild(d); });
  el.classList.add('is-live');
  const r = { x: 0, hover: false, focus: false, drag: false, tw: null };
  const loop = () => track.children[own.length].offsetLeft - track.children[0].offsetLeft;
  let w = loop(); addEventListener('resize', () => { const f = r.x / w; w = loop(); r.x = f * w; paint(); });
  const paint = () => { track.style.transform = `translate3d(${-(((r.x % w) + w) % w)}px,0,0)`; };
  r.move = d => { r.x += d; paint(); };
  r.glide = s => {                                               /* arrows: each row jumps one picture along its own direction */
    if (r.tw) r.tw.kill(); const o = { v: 0 }; let last = 0;
    r.tw = gsap.to(o, { v: s * dir * own[0].offsetWidth, duration: .8, ease: 'power3.out', onUpdate: () => { r.move(o.v - last); last = o.v; }, onComplete: () => { r.tw = null; } });
  };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    el.addEventListener('pointerenter', () => { r.hover = true; });
    el.addEventListener('pointerleave', () => { r.hover = false; });
  }
  el.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    r.focus = true; el.scrollLeft = 0; r.x = Math.max(0, e.target.closest('.shot').offsetLeft - track.children[0].offsetLeft - 24); paint();
  });
  el.addEventListener('focusout', () => { r.focus = false; });
  let px = 0, sx = 0, moved = false;
  el.addEventListener('pointerdown', e => { if (e.button) return; r.drag = true; moved = false; px = sx = e.clientX; if (r.tw) { r.tw.kill(); r.tw = null; } });
  addEventListener('pointermove', e => { if (!r.drag) return; if (Math.abs(e.clientX - sx) > 6) moved = true; if (moved) r.move(px - e.clientX); px = e.clientX; });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { r.drag = false; }));
  el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  r.tick = dt => { if (r.hover || r.focus || r.drag || r.tw) return; r.move(dir * DRIFT * dt); };
  return r;
});
gsap.ticker.add((t, dt) => { if (galleryOn && !document.hidden && !viewer.open) rows.forEach(r => r.tick(Math.min(dt, 100) / 1000)); });
$('#gPrev').addEventListener('click', () => rows.forEach(r => r.glide(-1)));
$('#gNext').addEventListener('click', () => rows.forEach(r => r.glide(1)));

/* ---------- footer ---------- */
const fl = $('.foot-line'); fl.innerHTML = fl.textContent.split(' ').map(w => `<span class="line-mask" style="display:inline-block"><span style="display:inline-block">${w}</span></span>`).join(' ');
gsap.from('.foot-line .line-mask>span', { yPercent: 110, duration: 1.2, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: fl, start: 'top 92%' } });

/* ---------- cursor ---------- */
const cur = $('#cursor');
const qx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });

const jumpHash = () => {
  const id = location.hash;
  if (!id || id === '#') return;
  const t = id === '#top' ? 0 : document.querySelector(id);
  if (t == null) return;
  if (lenis) lenis.scrollTo(t, { immediate: true });
  else if (t === 0) scrollTo(0, 0);
  else t.scrollIntoView();
};
addEventListener('load', () => { ScrollTrigger.refresh(); jumpHash(); });
})();
