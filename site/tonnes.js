// Tonnes: a 20-tonne coil stands on one sheet of paper. One typo tears it. A signed certificate carries the load.
import * as T from './vendor.js';
import { Stage, reduced, rolledMap, textCanvas } from './stage.js';

const R = 1.35, EYE = 0.47, WIDE = 1.65, EDGE = 1.78, TOP = 1.72, LONG = 4.9, DEEP = 3.3, THICK = 0.34, NS = 56, NZ = 40, BG = '#ffc917';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export const controls = `<div class="slip"><div><span>Carbon on the certificate</span><b>0.16 %</b></div><div><strong aria-live="polite">Ready to ship</strong><button type="button" class="btn s" data-typo>Add one typo</button></div></div>`;
export function wire(scene, $, gsap) {
  const btn = $('[data-typo]'), num = $('.slip b'), status = $('.slip strong'); let bad = false, tl = null;
  const say = (text, no) => { status.textContent = text; status.classList.toggle('no', no); };
  const hit = () => {
    bad = !bad; tl?.kill(); num.textContent = bad ? '1.60 %' : '0.16 %'; num.classList.toggle('no', bad); btn.textContent = bad ? 'Fix the typo' : 'Add one typo';
    if (!scene || reduced) { say(bad ? 'Going nowhere' : 'Ready to ship', bad); if (scene) Object.assign(scene.h0, bad ? { typo: 1, tear: 1, y: R, sag: 0 } : { typo: 0, tear: 0, y: scene.rest(0.1), sag: 0.1 }); return; }
    const h = scene.h0; tl = gsap.timeline();
    if (bad) { h.typo = 1; tl.to(h, { sag: 0.34, y: scene.rest(0.34), duration: 0.55, ease: 'power2.in' }, 0.25).to(h, { tear: 1, duration: 0.38, ease: 'power2.out' }, 0.78).to(h, { y: R, duration: 0.36, ease: 'power2.in' }, 0.8).add(() => { scene.thud(); say('Going nowhere', true); }, 1.16).to(h, { keyframes: { y: [R, R + 0.09, R], }, duration: 0.24, ease: 'none' }, 1.16).to(h, { x: 0.2, roll: -0.15, duration: 0.9, ease: 'power2.out' }, 1.16); }
    else tl.add(() => say('Checking', false)).to(h, { y: TOP + R + 1.5, x: 0, roll: 0, hook: 1, duration: 1.1, ease: 'power2.inOut' }).to(h, { tear: 0, sag: 0, duration: 0.6, ease: 'power2.inOut' }, 0.65).add(() => { h.typo = 0; }, 0.9).to(h, { y: scene.rest(0.1), duration: 0.9, ease: 'power2.inOut' }, 1.35).to(h, { sag: 0.1, duration: 0.25, ease: 'power1.out' }, 2.05).to(h, { hook: 0, duration: 0.7, ease: 'power2.in' }, 2.35).add(() => say('Ready to ship', false), 2.3);
  };
  btn.addEventListener('click', hit); return () => { tl?.kill(); btn.removeEventListener('click', hit); };
}

export class TonnesScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 24, background: BG, exposure: 1.0, tone: T.NeutralToneMapping });
    const at = { sag: 0.1, tear: 0, y: this.rest(0.1), x: 0, roll: 0, hook: 0, typo: 0 };
    this.h0 = { ...at }; this.s = { ...at, k: 0, part: 0, slab: 0, slabY: 6, thick: 0.012, metal: 0, more: 0, shake: 0, yaw: -0.42, pitch: 0.32, dist: 18.6, ly: 1.85, lx: 0, sx: 0.215, sy: 0.0 };
    this.jolt = 0; this.dustAge = 9;
    this.studio([[-8, 5, 6, 2.4, 11, 8], [-3.6, 6, 9, 2, 6, 2.6], [8, 4, 6, 1.2, 12, 8], [0, 13, 1, 11, 6, 4.4], [2.6, 2, 12, 3.6, 9, 0.12], [6, 8, -7, 10, 2, 4], [-9, 1, -4, 3, 9, 1.6], [-4, -5, 9, 4, 5, 2.6], [4, -5, 9, 1.4, 6, 3.4], [0, -9, 0, 14, 12, 0.7, '#ffd75e']], { ambient: 0.36, color: '#eef2f6' });
    const key = new T.DirectionalLight('#ffffff', 2.6); key.position.set(-6, 12, 7); key.castShadow = true; key.shadow.mapSize.set(3072, 3072); Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 }); key.shadow.radius = 5; key.shadow.normalBias = 0.03; this.scene.add(key);
    const floor = new T.Mesh(new T.PlaneGeometry(160, 160), new T.ShadowMaterial({ color: '#7a4a00', opacity: 0.42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; this.scene.add(floor);
    this.good = this.sheet('0.16 %', false); this.bad = this.sheet('1.60 %', true);
    this.blocks = this.buildBlocks(); this.scene.add(this.blocks);
    this.coil = this.buildCoil(); this.scene.add(this.coil); this.hook = this.buildHook(); this.scene.add(this.hook);
    this.halves = [-1, 1].map((side) => this.buildHalf(side)); this.buildSlab(); this.buildDust(); this.buildYard();
    this.start((dt) => this.tick(dt));
  }
  rest(sag) { return TOP - sag + R + 0.012; }
  sheet(carbon, wrong) {
    return textCanvas(2048, 1380, (g, w) => {
      g.fillStyle = '#fdfdfb'; g.fillRect(0, 0, w, 1380); g.fillStyle = '#15171b'; const t = (s, x, y, px, wt = 500, a = 'left') => { g.font = `${wt} ${px}px Geist, Arial`; g.textAlign = a; g.letterSpacing = `${-px * 0.03}px`; g.fillText(s, x, y); };
      t('Müller Stahlwerke', 110, 190, 92, 600); t('Inspection certificate 3.1', 1938, 186, 62, 500, 'right'); g.fillRect(110, 240, 1828, 6);
      t('Coil 4.0 x 1650 mm, S355J2', 110, 340, 58); t('Heat MC-4921, 20 140 kg', 1938, 340, 58, 500, 'right');
      [['Carbon', carbon], ['Manganese', '1.42 %'], ['Yield strength', '391 MPa'], ['Tensile strength', '548 MPa'], ['Elongation', '24 %']].forEach(([a, b], i) => {
        const y = 980 + (i - 3) * 122 + 40; if (i === 0 && wrong) { g.fillStyle = '#ff5a36'; g.fillRect(110, y - 88, 1828, 118); g.fillStyle = '#1f0600'; }
        t(a, 140, y, 74); t(b, 1908, y, 82, 600, 'right'); g.fillStyle = '#c9ccd2'; g.fillRect(110, y + 32, 1828, 3); g.fillStyle = '#15171b';
      });
      g.strokeStyle = '#2b4fd8'; g.lineWidth = 9; g.beginPath(); g.arc(1800, 1255, 74, 0, 7); g.stroke();
    });
  }
  buildBlocks() {
    const g = new T.Group(), grain = rolledMap(256, 256, { streak: 0, grain: 0.5, base: 0.75 }), m = new T.MeshStandardMaterial({ color: '#f7b500', roughness: 0.9, roughnessMap: grain, bumpMap: grain, bumpScale: 0.8 }), w = 1.35;
    for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(w, TOP - 0.006, DEEP - 0.5), m); b.position.set(s * (EDGE + w / 2), (TOP - 0.006) / 2, 0); b.castShadow = b.receiveShadow = true; g.add(b); }
    return g;
  }
  buildCoil() {
    const g = new T.Group(), n = 46, rnd = (i) => { const s = Math.sin(i * 91.7) * 4371.3; return s - Math.floor(s); };
    const rings = rolledMap(32, 512, { streak: 0.62, grain: 0.04, base: 0.72, along: 'x' }), wrap = rolledMap(1024, 256, { streak: 0.35, grain: 0.06, base: 0.45, along: 'x' });
    const edge = new T.MeshStandardMaterial({ color: '#e4e9ee', metalness: 1, roughness: 0.5, roughnessMap: rings, map: rings, side: T.DoubleSide });
    const skin = new T.MeshStandardMaterial({ color: '#e2e7ec', metalness: 1, roughness: 0.4, roughnessMap: wrap, side: T.DoubleSide });
    const mark = textCanvas(2048, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#20242a'; c.font = '700 190px Geist, Arial'; c.letterSpacing = '-6px'; c.textAlign = 'center'; for (const x of [w * 0.25, w * 0.75]) { c.save(); c.translate(x, h / 2); c.rotate(-Math.PI / 2); c.fillText('20 t', 0, 68); c.restore(); } }); mark.wrapS = T.RepeatWrapping; skin.map = mark;
    const lathe = (p, m) => { const o = new T.Mesh(new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 144), m); o.rotation.x = Math.PI / 2; o.castShadow = o.receiveShadow = true; g.add(o); };
    // the faces are slightly uneven, the way a wound coil telescopes
    for (const s of [1, -1]) lathe(Array.from({ length: n + 1 }, (_, i) => [EYE + ((R - EYE) * i) / n, s * (WIDE / 2 + (rnd(i) - 0.5) * 0.035 + (i > 38 ? 0.012 : 0))]), edge);
    lathe([[R, -WIDE / 2], [R, WIDE / 2]], skin); lathe([[EYE, -WIDE / 2], [EYE, WIDE / 2]], edge);
    const band = new T.MeshStandardMaterial({ color: '#15171b', roughness: 0.4, metalness: 0.6 });
    for (const z of [-0.52, 0.52]) { const b = new T.Mesh(new T.CylinderGeometry(R + 0.012, R + 0.012, 0.075, 96, 1, true), band); b.rotation.x = Math.PI / 2; b.position.z = z; b.castShadow = true; g.add(b); }
    return g;
  }
  // the C-hook a coil yard uses: its lower arm goes through the eye
  buildHook() {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#e2432a', roughness: 0.42, metalness: 0.15 }), dark = new T.MeshStandardMaterial({ color: '#17181b', roughness: 0.4, metalness: 0.8 }), s = new T.Shape();
    [[1.05, -0.16], [1.05, 0.14], [-1.12, 0.2], [-1.12, 1.85], [0.42, 1.85], [0.42, 2.2], [-1.3, 2.32], [-1.62, 1.95], [-1.62, -0.05], [-1.4, -0.3]].forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    const c = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), m); c.rotation.y = -Math.PI / 2; c.position.x = 0.15; c.position.y = EYE - 0.17; c.castShadow = true; g.add(c);
    const lug = new T.Mesh(new T.TorusGeometry(0.2, 0.06, 12, 32), dark); lug.position.set(0, EYE + 2.2, 0); g.add(lug);
    for (const x of [-0.09, 0.09]) { const w = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 20, 8), dark); w.position.set(x, EYE + 12.3, 0); g.add(w); }
    return g;
  }
  buildHalf(side) {
    const g = new T.BufferGeometry(), n = (NS + 1) * (NZ + 1), uv = new Float32Array(n * 2), idx = [], jag = (z) => 0.05 * Math.sin(z * 7.3) + 0.045 * Math.sin(z * 17.1 + 1) + 0.03 * Math.sin(z * 41 + 2);
    this.jag ??= Array.from({ length: NZ + 1 }, (_, j) => jag(((j / NZ) - 0.5) * DEEP));
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NS; i++) {
      const a = j * (NS + 1) + i, x = side * (LONG / 2 - (LONG / 2) * (i / NS)); uv[a * 2] = (x + this.jag[j] * (i === NS ? 1 : 0)) / LONG + 0.5; uv[a * 2 + 1] = 1 - j / NZ;
      if (i < NS && j < NZ) { const b = a + NS + 1; if (side < 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: this.good, roughness: 0.85, metalness: 0, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.side = side; this.scene.add(m); return m;
  }
  // Walks along the sheet from the block's edge to the middle and bends it by weight, then by the tear.
  bend(m, sag, tear) {
    const key = `${sag.toFixed(4)}|${tear.toFixed(4)}`; if (m.userData.key === key) return; m.userData.key = key;
    const P = m.geometry.attributes.position.array, side = m.userData.side, ds = LONG / 2 / NS; let x = LONG / 2, y = 0;
    let end = LONG / 2; for (let i = 1; i <= NS; i++) { const u = i * ds - (LONG / 2 - EDGE); end -= Math.cos(u <= 0 ? 0 : Math.atan((2 * sag * Math.max(EDGE - u, 0)) / (EDGE * EDGE))) * ds; }
    for (let i = 0; i <= NS; i++) {
      const u = i * ds - (LONG / 2 - EDGE), pull = end * clamp(u / EDGE) * (1 - tear); if (i) { const f = u <= 0 ? 0 : Math.atan((2 * sag * Math.max(EDGE - u, 0)) / (EDGE * EDGE)) * (1 - tear) + tear * 1.5 * smooth(0, 0.75, u); x -= Math.cos(f) * ds; y -= Math.sin(f) * ds; }
      for (let j = 0; j <= NZ; j++) { const a = (j * (NS + 1) + i) * 3, z = (j / NZ - 0.5) * DEEP, e = i === NS ? this.jag[j] * side : 0, curl = tear * smooth(0.4, 1.7, u) * Math.sin(z * 1.9 + side) * 0.12; P[a] = side * (x - pull + curl) + (tear < 1e-3 && i === NS ? this.jag[j] - side * 0.006 : 0); P[a + 1] = TOP + 0.006 + y + e * tear; P[a + 2] = z; }
    }
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  buildSlab() {
    const cert = textCanvas(2048, 1380, (g, w) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, 1380); g.fillStyle = '#101317'; const t = (s, x, y, px, wt = 500, a = 'left') => { g.font = `${wt} ${px}px Geist, Arial`; g.textAlign = a; g.letterSpacing = `${-px * 0.035}px`; g.fillText(s, x, y); };
      t('Signed', 110, 330, 300, 600); g.strokeStyle = '#0a9a5e'; g.lineWidth = 44; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(1130, 230); g.lineTo(1210, 312); g.lineTo(1366, 122); g.stroke(); t('Müller Stahlwerke', 1938, 190, 66, 600, 'right'); t('Heat MC-4921', 1938, 290, 66, 500, 'right');
      [['Carbon', '0.16 %', 'max 0.20'], ['Yield strength', '391 MPa', 'min 355'], ['Tensile strength', '548 MPa', '470 to 630'], ['Elongation', '24 %', 'min 22'], ['Impact at −20 °C', '61 J', 'min 27']].forEach(([a, b, c], i) => { const y = 640 + i * 152; g.fillStyle = '#c4c8cf'; g.fillRect(110, y - 100, 1828, 4); g.fillStyle = '#101317'; t(a, 120, y, 78); g.globalAlpha = 0.8; t(c, 1120, y, 70); g.globalAlpha = 1; t(b, 1930, y, 86, 600, 'right'); });
    });
    const brushed = rolledMap(1024, 1024, { streak: 0.16, grain: 0.05, base: 0.62 });
    const top = this.slabTop = new T.MeshStandardMaterial({ map: cert, roughness: 0.8, metalness: 0, roughnessMap: brushed }), side = this.slabSide = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, metalness: 0 });
    this.slab = new T.Mesh(new T.BoxGeometry(LONG, 1, DEEP).translate(0, 0.5, 0), [side, side, top, side, side, side]); this.slab.castShadow = this.slab.receiveShadow = true; this.scene.add(this.slab);
  }
  buildDust() {
    const n = 150, p = this.dustSeed = Float32Array.from({ length: n * 3 }, () => Math.random()), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    const puff = textCanvas(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    this.dust = new T.Points(g, new T.PointsMaterial({ map: puff, color: '#fff0c2', size: 0.55, transparent: true, opacity: 0, depthWrite: false })); this.dust.frustumCulled = false; this.scene.add(this.dust);
  }
  // The rest of the yard, shared geometry, dropped in one after the other at the end.
  buildYard() {
    this.yard = []; const spots = []; for (let c = -2; c <= 2; c++) for (let r = 0; r < 4; r++) if (c || r) spots.push([c * 6.6 + (r % 2) * 0, -r * 6.2, Math.abs(c) + r]);
    spots.sort((a, b) => a[2] - b[2]).forEach(([x, z], i) => { const base = new T.Group(); base.add(this.blocks.clone()); const plate = this.slab.clone(); plate.scale.y = THICK; plate.position.y = TOP; base.add(plate); base.position.set(x, 0, z); const coil = this.coil.clone(); coil.position.set(x, 0, z); base.visible = coil.visible = false; this.scene.add(base, coil); this.yard.push({ base, coil, i }); });
  }
  thud() { this.jolt = 1; this.dustAge = 0; }
  tick(dt) {
    const s = this.s, h = this.h0, k = s.k, v = (n) => h[n] + (s[n] - h[n]) * k, sag = v('sag'), tear = v('tear'), y = v('y'), typo = k > 0.5 ? s.typo : h.typo;
    const map = typo > 0.5 ? this.bad : this.good; this.halves.forEach((m) => { if (m.material.map !== map) m.material.map = map; m.visible = s.part < 1; if (m.visible) { this.bend(m, sag, tear); m.position.set(m.userData.side * s.part * 7, s.part * -0.4, 0); } });
    this.coil.position.set(v('x'), y, 0); this.coil.rotation.z = v('roll'); this.coil.visible = y < 11;
    const hk = v('hook'); this.hook.visible = hk > 0.01 && y < 11; this.hook.position.set(v('x'), y, -(1 - hk) * 7); if (hk < 1) this.hook.position.y += (1 - hk) * 0.2;
    this.slab.visible = s.slab > 0; this.slab.position.y = TOP + s.slabY; this.slab.scale.y = s.thick; const mt = s.metal; this.slabTop.metalness = this.slabSide.metalness = mt; this.slabTop.roughness = 0.85 - 0.4 * mt; this.slabSide.roughness = 0.8 - 0.45 * mt; this.slabTop.color.setScalar(1 - 0.14 * mt); this.slabSide.color.setScalar(1 - 0.2 * mt);
    this.yard.forEach(({ base, coil, i }) => { const t = clamp(s.more * 1.9 - (i / this.yard.length) * 0.9), a = smooth(0, 0.4, t), b = clamp((t - 0.4) / 0.6); base.visible = t > 0; base.scale.setScalar(Math.max(a, 0.001)); coil.visible = b > 0; coil.position.y = TOP + THICK + R + (1 - b * b) * 13; });
    if (!reduced) { this.jolt *= Math.exp(-dt * 5.5); this.dustAge += dt; }
    const D = this.dust.geometry.attributes.position, q = this.dustSeed, age = this.dustAge; this.dust.visible = age < 1.3; if (this.dust.visible) { for (let i = 0; i < q.length / 3; i++) { const a = q[i * 3] * 6.283, r = 0.5 + (1 - Math.exp(-age * 3.2)) * (0.8 + q[i * 3 + 1] * 2.6); D.setXYZ(i, Math.cos(a) * r, 0.06 + q[i * 3 + 2] * 0.7 * (1 - Math.exp(-age * 2)), Math.sin(a) * r * 0.9); } D.needsUpdate = true; this.dust.material.opacity = 0.5 * clamp(1 - age / 1.3) * clamp(age * 12); }
    const shake = (this.jolt + s.shake) * 0.075, far = this.wide ? 1 : Math.min(1.75, 0.86 / this.camera.aspect), d = s.dist * far, yaw = s.yaw + this.lean.x * 0.1, p = s.pitch + this.lean.y * 0.04, w = performance.now() * 0.05;
    this.camera.position.set(s.lx + Math.sin(yaw) * Math.cos(p) * d, s.ly + Math.sin(p) * d + Math.sin(w * 1.7) * shake, Math.cos(yaw) * Math.cos(p) * d); this.camera.lookAt(s.lx, s.ly + Math.sin(w) * shake, 0);
    this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : k > 0.5 ? -0.15 : -0.17);
  }
}

export function story(gsap, tl, scene) {
  const s = scene.s, up = TOP + 9;
  tl.to(s, { k: 1, duration: 0.4, ease: 'none' }, 0.1).to(s, { yaw: -0.16, pitch: 0.46, dist: 18.5, ly: 1.75, sx: 0, sy: -0.13, duration: 1.0 }, 0.2);
  tl.set(s, { typo: 1 }, 1.45).to(s, { sag: 0.34, y: scene.rest(0.34), duration: 0.35, ease: 'power2.in' }, 1.6).to(s, { tear: 1, duration: 0.28, ease: 'power2.out' }, 1.93).to(s, { y: R, duration: 0.3, ease: 'power2.in' }, 1.95).to(s, { keyframes: { shake: [0, 1.2, 0.4, 0] }, duration: 0.45, ease: 'none' }, 2.24).to(s, { x: 0.2, roll: -0.15, duration: 0.4, ease: 'power2.out' }, 2.26);
  tl.set(s, { hook: 0.001 }, 2.62).to(s, { hook: 1, duration: 0.35 }, 2.63).to(s, { x: 0, roll: 0, duration: 0.3 }, 2.95).to(s, { y: up, duration: 0.75, ease: 'power2.in' }, 2.98).to(s, { part: 1, duration: 0.55, ease: 'power2.in' }, 3.25);
  tl.set(s, { slab: 1 }, 3.3).to(s, { slabY: 0, duration: 0.8, ease: 'power3.out' }, 3.32).to(s, { yaw: 0, pitch: 0.92, dist: 14.5, ly: 1.4, sy: -0.13, duration: 1.0 }, 3.0);
  tl.to(s, { thick: THICK, duration: 0.4, ease: 'power3.inOut' }, 4.3).to(s, { metal: 1, duration: 0.4, ease: 'none' }, 4.3).to(s, { yaw: -0.38, pitch: 0.36, dist: 19.5, ly: 2.1, duration: 0.95 }, 4.35).to(s, { y: TOP + THICK + R, duration: 0.8, ease: 'power2.out' }, 4.5).to(s, { keyframes: { shake: [0, 0.35, 0] }, duration: 0.2, ease: 'none' }, 5.26).to(s, { hook: 0, duration: 0.5, ease: 'power2.in' }, 5.45);
  tl.to(s, { more: 1, duration: 1.7, ease: 'none' }, 6.2).to(s, { yaw: -0.5, pitch: 0.5, dist: 48, ly: 0.6, lx: 0, sy: -0.06, duration: 1.7, ease: 'power1.inOut' }, 6.0);
}
