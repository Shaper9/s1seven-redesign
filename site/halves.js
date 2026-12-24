// Halves: supplier on the left, buyer on the right, half a certificate each. Scrolling brings them onto the same page.
import { gsap, ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase } from './vendor.js';
import { reduced } from './stage.js';
import { headerWith, quotes, foot, industries, logoLoop, systems, DEMO, FREE } from './sections.js';
import { check, wireCheck } from './check.js';
import { words, tryout, fields, marquee, voices } from './motion.js';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase);
CustomEase.create('glide', '0.65,0,0.1,1');
CustomEase.create('settle', '0.16,1,0.3,1');

// Property, what the supplier declares, what the buyer needs, and where the buyer's row sits before the two are lined up. Example data.
const ROWS = [['Grade', 'S355J2', 'S355J2', 2], ['Carbon', '0.16 %', 'max 0.20 %', 4], ['Yield', '391 MPa', 'min 355 MPa', 0], ['Tensile', '548 MPa', '470 to 630 MPa', 3], ['Impact, −20 °C', '61 J', 'min 27 J', 1]];
const LATE = 4; // the row that arrives empty
const CAPS = [
  ['Usually, each side has its own.', 'The supplier has a certificate. The buyer has a specification. Nobody has both.'],
  ['S1Seven lines them up.', 'Requirements become rules, results become data, and every line meets its match.'],
  ['What’s missing shows up first.', 'A gap blocks the certificate before it is issued, while it is still easy to fix.'],
  ['Signed once, for both sides.', 'Either side can verify in seconds who issued it and that nothing has changed.'],
];
const STEPS = [
  ['b', 'The buyer writes a digital specification', 'Grades, chemical limits, mechanical properties: everything the purchase depends on, set up in the Schema Builder.'],
  ['s', 'The supplier declares against it', 'The same requirements arrive on the supplier’s side, ready to be filled in with real results.'],
  ['s', 'The rules are checked before issue', 'A declaration that doesn’t conform is blocked, or goes through a defined exception process.'],
  ['b', 'The buyer receives data, not paper', 'Verified values go straight into quality work, goods receiving and the ERP.'],
];
const STOP = {
  s: ['Suppliers can stop', ['retyping results for every customer', 'preparing the same certificate twice', 'hearing about errors from the customer'], 'An aluminium producer kept getting complaints about formal certificate errors. After switching to digital schemas and verifiable issuance, its customer reported no more.'],
  b: ['Buyers can stop', ['checking the same requirements over and over', 'finding errors at goods receiving', 'typing PDF values into the ERP'], 'A steel importer uses S1Seven to turn its purchasing specifications into digital rules, and has suppliers issue certificates against them.'],
};
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SIGN = 'M4 62C30 20 58 8 62 30C66 56 22 84 30 92C40 102 92 30 104 34C114 38 88 76 100 78C114 80 138 40 150 42C160 44 138 76 150 78C176 82 196 16 220 14C240 13 214 78 232 80C252 82 268 44 284 46C298 48 280 76 296 76C318 76 350 58 396 52';

const NAV = [['How it works', 'story'], ['Both sides', 'sides'], ['Try the check', 'try'], ['Industries', 'industries']];
const layer = (side) => `<div class="side ${side}"${side === 'b' ? ' aria-hidden="true"' : ''}>${side === 's' ? '<h1 class="h-big"><span>On the same page.</span></h1>' : '<div class="h-big"><span>On the same page.</span></div>'}
${CAPS.map(([a, b]) => `<article class="h-cap">${side === 's' ? `<h2>${a}</h2>` : `<div class="h2">${a}</div>`}<p>${b}</p></article>`).join('')}</div>`;
const strike = ([title, items, story]) => `<h2>${title}</h2><ul>${items.map((t) => `<li><span>${t}</span></li>`).join('')}</ul><p>${story}</p>`;

const html = () => `<div class="tops"><div class="t-b">${headerWith(NAV)}</div><div class="t-s" aria-hidden="true">${headerWith(NAV)}</div></div>
<div id="smooth-wrapper"><main id="smooth-content">
<section class="h-scene" id="story">${layer('s')}${layer('b')}
<div class="h-who s"><h2>Supplier</h2><p>You declare the values. S1Seven checks them against what your customer needs before the certificate is issued.</p><a class="btn" href="${DEMO}">Book a demo</a></div>
<div class="h-who b"><h2>Buyer</h2><p>You set the requirements once. What you receive has already been checked against them.</p><a class="btn" href="${FREE}">Sign up</a></div>
<div class="h-doc"><div class="l"><header><b>Supplier declares</b></header>${ROWS.map(([a, v], i) => `<div class="row"><span>${a}</span><b>${i === LATE ? `<i class="gap">missing</i><i class="late">${v}</i>` : v}</b></div>`).join('')}<footer>Heat MC-4921</footer></div>
<div class="r"><header><b>Buyer needs</b></header>${ROWS.map(([, , n], i) => `<div class="row"><span>${n}</span><em>${tick}</em></div>`).join('')}<footer><strong>Signed and issued</strong></footer></div>
<svg class="sign" viewBox="0 0 400 104" aria-hidden="true"><path d="${SIGN}" fill="none"/></svg></div>
<button class="h-grip" type="button" role="slider" aria-label="Move between the supplier’s side and the buyer’s side" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M12 5l-7 7 7 7M28 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<div class="h-grow" aria-hidden="true"></div></section>

<section class="h-path"><h2>One requirement, there and back</h2><div>
<svg viewBox="-60 0 520 1200" aria-hidden="true"><path class="bg" d="M400 130C160 130 0 210 0 430C0 540 240 520 240 600C240 670 0 650 0 760"/><path class="bg" d="M0 760C0 960 400 860 400 1060"/><path class="p1" d="M400 130C160 130 0 210 0 430C0 540 240 520 240 600C240 670 0 650 0 760"/><path class="p2" d="M0 760C0 960 400 860 400 1060"/><g class="sheet"><rect x="-27" y="-35" width="54" height="70" rx="7"/><path d="M-15-19H9M-15-8H15M-15 3H6"/><path class="ok" d="M-10 17l6 6 13-14"/></g></svg>
<ol>${STEPS.map(([s, a, b]) => `<li class="${s}"><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>

<section class="h-stop" id="sides"><div class="s">${strike(STOP.s)}</div><div class="b">${strike(STOP.b)}</div></section>
<section class="f-try" id="try"><div><h2>Now sit on the supplier’s side</h2><p>The buyer’s limits stay where they are. Change what you declare and see if the certificate can still go out.</p></div>${check}</section>
${industries}
${logoLoop}
<div id="voices">${quotes}</div>
${systems}
<section class="h-close"><div class="s"><h2>Get on the same page.</h2></div><div class="b" aria-hidden="true"><div class="h2">Get on the same page.</div></div><div class="cta"><a class="btn" href="${DEMO}">Book a demo</a><a class="btn" href="${FREE}">Sign up</a></div></section>
${foot}</main></div>`;

export function mount(app) {
  app.innerHTML = html(); document.body.classList.toggle('still', reduced);
  const $ = (q) => app.querySelector(q), $$ = (q) => [...app.querySelectorAll(q)], undo = [], root = document.body.style;
  let dead = false, smoother = null, scene = null, wiggle = null;
  const on = (el, e, f, o) => { el.addEventListener(e, f, o); undo.push(() => el.removeEventListener(e, f, o)); };
  $$('.t-s a, .t-s button').forEach((e) => { e.tabIndex = -1; });
  on(app, 'click', (e) => { const g = e.target.closest('[data-go]'); if (!g) return; e.preventDefault(); const id = g.dataset.go, y = id === 'top' ? 0 : id === 'story' && scene ? scene.start + (scene.end - scene.start) * 0.24 : null;
    if (smoother) gsap.to(smoother, { scrollTop: y ?? smoother.offset(`#${id}`, 'top top'), duration: 1.6, ease: 'glide', overwrite: true }); else y === null ? $(`#${id}`).scrollIntoView() : scrollTo(0, y); });
  undo.push(wireCheck(app, gsap, reduced), seam());

  // The line between the two sides. Whoever drags it away from the middle loses sight of the other half.
  function seam() {
    const grip = $('.h-grip'), box = $('.h-scene'), s = { x: 50 }; let held = false;
    const put = () => { root.setProperty('--x', `${s.x}%`); root.setProperty('--hx', `${s.x}%`); grip.setAttribute('aria-valuenow', Math.round(s.x)); grip.setAttribute('aria-valuetext', s.x > 60 ? 'Supplier only' : s.x < 40 ? 'Buyer only' : 'Both sides'); $('.h-doc .r').classList.toggle('blind', s.x > 60); $('.h-doc .l').classList.toggle('blind', s.x < 40); $('.h-who.b').classList.toggle('off', s.x > 60); $('.h-who.s').classList.toggle('off', s.x < 40); };
    const to = (x, d = 0.5, ease = 'settle') => gsap.to(s, { x: gsap.utils.clamp(14, 86, x), duration: reduced ? 0 : d, ease, overwrite: true, onUpdate: put, onComplete: put });
    const move = (e) => { if (held) { const r = box.getBoundingClientRect(); to(((e.clientX - r.left) / r.width) * 100, 0.25, 'power3.out'); } };
    const drop = () => { if (!held) return; held = false; if (Math.abs(s.x - 50) < 9) to(50); };
    on(grip, 'pointerdown', (e) => { wiggle?.kill(); held = true; grip.setPointerCapture(e.pointerId); e.preventDefault(); }); on(grip, 'pointermove', move); on(grip, 'pointerup', drop); on(grip, 'pointercancel', drop);
    on(grip, 'keydown', (e) => { const k = { ArrowLeft: -6, ArrowRight: 6 }[e.key]; if (k) { wiggle?.kill(); e.preventDefault(); to(s.x + k, 0.2); } });
    put(); box.back = () => { if (s.x !== 50 && !held) to(50, 0.4); }; box.nudge = () => { wiggle = gsap.timeline().to(s, { x: 57, duration: 0.6, ease: 'power2.inOut', onUpdate: put }).to(s, { x: 44, duration: 0.8, ease: 'power2.inOut', onUpdate: put }).to(s, { x: 50, duration: 0.7, ease: 'power2.inOut', onUpdate: put }); };
    return () => { wiggle?.kill(); gsap.killTweensOf(s); root.removeProperty('--x'); root.removeProperty('--hx'); };
  }

  const ctx = gsap.context(() => {
    if (reduced) return;
    smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.15, smoothTouch: false });
    scene = story(); path(); stops(); tryout(); fields(); marquee(); voices(); close();
    ScrollTrigger.create({ trigger: '.h-path', start: 'top 70px', end: 1e7, onToggle: (s) => $('.tops').classList.toggle('past', s.isActive) });
  }, app);

  function story() {
    const W = innerWidth, H = innerHeight, big = W > 900, left = $('.h-doc .l'), right = $('.h-doc .r'), rowsR = $$('.h-doc .r .row'), rowsL = $$('.h-doc .l .row'), ticks = $$('.h-doc .row path'), caps = [0, 1, 2, 3].map((i) => $$(`.side .h-cap:nth-of-type(${i + 1})`)), box = $('.h-scene').getBoundingClientRect(), d = $('.h-doc').getBoundingClientRect(), rh = rowsR[0].offsetHeight;
    const cut = `inset(${d.top - box.top}px ${box.right - d.right}px ${box.bottom - d.bottom}px ${d.left}px round 18px)`;
    gsap.timeline({ defaults: { ease: 'glide', duration: 1.5 }, delay: 0.25, onComplete: () => { if (!dead && scrollY < 10) $('.h-scene').nudge(); } })
      .from('.side.s .h-big span', { yPercent: -46 }, 0).from('.side.b .h-big span', { yPercent: 46 }, 0)
      .from(left.parentElement, { autoAlpha: 0, duration: 0.6, ease: 'none' }, 0.1).from(left, { y: -90 }, 0.15).from(right, { y: 90 }, 0.15)
      .from('.h-doc .row path', { drawSVG: '0%', duration: 0.4, stagger: 0.08, ease: 'power2.out' }, 1.35).from('.h-doc .sign path', { drawSVG: '0%', duration: 1, ease: 'power1.inOut' }, 1.5)
      .from('.h-who > *', { y: 24, autoAlpha: 0, duration: 1, ease: 'settle', stagger: 0.06 }, 0.8).from('.h-grip', { scale: 0, duration: 0.9, ease: 'back.out(1.8)' }, 1.4);

    const T = gsap.timeline({ defaults: { ease: 'glide' }, scrollTrigger: { trigger: '.h-scene', start: 'top top', end: () => `+=${innerHeight * (big ? 5.4 : 4.8)}`, pin: true, scrub: 0.6, anticipatePin: 1, onUpdate: (s) => { if (s.progress > 0.005) { wiggle?.kill(); $('.h-scene').back(); } } } });
    const cap = (i, at, out) => { T.fromTo(caps[i][0], { autoAlpha: 0, y: -36 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, at).fromTo(caps[i][1], { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, at); T.to(caps[i], { autoAlpha: 0, duration: 0.25, ease: 'none' }, out); };
    // 1. come apart
    T.to('.side.s .h-big', { y: -H * 0.42, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 0.05).to('.side.b .h-big', { y: H * 0.42, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 0.05).to('.h-who, .h-grip', { autoAlpha: 0, duration: 0.35, ease: 'none' }, 0.05);
    T.to(ticks, { drawSVG: '100% 100%', duration: 0.25, stagger: 0.03 }, 0.1).set('.h-doc em', { opacity: 0 }, 0.5).set('.h-doc em', { opacity: 1 }, 2.84).set(ticks[LATE].closest('em'), { opacity: 0 }, 2.845).set(ticks[LATE].closest('em'), { opacity: 1 }, 4.05).to('.h-doc .sign path', { drawSVG: '100% 100%', duration: 0.4 }, 0.1).set('.h-doc .sign', { opacity: 0 }, 0.5).set('.h-doc .sign', { opacity: 1 }, 4.55).to('.h-doc strong', { autoAlpha: 0, duration: 0.25 }, 0.1);
    T.to(left, { x: big ? -W * 0.105 : -8, y: big ? -6 : -24, rotation: big ? -5 : -3.5, duration: 0.95 }, 0.3).to(right, { x: big ? W * 0.105 : 8, y: big ? 34 : 46, rotation: big ? 4 : 3, duration: 0.95 }, 0.3);
    rowsR.forEach((r, i) => T.to(r, { y: (ROWS[i][3] - i) * rh, duration: 0.8 }, 0.35 + i * 0.03));
    T.to('.h-doc .late', { autoAlpha: 0, duration: 0.1 }, 0.6).to('.h-doc .gap', { autoAlpha: 1, duration: 0.1 }, 0.7);
    cap(0, 0.85, 1.75);
    // 2. line up
    cap(1, 2.05, 3.0);
    T.to([left, right], { x: 0, y: 0, rotation: 0, duration: 1.0 }, 1.9); rowsR.forEach((r, i) => T.to(r, { y: 0, duration: 0.75 }, 2.1 + i * 0.09));
    T.fromTo(ticks.filter((_, i) => i !== LATE), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.2, stagger: 0.08, ease: 'power2.out', immediateRender: false }, 2.85);
    // 3. the gap
    cap(2, 3.2, 4.3);
    T.to([rowsL[LATE], rowsR[LATE]], { '--bad': 1, duration: 0.15, ease: 'none' }, 3.2).to('.h-doc', { keyframes: { x: [0, -9, 8, -5, 3, 0] }, duration: 0.35, ease: 'none' }, 3.25);
    T.to('.h-doc .gap', { autoAlpha: 0, duration: 0.12 }, 3.9).to('.h-doc .late', { autoAlpha: 1, duration: 0.15 }, 3.98).to([rowsL[LATE], rowsR[LATE]], { '--bad': 0, duration: 0.2, ease: 'none' }, 4.0).fromTo(ticks[LATE], { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.2, ease: 'power2.out', immediateRender: false }, 4.05);
    // 4. one signature across both
    cap(3, 4.5, 5.55);
    T.fromTo('.h-doc .sign path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'none', immediateRender: false }, 4.55).to('.h-doc strong', { autoAlpha: 1, duration: 0.2 }, 5.05);
    // 5. the page becomes the page
    T.fromTo('.h-grow', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18, ease: 'none' }, 5.5).fromTo('.h-grow', { clipPath: cut }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.95, ease: 'power2.inOut' }, 5.6).to('.tops', { '--open': 1, duration: 0.2, ease: 'none' }, 6.2).set({}, {}, 7.15);
    return T.scrollTrigger;
  }

  function path() {
    
    const T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.h-path > div', start: 'top 62%', end: 'bottom 72%', scrub: 0.5 } }), ride = (p, at, d) => T.to('.sheet', { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] }, duration: d, immediateRender: at === 0 }, at);
    ride('.h-path .p1', 0, 2.2); ride('.h-path .p2', 2.35, 1);
    T.fromTo('.h-path .p1', { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.2 }, 0).fromTo('.h-path .p2', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 }, 2.35).to('.sheet', { '--ok': 1, duration: 0.12 }, 2.18);
    $$('.h-path li').forEach((li, i) => gsap.from(li.children, { y: 40, autoAlpha: 0, duration: 1, ease: 'settle', stagger: 0.08, scrollTrigger: { trigger: li, start: 'top 72%' } }));
  }
  function stops() {
    $$('.h-stop > div').forEach((side, i) => {
      gsap.from(side.querySelectorAll('h2, li'), { y: 50, autoAlpha: 0, duration: 1.1, ease: 'settle', stagger: 0.08, scrollTrigger: { trigger: side, start: 'top 68%' } });
      gsap.timeline({ scrollTrigger: { trigger: side.querySelector('ul'), start: i ? 'top 52%' : 'top 60%', end: 'bottom 46%', scrub: 0.4 } }).fromTo(side.querySelectorAll('li span'), { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 1, stagger: 0.8, ease: 'power1.inOut' }).to(side.querySelectorAll('li'), { opacity: 0.55, duration: 0.5, stagger: 0.8 }, 0.7);
    });
  }
  function close() {
    const st = { trigger: '.h-close', start: 'top 85%', end: 'top 12%', scrub: 0.5 };
    gsap.fromTo('.h-close .s h2', { yPercent: -70 }, { yPercent: 0, ease: 'power2.out', scrollTrigger: st }); gsap.fromTo('.h-close .b .h2', { yPercent: 70 }, { yPercent: 0, ease: 'power2.out', scrollTrigger: st });
  }

  const w0 = innerWidth; let t = 0, again = null;
  on(window, 'resize', () => { clearTimeout(t); if (innerWidth !== w0) t = setTimeout(() => { if (!dead) { api(); again = mount(app); } }, 250); });
  function api() { if (dead) return again?.(); dead = true; undo.forEach((f) => f()); ctx.revert(); smoother?.kill(); document.body.classList.remove('still'); }
  return api;
}
