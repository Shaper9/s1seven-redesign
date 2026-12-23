// Heat: a glowing beam cools as you scroll, and its record is engraved into the web behind the cooling front.
import * as T from './vendor.js';
import { Stage, reduced, rolledMap, textCanvas } from './stage.js';

const L = 9, H = 1.7, B = 1.15, TF = 0.17, TW = 0.11, R = 0.13;
const MARKS = [
  ['EN 10025-2', 'S355J2   HEB 300'],
  ['Plant A, Linz', 'TÜV Süd, valid to 2027'],
  ['MC-4921', 'C 0.16   Re 391   Rm 548'],
  ['Conforms', 'Proof 0x3f8a…c4d1'],
];
export const CENTRES = [-3.3, -1.1, 1.1, 3.3];

function section() {
  const s = new T.Shape(), b = B / 2, h = H / 2, w = TW / 2, i = h - TF;
  s.moveTo(-b, -h); s.lineTo(b, -h); s.lineTo(b, -i); s.lineTo(w + R, -i); s.quadraticCurveTo(w, -i, w, -i + R);
  s.lineTo(w, i - R); s.quadraticCurveTo(w, i, w + R, i); s.lineTo(b, i); s.lineTo(b, h); s.lineTo(-b, h); s.lineTo(-b, i);
  s.lineTo(-w - R, i); s.quadraticCurveTo(-w, i, -w, i - R); s.lineTo(-w, -i + R); s.quadraticCurveTo(-w, -i, -w - R, -i); s.lineTo(-b, -i); s.closePath();
  return s;
}

const HEAT_GLSL = /* glsl */ `
  varying vec3 vP; varying vec3 vN;
  uniform float uFront, uWrite, uMax, uTime; uniform sampler2D uMarks;
  float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ return noise(p)*.5+noise(p*2.1)*.27+noise(p*4.3)*.15+noise(p*9.1)*.08; }
  vec3 body(float t){ t=clamp(t,0.,1.);
    return vec3(smoothstep(.02,.5,t), pow(t,2.6)*.62, pow(t,6.)*.3) * (.12 + 2.5*t*t); }
  float heatAt(vec3 p){
    float edge = pow(abs(p.z)/${(B / 2).toFixed(3)}, 3.) * .16;
    float t = smoothstep(uFront-1.5, uFront+2.6, p.x + (noise(p*1.6)-.5)*.5) * uMax - edge;
    float scale = fbm(p*vec3(2.2,4.,4.)+.2);
    t -= smoothstep(.46,.68,scale)*.3*step(.01,t);
    t += (noise(p*2.+vec3(0,-uTime*.25,0))-.5)*.06;
    return max(t,0.);
  }`;

export function html() {
  return {
    title: 'Every heat,<br>proven.',
    lead: 'S1SEVEN turns your specification into rules, then checks the certificate behind every delivery before the material reaches production.',
  };
}

export class HeatScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 28, background: '#050506', exposure: 1.05, bloom: [0.42, 0.75, 0.8] });
    this.s = { x: -3.9, yaw: 0.95, pitch: 0.06, dist: 6.4, front: -9, write: -9, max: 0.72, sx: 0.17, sy: 0.02, rim: 0 };
    this.scene.fog = new T.Fog('#050506', 9, 20);
    this.studio([[0, 9, 2, 14, 1.4, 5], [-9, 2, 6, 1.2, 9, 5, '#cfdcff'], [9, 3, 4, 2, 7, 2.5, '#9fb6ff'], [0, 3.4, -10, 18, 0.35, 5, '#b9c6ea'], [0, -6, 6, 16, 1, 0.5]], { ambient: 0.03 });
    this.scene.environmentIntensity = 0.7;

    this.u = { uFront: { value: 0 }, uWrite: { value: 0 }, uMax: { value: 1 }, uTime: { value: 0 }, uMarks: { value: this.marks() } };
    const geo = new T.ExtrudeGeometry(section(), { depth: L, steps: 1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
    geo.translate(0, 0, -L / 2); geo.rotateY(Math.PI / 2);
    const rough = rolledMap(512, 512, { streak: 0.35, grain: 0.35, base: 0.62 }); rough.repeat.set(0.35, 0.7);
    const mat = new T.MeshStandardMaterial({ color: '#7b8595', metalness: 0.95, roughness: 0.62, roughnessMap: rough, bumpMap: rough, bumpScale: 0.22 });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN = normal;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\n${HEAT_GLSL}`)
        .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
          float hT = heatAt(vP);
          float face = step(.8, abs(vN.z)) * step(abs(vP.z), ${(TW / 2 + 0.03).toFixed(3)}) * step(abs(vP.y), ${(H / 2 - TF).toFixed(3)});
          float ink = texture2D(uMarks, vec2((vP.x+${(L / 2).toFixed(2)})/${L.toFixed(1)}, vP.y/${(H - 2 * TF).toFixed(3)}+.5)).r * face * smoothstep(uWrite+.02, uWrite-.02, vP.x);
          float millScale = fbm(vP*vec3(1.6,3.,3.)+4.);
          diffuseColor.rgb *= mix(vec3(.5,.56,.7), vec3(1.05), smoothstep(.35,.65,millScale));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.92,.95,1.), ink*.9);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor*(.7+.5*millScale), .3, ink*.8);')
        .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
          totalEmissiveRadiance += body(hT);
          float burn = exp(-max(uWrite - vP.x, 0.)*4.5);
          totalEmissiveRadiance += ink * (vec3(.62,.72,1.)*.5 + vec3(1.,.42,.1)*3.6*burn);`);
    };
    this.beam = new T.Mesh(geo, mat); this.beam.castShadow = true; this.scene.add(this.beam);

    const fr = rolledMap(512, 512, { streak: 0.05, grain: 0.22, base: 0.55 }); fr.repeat.set(7, 7);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: '#08080a', roughness: 0.62, metalness: 0.25, roughnessMap: fr, envMapIntensity: 0.22 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - 0.35; floor.receiveShadow = true; this.scene.add(floor);
    for (const x of [-3.4, 0, 3.4]) { // rollers under the beam
      const r = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 1.15, 40), new T.MeshStandardMaterial({ color: '#3b3f47', metalness: 1, roughness: 0.35 }));
      r.rotation.x = Math.PI / 2; r.position.set(x, -H / 2 - 0.18, 0); this.scene.add(r);
    }
    this.glow = [0, 1, 2, 3].map((i) => { const p = new T.PointLight('#ff6a1f', 0, 7, 1.8); p.position.set(-3.3 + i * 2.2, -0.45, 1.25); this.scene.add(p); return p; });
    this.torch = new T.PointLight('#ffb070', 0, 2.4, 2); this.scene.add(this.torch);
    const key = new T.DirectionalLight('#dfe8ff', 1.1); key.position.set(-3, 5, 6); this.scene.add(key); this.key = key;
    this.addSparks();
    this.start((dt, t) => this.tick(dt, t));
  }
  marks() {
    return textCanvas(4096, 620, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
      MARKS.forEach(([a, b], i) => {
        const x = ((CENTRES[i] + L / 2) / L) * w - 400;
        g.font = '600 150px Geist, Arial'; g.letterSpacing = '-6px'; g.fillText(a, x, 322);
        g.font = '500 62px Geist, Arial'; g.letterSpacing = '0px'; g.fillText(b, x + 5, 430);
        if (i === 3) { const cx = x + 700, cy = 272; g.strokeStyle = '#fff'; g.lineWidth = 26; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 40, cy + 42); g.lineTo(cx + 122, cy - 56); g.stroke(); }
      });
    });
  }
  addSparks() {
    const n = 420; this.sp = Array.from({ length: n }, () => ({ life: 0, v: new T.Vector3(), p: new T.Vector3(0, -99, 0) }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.BufferAttribute(new Float32Array(n), 1));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { px: { value: this.renderer.getPixelRatio() } },
      vertexShader: 'attribute float a; varying float vA; uniform float px; void main(){ vA=a; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=px*(5.+9.*a)/(-p.z)*2.; }',
      fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.45+.4*vA,.12+.4*vA*vA)*4.*vA, smoothstep(.5,.05,d)*vA); }' });
    this.sparks = new T.Points(g, m); this.sparks.frustumCulled = false; this.scene.add(this.sparks); this.next = 0;
  }
  tick(dt, t) {
    const s = this.s, u = this.u;
    u.uFront.value = s.front; u.uWrite.value = s.write; u.uMax.value = s.max; u.uTime.value = t;
    this.glow.forEach((p, i) => { const h = T.MathUtils.smoothstep(p.position.x, s.front - 1, s.front + 3) * s.max; p.intensity = h * h * (26 + Math.sin(t * 7 + i * 2) * 0.7); });
    // sparks fly while the head is moving along the web
    const speed = Math.abs(s.write - (this.lastWrite ?? s.write)) / Math.max(dt, 0.001); this.lastWrite = s.write;
    const live = s.write > -4.4 && s.write < 4.4;
    const rate = live ? Math.min(speed * 5, 14) : 0;
    this.torch.position.set(s.write, 0, 0.5); this.torch.intensity += ((live ? Math.min(speed * 2.2, 5) : 0) - this.torch.intensity) * 0.2;
    for (let k = 0; k < rate; k++) { const p = this.sp[this.next = (this.next + 1) % this.sp.length]; p.life = 1; p.p.set(s.write, (Math.random() - 0.5) * 0.7, 0.08); p.v.set(-0.6 - Math.random() * 1.6, Math.random() * 1.8, 0.7 + Math.random() * 2); }
    if (s.front < 2 && Math.random() < 0.5 * s.max) { const p = this.sp[this.next = (this.next + 1) % this.sp.length]; p.life = 0.55 + Math.random() * 0.3; p.p.set(Math.max(s.front + 2, -4.4) + Math.random() * 7, 0.9, (Math.random() - 0.5)); p.v.set(Math.random() * 0.3, 0.7 + Math.random() * 0.8, 0.1); p.ember = true; }
    const pos = this.sparks.geometry.attributes.position, a = this.sparks.geometry.attributes.a;
    this.sp.forEach((p, i) => { if (p.life > 0) { p.life -= dt * (p.ember ? 0.4 : 1.3); if (!p.ember) p.v.y -= dt * 6; p.p.addScaledVector(p.v, dt); if (p.life <= 0) p.ember = false; } pos.setXYZ(i, p.p.x, p.p.y, p.p.z); a.setX(i, Math.max(p.life, 0)); });
    pos.needsUpdate = a.needsUpdate = true;
    const phone = this.wide ? 0 : 1, far = phone ? T.MathUtils.lerp(Math.min(2.1, 1.25 / this.camera.aspect), 0.78, s.rim) : 1, tx = phone ? T.MathUtils.lerp(s.x, 3.05, s.rim) : s.x;
    this.scene.fog.near = 9 * Math.max(1, far); this.scene.fog.far = 20 * Math.max(1, far);
    if (phone) this.glow.forEach((p) => { p.intensity *= 0.3; });
    const yaw = s.yaw - this.lean.x * 0.06, pitch = s.pitch + this.lean.y * 0.04, d = s.dist * far;
    this.camera.position.set(tx - Math.sin(yaw) * d * Math.cos(pitch), Math.sin(pitch) * d, Math.cos(yaw) * d * Math.cos(pitch));
    this.camera.lookAt(tx, 0, 0);
    this.key.intensity = 1.1 + s.rim * 1.6; this.scene.environmentIntensity = 0.7 + s.rim * 0.5;
    this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : -0.12);
  }
}

// Scroll story. p.t is one timeline scrubbed over the whole stage.
export function story(gsap, tl, scene) {
  const s = scene.s;
  tl.to(s, { yaw: 0.16, dist: 5.2, x: -2.9, pitch: 0.03, sx: 0, sy: -0.13, front: -1.7, duration: 1.3, ease: 'power2.inOut' }, 0.15);
  CENTRES.forEach((c, i) => {
    const at = 1.2 + i * 1.5;
    if (i) tl.to(s, { x: c + 0.35, front: c + 1.5, yaw: i % 2 ? -0.13 : 0.16, duration: 1.05, ease: 'power2.inOut' }, at - 0.75);
    tl.fromTo(s, { write: c - 1.15 }, { write: c + 1.15, duration: 0.95, ease: 'none', immediateRender: false }, at - 0.1);
  });
  tl.to(s, { x: 0.2, dist: 12.2, yaw: -0.32, pitch: 0.1, front: 9, sy: -0.06, rim: 1, duration: 1.3, ease: 'power2.inOut' }, 6.75);
}
export { reduced };
