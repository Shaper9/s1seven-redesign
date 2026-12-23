// Flow: a GSAP-led page. Loose certificates gather, get read, and become one clean record. One 3D moment: the rolling coil.
import { gsap, ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase } from './vendor.js';
import { reduced } from './stage.js';
import { headerWith, heroCta, quotes, foot, LOGOS, DEMO, FREE } from './sections.js';
import { logo } from './logo.js';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase);
CustomEase.create('glide', '0.65,0,0.1,1');
CustomEase.create('settle', '0.16,1,0.3,1');

// Property, rule, value on the paper, value in the record. Example data.
const ROWS = [['Carbon', 'max 0.20 %', '0,16', '0.16 %'], ['Phosphorus', 'max 0.025 %', '0,011', '0.011 %'], ['Yield strength', 'min 355 MPa', '391', '391 MPa'], ['Tensile strength', '470 to 630 MPa', '548', '548 MPa'], ['Elongation', 'min 22 %', '24', '24 %'], ['Impact at −20 °C', 'min 27 J', '61', '61 J']];
const PAPERS = [ // title, x and y in % of the first screen, turn, size
  ['Inspection certificate 3.1', 6, 31, -13, 0.92], ['Certificat de réception 3.1', 91, 27, 11, 0.86], ['Certificate of analysis', 96, 66, -9, 1], ['Werkszeugnis 2.2', 4, 76, 9, 1.02],
  ['Certificato di collaudo 3.1', 23, 101, -7, 0.94], ['Test report', 60, 108, 6, 0.9], ['Declaration of performance', 22, -3, 6, 0.6], ['Świadectwo odbioru 3.1', 76, -4, -7, 0.6],
];
const PHONE = [[4, 66], [97, 62], [101, 86], [28, 84], [6, 98], [60, 70], [46, 1], [101, 34]]; // the same papers, clear of the headline
const STATIONS = [['Mill', 'Issues the certificate once, as data.'], ['Trader', 'Passes it on without retyping anything.'], ['Service centre', 'Knows what the coil is before cutting it.'], ['Fabricator', 'Builds only with material that met the spec.'], ['Auditor', 'Opens the proof instead of a folder of PDFs.']];
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const lines = (n) => Array.from({ length: n }, (_, i) => `<i style="width:${[92, 70, 84, 58, 96, 76][i % 6]}%"></i>`).join('');
const paper = (t) => `<div class="f-paper" aria-hidden="true"><div><b>${t}</b><span class="ln">${lines(3)}</span><span class="gr">${'<i></i>'.repeat(20)}</span><span class="ln">${lines(4)}</span><em></em></div></div>`;
const hit = (i) => `<mark data-hit="${i}">${ROWS[i][2]}</mark>`;

const html = () => `${headerWith([['How it works', 'read'], ['Supply chain', 'chain'], ['Your team', 'team'], ['Customers', 'voices']])}
<div id="smooth-wrapper"><main id="smooth-content">
<section class="f-scene" id="read">
<div class="f-hero"><h1>Paper in.<br>Proof out.</h1><p>S1SEVEN reads the certificate behind every delivery, checks it against your specification and hands you the proof.</p>${heroCta}</div>
<div class="f-pile">${PAPERS.map(([t]) => paper(t)).join('')}</div>
<div class="f-sheet" aria-hidden="true"><div>
<header><b>Müller Stahlwerke</b><span>Abnahmeprüfzeugnis 3.1<br>EN 10204</span></header>
<p><span>Besteller</span>Stahlbau Nord</p><p><span>Erzeugnis</span>Blech, 12 mm, S355J2</p><p><span>Schmelze</span>MC-4921</p>
<h6>Chemische Zusammensetzung, %</h6><table><tr><td>C</td><td>Si</td><td>Mn</td><td>P</td><td>S</td></tr><tr><td>${hit(0)}</td><td>0,21</td><td>1,42</td><td>${hit(1)}</td><td>0,008</td></tr></table>
<h6>Mechanische Prüfung</h6><table><tr><td>ReH, MPa</td><td>Rm, MPa</td><td>A, %</td><td>KV −20 °C, J</td></tr><tr><td>${hit(2)}</td><td>${hit(3)}</td><td>${hit(4)}</td><td>${hit(5)}</td></tr></table>
<span class="ln">${lines(3)}</span><footer><span>Linz, 12.04.2026</span><em></em></footer><s></s></div></div>
<div class="f-record"><header><b>Delivery 80417</b><span>Plate, 12 mm, S355J2</span></header>
<table><thead><tr><th scope="col">Property</th><th scope="col">Your rule</th><th scope="col">Certificate</th><th></th></tr></thead><tbody>${ROWS.map(([a, b, , d], i) => `<tr><th scope="row">${a}</th><td class="ru">${b}</td><td><span data-to="${i}">${d}</span></td><td class="tk">${tick}</td></tr>`).join('')}</tbody></table>
<footer><span class="f-badge">${tick}<b>Released</b></span><span>Heat MC-4921</span></footer></div>
<div class="f-caps">${[['Every supplier sends something different.', 'PDFs, scans and data files, in every language and layout.'], ['S1SEVEN reads all of it.', 'Heat number, chemistry and test results, whatever the format.'], ['Every value meets your rules.', 'Your specification, checked line by line. Not a sample.'], ['Good material moves on.', 'The delivery is released with a time-stamped, tamper-proof record.']].map(([a, b]) => `<article><h2>${a}</h2><p>${b}</p></article>`).join('')}</div>
<div class="f-wipe" aria-hidden="true"></div>
</section>

<section class="f-say"><p>Every delivery comes with a certificate. Someone has to read it, compare it and file it. S1SEVEN does all three, on every single one, before the material is used.</p></section>

<section class="f-chain" id="chain"><canvas aria-hidden="true"></canvas><h2>One record, all the way down the chain</h2>
<ol>${STATIONS.map(([a, b]) => `<li><i></i><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol><div class="f-line" aria-hidden="true"><b></b></div></section>

<section class="f-team" id="team"><h2>What your team gets</h2>
<article class="q"><div><div><span>Quality</span><h3>Check every delivery, not a sample</h3><p>Non-conforming material is caught at the gate, before anyone cuts it, welds it or pays for it.</p></div><div class="f-dots" aria-hidden="true">${'<i></i>'.repeat(120)}</div></div></article>
<article class="p"><div><div><span>Procurement</span><h3>Compare suppliers on facts</h3><p>Everyone is measured against the same rules, so your next negotiation starts with data.</p></div><div class="f-bars" aria-hidden="true"><small>Deliveries within spec, example data</small>${[['Supplier A', 99], ['Supplier B', 96], ['Supplier C', 88]].map(([a, v]) => `<div><b>${a}</b><u><i style="width:${v}%"></i></u><em data-n="${v}">${v} %</em></div>`).join('')}</div></div></article>
<article class="c"><div><div><span>Compliance</span><h3>Be ready before the audit</h3><p>Traceable, rule-validated records, with the full history of every check behind them.</p></div><ul class="f-regs">${[['ESPR', 'Product sustainability'], ['CPR', 'Construction products'], ['CBAM', 'Carbon at the border']].map(([a, b]) => `<li>${tick}<b>${a}</b><small>${b}</small></li>`).join('')}</ul></div></article>
<article class="i"><div><div><span>IT</span><h3>Connect it once</h3><p>API first, with add-ons for ERP and MES. Zero data retention, ISO 27001 certified, and <a href="https://store.sap.com/dcp/en/product/display-2001016804_live_v1/s1seven-digital-material-passport">on the SAP Store</a>.</p></div>
<svg class="f-net" viewBox="0 0 520 360" role="img" aria-label="ERP, MES, API and web interface connected to S1SEVEN"><g fill="none">${['M110 60C230 60 220 180 330 180', 'M110 140C210 140 230 180 330 180', 'M110 220C210 220 230 180 330 180', 'M110 300C230 300 220 180 330 180'].map((p) => `<path class="w" d="${p}"/>`).join('')}</g>${[0, 1, 2, 3].map(() => '<circle class="d" r="6"/>').join('')}${['ERP', 'MES', 'API', 'Web'].map((t, i) => `<g><rect x="10" y="${34 + i * 80}" width="104" height="52" rx="12"/><text x="62" y="${66 + i * 80}">${t}</text></g>`).join('')}<g class="hub"><rect x="326" y="136" width="184" height="88" rx="18"/>${logo('x="348" y="168.250" width="140" height="23.500" aria-hidden="true"')}</g></svg></div></article>
</section>

<section class="f-logos" aria-label="Customers"><h2>Trusted by industry leaders</h2><div><ul>${[...LOGOS, ...LOGOS].map(([f, n, w], i) => `<li${i >= LOGOS.length ? ' aria-hidden="true"' : ''}><img src="logos/${f}.png" alt="${i < LOGOS.length ? n : ''}" style="width:${Math.round(w * 1.15)}px"></li>`).join('')}</ul></div></section>
<div id="voices">${quotes}</div>
<section class="f-close"><div><h2>Take the paper off your desk.</h2><div class="cta"><a class="btn" href="${DEMO}">Get a demo</a><a class="lnk" href="${FREE}">Sign up free</a></div></div></section>
${foot}</main></div>`;

export function mount(app) {
  app.innerHTML = html(); document.body.classList.toggle('still', reduced);
  const $ = (q) => app.querySelector(q), $$ = (q) => [...app.querySelectorAll(q)], undo = [];
  let coil = null, dead = false, smoother = null;
  const on = (el, e, f, o) => { el.addEventListener(e, f, o); undo.push(() => el.removeEventListener(e, f, o)); };
  on(app, 'click', (e) => { const g = e.target.closest('[data-go]'); if (!g) return; e.preventDefault(); const id = g.dataset.go;
    const y = id === 'top' ? 0 : id === 'read' ? scene?.start + (scene?.end - scene?.start) * 0.2 : null;
    if (smoother) gsap.to(smoother, { scrollTop: y ?? smoother.offset(`#${id}`, 'top top'), duration: 1.6, ease: 'glide', overwrite: true }); else y === null ? $(`#${id}`).scrollIntoView() : scrollTo(0, y || 0); });
  let scene = null;
  const ctx = gsap.context(() => {
    if (reduced) return;
    smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.15, smoothTouch: false });
    scene = story(); words('.f-say p', 'top 72%', 'bottom 62%'); chain(); team(); marquee(); voices(); close();
    ScrollTrigger.create({ trigger: '.f-say', start: 'top 60px', end: 1e7, onToggle: (s) => $('.top').classList.toggle('past', s.isActive) });
  }, app);

  function story() {
    const W = innerWidth, H = innerHeight, big = W > 900, box = $('.f-scene').getBoundingClientRect(), sheet = $('.f-sheet'), rec = $('.f-record'), pile = $$('.f-paper'), caps = $$('.f-caps article'), marks = $$('[data-hit]'), vals = $$('[data-to]');
    const sr = sheet.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top - box.top + sr.height / 2;
    // measured while everything sits in its final place, so values can fly from paper to record
    const from = vals.map((v, i) => { const a = marks[i].getBoundingClientRect(), b = v.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2 }; });
    const badge = $('.f-badge').getBoundingClientRect(), rr = rec.getBoundingClientRect(), rx = rr.left + rr.width / 2, ry = rr.top - box.top + rr.height / 2, slide = big ? -W * 0.13 : 0, grow = big ? 1.1 : 1,
      bx = rx + slide + (badge.left + 24 - rx) * grow, by = ry + (badge.top - box.top + badge.height / 2 - ry) * grow, pw = pile[0].offsetWidth, ph = pile[0].offsetHeight;
    const at = (i) => (big ? PAPERS[i].slice(1, 3) : PHONE[i]);
    const spot = (i) => ({ x: (at(i)[0] / 100) * W - pw / 2, y: (at(i)[1] / 100) * H - ph / 2, rotation: PAPERS[i][3], scale: PAPERS[i][4] * (big ? 1 : 0.8) });
    const start = { x: (big ? 0.785 : 0.8) * W - cx, y: (big ? 0.86 : 0.9) * H - cy, scale: (pw / sr.width) * (big ? 1.12 : 0.9), rotation: 5 };
    gsap.set(sheet, start); pile.forEach((p, i) => gsap.set(p, spot(i)));

    // arrival
    const split = SplitText.create('.f-hero h1', { type: 'lines,chars', mask: 'lines', linesClass: 'ln' });
    gsap.timeline({ defaults: { ease: 'settle' } })
      .from([...pile.map((p) => p.firstElementChild), sheet.firstElementChild], { y: H * 0.9, rotation: (i) => (i % 2 ? 26 : -26), duration: 1.7, stagger: 0.07 }, 0)
      .from(split.chars, { yPercent: 115, duration: 1.15, stagger: 0.028 }, 0.25)
      .from('.f-hero p, .f-hero .cta', { y: 26, autoAlpha: 0, duration: 1.1, stagger: 0.1 }, 0.7)
      .from('.top', { yPercent: -100, autoAlpha: 0, duration: 1 }, 0.6);
    // the pile drifts with the pointer
    const drift = pile.map((p, i) => ({ x: gsap.quickTo(p, '--dx', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(p, '--dy', { duration: 1.2, ease: 'power3' }), k: 10 + (i % 4) * 9 }));
    on(window, 'pointermove', (e) => { const a = e.clientX / W - 0.5, b = e.clientY / H - 0.5; drift.forEach((d) => { d.x(-a * d.k * 2); d.y(-b * d.k * 2); }); }, { passive: true });

    const T = gsap.timeline({ defaults: { ease: 'glide' }, scrollTrigger: { trigger: '.f-scene', start: 'top top', end: () => `+=${innerHeight * (big ? 5.2 : 4.6)}`, pin: true, scrub: 0.6, anticipatePin: 1 } });
    const cap = (i, at, out) => { T.fromTo(caps[i], { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, at); if (out) T.to(caps[i], { autoAlpha: 0, y: -44, duration: 0.32, ease: 'power2.in' }, out); };
    // 1. gather
    T.to(pile.map((p) => p.firstElementChild), { '--sh': 0.12, duration: 0.6 }, 0.7);
    T.to('.f-hero', { y: -90, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0);
    pile.forEach((p, i) => T.to(p, { motionPath: { path: [{ x: gsap.utils.interpolate(spot(i).x, cx - pw / 2, 0.5) + (i % 2 ? 90 : -90), y: gsap.utils.interpolate(spot(i).y, cy - ph / 2, 0.4) - 70 }, { x: cx - pw / 2 + (i - 3.5) * 3, y: cy - ph / 2 + (i - 3.5) * 2 }], curviness: 1.2 }, rotation: (i - 3.5) * 2.6, scale: (sr.width / pw) * 0.97, '--dx': 0, '--dy': 0, duration: 1.15 }, 0.12 + i * 0.045));
    T.to(sheet, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.2 }, 0.35);
    cap(0, 0.75, 1.85);
    // 2. read
    cap(1, 2.1, 3.0);
    T.fromTo('.f-sheet s', { yPercent: -100, autoAlpha: 1 }, { yPercent: 0, y: sr.height, duration: 0.95, ease: 'none' }, 2.0);
    T.to(marks, { '--on': 1, duration: 0.16, stagger: { each: 0.075 }, ease: 'power2.out' }, 2.42);
    T.fromTo(rec, { autoAlpha: 0, x: big ? 90 : 0, y: big ? 0 : 90 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.6, ease: 'power3.out' }, 2.75);
    // 3. compare
    cap(2, 3.25, 4.55);
    vals.forEach((v, i) => T.fromTo(v, { x: from[i].x, y: from[i].y, autoAlpha: 0, scale: 0.8 }, { keyframes: [{ autoAlpha: 1, scale: 1.25, duration: 0.12 }, { x: from[i].x * 0.42, y: from[i].y * 0.42 - 46, scale: 1.35, duration: 0.28, ease: 'sine.in' }, { x: 0, y: 0, scale: 1, duration: 0.32, ease: 'power3.out' }] }, 3.05 + i * 0.11));
    T.fromTo('.f-record .ru', { autoAlpha: 0, x: 18 }, { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.07, ease: 'power3.out' }, 3.5);
    T.fromTo('.f-record .tk path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.22, stagger: 0.09, ease: 'power2.out' }, 3.85);
    // 4. release: the rest of the pile follows into the record
    cap(3, 4.8);
    T.to(rec, { x: slide, scale: grow, duration: 0.7 }, 4.6);
    T.to(pile.slice().reverse(), { x: rx + slide - pw / 2, y: ry - ph / 2, scale: 0.12, rotation: 0, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: 'power2.in' }, 4.5);
    T.to(sheet, { x: rx + slide - cx, y: ry - cy, scale: 0.12, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 4.62);
    T.fromTo('.f-badge', { '--fill': 0 }, { '--fill': 1, duration: 0.3, ease: 'power2.out' }, 5.0).fromTo('.f-badge b', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.25 }, 5.08).fromTo('.f-badge path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.25 }, 5.05);
    T.fromTo('.f-wipe', { clipPath: `circle(0px at ${bx}px ${by}px)` }, { clipPath: `circle(${Math.hypot(W, H) * 1.05}px at ${bx}px ${by}px)`, duration: 1.1, ease: 'power2.in' }, 5.75);
    return T.scrollTrigger;
  }

  function words(q, start, end) {
    const s = SplitText.create(q, { type: 'words', tag: 'span' });
    gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, duration: 0.4, ease: 'none', scrollTrigger: { trigger: q, start, end, scrub: 0.4 } });
  }

  function chain() {
    const track = $('.f-chain ol'), items = $$('.f-chain li'), roll = { v: 0 }, dist = () => track.scrollWidth - innerWidth + Math.min(innerWidth * 0.04, 56) * 2;
    const st = { trigger: '.f-chain', start: 'top top', end: () => `+=${innerHeight * 2.6}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true };
    const T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st });
    T.fromTo(track, { x: () => innerWidth * 0.3 }, { x: () => -Math.max(dist(), 0), duration: 1 }, 0).fromTo('.f-line', { x: () => innerWidth * 0.3 }, { x: () => -Math.max(dist(), 0), duration: 1 }, 0).fromTo('.f-line b', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
      .to(roll, { v: 1, duration: 1, onUpdate: () => { if (coil) coil.s.roll = 0.6 + roll.v * 13; } }, 0);
    items.forEach((li, i) => T.fromTo(li, { '--lit': 0 }, { '--lit': 1, duration: 0.06 }, i / items.length + 0.005));
    const h = SplitText.create('.f-chain h2', { type: 'lines', mask: 'lines', linesClass: 'ln' });
    gsap.from(h.lines, { yPercent: 110, duration: 1.2, ease: 'settle', stagger: 0.1, scrollTrigger: { trigger: '.f-chain', start: 'top 55%' } });
    // the one 3D scene is built after the opening has played, so it never costs the first impression
    const t = setTimeout(async () => { try { const { CoilScene } = await import('./coil.js'); await document.fonts.ready; if (dead) return; coil = new CoilScene($('.f-chain canvas')); const big = innerWidth > 860; Object.assign(coil.s, { roll: 0.6 + roll.v * 13, yaw: -0.5, pitch: 0.3, dist: big ? 11.2 : 9.4, y: 0.85, x: big ? -1.5 : -0.9, sx: big ? 0.16 : 0.1, sy: big ? 0.09 : 0.2 }); gsap.from($('.f-chain canvas'), { opacity: 0, duration: 0.8 }); } catch (e) { console.warn('3D is not available', e); } }, 2600);
    undo.push(() => clearTimeout(t));
  }

  function team() {
    const cards = $$('.f-team article');
    gsap.from('.f-team > h2', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'settle', scrollTrigger: { trigger: '.f-team', start: 'top 75%' } });
    const tall = innerHeight > 620 && innerWidth > 900;
    cards.forEach((c, i) => {
      const inner = c.firstElementChild;
      if (tall && i < cards.length - 1) {
        ScrollTrigger.create({ trigger: c, start: () => `top ${92 + i * 14}px`, endTrigger: cards[cards.length - 1], end: () => `top ${92 + (cards.length - 1) * 14}px`, pin: true, pinSpacing: false });
        gsap.to(inner, { scale: 0.93 + i * 0.015, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: () => `top ${106 + i * 14}px`, scrub: true } });
      }
      const st = { trigger: c, start: 'top 86%', once: true };
      gsap.from(c.querySelectorAll('h3, p, span'), { y: 34, autoAlpha: 0, duration: 1.1, ease: 'settle', stagger: 0.08, scrollTrigger: st });
    });
    const play = (c, build) => ScrollTrigger.create({ trigger: c, start: 'top 48%', once: true, onEnter: () => ctx.add(build) });
    gsap.set('.f-dots i:nth-child(10n+5)', { '--c': 1 }); gsap.set('.f-bars i', { scaleX: 0 }); gsap.set('.f-regs path', { drawSVG: '0%' }); gsap.set('.f-net .w', { drawSVG: '0%' }); gsap.set('.f-net .d', { opacity: 0 });
    play(cards[0], () => gsap.to('.f-dots i', { '--c': 1, duration: 0.5, ease: 'power2.out', stagger: { grid: 'auto', from: 0, amount: 1.5 }, delay: 0.5 }));
    play(cards[1], () => { gsap.to('.f-bars i', { scaleX: 1, duration: 1.5, ease: 'settle', stagger: 0.13, delay: 0.2 }); $$('.f-bars em').forEach((e, i) => { const n = { v: 0 }; gsap.to(n, { v: +e.dataset.n, duration: 1.5, delay: 0.2 + i * 0.13, ease: 'settle', onUpdate: () => { e.textContent = `${Math.round(n.v)} %`; } }); }); });
    play(cards[2], () => { gsap.from('.f-regs li', { x: 70, autoAlpha: 0, duration: 1.1, ease: 'settle', stagger: 0.12 }); gsap.to('.f-regs path', { drawSVG: '100%', duration: 0.5, stagger: 0.16, delay: 0.6, ease: 'power2.inOut' }); });
    play(cards[3], () => { const w = $$('.f-net .w'); gsap.to(w, { drawSVG: '100%', duration: 1.1, ease: 'power2.inOut', stagger: 0.08 }); gsap.from('.f-net .hub', { scale: 0.7, autoAlpha: 0, transformOrigin: '50% 50%', duration: 1, ease: 'back.out(1.6)', delay: 0.7 });
      $$('.f-net .d').forEach((d, i) => gsap.to(d, { keyframes: { opacity: [0, 1, 1, 0] }, motionPath: { path: w[i], align: w[i], alignOrigin: [0.5, 0.5] }, duration: 1.9, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.5, delay: 1.3 + i * 0.42 })); });
  }

  function marquee() {
    const loop = gsap.to('.f-logos ul', { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ trigger: '.f-logos', start: 'top bottom', end: 'bottom top', onToggle: (s) => loop.paused(!s.isActive), onUpdate: (s) => gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 500, 5), duration: 0.3, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.2 }) }) });
  }
  function voices() {
    words('#voices > section > div > figure blockquote', 'top 78%', 'bottom 50%');
    gsap.from('#voices div div figure', { y: 50, autoAlpha: 0, duration: 1.2, ease: 'settle', stagger: 0.12, scrollTrigger: { trigger: '#voices div div', start: 'top 82%' } });
  }
  function close() {
    gsap.fromTo('.f-close > div', { clipPath: 'inset(12% 9% 0% 9% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.f-close', start: 'top 90%', end: 'top 12%', scrub: true } });
    const h = SplitText.create('.f-close h2', { type: 'lines', mask: 'lines', linesClass: 'ln' });
    gsap.from(h.lines, { yPercent: 115, duration: 1.3, ease: 'settle', stagger: 0.1, scrollTrigger: { trigger: '.f-close', start: 'top 45%' } });
  }

  // positions are measured, so a new width rebuilds the page; phone toolbars only change the height
  const w0 = innerWidth; let t = 0, again = null;
  on(window, 'resize', () => { clearTimeout(t); if (innerWidth !== w0) t = setTimeout(() => { if (!dead) { api(); again = mount(app); } }, 250); });
  function api() { if (dead) return again?.(); dead = true; undo.forEach((f) => f()); ctx.revert(); smoother?.kill(); coil?.destroy(); document.body.classList.remove('still'); }
  return api;
}
