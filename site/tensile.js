// Tensile: scrolling pulls a round test bar until it necks and breaks, while its stress curve draws against your limit.
import * as T from './vendor.js';
import { Stage, reduced, rolledMap } from './stage.js';

const NV = 150, NF = 16, NR = 96, GAUGE = 1.45, RG = 0.37, RT = 0.62, END = 2.75, BREAK = 24;
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

// Engineering stress for a S355 bar, strain in percent.
export function stress(e) {
  if (e < 0.19) return (e / 0.19) * 391;
  if (e < 0.35) return 391 - ((e - 0.19) / 0.16) * 13;
  if (e < 2) return 378 + Math.sin(e * 14) * 2;
  if (e < 16) return 548 - 170 * Math.pow((16 - e) / 14, 2.2);
  return 548 - 118 * Math.pow((Math.min(e, BREAK) - 16) / 8, 2.1);
}
export const curveX = (e) => (e < 0.19 ? (e / 0.19) * 0.1 : 0.1 + 0.9 * Math.pow((Math.min(e, BREAK) - 0.19) / (BREAK - 0.19), 0.68));

// Undeformed radius along the bar, from the centre (0) to the end.
function radius(y) {
  if (y < GAUGE) return RG;
  if (y < GAUGE + 0.42) { const k = (y - GAUGE) / 0.42; return RG + (RT - RG) * (1 - Math.sqrt(Math.max(0, 1 - k * k))); }
  if (y > END - 0.05) return RT - 0.045;
  return RT - 0.028 * (0.5 + 0.5 * Math.cos((y - GAUGE - 0.42) * 72));
}

export class TensileScene extends Stage {
  constructor(canvas) {
    super(canvas, { alpha: true, fov: 24, exposure: 1.02, tone: T.NeutralToneMapping });
    this.s = { e: 0, gap: 0, yaw: 0, pitch: 0.02, dist: 11.6, y: 0.5, sx: 0.22, sy: 0, roll: 0.0 };
    this.studio([[-7, 3, 5, 2.4, 13, 6], [7, 1, 6, 1, 13, 4.2], [0, 9, 1, 12, 5, 2.6], [2.2, 0, 10, 2.6, 12, 0.02], [-3, 0, 10, 0.8, 12, 0.9], [9, 0, -4, 4, 12, 0.9, '#6f93ff'], [-9, 0, -4, 4, 12, 0.9, '#6f93ff']], { ambient: 0.42, color: '#c4cee6' });
    const rough = rolledMap(256, 512, { streak: 0.3, grain: 0.08, base: 0.5 }); rough.repeat.set(1, 3);
    const m = new T.MeshStandardMaterial({ color: '#d3d8df', metalness: 1, roughness: 0.34, roughnessMap: rough, side: T.DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aY; varying vec2 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=aY;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec2 vY; float gr(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float g = step(abs(vY.x), ${GAUGE.toFixed(2)}+.004); float cell = abs(fract(vY.x/.145+.5)-.5)*.145;
          float ring = g*(1.-step(.5,vY.y))*(1.-smoothstep(.0035,.0065,cell));
          float major = step(abs(abs(vY.x)-${GAUGE.toFixed(2)}), .02)*(1.-step(.5,vY.y));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.01,.05,.42), max(ring*.75, major));
          float fr = step(.5, vY.y); float gn = gr(floor(gl_FragCoord.xy*.7));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34+.3*gn), fr);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .62+.3*gn, fr);');
    };
    this.rig = new T.Group(); this.scene.add(this.rig);
    this.halves = [1, -1].map((dir) => { const mesh = new T.Mesh(this.half(), m); mesh.userData.dir = dir; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; this.rig.add(mesh); return mesh; });
    // jaws
    const prof = [[0.64, 0], [0.98, 0], [1.1, 0.12], [1.1, 0.6], [1.26, 0.74], [1.26, 1.5], [1.16, 1.6], [1.16, 6]].map(([x, y]) => new T.Vector2(x, y));
    const jm = new T.MeshStandardMaterial({ color: '#59616f', metalness: 0.9, roughness: 0.42, side: T.DoubleSide });
    this.jaws = [1, -1].map((dir) => { const j = new T.Mesh(new T.LatheGeometry(prof, 96), jm); j.geometry.computeVertexNormals(); j.scale.y = dir; j.castShadow = j.receiveShadow = true; this.rig.add(j);
      for (let k = 0; k < 6; k++) { const b = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.08, 6), new T.MeshStandardMaterial({ color: '#aab2bf', metalness: 1, roughness: 0.3 })); const a = (k / 6) * Math.PI * 2; b.position.set(Math.cos(a) * 1.27, 1.1, Math.sin(a) * 1.27); b.rotation.set(0, -a, Math.PI / 2); j.add(b); }
      return j; });
    const key = new T.DirectionalLight('#ffffff', 2); key.position.set(-3, 5, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); key.shadow.radius = 5; key.shadow.normalBias = 0.02; this.scene.add(key);
    this.pull(0);
    this.start((dt, t) => this.tick(dt, t));
  }
  half() {
    const rows = NV + NF, g = new T.BufferGeometry(), n = rows * (NR + 1), idx = [], uv = new Float32Array(n * 2);
    for (let i = 0; i < rows; i++) for (let j = 0; j <= NR; j++) { const o = i * (NR + 1) + j; uv[o * 2] = j / NR; uv[o * 2 + 1] = i / rows; if (i < rows - 1 && j < NR) idx.push(o, o + NR + 1, o + 1, o + 1, o + NR + 1, o + NR + 2); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aY', new T.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }
  // Stretch evenly to the ultimate strength, then neck around the centre. Volume stays constant, so it thins as it grows.
  pull(e) {
    if (this.e === e) return; this.e = e;
    const even = Math.min(e, 16) / 100 * 1.15, neck = Math.pow(Math.max(0, e - 14) / 10, 1.5) * 1.75;
    const ys = [], rs = [], y0s = []; let y = 0, prev = 0;
    for (let i = 0; i < NV; i++) {
      const y0 = END * Math.pow(i / (NV - 1), 1.6), mid = (y0 + prev) / 2;
      const str = (m) => (m < GAUGE ? 1 : Math.max(0, 1 - (m - GAUGE) / 0.2)) * (even + neck * Math.exp(-((m / 0.26) ** 2)));
      y += (y0 - prev) * (1 + str(mid)); prev = y0;
      ys.push(y); y0s.push(y0); rs.push(radius(y0) / Math.sqrt(1 + str(y0)));
    }
    this.top = y; const rn = rs[0];
    for (const mesh of this.halves) {
      const d = mesh.userData.dir, P = mesh.geometry.attributes.position.array, N = mesh.geometry.attributes.normal.array, A = mesh.geometry.attributes.aY.array;
      for (let i = 0; i < NV + NF; i++) for (let j = 0; j <= NR; j++) {
        const o = (i * (NR + 1) + j), a = (j / NR) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        if (i < NF) { // broken face, from the middle outwards
          const k = i / (NF - 1), r = rn * k, f = (q) => rn * 0.62 * (1 - T.MathUtils.smoothstep(q, 0.5, 1)), rough = i === NF - 1 ? 0 : (hash(i, j % NR) - 0.5) * 0.028;
          P[o * 3] = r * c; P[o * 3 + 1] = f(k) + rough; P[o * 3 + 2] = r * s;
          const sl = (f(k + 0.03) - f(k - 0.03)) / (0.06 * rn), jx = (hash(j % NR, i + 9) - 0.5) * 0.9, q = Math.hypot(sl, 1);
          N[o * 3] = (-sl * c / q + jx * 0.5) * -d; N[o * 3 + 1] = -d / q; N[o * 3 + 2] = (-sl * s / q + jx * 0.5) * -d; A[o * 2] = 0; A[o * 2 + 1] = 1;
        } else {
          const q = i - NF, r = rs[q], yy = ys[q] * d, q2 = Math.min(q + 1, NV - 1), q1 = Math.max(q - 1, 0), sl = (rs[q2] - rs[q1]) / Math.max(1e-4, ys[q2] - ys[q1]), l = Math.hypot(1, sl);
          P[o * 3] = r * c; P[o * 3 + 1] = yy; P[o * 3 + 2] = r * s; N[o * 3] = c / l; N[o * 3 + 1] = (-sl / l) * d; N[o * 3 + 2] = s / l; A[o * 2] = y0s[q] * d; A[o * 2 + 1] = 0;
        }
      }
      for (const k of ['position', 'normal', 'aY']) mesh.geometry.attributes[k].needsUpdate = true;
    }
  }
  tick(dt, t) {
    const s = this.s; this.pull(s.e);
    const j = this.top - 0.72;
    this.halves[0].position.y = s.gap; this.halves[1].position.y = -s.gap;
    this.halves[0].rotation.z = s.gap * 0.05; this.halves[1].rotation.z = -s.gap * 0.035;
    this.jaws[0].position.y = j + s.gap; this.jaws[1].position.y = -j - s.gap;
    this.rig.rotation.y = s.yaw + t * 0.12; this.rig.rotation.z = s.roll;
    const strain = reduced ? 0 : (s.gap > 0 ? 0 : Math.min(s.e / 16, 1)) * 0.004;
    this.rig.position.x = Math.sin(t * 61) * strain;
    const far = this.wide ? 1 : Math.min(1.7, 1.05 / this.camera.aspect), d = s.dist * far, p = s.pitch + this.lean.y * 0.05, yw = this.lean.x * 0.08;
    this.camera.position.set(Math.sin(yw) * d, s.y + Math.sin(p) * d, Math.cos(yw) * Math.cos(p) * d);
    this.camera.lookAt(0, s.y, 0);
    this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : -0.2);
    this.onStrain?.(s.e, s.gap);
  }
}

export function story(gsap, tl, scene) {
  const s = scene.s;
  tl.to(s, { dist: 12.6, y: 0, sx: 0.16, duration: 1, ease: 'power2.inOut' }, 0.2);
  tl.to(s, { e: 0.19, duration: 0.5, ease: 'none' }, 2.1).to(s, { e: 1.9, duration: 0.7, ease: 'none' }, 2.6);
  tl.to(s, { e: 16, duration: 0.85, ease: 'none' }, 3.35).to(s, { e: 23.99, dist: 9.2, duration: 0.65, ease: 'none' }, 4.2);
  tl.to(s, { e: 24, gap: 0.3, duration: 0.09, ease: 'power4.out' }, 4.95);
  tl.to(s, { gap: 0.62, dist: 6.6, pitch: 0.42, y: 0.05, duration: 1.1, ease: 'power2.inOut' }, 5.25);
  tl.to(s, { yaw: 1.2, duration: 1.5, ease: 'power1.inOut' }, 6.3);
}
