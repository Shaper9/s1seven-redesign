// Gauge: the buyer's specification is a steel ring. A certificate is a bar that fits through it, or doesn't.
import * as T from './vendor.js';
import { Stage, reduced, rolledMap, textCanvas } from './stage.js';

const IN = 0.62, OUT = 1.66, HT = 0.31, H = 2.1, REST = HT + H / 2, HOVER = 2.6, FAR = 9.5;
export const LIMIT = 0.22;
const GO = new T.Color('#16df92'), NOGO = new T.Color('#ff5436');
// Too much carbon makes the bar too thick. The step at the limit is what makes a near miss readable.
const thick = (c) => (c <= LIMIT ? 0.47 + ((c - 0.1) / 0.12) * 0.125 : 0.7 + ((c - LIMIT) / 0.12) * 0.22);

const label = (big, small, ok) => textCanvas(1024, 512, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center';
  g.font = '600 190px Geist, Arial'; g.letterSpacing = '-9px'; const wide = g.measureText(big).width, x = w / 2 - (ok ? 66 : 0); g.fillText(big, x, 262);
  if (ok) { const l = x + wide / 2 + 34; g.lineWidth = 27; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(l, 206); g.lineTo(l + 38, 246); g.lineTo(l + 112, 154); g.stroke(); }
  g.font = '500 82px Geist, Arial'; g.letterSpacing = '-2px'; g.fillText(small, w / 2, 388);
});

// Prints label A above the ring and label B below it, so passing through the gauge is what signs the part.
function printed(mat, a, b, { r = 0.56, extra = '', key = 'steel' } = {}) {
  const u = { uA: { value: a }, uB: { value: b }, uR: { value: r } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position; vH = (modelMatrix*vec4(position,1.)).y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uA, uB; uniform float uR; varying vec3 vL; varying float vH;
        float hs(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54); }
        float ns(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ang = atan(vL.x, vL.z); vec2 luv = vec2(ang*uR/1.72+.5, vL.y/.86+.5);
        float on = step(.9, length(vL.xz))*step(0., luv.x)*step(luv.x, 1.)*step(0., luv.y)*step(luv.y, 1.);
        float ink = on*(vH > 0. ? texture2D(uA, luv).r : texture2D(uB, luv).r);
        ${extra}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.006,.03,.02), ink);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .6, ink);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0., ink);');
  };
  mat.customProgramCacheKey = () => `part-${key}`;
  mat.userData.u = u; return mat;
}
const WOOD = `vec3 q = vec3(vL.x*uR, vL.y, vL.z*uR); float d = length(q.xz - vec2(.13,-.09) + .03*vec2(ns(q*vec3(3.,.7,3.)), ns(q*vec3(3.,.7,3.)+9.)));
        float yr = fract(d*21. + ns(q*vec3(5.,.5,5.))*.35); float late = smoothstep(.45,.95,yr)*(1.-smoothstep(.95,1.,yr));
        float fib = ns(vec3(q.x*90., q.y*3., q.z*90.));
        diffuseColor.rgb = mix(vec3(.80,.52,.27), vec3(.46,.22,.08), late*.75)*(.86+.24*fib);`;

export class GaugeScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 25, background: '#16df92', exposure: 1.0, tone: T.NeutralToneMapping });
    this.s = { k: 0, y: HOVER, c: 0, no: 0, jolt: 0, tilt: 0, write: 0.28, col: 13.5, yaw: -0.32, pitch: 0.48, dist: 15.6, ly: 0.98, sx: 0.215, sy: 0.01 };
    this.hand = { mode: 'lift', y: reduced ? HOVER : FAR, v: 0, c: 0.18, wait: reduced ? 9e9 : 1.5, bad: false, jolt: 0, jv: 0 };
    this.tint = 0; this.back = GO.clone(); this.scene.background = this.back;
    this.studio([[-8, 4, 7, 2.2, 12, 7], [-4.6, 3, 10, 0.7, 12, 2.2], [8, 4, 6, 1.1, 12, 7], [10, 2, -1, 4, 10, 1.6], [0, 12, 2, 9, 5, 4.2], [-6, 9, -6, 5, 3, 3], [6, 8, -8, 8, 1.2, 5], [1.6, 1, 12, 4.4, 12, 0.10], [0, -9, 2, 18, 14, 0.5], [-10, 0, -4, 3, 10, 1.1], [-5.5, -5, 9, 3.4, 7, 3.6], [-0.4, -6, 10, 4.2, 6, 1.15], [4.6, -5, 9, 1.1, 7, 4.2], [8.5, -4, 6, 2.6, 7, 1.5], [-1, 7, -11, 13, 5, 1.7]], { ambient: 0.3, color: '#dfe8e4' });
    const key = new T.DirectionalLight('#ffffff', 2.4); key.position.set(-4, 9, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 1, far: 24 }); key.shadow.radius = 5; key.shadow.normalBias = 0.025; this.scene.add(key);

    this.rig = new T.Group(); this.scene.add(this.rig); this.ring = this.buildRing(); this.rig.add(this.ring);
    this.signed = label('Signed', 'Müller Stahlwerke', true); this.shown = 0;
    this.bar = this.buildSteel(label('C 0.18', 'Heat MC-4921')); this.rig.add(this.bar);
    this.col = new T.Group(); this.rig.add(this.col);
    const again = this.buildSteel(label('S355', 'Heat MC-4922')); again.scale.set(0.57, 1, 0.57); again.position.y = 2.75;
    const wood = this.buildWood(); const vial = this.buildVial(); vial.position.y = -2.75; this.col.add(again, wood, vial);
    this.start((dt) => this.tick(dt));
  }
  lathe(pts, mat) { const m = new T.Mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 160), mat); m.castShadow = m.receiveShadow = true; return m; }
  buildRing() {
    const g = new T.Group(), turned = rolledMap(64, 512, { streak: 0.5, grain: 0.05, base: 0.5, along: 'x' });
    const plain = new T.MeshStandardMaterial({ color: '#cfd6d8', metalness: 1, roughness: 0.24, side: T.DoubleSide });
    const face = new T.MeshPhysicalMaterial({ color: '#d5dbdc', metalness: 1, roughness: 0.42, roughnessMap: turned, anisotropy: 0.85, side: T.DoubleSide });
    this.uWrite = { value: 0 }; const ink = { value: this.engraving() };
    face.onBeforeCompile = (sh) => {
      sh.uniforms.uWrite = this.uWrite; sh.uniforms.uInk = ink;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uInk; uniform float uWrite; varying vec3 vL;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float a = abs(atan(vL.x, vL.z))/3.14159; float ink = step(0., vL.y)*texture2D(uInk, vec2(vL.x, -vL.z)/${(OUT * 2).toFixed(2)}+.5).r*smoothstep(uWrite+.015, uWrite-.015, a);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.004,.03,.02), ink);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .65, ink);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0., ink);');
    };
    const kt = this.knurl(), grip = new T.MeshStandardMaterial({ color: '#aab3b4', metalness: 1, roughness: 0.36, bumpMap: kt, bumpScale: 5, roughnessMap: kt, side: T.DoubleSide });
    const c = 0.045, k = 0.2;
    for (const [pts, mat] of [
      [[[IN + c, HT], [OUT - c, HT]], face], [[[OUT - c, -HT], [IN + c, -HT]], plain], [[[OUT - c, HT], [OUT, HT - c]], plain], [[[OUT, HT - c], [OUT, k]], plain], [[[OUT, k], [OUT - 0.02, k - 0.02]], plain],
      [[[OUT - 0.004, k - 0.02], [OUT - 0.004, 0.02 - k]], grip], [[[OUT, -k], [OUT, c - HT]], plain], [[[OUT, c - HT], [OUT - c, -HT]], plain], [[[IN + c, HT], [IN, HT - c]], plain], [[[IN, HT - c], [IN, c - HT]], plain], [[[IN, c - HT], [IN + c, -HT]], plain]]) g.add(this.lathe(pts, mat));
    return g;
  }
  knurl() {
    const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, a = Math.abs((((u + v) % 1) - 0.5) * 2), b = Math.abs((((u - v + 1) % 1) - 0.5) * 2), h = Math.min(1 - a, 1 - b) * 255, o = (j * n + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = h; im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(150, 5); t.anisotropy = 16; return t;
  }
  // Letters stand on the outer rim side, so whatever faces the viewer reads upright.
  engraving() {
    const S = 2048, px = S / (OUT * 2);
    return textCanvas(S, S, (g) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.fillStyle = '#fff'; g.textAlign = 'center';
      const arc = (text, size, at, r, weight = 600) => {
        g.font = `${weight} ${size * px}px Geist, Arial`; const w = [...text].map((ch) => g.measureText(ch).width / px * (weight > 550 ? 0.95 : 0.98)), sum = w.reduce((p, q) => p + q, 0); let a = at - sum / r / 2;
        [...text].forEach((ch, i) => { a += w[i] / r / 2; g.save(); g.translate(S / 2 + Math.sin(a) * r * px, S / 2 + Math.cos(a) * r * px); g.rotate(-a); g.fillText(ch, 0, 0); g.restore(); a += w[i] / r / 2; });
      };
      arc('Carbon max 0.22 %', 0.225, 0, 1.23); arc('Tensile 470 to 630 MPa', 0.165, 1.66, 1.23, 500); arc('S355, EN 10025-2', 0.165, -1.5, 1.23, 500); arc('Buyer specification', 0.165, 3.18, 1.23, 500);
      for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2, l = i % 15 ? 0.055 : 0.11; g.save(); g.translate(S / 2 + Math.sin(a) * 1.57 * px, S / 2 + Math.cos(a) * 1.57 * px); g.rotate(-a); g.fillRect(-2.5, -l * px, 5, l * px); g.restore(); }
    });
  }
  part(mat) {
    const g = new T.Group(), y = H / 2, c = 0.06;
    for (const p of [[[1, -y + c], [1, y - c]], [[1, y - c], [1 - c, y]], [[1 - c, y], [0, y]], [[0, -y], [1 - c, -y]], [[1 - c, -y], [1, -y + c]]]) g.add(this.lathe(p, mat));
    return g;
  }
  buildSteel(a) {
    const rough = rolledMap(256, 512, { streak: 0.35, grain: 0.1, base: 0.5, along: 'x' }); rough.repeat.set(1, 2);
    const m = printed(new T.MeshStandardMaterial({ color: '#d9dee1', metalness: 1, roughness: 0.36, roughnessMap: rough, side: T.DoubleSide }), a, this.signed);
    const g = this.part(m); g.userData.u = m.userData.u; return g;
  }
  buildWood() {
    const m = printed(new T.MeshStandardMaterial({ color: '#ffffff', metalness: 0, roughness: 0.62, side: T.DoubleSide }), label('C24', 'Moisture 14 %'), label('Signed', 'Holzwerk Adler', true), { key: 'wood', extra: WOOD });
    const g = this.part(m); g.scale.set(0.58, 1, 0.58); return g;
  }
  buildVial() {
    const g = new T.Group(), r = 0.53, y = H / 2;
    const glass = new T.MeshPhysicalMaterial({ color: '#eafff8', metalness: 0, roughness: 0.03, transparent: true, opacity: 0.2, envMapIntensity: 2.2, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
    const wall = this.lathe([[0, -y], [r - 0.09, -y], [r, -y + 0.1], [r, y - 0.42], [r * 0.72, y - 0.24], [r * 0.72, y - 0.1]], glass); wall.castShadow = false; wall.renderOrder = 3;
    const liquid = new T.MeshPhysicalMaterial({ color: '#0a49ff', metalness: 0, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.86, side: T.DoubleSide });
    const fill = this.lathe([[0, -y + 0.09], [r - 0.13, -y + 0.09], [r - 0.06, -y + 0.16], [r - 0.06, 0.42], [r - 0.09, 0.37], [0, 0.36]], liquid); fill.renderOrder = 1;
    const cap = this.lathe([[0, y], [r * 0.8, y], [r * 0.84, y - 0.04], [r * 0.84, y - 0.27], [r * 0.72, y - 0.27]], new T.MeshStandardMaterial({ color: '#10231c', roughness: 0.5, side: T.DoubleSide }));
    const paper = printed(new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: T.DoubleSide }), label('99.9 %', 'Ethanol, purity'), label('Signed', 'Chemie Nord', true), { r: 0.54, key: 'paper' });
    const tag = new T.Mesh(new T.CylinderGeometry(1, 1, 0.82, 64, 1, true, -1.7, 3.4), paper); tag.scale.set(r + 0.006, 1, r + 0.006); tag.position.y = -0.24; tag.renderOrder = 2; tag.castShadow = true;
    g.add(fill, tag, wall, cap); return g;
  }
  // Called by the slider. The bar lifts out, changes thickness, and drops once the hand rests.
  declare(c) { const h = this.hand; h.c = c; h.wait = 0.42; h.v = 0; h.mode = 'lift'; if (h.y < -1 || h.y > 5) h.y = 5; if (reduced) { h.bad = c > LIMIT; h.y = h.bad ? REST : -1.35; h.wait = 9e9; this.onFit?.(h.bad ? 'no' : 'ok'); return; } this.onFit?.('wait'); }
  play(dt) {
    const h = this.hand, fits = h.c <= LIMIT;
    if (reduced) return;
    if (h.mode === 'lift') { h.y += (HOVER - h.y) * (1 - Math.exp(-dt * 7)); if ((h.wait -= dt) < 0) { h.mode = 'drop'; h.v = 0; h.told = false; } }
    if (h.mode === 'drop') {
      h.v -= 24 * dt; h.y += h.v * dt;
      if (!fits && h.y <= REST) { h.y = REST; if (!h.told) { h.told = true; h.bad = true; this.onFit?.('no'); h.jv = -5; } if (h.v < -1.1) h.v *= -0.34; else { h.v = 0; h.mode = 'rest'; } }
      if (fits && h.y < 0.4 && !h.told) { h.told = true; h.bad = false; this.onFit?.('ok'); }
      if (h.y < -FAR) { h.y = FAR; h.mode = 'lift'; h.wait = 9e9; }
    }
    h.jv += (-h.jolt * 420 - h.jv * 13) * dt; h.jolt += h.jv * dt;
  }
  tick(dt) {
    const s = this.s, h = this.hand; if (s.k < 1) this.play(dt);
    const c = s.c || h.c, y = h.y + (s.y - h.y) * s.k, r = thick(c), u = this.bar.userData.u;
    if (c !== this.shown) { this.shown = c; const old = u.uA.value; u.uA.value = label(`C ${c.toFixed(2)}`, 'Heat MC-4921'); old.dispose(); u.uR.value = r; this.bar.scale.set(r, 1, r); }
    this.bar.position.y = y; this.bar.visible = Math.abs(y) < FAR; this.bar.rotation.z = s.tilt;
    const jolt = h.jolt * (1 - s.k) + s.jolt; this.ring.position.y = jolt; this.ring.rotation.set(jolt * 0.25, 0, jolt * -0.35); if (y === REST) this.bar.position.y += jolt;
    this.col.position.y = s.col; this.col.visible = s.col < 13; this.uWrite.value = s.write;
    const want = s.k > 0.5 ? s.no : +h.bad, was = this.tint; this.tint += (want - this.tint) * (reduced ? 1 : 1 - Math.exp(-dt * 16)); if (Math.abs(want - this.tint) < 0.004) this.tint = want;
    if (this.tint !== was || !this.told) { this.told = true; this.back.lerpColors(GO, NOGO, this.tint); this.onTint?.(this.back.getStyle()); }
    const far = this.wide ? 1 : Math.min(1.55, 0.86 / this.camera.aspect), d = s.dist * far, p = s.pitch + this.lean.y * 0.05, yw = this.lean.x * 0.1;
    this.rig.rotation.y = s.yaw * 0.35;
    this.camera.position.set(Math.sin(yw) * Math.cos(p) * d, s.ly + Math.sin(p) * d, Math.cos(yw) * Math.cos(p) * d); this.camera.lookAt(0, s.ly, 0);
    this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : -0.18);
  }
}

export function story(gsap, tl, scene) {
  const s = scene.s;
  tl.to(s, { k: 1, duration: 0.45, ease: 'none' }, 0.1).to(s, { y: FAR + 1, duration: 0.75, ease: 'power2.in' }, 0.1).set(s, { c: 0.31 }, 0.9);
  tl.to(s, { pitch: 1.02, dist: 9.9, ly: 0.1, yaw: 0, sx: 0, sy: -0.15, duration: 1.05 }, 0.15).to(s, { write: 1.05, duration: 1.1, ease: 'none' }, 0.85);
  tl.to(s, { pitch: 0.4, dist: 16, ly: 1.15, sy: -0.11, duration: 0.85 }, 2.0).to(s, { y: 2.25, duration: 0.75, ease: 'power2.out' }, 2.2);
  tl.to(s, { y: REST, duration: 0.5, ease: 'bounce.out' }, 3.72).to(s, { no: 1, duration: 0.05, ease: 'none' }, 3.9).to(s, { keyframes: { jolt: [0, -0.12, 0.05, -0.02, 0] }, duration: 0.4, ease: 'none' }, 3.9).to(s, { keyframes: { tilt: [0, 0.05, -0.025, 0.01, 0] }, duration: 0.45, ease: 'none' }, 3.9);
  tl.to(s, { dist: 12.4, pitch: 0.5, duration: 0.9 }, 4.0);
  tl.to(s, { y: FAR + 1, duration: 0.4, ease: 'power2.in' }, 4.85).to(s, { no: 0, duration: 0.06, ease: 'none' }, 5.12).set(s, { c: 0.18 }, 5.26);
  tl.to(s, { y: 2.2, duration: 0.3, ease: 'power2.out' }, 5.28).to(s, { y: -1.36, duration: 0.62, ease: 'power2.inOut' }, 5.6).to(s, { ly: -0.1, pitch: 0.3, dist: 14, duration: 0.9 }, 5.2);
  tl.to(s, { y: -FAR - 1, duration: 0.45, ease: 'power2.in' }, 6.65).to(s, { dist: 23.5, ly: 0.05, pitch: 0.24, sy: -0.12, duration: 1.2 }, 6.7).to(s, { col: 0, duration: 1.75, ease: 'power2.out' }, 6.85).to(s, { yaw: 0.5, duration: 2 }, 6.9).to(s, { write: -0.05, duration: 0.5, ease: 'none' }, 6.75);
}
