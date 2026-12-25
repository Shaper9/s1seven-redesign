// Spark: a grinding wheel throws the sparks of a steel. They freeze, sort into its spectrum, and close into its signature.
import * as T from './vendor.js';
import { Stage, reduced, rolledMap, textCanvas } from './stage.js';

const GROUPS = 620, PER = 8, HIT = new T.Vector3(2.35, -1.42, 0), BASE = -0.62, TALL = 1.75;
// What each steel does on the wheel: how far the streaks fly, how often they fork, how white they burn.
const STEELS = { S235: { life: 1.05, fork: 0.1, hot: '#ffb347' }, C45: { life: 0.82, fork: 0.55, hot: '#ffc766' }, C100: { life: 0.58, fork: 1, hot: '#ffe0a0' } };
// Spectral lines in wavelength order, as a share of the buyer's limit. Example data.
const LINES = [['P', '0.011', 0.44, -3.5], ['S', '0.008', 0.32, -2.6], ['C', '0.16', 0.8, -1.5], ['Ni', '0.04', 0.2, -0.35], ['Si', '0.21', 0.42, 0.85], ['Cr', '0.05', 0.24, 2.05], ['Mn', '1.42', 0.89, 3.3]];

export const controls = `<div class="pick" role="group" aria-label="Pick a steel"><button type="button" data-steel="S235" aria-pressed="true">S235</button><button type="button" data-steel="C45" aria-pressed="false">C45</button><button type="button" data-steel="C100" aria-pressed="false">C100</button><span aria-live="polite">Little carbon: long, quiet streaks</span></div>`;
export function wire(scene, $) {
  const box = $('.pick'), say = { S235: 'Little carbon: long, quiet streaks', C45: 'More carbon: the streaks start to fork', C100: 'A lot of carbon: short, bushy bursts' };
  const hit = (e) => { const b = e.target.closest('[data-steel]'); if (!b) return; box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); box.querySelector('span').textContent = say[b.dataset.steel]; if (scene) scene.steel = STEELS[b.dataset.steel]; };
  box.addEventListener('click', hit); return () => box.removeEventListener('click', hit);
}

const VERT = `
attribute vec4 aA, aB, aC, aD;
uniform float uFlow, uFork, uLife, uK, uR, uSpan, uExpo, uPx, uOver; uniform vec3 uHot;
varying vec2 vQ; varying vec3 vC;
const vec3 P0 = vec3(${HIT.x.toFixed(2)}, ${HIT.y.toFixed(2)}, 0.);
vec3 fly(vec3 v, float t){ return P0 + v*(1.-exp(-1.5*t))/1.5 + vec3(0.,-1.5*t*t,0.); }
vec3 vel(vec3 v, float t){ return v*exp(-1.5*t) + vec3(0.,-3.*t,0.); }
vec3 band(float h){ return clamp(vec3(1.35-abs(h*3.4-3.05)+smoothstep(.22,0.,h)*.75, 1.3-abs(h*3.4-1.75), 1.35-abs(h*3.4-.65)), 0.02, 1.); }
void main(){
  float P = 1.35, t = fract(uFlow/P + aA.x)*P, L = uLife*(.5+.5*aB.x);
  vec3 v = normalize(vec3(-1., .13+aA.y*.2, aA.z*.3))*(5.5+6.5*aA.w*aA.w);
  vec3 pos = fly(v,t), dir = vel(v,t); float a = step(t,L)*smoothstep(0.,.03,t)*(1.-smoothstep(L*.75,L,t)*.75), len = length(dir)*uExpo, wide = .0085, heat = 1.-.55*t/L;
  if (aB.z > .5) { // a fork: carbon bursting at the end of its parent streak
    float tb = L*(.62+.36*aB.w), tf = t-tb, fl = .1+.13*aC.w; vec3 out3 = normalize(aC.xyz)*(2.1+1.9*aC.w)+vel(v,tb)*.22;
    pos = fly(v,tb)+out3*tf; dir = out3; a = step(0.,tf)*step(tf,fl)*(1.-tf/fl)*step(aB.y,uFork); len = max(tf,.0)*length(out3)*.9+.02; wide = .0062; heat = 1.15;
  }
  dir = normalize(dir); vec3 cA = pos - dir*len*.5, colA = mix(vec3(1.,.16,.02), uHot, clamp(heat,0.,1.))*(1.7+2.2*max(heat-.6,0.));
  // the same streaks as spectral lines
  float kb = smoothstep(0.,1., uK*1.7-aD.w*.7), kr = smoothstep(0.,1., uR*1.6-(aD.x+4.)/8.*.6), h = (aD.x+4.)/8.;
  vec3 cB = vec3(aD.x*uSpan, ${BASE.toFixed(2)}+aD.y*${TALL.toFixed(2)}, 0.);
  float an = aD.x/4.*3.0159, r = 1.02+aD.y*.72; vec3 dC = vec3(sin(an),cos(an),0.), cC = vec3(0.,.32,0.)+dC*r;
  float sw = sin(3.14159*kb); vec3 c = mix(cA, cB, kb) + vec3(0., sw*(aB.x-.5)*1.6, sw*(aB.y-.5)*2.4);
  c = mix(c, cC, kr); vec3 d = normalize(mix(mix(dir, vec3(0.,1.,0.), kb), dC, kr)+vec3(1e-4));
  float ln = mix(len, .15, kb), w = mix(wide, .0075*mix(1.,uSpan,.4), kb); vec3 colB = band(h)*aD.z;
  vec3 col = mix(colA*a, colB, kb);
  vec4 e0 = viewMatrix*vec4(c-d*ln*.5,1.), e1 = viewMatrix*vec4(c+d*ln*.5,1.); vec2 s = e1.xy/-e1.z-e0.xy/-e0.z; s = s/max(length(s),1e-5);
  vec4 e = mix(e0, e1, position.y+.5); float ww = max(w, uPx*-e.z*.75); e.xy += vec2(-s.y,s.x)*position.x*2.*ww; col *= w/ww;
  if (dot(col,col) < 1e-5) e = vec4(0.,0.,9.,1.);
  vQ = vec2(position.x*2., position.y+.5); vC = col; gl_Position = projectionMatrix*e;
}`;
const FRAG = `varying vec2 vQ; varying vec3 vC; void main(){ float g = 1.-vQ.x*vQ.x; gl_FragColor = vec4(vC*g*(.35+.65*vQ.y), 1.); }`;

export class SparkScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 30, background: '#07080b', exposure: 1.05, bloom: [0.55, 0.65, 0.72] });
    this.s = { rate: 1, k: 0, r: 0, lab: 0, lim: 0, sig: 0, tool: 0, yaw: 0, pitch: 0.02, dist: 10.6, lx: 0, ly: 0, sx: 0, sy: 0, spin: 0 };
    this.steel = STEELS.S235; this.life = this.steel.life; this.fork = this.steel.fork; this.hot = new T.Color(this.steel.hot); this.flow = 7;
    this.studio([[0, 8, 3, 12, 1, 3.4, '#bcd0ff'], [8, 4, 5, 1.4, 8, 3.2, '#9db9ff'], [-8, -1, 5, 1.2, 7, 1.8, '#ffb066'], [5, 1, -9, 6, 6, 1.4, '#7f9ee8'], [0, -7, 4, 10, 1, 0.5, '#ff9a4a']], { ambient: 0.03 });
    this.buildTool(); this.buildSparks(); this.buildLabels();
    this.start((dt, t) => this.tick(dt, t));
  }
  buildTool() {
    const g = this.tool = new T.Group(); this.scene.add(g); const c = this.wheel = new T.Group(); c.position.set(HIT.x + 0.4, HIT.y + 2.02, 0); g.add(c);
    const grit = rolledMap(512, 512, { streak: 0, grain: 0.75, base: 0.55 }); grit.repeat.set(3, 3);
    const stone = new T.MeshStandardMaterial({ color: '#5d6f8c', roughness: 0.95, metalness: 0, bumpMap: grit, bumpScale: 2.4, map: grit });
    const steel = new T.MeshStandardMaterial({ color: '#b9c0c8', roughness: 0.3, metalness: 1 }), dark = new T.MeshStandardMaterial({ color: '#23272e', roughness: 0.45, metalness: 0.7 });
    const disc = (r, h, m, z = 0) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 96), m); o.rotation.x = Math.PI / 2; o.position.z = z; return o; };
    c.add(disc(2.05, 0.5, stone), disc(0.62, 0.56, steel), disc(0.2, 0.74, dark));
    const tag = textCanvas(512, 512, (x, w) => { x.fillStyle = '#d9dde2'; x.beginPath(); x.arc(w / 2, w / 2, 254, 0, 7); x.fill(); x.fillStyle = '#12151a'; x.textAlign = 'center'; x.font = '600 58px Geist, Arial'; const s = 'A 36 Q 5 V   MAX 35 M/S   '; [...s].forEach((ch, i) => { x.save(); x.translate(w / 2, w / 2); x.rotate((i / s.length) * 6.283); x.fillText(ch, 0, -176); x.restore(); }); });
    const label = new T.Mesh(new T.CircleGeometry(1.08, 64), new T.MeshStandardMaterial({ map: tag, roughness: 0.85, transparent: true })); label.position.z = 0.253; c.add(label);
    // guard over the top of the wheel
    const arc = new T.Shape(); arc.absarc(0, 0, 2.34, -0.5, 2.75, false); arc.absarc(0, 0, 2.2, 2.75, -0.5, true);
    const guard = new T.Mesh(new T.ExtrudeGeometry(arc, { depth: 0.8, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 64 }), dark); guard.position.set(c.position.x, c.position.y, -0.4); g.add(guard);
    const brushed = rolledMap(512, 128, { streak: 0.5, grain: 0.1, base: 0.5 });
    this.uTip = { value: 1 }; const bar = new T.MeshStandardMaterial({ color: '#c3c9d0', metalness: 1, roughness: 0.42, roughnessMap: brushed });
    bar.onBeforeCompile = (sh) => {
      sh.uniforms.uTip = this.uTip; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vX;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvX = position.x;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vX; uniform float uTip;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat q = smoothstep(-1.55,-2.0,vX)*uTip; totalEmissiveRadiance += mix(vec3(.5,.02,0.), vec3(1.7,.62,.12), q)*q;');
    };
    const b = new T.Mesh(new T.BoxGeometry(4, 0.4, 0.4), bar); b.position.set(HIT.x + 1.98, HIT.y - 0.24, 0); b.rotation.z = -0.05; g.add(b);
    this.lamp = new T.PointLight('#ffb05c', 30, 12, 2); this.lamp.position.set(HIT.x - 0.25, HIT.y + 0.05, 0.7); this.scene.add(this.lamp);
  }
  buildSparks() {
    const n = GROUPS * PER, A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4), D = new Float32Array(n * 4), rnd = Math.random, iron = Array.from({ length: 34 }, (_, i) => -3.95 + i * 0.236 + (rnd() - 0.5) * 0.12);
    for (let g = 0; g < GROUPS; g++) {
      const a = [rnd(), rnd() * 2 - 1, rnd() * 2 - 1, rnd()], life = rnd(), at = rnd();
      for (let j = 0; j < PER; j++) {
        const i = (g * PER + j) * 4; A.set(a, i); B.set([life, rnd(), j ? 1 : 0, at], i); C.set([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd()], i);
        const el = rnd() < 0.62 ? LINES[Math.floor(rnd() * LINES.length)] : null, x = el ? el[3] + (rnd() - 0.5) * 0.05 : iron[Math.floor(rnd() * iron.length)];
        D.set([x, el ? rnd() * el[2] : rnd() * (0.1 + 0.16 * Math.abs(Math.sin(x * 9))), el ? 1.35 : 0.3, rnd()], i);
      }
    }
    const geo = new T.InstancedBufferGeometry(); geo.index = new T.PlaneGeometry(1, 1).index; geo.setAttribute('position', new T.PlaneGeometry(1, 1).getAttribute('position'));
    Object.entries({ aA: A, aB: B, aC: C, aD: D }).forEach(([k, v]) => geo.setAttribute(k, new T.InstancedBufferAttribute(v, 4))); geo.instanceCount = n;
    this.u = { uFlow: { value: 0 }, uFork: { value: 0 }, uLife: { value: 1 }, uK: { value: 0 }, uR: { value: 0 }, uSpan: { value: 1 }, uExpo: { value: 0.062 }, uPx: { value: 0.001 }, uOver: { value: 0 }, uHot: { value: this.hot } };
    this.sparks = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); this.sparks.frustumCulled = false; this.sparks.renderOrder = 5; this.scene.add(this.sparks);
  }
  plane(tex, w, h) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); this.scene.add(m); return m; }
  buildLabels() {
    const word = (w, h, f) => textCanvas(w, h, (g) => { g.fillStyle = '#e9edf5'; g.textAlign = 'center'; f(g); });
    this.labels = LINES.map(([el, v]) => this.plane(word(256, 192, (g) => { g.font = '600 78px Geist, Arial'; g.fillText(el, 128, 76); g.globalAlpha = 0.72; g.font = '450 50px Geist, Arial'; g.fillText(v, 128, 146); }), 0.74, 0.555));
    this.limit = this.plane(null, 1, 0.014); this.limit.material.color.set('#ffffff'); this.limit.geometry.translate(0.5, 0, 0);
    this.limitTag = this.plane(word(640, 96, (g) => { g.textAlign = 'left'; g.font = '500 56px Geist, Arial'; g.fillText('Buyer’s limit', 6, 66); }), 1.75, 0.2625);
    this.seal = this.plane(word(768, 512, (g) => {
      g.font = '600 150px Geist, Arial'; g.letterSpacing = '-7px'; g.fillText('Signed', 330, 268); const x = 330 + g.measureText('Signed').width / 2 + 26; g.strokeStyle = '#4be3a0'; g.lineWidth = 20; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, 222); g.lineTo(x + 28, 252); g.lineTo(x + 84, 182); g.stroke();
      g.font = '500 58px Geist, Arial'; g.letterSpacing = '-1px'; g.globalAlpha = 0.75; g.fillText('S355J2, heat MC-4921', 384, 356);
    }), 1.75, 1.1667); this.seal.position.set(0, 0.34, 0);
  }
  tick(dt, t) {
    const s = this.s, u = this.u, e = 1 - Math.exp(-dt * 5), st = this.steel; this.life += (st.life - this.life) * e; this.fork += (st.fork - this.fork) * e; this.hot.lerp((this.want ??= new T.Color()).set(st.hot), e);
    this.flow += dt * s.rate * (reduced ? 0 : 1); u.uFlow.value = this.flow; u.uLife.value = this.life; u.uFork.value = this.fork; u.uK.value = s.k; u.uR.value = s.r;
    const span = this.wide ? 1 : 0.39, far = this.wide ? 1 : 1.42; u.uSpan.value = span; u.uPx.value = (2 * Math.tan(Math.PI / 12)) / (this.h * this.renderer.getPixelRatio());
    this.tool.position.x = s.tool * 7 + (this.wide ? 0 : -0.9); this.tool.visible = s.tool < 1; if (!reduced) this.wheel.rotation.z += dt * (4 + 26 * s.rate);
    const f = Math.max(0, 1 - s.tool * 2.4) * (0.35 + 0.65 * s.rate); this.lamp.intensity = f * (20 + Math.sin(t * 61) * 3 + Math.sin(t * 37) * 4); this.uTip.value = Math.max(0, 1 - s.tool);
    this.bloom.strength = 0.5 - 0.24 * s.k; this.bloom.radius = 0.65 - 0.25 * s.k;
    this.labels.forEach((m, i) => { m.position.set(LINES[i][3] * span, BASE - 0.36, 0); m.scale.setScalar(this.wide ? 1 : 0.8); m.material.opacity = Math.max(0, Math.min(1, s.lab * 2.2 - i * 0.18)); m.visible = m.material.opacity > 0; });
    const W = 8 * span; this.limit.position.set(-W / 2, BASE + TALL, 0); this.limit.scale.x = Math.max(1e-3, W * s.lim); this.limit.material.opacity = s.lab > 0 ? 1 : 0; this.limit.visible = s.lim > 0 && s.lab > 0;
    this.limitTag.position.set(-W / 2 + 0.88, BASE + TALL + 0.2, 0); this.limitTag.material.opacity = s.lim * Math.min(1, s.lab * 3); this.limitTag.visible = s.lim > 0;
    this.seal.material.opacity = s.sig; this.seal.visible = s.sig > 0;
    const d = s.dist * far, yaw = s.yaw + this.lean.x * 0.09, p = s.pitch + this.lean.y * 0.05;
    this.camera.position.set(s.lx + Math.sin(yaw) * Math.cos(p) * d, s.ly + Math.sin(p) * d, Math.cos(yaw) * Math.cos(p) * d); this.camera.lookAt(s.lx, s.ly, 0);
    this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : s.k > 0.5 ? -0.13 : 0.05 - 0.14 * Math.min(1, Math.abs(s.yaw) * 1.4));
  }
}

export function story(gsap, tl, scene) {
  const s = scene.s;
  tl.to(s, { rate: 0.0, duration: 0.55, ease: 'power2.out' }, 0.35).to(s, { yaw: -0.95, pitch: 0.2, dist: 7.6, lx: -0.7, ly: -1.5, sy: -0.1, duration: 1.5 }, 0.3).to(s, { yaw: -1.2, duration: 0.8, ease: 'none' }, 1.75);
  tl.to(s, { k: 1, duration: 1.05, ease: 'none' }, 2.2).to(s, { tool: 1, duration: 0.8, ease: 'power2.in' }, 2.1).to(s, { yaw: 0, pitch: 0, dist: 10.4, lx: 0, ly: 0.1, sy: -0.09, duration: 1.1 }, 2.2).to(s, { lab: 1, duration: 0.6, ease: 'none' }, 3.05);
  tl.to(s, { lim: 1, duration: 0.7, ease: 'power3.inOut' }, 4.15).to(s, { dist: 9.6, duration: 1.2 }, 4.2);
  tl.to(s, { lab: 0, lim: 0, duration: 0.35, ease: 'none' }, 5.45).to(s, { r: 1, duration: 1.0, ease: 'none' }, 5.6).to(s, { dist: 9.6, ly: 0.32, sy: -0.105, duration: 1.1 }, 5.6).to(s, { sig: 1, duration: 0.4, ease: 'none' }, 6.45).to(s, { dist: 8.9, duration: 1.2, ease: 'none' }, 6.8);
}
