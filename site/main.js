// Routes between the studies and wires scroll to each scene's timeline.
import { gsap, ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin } from './vendor.js';
import { DESIGNS } from './designs.js';
import { sections, headerWith, heroCta } from './sections.js';
import { wireCheck } from './check.js';
import { reduced, fontsReady } from './stage.js';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin);
CustomEase.create('snap', '0.5,0,0,1');
CustomEase.create('walk', 'M0,0 C0.03,0 0.04,0.015 0.06,0.035 L0.94,0.965 C0.96,0.985 0.97,1 1,1');
const app = document.getElementById('app');
let live = null, token = 0;

const FIT = `<div class="fit"><label for="fit"><span>Carbon the producer declares</span><output for="fit">0.18 %</output></label><div class="slot"><input id="fit" type="range" min="10" max="34" value="18"></div><div aria-live="polite"><span>Buyer needs max 0.22 %</span><strong>Ready to issue</strong></div></div>`;
const page = (id, d, mod) => `${headerWith([['How it works', 'how'], ['Suppliers', 'suppliers'], ['Buyers', 'buyers'], ['Industries', 'industries']])}
<main id="top"><section class="stage" data-stage><div class="pin">
${id === 'tensile' ? '<svg class="curve" aria-hidden="true"><line class="limit" pathLength="1"/><path class="line"/></svg><div class="limit-l">Buyer’s minimum, 355 MPa</div><div class="read"><b>0</b> MPa</div><div class="yield">Yield 391 MPa</div>' : ''}
<canvas aria-hidden="true"></canvas>
<div class="hero"><h1>${d.title}</h1><p>${d.lead}</p>${id === 'gauge' ? FIT : ''}${mod.controls ?? ''}${id === 'inspect' ? '<div class="cta"><button class="btn" type="button" data-sweep>Check them all</button><span class="found" aria-live="polite">0 checked</span></div>' : heroCta}</div>
${d.chapters.map(([n, h, p], i) => `<article class="ch" data-ch="${i}"><h2>${h}</h2><p>${p}</p></article>`).join('')}
${id === 'inspect' ? '<div class="count" aria-hidden="true"><b>0</b> of 510 checked</div>' : ''}
<ol class="rail" aria-hidden="true">${d.chapters.map(([n]) => `<li><span>${n}</span><i><u></u></i></li>`).join('')}</ol>
${mod.overlay ?? ''}</div></section>${sections(d)}</main>`;

async function show(id) {
  const mine = ++token, d = DESIGNS[id];
  live?.(); live = null; app.innerHTML = ''; document.body.className = id; scrollTo(0, 0);
  document.querySelectorAll('.switch a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + id));
  if (d.own) { const [own] = await Promise.all([import(`./${id}.js`), fontsReady()]); if (mine === token) live = own.mount(app); return; }
  const [mod] = await Promise.all([import(`./${id}.js`), fontsReady()]);
  if (mine !== token) return;
  app.innerHTML = page(id, d, mod);
  const $ = (q) => app.querySelector(q), $$ = (q) => [...app.querySelectorAll(q)], stage = $('[data-stage]'), canvas = $('canvas');
  const Scene = Object.values(mod).find((v) => typeof v === 'function' && /Scene$/.test(v.name));
  let scene = null, off = () => {};
  try { scene = new Scene(canvas); } catch (e) { console.warn('WebGL is not available', e); document.body.classList.add('flat'); }
  if (scene && id === 'tensile') wireCurve(scene, mod, $);
  if (id === 'gauge') off = wireFit(scene, $);
  if (mod.wire) off = mod.wire(scene, $, gsap, (t, secs) => go(t, secs));
  if (scene && id === 'inspect') off = wireGame(scene, $, () => go(d.at[3] + 0.75, 7));

  const span = () => stage.offsetHeight - innerHeight;
  let ride = null; const stop = () => ride?.kill();
  const to = (y, secs) => { stop(); if (reduced) return scrollTo(0, y); const p = { y: scrollY }; ride = gsap.to(p, { y, duration: secs, ease: secs > 20 ? 'walk' : 'power1.inOut', onUpdate: () => scrollTo(0, p.y) }); };
  const go = (t, secs = 1.6) => to(stage.offsetTop + (t / d.end) * span(), secs);
  ['wheel', 'touchstart', 'keydown'].forEach((e) => addEventListener(e, stop, { passive: true }));
  const click = (e) => {
    const g = e.target.closest('[data-go]')?.dataset.go; if (!g) return; e.preventDefault();
    if (g === 'top') to(0, 1.2); else if (g === 'how') go(d.at[0] + 0.35); else to($(`#${g}`).getBoundingClientRect().top + scrollY - 40, 1.6);
  };
  app.addEventListener('click', click);
  const uncheck = wireCheck(app, gsap, reduced);

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.7 } });
    if (scene) mod.story(gsap, tl, scene);
    tl.to('.hero', { autoAlpha: 0, y: reduced ? 0 : -50, duration: 0.5 }, 0.15);
    $$('.ch').forEach((c, i) => {
      const last = i === d.chapters.length - 1, out = (d.at[i + 1] ?? 0) - (id === 'mill' ? 0.6 : 0.42);
      tl.fromTo(c, { autoAlpha: 0, y: reduced ? 0 : 36 }, { autoAlpha: 1, y: 0, duration: 0.36 }, d.at[i] - 0.3);
      if (!last) tl.to(c, { autoAlpha: 0, y: reduced ? 0 : -36, duration: 0.3 }, out);
      tl.fromTo($$('.rail u')[i], { scaleX: 0 }, { scaleX: 1, duration: (last ? d.end - 0.5 : d.at[i + 1] - 0.35) - d.at[i] + 0.3, ease: 'none' }, d.at[i] - 0.3);
    });
    tl.fromTo('.rail', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.7);
    if (id === 'tensile') tl.fromTo('.limit', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, 0.9).fromTo('.limit-l', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 1.3).fromTo('.read', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 2.1);
    if (id === 'inspect') tl.fromTo('.count', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.9).to('.count', { autoAlpha: 0, duration: 0.3 }, 4.9);
    tl.set({}, {}, d.end);
    if (!reduced) {
      const split = SplitText.create('.hero h1', { type: 'lines', mask: 'lines', linesClass: 'ln' });
      gsap.from(split.lines, { yPercent: 110, duration: 1.15, ease: 'snap', stagger: 0.09, delay: 0.15, onComplete: () => split.revert() });
      gsap.from('.hero p, .hero .cta', { opacity: 0, y: 22, duration: 1, ease: 'snap', stagger: 0.1, delay: 0.45, clearProps: 'opacity,transform' });
      gsap.from('.top', { y: -30, opacity: 0, duration: 0.9, ease: 'snap', delay: 0.3 });
      const rise = $$('[data-rise]'); gsap.set(rise, { opacity: 0, y: 36 });
      ScrollTrigger.batch(rise, { start: 'top 92%', once: true, onEnter: (t) => gsap.to(t, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09 }) });
    }
    gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power2.out' });
    // the header turns solid once the stage is behind it
    ScrollTrigger.create({ trigger: stage, start: 'bottom 80px', end: 1e7, toggleClass: { targets: '.top', className: 'past' } });
  }, app);
  const ro = new ResizeObserver(() => ScrollTrigger.refresh()); ro.observe($('main'));
  live = () => { stop(); ['wheel', 'touchstart', 'keydown'].forEach((e) => removeEventListener(e, stop)); app.removeEventListener('click', click); uncheck(); ro.disconnect(); off(); ctx.revert(); scene?.destroy(); };
}

// The stress curve is plain SVG behind the bar, sampled up to the current strain.
function wireCurve(scene, mod, $) {
  const svg = $('.curve'), line = svg.querySelector('.line'), lim = svg.querySelector('.limit'), read = $('.read'), num = read.querySelector('b'), lab = $('.limit-l'), yl = $('.yield');
  scene.onStrain = (e, gap) => {
    const W = svg.clientWidth, H = svg.clientHeight, big = W > 860, x0 = big ? W * 0.45 : 20, x = (v) => x0 + mod.curveX(v) * (W - x0 - (big ? 190 : 112)), y = big ? (s) => H * 0.8 - (s / 600) * H * 0.62 : (s) => H * 0.55 - (s / 600) * H * 0.42;
    const ly = y(355); lim.setAttribute('x1', big ? x0 : 0); lim.setAttribute('x2', W); lim.setAttribute('y1', ly); lim.setAttribute('y2', ly); lab.style.top = `${ly}px`;
    let p = `M${x(0)} ${y(0)}`; const n = 220; for (let i = 1; i <= n; i++) { const v = Math.pow(i / n, 1.9) * e; p += `L${x(v).toFixed(1)} ${y(mod.stress(v)).toFixed(1)}`; }
    line.setAttribute('d', e > 0.002 ? p : ''); const s = mod.stress(e);
    num.textContent = Math.round(s); read.style.transform = `translate(${x(e)}px, ${y(s)}px)`; read.classList.toggle('broke', gap > 0); yl.style.transform = `translate(${x(0.19)}px, ${y(391)}px)`; yl.style.opacity = e > 1.9 ? 1 : 0;
  };
}

// Clicking bars by hand: each one slides out, gets checked, and is almost certainly fine.
function wireGame(scene, $, sweep) {
  const c = scene.canvas, found = $('.found'), h1 = $('.hero p'), count = $('.count b'); let n = 0, over = null;
  const active = () => scene.s.sweep === 0;
  const move = (e) => { const b = active() ? scene.pick(e.clientX, e.clientY) : null; if (b === over) return; if (over && !over.held) over.push = 0; over = b; if (b && !b.held) b.push = 0.55; c.style.cursor = b ? 'pointer' : ''; };
  const hit = (e) => {
    const b = active() ? scene.pick(e.clientX, e.clientY) : null; if (!b || b.seen) return;
    b.seen = b.held = true; b.push = 1.3; n++;
    const mpa = b.bad ? 341 : 362 + ((b.i * 37) % 61);
    found.textContent = `${n} checked`;
    h1.textContent = b.bad ? `You found it on try ${n}. Yield 341 MPa, and the buyer needs 355. Now imagine doing that for every certificate.` : n < 3 ? `Bar ${b.i + 1}: yield ${mpa} MPa. The buyer needs 355, so this one is fine.` : `Bar ${b.i + 1}: ${mpa} MPa. Fine again. You can’t tell by looking, and there are ${510 - n} to go.`;
    if (!b.bad) setTimeout(() => { b.push = 0; b.held = false; }, 900);
  };
  const leave = () => { if (over && !over.held) over.push = 0; over = null; };
  c.addEventListener('pointermove', move); c.addEventListener('click', hit); c.addEventListener('pointerleave', leave);
  $('[data-sweep]').addEventListener('click', sweep);
  let shown = -1; scene.onCount = (v) => { if (v !== shown) count.textContent = shown = v; };
  return () => { c.removeEventListener('pointermove', move); c.removeEventListener('click', hit); c.removeEventListener('pointerleave', leave); };
}

// The hero slider: a thicker or thinner bar, dropped into the buyer's ring.
function wireFit(scene, $) {
  const input = $('#fit'), out = $('.fit output'), status = $('.fit strong'), say = { ok: 'Ready to issue', no: 'Blocked before issue', wait: 'Checking' };
  const show = (state) => { status.textContent = say[state]; status.className = state; };
  const change = () => { const c = input.value / 100; out.textContent = `${c.toFixed(2)} %`; input.setAttribute('aria-valuetext', `${c.toFixed(2)} percent`); if (scene) scene.declare(c); else show(c > 0.22 ? 'no' : 'ok'); };
  if (scene) { scene.onFit = show; scene.onTint = (color) => document.body.style.setProperty('--stage', color); }
  input.addEventListener('input', change);
  return () => { input.removeEventListener('input', change); document.body.style.removeProperty('--stage'); };
}

const route = () => show(DESIGNS[location.hash.slice(1)] ? location.hash.slice(1) : 'heat');
addEventListener('hashchange', route);
document.querySelector('.switch').addEventListener('click', (e) => { const a = e.target.closest('a'); if (a) { e.preventDefault(); if (location.hash !== a.hash) location.hash = a.hash; } });
route();
