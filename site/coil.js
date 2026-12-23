// Coil: a polished steel coil rolls away as you scroll and lays down a strip that carries its own record.
import * as T from './vendor.js';
import { Stage, rolledMap, textCanvas } from './stage.js';

const R0 = 0.62, TURN = 0.036, THICK = 0.027, LEN = 150, W = 1.55, SEG = 3400, SIDE = 0.02;
const PRINT = 16; // printed length of strip
export const STOPS = [1.9, 5.6, 9.3, 13.0];
const outer = (left) => Math.sqrt(R0 * R0 + (left * TURN) / Math.PI);

export function html() {
  return {
    title: 'Proof that travels<br>with the material.',
    lead: 'Steel gets cut, sold and shipped again. S1SEVEN keeps its certificate attached as verified data, from the mill to the last buyer.',
  };
}

export class CoilScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 26, background: '#e6e9ec', exposure: 1.0, tone: T.NeutralToneMapping });
    this.s = { roll: 0.02, x: 0.0, y: 1.05, dist: 9.2, yaw: -0.62, pitch: 0.2, sx: 0.2, sy: 0.0, follow: 1, intro: 0 };
    this.renderer.shadowMap.type = T.VSMShadowMap; this.scene.fog = new T.Fog('#e6e9ec', 24, 60);
    this.studio([[-8, 9, -8, 3.4, 7, 1.05], [-3.6, 9.5, -8.5, 2.6, 7, 0.42], [0.2, 9.5, -8.5, 3.6, 7, 1.5], [4.2, 9.5, -8.5, 2.6, 7, 0.55], [8.6, 9, -8, 4, 7, 1.15], [0, 12, 3, 14, 3, 2.6], [-10, 3, 4, 1.6, 12, 5], [8, 4, 8, 1, 12, 4.5], [-6, 2, 9, 3.2, 14, 0.03], [3.4, 2, 11, 1.8, 14, 0.05], [11, 2, 0, 5, 12, 0.08], [-7, 4.4, -12, 5, 3, 0.5], [6, 4.4, -12, 4, 3, 0.45], [0, -9, 0, 20, 20, 0.5]], { ambient: 0.95, color: '#dfe4e9' });
    this.build();
    const sun = new T.DirectionalLight('#ffffff', 1.1); sun.position.set(-3, 7, 4); sun.castShadow = true; this.sun = sun;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.radius = 14; sun.shadow.blurSamples = 22; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    this.scene.add(sun, sun.target);
    const floor = new T.Mesh(new T.PlaneGeometry(200, 60), new T.ShadowMaterial({ color: '#1a2533', opacity: 0.34 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.012; floor.receiveShadow = true; this.scene.add(floor);
    this.start((dt, t) => this.tick(dt, t));
  }
  print() {
    return textCanvas(8192, 794, (g, w, h) => {
      const px = w / PRINT, X = (m) => m * px;
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
      const big = (t, x, y, s = 250) => { g.font = `600 ${s}px Geist, Arial`; g.letterSpacing = `${-s * 0.045}px`; g.fillText(t, X(x), y); };
      const small = (t, x, y, s = 72) => { g.font = `500 ${s}px Geist, Arial`; g.letterSpacing = '-1px'; g.fillText(t, X(x), y); };
      big('S420MC', 0.35, 420); small('EN 10149-2, coil 4.0 x 1550 mm', 0.37, 560); small('Yield ≥ 420 MPa', 0.37, 660);
      big('Plant A', 4.05, 420); small('Approved for this product, this site', 4.07, 560); small('TÜV Süd, valid to 2027', 4.07, 660);
      big('MC-5120', 7.75, 420); small('C 0.07   Mn 1.21   P 0.011', 7.77, 560); small('Yield 447   Tensile 531   A 23', 7.77, 660);
      big('Conforms', 11.45, 420); small('Checked against your specification', 11.47, 560); small('Proof 0x3f8a…c4d1', 11.47, 660);
      // edge ticks, every 10 cm of print
      for (let m = 0; m < PRINT; m += 0.1) { const maj = Math.round(m * 10) % 10 === 0; g.fillRect(X(m), 22, 5, maj ? 54 : 26); if (maj) { g.font = '500 40px Geist, Arial'; g.fillText(`${Math.round(m)} m`, X(m) + 16, 74); } }
    });
  }
  build() {
    const n = SEG + 1, faces = 4, pos = new Float32Array(n * faces * 2 * 3), nor = new Float32Array(n * faces * 2 * 3), uv = new Float32Array(n * faces * 2 * 2), top = new Float32Array(n * faces * 2), idx = [];
    // denser segments near the printed start, where the bend shows
    this.S = Float32Array.from({ length: n }, (_, i) => (i / SEG) * LEN);
    for (let f = 0; f < faces; f++) for (let i = 0; i < n; i++) {
      const a = (f * n + i) * 2;
      uv.set([this.S[i], 0, this.S[i], 1], a * 2); top[a] = top[a + 1] = f === 0 ? 1 : 0;
      if (i < SEG) { const b = a + 2; if (f === 0 || f === 2) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('aTop', new T.BufferAttribute(top, 1)); g.setIndex(idx);
    const rough = rolledMap(1024, 512, { streak: 0.24, grain: 0.06, base: 0.55 }); rough.repeat.set(0.14, 1);
    this.u = { uPrint: { value: this.print() } };
    const m = new T.MeshStandardMaterial({ color: '#c9ced6', metalness: 1, roughness: 0.4, roughnessMap: rough, side: T.DoubleSide });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTop; varying float vTop; varying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTop=aTop; vS=uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTop; varying vec2 vS; uniform sampler2D uPrint;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float ink = vTop > .5 && vS.x < ${PRINT.toFixed(1)} ? texture2D(uPrint, vec2(vS.x/${PRINT.toFixed(1)}, 1.-vS.y)).r : 0.;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.055,.42), ink);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .55, ink);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0., ink);');
    };
    this.mesh = new T.Mesh(g, m); this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.scene.add(this.mesh);
    // cardboard-free core: a dark mandrel so the eye has depth
    this.core = new T.Mesh(new T.CylinderGeometry(R0 - 0.05, R0 - 0.05, W * 0.86, 64, 1, true), new T.MeshStandardMaterial({ color: '#2a3340', roughness: 0.6, metalness: 0.4, side: T.DoubleSide })); this.core.rotation.x = Math.PI / 2; this.scene.add(this.core);
    this.lay(0);
  }
  // Lays `laid` units of strip on the floor from x=0 and winds the rest into a coil that sits at x=laid.
  lay(laid) {
    if (this.laid === laid) return; this.laid = laid;
    const n = SEG + 1, P = this.mesh.geometry.attributes.position.array, N = this.mesh.geometry.attributes.normal.array, Ro = outer(LEN - laid), hw = W / 2, h = THICK / 2;
    for (let i = 0; i < n; i++) {
      const s = this.S[i]; let x, y, nx, ny;
      if (s <= laid) { x = s; y = h; nx = 0; ny = 1; const lift = Math.max(0, 0.55 - s); y += lift * lift * 0.22; }
      else { const r = outer(LEN - s), th = ((Ro - r) / TURN) * Math.PI * 2; nx = -Math.sin(th); ny = Math.cos(th); x = laid + (r - h) * Math.sin(th); y = Ro - (r - h) * Math.cos(th); }
      const put = (f, k, px, py, pz, ax, ay, az) => { const o = ((f * n + i) * 2 + k) * 3; P[o] = px; P[o + 1] = py; P[o + 2] = pz; N[o] = ax; N[o + 1] = ay; N[o + 2] = az; };
      const tx = x + nx * h, ty = y + ny * h, bx = x - nx * h, by = y - ny * h;
      put(0, 0, tx, ty, -hw, nx, ny, 0); put(0, 1, tx, ty, hw, nx, ny, 0);
      put(1, 0, bx, by, -hw, -nx, -ny, 0); put(1, 1, bx, by, hw, -nx, -ny, 0);
      put(2, 0, bx, by, hw, 0, 0, 1); put(2, 1, tx, ty, hw, 0, 0, 1);
      put(3, 0, bx, by, -hw, 0, 0, -1); put(3, 1, tx, ty, -hw, 0, 0, -1);
    }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.normal.needsUpdate = true;
    this.core.position.set(laid, Ro, 0);
  }
  tick(dt, t) {
    const s = this.s; this.lay(Math.max(0, s.roll));
    const far = this.wide ? 1 : Math.min(2, 1.15 / this.camera.aspect), d = s.dist * far;
    const yaw = s.yaw + this.lean.x * 0.07, pitch = s.pitch + this.lean.y * 0.04;
    const cx = s.x + s.roll * s.follow - (this.wide ? 0 : Math.min(1, s.roll / 3) * 0.95);
    this.camera.position.set(cx + Math.sin(yaw) * Math.cos(pitch) * d, s.y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
    this.camera.lookAt(cx, s.y, 0);
    this.sun.position.set(cx - 3, 7, 4); this.sun.target.position.set(cx, 0, 0);
    this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : -0.1);
  }
}

export function story(gsap, tl, scene) {
  const s = scene.s;
  tl.to(s, { yaw: -0.1, pitch: 0.86, dist: 7.4, y: 0.3, x: -1.75, sx: 0.0, sy: -0.11, duration: 1.2, ease: 'power2.inOut' }, 0.15);
  STOPS.forEach((m, i) => tl.to(s, { roll: m + 2.45, duration: 1.15, ease: 'power2.inOut' }, i ? 1.2 + i * 1.5 - 0.7 : 0.25));
  tl.to(s, { x: -6.2, y: 0.4, dist: 21, pitch: 0.42, yaw: 0.34, sy: -0.04, duration: 1.3, ease: 'power2.inOut' }, 6.75);
}
