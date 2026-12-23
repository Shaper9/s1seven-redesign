// Inspect: a wall of identical bars, one of them wrong. Try to find it, or let a sweep check them all.
import * as T from './vendor.js';
import { Stage, reduced, rolledMap, textCanvas } from './stage.js';

const COLS = 30, ROWS = 17, D = 1.04, BAD = { c: 19, r: 10 };
export const COUNT = COLS * ROWS;

export class InspectScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 22, background: '#dfe2e3', exposure: 1.0, tone: T.NeutralToneMapping });
    this.s = { sweep: 0, dist: 27, yaw: 0.2, pitch: 0.09, x: 0, y: 0, out: 0, sx: 0, sy: 0, paint: 0 };
    this.studio([[0, 11, 5, 16, 5, 2.4], [-11, 3, 7, 3, 12, 4.4], [10, 3, 8, 1.2, 12, 3], [5, 0, 12, 5, 12, 0.35], [-4, 3, 13, 9, 9, 1.35], [0, -9, 6, 18, 3, 0.2]], { ambient: 0.36, color: '#cdd4da' });
    const key = new T.DirectionalLight('#ffffff', 2.6); key.position.set(-9, 11, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -18, right: 18, top: 12, bottom: -12, near: 1, far: 45 }); key.shadow.radius = 4; key.shadow.normalBias = 0.03; key.shadow.bias = -0.0005; this.scene.add(key);

    const prof = [[0, 0], [0.455, 0], [0.495, -0.045], [0.5, -0.06], [0.5, -7]].reverse().map(([x, y]) => new T.Vector2(x, y));
    const geo = new T.LatheGeometry(prof, 36); geo.rotateX(Math.PI / 2); geo.computeVertexNormals();
    // flat cap and side need hard edges between them
    const flat = geo.toNonIndexed(); flat.computeVertexNormals(); const P = flat.attributes.position, N = flat.attributes.normal;
    for (let i = 0; i < P.count; i++) if (P.getZ(i) < -0.05 && Math.abs(N.getZ(i)) < 0.2) { const l = Math.hypot(P.getX(i), P.getY(i)); N.setXYZ(i, P.getX(i) / l, P.getY(i) / l, 0); }
    const rnd = new Float32Array(COUNT), state = new Float32Array(COUNT);
    this.bars = Array.from({ length: COUNT }, (_, i) => { const c = i % COLS, r = Math.floor(i / COLS); rnd[i] = Math.random();
      return { x: (c - COLS / 2 + (r % 2) * 0.5) * D, y: (r - ROWS / 2 + 0.5) * D * 0.866, z0: (Math.random() - 0.5) * 0.16, z: 0, v: 0, push: 0, spin: Math.random() * 6.28, bad: c === BAD.c && r === BAD.r, i }; });
    this.bad = this.bars.find((b) => b.bad);
    flat.setAttribute('aRnd', new T.InstancedBufferAttribute(rnd, 1)); this.aState = new T.InstancedBufferAttribute(state, 1); this.aState.setUsage(T.DynamicDrawUsage); flat.setAttribute('aState', this.aState);
    const mat = this.steel();
    this.wall = new T.InstancedMesh(flat, mat, COUNT); this.wall.castShadow = this.wall.receiveShadow = true; this.wall.frustumCulled = false; this.scene.add(this.wall);
    const back = new T.Mesh(new T.PlaneGeometry(80, 50), new T.MeshBasicMaterial({ color: '#0d1014' })); back.position.z = -6.9; this.scene.add(back);
    this.label(); this.o = new T.Object3D(); this.ray = new T.Raycaster(); this.plane = new T.Plane(new T.Vector3(0, 0, 1), 0); this.hit = new T.Vector3();
    this.mouse = new T.Vector2(9, 9);
    this.start((dt, t) => this.tick(dt, t));
  }
  steel() {
    const m = new T.MeshStandardMaterial({ color: '#b9c0c8', metalness: 1, roughness: 0.42 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRnd, aState; varying float vR, vS; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aRnd; vS=aState; vL=position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying float vR, vS; varying vec3 vL;
          float h1(float n){ return fract(sin(n*127.1+vR*311.7)*43758.5453); }
          float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float cap = step(-.012, vL.z); float rad = length(vL.xy);
          float cut = n1(vL.y*46.+sin(vL.x*2.4)*3.)*.6 + n1(vL.y*150.)*.4;   // saw marks
          diffuseColor.rgb *= mix(.42+.2*vR, .84+.28*cut*(.7+.6*vR), cap);
          float ok = clamp(vS,0.,1.)*(1.-step(1.5,vS)); float bad = clamp(vS-1.,0.,1.);
          float dotm = smoothstep(.19,.18, rad)*cap*ok; float full = smoothstep(.43,.42, rad)*cap*bad;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03,.10,.72), dotm);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.17,.015), full);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(.5,.3+.3*cut,cap), .5, max(dotm,full));')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0., max(dotm,full));');
    };
    return m;
  }
  // The bad bar carries its own reading along the side, visible only once it slides out.
  label() {
    const tex = textCanvas(2048, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '600 210px Geist, Arial'; g.letterSpacing = '-8px'; g.fillText('Yield 341 MPa', 60, 250); g.font = '500 104px Geist, Arial'; g.letterSpacing = '-2px'; g.fillText('Your limit is 355', 66, 400); });
    const arc = 1.5, len = 3.0, g = new T.CylinderGeometry(0.503, 0.503, len, 40, 1, true, 0.98, arc);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, 1 - v, u); }
    g.rotateX(Math.PI / 2);
    this.tag = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, transparent: true, color: '#eef2f6' }));
    this.tag.visible = false; this.tagLen = len; this.scene.add(this.tag);
  }
  // Nearest bar under a client position, or null.
  pick(x, y) {
    const r = this.canvas.getBoundingClientRect(); this.mouse.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2);
    this.ray.setFromCamera(this.mouse, this.camera); if (!this.ray.ray.intersectPlane(this.plane, this.hit)) return null;
    let best = null, d = 0.52 * 0.52; for (const b of this.bars) { const q = (b.x - this.hit.x) ** 2 + (b.y - this.hit.y) ** 2; if (q < d) { d = q; best = b; } } return best;
  }
  screen(b) { const v = new T.Vector3(b.x, b.y, b.z0 + b.z).project(this.camera); return [(v.x * 0.5 + 0.5) * this.w, (0.5 - v.y * 0.5) * this.h]; }
  tick(dt, t) {
    const s = this.s, front = -COLS * 0.62 + s.sweep * COLS * 1.24, st = this.aState.array; let n = 0;
    for (const b of this.bars) {
      const k = b.x + b.y * 0.35 - front, wave = Math.exp(-((k / 1.5) ** 2)) * (s.sweep > 0 && s.sweep < 1 ? 1.25 : 0);
      const breathe = reduced ? 0 : Math.sin(t * 0.7 + b.x * 0.32 + b.y * 0.5) * 0.05, passed = k < 0;
      const target = b.push + wave + breathe + (b.bad ? s.out * 5.4 : 0);
      b.v += ((target - b.z) * 120 - b.v * 17) * dt; b.z += b.v * dt; if (dt === 0) b.z = target;
      this.o.position.set(b.x, b.y, b.z0 + b.z); this.o.rotation.z = b.spin; this.o.updateMatrix(); this.wall.setMatrixAt(b.i, this.o.matrix);
      const goal = passed || b.seen ? (b.bad ? (passed || b.seen ? 2 : 0) : 1) : 0; st[b.i] += (goal - st[b.i]) * Math.min(1, dt * 12); if (goal === 0 && st[b.i] < 0.01) st[b.i] = 0; if (passed) n++;
    }
    this.checked = n; this.wall.instanceMatrix.needsUpdate = this.aState.needsUpdate = true;
    const B = this.bad; this.tag.visible = s.out > 0.25; this.tag.position.set(B.x, B.y, B.z0 + B.z - this.tagLen / 2 - 0.35);
    const far = this.wide ? 1 : T.MathUtils.lerp(1.02, 1.3, s.out), d = s.dist * far, yaw = s.yaw + this.lean.x * 0.07, p = s.pitch + this.lean.y * 0.05;
    this.camera.position.set(s.x + Math.sin(yaw) * Math.cos(p) * d, s.y + Math.sin(p) * d, Math.cos(yaw) * Math.cos(p) * d);
    this.camera.lookAt(s.x, s.y, s.out * (this.wide ? 1.6 : 3.1)); this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : -0.1);
    this.onCount?.(n);
  }
}

export function story(gsap, tl, scene) {
  const s = scene.s, B = scene.bad;
  tl.to(s, { yaw: -0.16, dist: 25, duration: 1, ease: 'power2.inOut' }, 0.3);
  tl.to(s, { sweep: 1, duration: 2.5, ease: 'none' }, 2.0);
  tl.to(s, { x: B.x + 0.6, y: B.y, dist: 13, yaw: 0.86, pitch: 0.2, sx: 0.14, sy: -0.09, duration: 1.5, ease: 'power2.inOut' }, 4.4);
  tl.to(s, { out: 1, duration: 1.2, ease: 'power2.out' }, 5.0);
  tl.to(s, { yaw: 1.0, dist: 11.5, duration: 1.6, ease: 'power1.inOut' }, 6.4);
}
