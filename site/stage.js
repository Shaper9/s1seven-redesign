// Shared WebGL stage: renderer, resize, pointer, frame loop, studio light and steel surface maps.
import * as T from './vendor.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Stage {
  constructor(canvas, { alpha = false, fov = 30, background, exposure = 1, tone = T.ACESFilmicToneMapping, bloom, shadows = true } = {}) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.toneMapping = tone;
    this.renderer.toneMappingExposure = exposure;
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    if (background) this.scene.background = new T.Color(background);
    this.camera = new T.PerspectiveCamera(fov, 1, 0.05, 120);
    this.pointer = new T.Vector2();
    this.lean = new T.Vector2();
    this.clock = new T.Clock();
    this.time = 0;
    this.shift = new T.Vector2();
    if (bloom) {
      this.composer = new T.EffectComposer(this.renderer, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 }));
      this.composer.addPass(new T.RenderPass(this.scene, this.camera));
      this.bloom = new T.UnrealBloomPass(new T.Vector2(1, 1), bloom[0], bloom[1], bloom[2]);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new T.OutputPass());
    }
    this.onPointer = (e) => this.pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    addEventListener('pointermove', this.onPointer, { passive: true });
  }
  start(update) {
    this.update = update;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas);
    this.io = new IntersectionObserver(([e]) => this.renderer.setAnimationLoop(e.isIntersecting ? () => this.frame() : null));
    this.io.observe(this.canvas);
    this.resize();
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.frame();
  }
  // wide screens put the object beside the copy; phones keep it centred above the copy
  get wide() { return this.w > 860; }
  // Drops the resolution a step when frames stay slow, so weaker laptops keep moving.
  pace(raw) {
    if (raw > 0.25) return;
    this.slow = (this.slow ?? 0.016) * 0.95 + raw * 0.05; this.frames = (this.frames ?? 0) + 1;
    const pr = this.renderer.getPixelRatio();
    if (this.frames > 50 && this.slow > 0.027 && pr > 0.7) { this.renderer.setPixelRatio(Math.max(0.7, pr * 0.8)); this.frames = 0; this.slow = 0.016; this.resize(); }
  }
  frame() {
    const raw = this.clock.getDelta(), dt = Math.min(raw, 0.05); this.pace(raw);
    if (!reduced) this.time += dt;
    const k = 1 - Math.exp(-dt * 3);
    this.lean.x += ((reduced ? 0 : this.pointer.x) - this.lean.x) * k;
    this.lean.y += ((reduced ? 0 : this.pointer.y) - this.lean.y) * k;
    this.update?.(dt, this.time);
    this.camera.setViewOffset(this.w, this.h, -this.shift.x * this.w, -this.shift.y * this.h, this.w, this.h);
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
  }
  // Soft boxes baked into an environment map: what makes steel look like steel.
  studio(boxes, { ambient = 0.02, color = '#ffffff' } = {}) {
    const room = new T.Scene();
    room.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(ambient), side: T.BackSide })));
    for (const [x, y, z, w, h, power, tint = '#ffffff'] of boxes) {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    }
    const pm = new T.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(room, 0.015, 0.1, 60).texture;
    pm.dispose();
  }
  destroy() {
    this.ro?.disconnect(); this.io?.disconnect();
    removeEventListener('pointermove', this.onPointer);
    this.renderer.setAnimationLoop(null);
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); });
    });
    this.scene.environment?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

// Rolling lines along the strip plus fine grain. Used for roughness and bump.
export function rolledMap(w = 512, h = 512, { streak = 0.6, grain = 0.25, base = 0.55, along = 'x' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  const lanes = along === 'x' ? h : w, rnd = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const lane = Array.from({ length: lanes }, (_, i) => rnd(i) * 0.6 + rnd(Math.floor(i / 5) + 999) * 0.4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const l = along === 'x' ? y : x, v = base + (lane[l] - 0.5) * streak + (Math.random() - 0.5) * grain;
    const i = (y * w + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, v * 255)); img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}

export function textCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 16; return t;
}

export const fontsReady = () => Promise.all(['500 40px Geist', '600 40px Geist'].map((f) => document.fonts.load(f, 'AaŚś'))).then(() => document.fonts.ready).catch(() => {});
