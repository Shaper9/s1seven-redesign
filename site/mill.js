// Mill: a walk through a steel plant, following one heat from the arc furnace to the coil yard.
// The hall is modelled in Blender (build/mill) with its light baked in; the hot steel, water, steam and sparks are live.
import * as T from './vendor.js';
import { Stage, reduced, textCanvas } from './stage.js';

const DAY_MAX = 3, HOT_MAX = 14, GAMMA = 2.4, PASS = 1.5, V3 = (a) => new T.Vector3(a[0], a[2], -a[1]); // plan coordinates: along, depth, height
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
// time on the page, where the visitor stands, what they look at
const WALK = [
  [0, [-24.5, -3.2, 2.1], [-6, 0.7, 5.2]], [0.75, [-15, -3.8, 2.3], [8, 1.5, 6.4]], [1.3, [17, -12.4, 4.6], [32, 2, 7.2]], [2.35, [26.5, -12.8, 6.4], [35.5, 2.8, 7.2]],
  [2.95, [48.5, -11, 4.4], [58, 0.8, 5.0]], [3.9, [54.6, -8.4, 6.6], [59.4, 0.2, 5.6]], [4.5, [78.5, -15.6, 8.8], [92, 0, 8.8]], [5.3, [92.5, -13.8, 4.0], [101.8, 0, 2.9]],
  [5.85, [115, -15.4, 5.4], [127, 0, 2.6]], [6.38, [139.2, -10, 5.2], [131.8, 0, 2.0]], [7.0, [140.4, -7.6, 5.0], [133.8, 0, 1.7]], [7.55, [139.0, -9.8, 5.0], [147.4, 0, 2.5]], [8.35, [143.4, -7.6, 5.0], [150.5, 0, 1.9]],
  [8.95, [159.8, -8.6, 5.6], [176, 0, 2.0]], [9.95, [176.6, -6.4, 4.4], [186.5, 0, 1.7]], [10.45, [196.6, -6.8, 4.5], [212, 0.2, 2.2]], [11.3, [206, -5.0, 2.9], [220, 0.2, 2.2]],
  [11.85, [223.2, -8.4, 5.2], [231.8, 0.2, 0.1]], [12.75, [227.8, -7.0, 3.9], [232.8, 1.6, 0.1]], [13.3, [246.8, -9.4, 3.1], [257.2, 0.2, 1.5]], [14.5, [255.4, -3.75, 1.65], [257.75, 0.0, 1.0]],
].map(([t, p, l]) => ({ t, p: V3(p), l: V3(l) }));
const RECORD = [[2.9, 'Heat', 'MC-4921'], [3.35, 'Carbon', '0.16 %', 'max 0.20'], [3.5, 'Manganese', '1.42 %', 'max 1.60'], [3.65, 'Phosphorus', '0.011 %', 'max 0.025'], [3.8, 'Sulphur', '0.008 %', 'max 0.025'], [5.2, 'Slab', '220 x 1,250 mm'], [9.7, 'Strip', '8.0 mm'], [12.2, 'Yield', '391 MPa', 'min 355'], [12.4, 'Tensile', '548 MPa', '470 to 630'], [12.6, 'Elongation', '24 %', 'min 22']];

export const controls = '<div class="pick"><button type="button" data-walk>Walk me through it</button><span data-load aria-live="polite">Opening the gate</span></div>';
export const overlay = `<aside class="record" aria-hidden="true"><header><b>Certificate</b><span>S355J2, example data</span></header><dl>${RECORD.map(([, a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd><i>${c ?? ''}</i></div>`).join('')}</dl><footer>In production</footer></aside>`;
export function wire(scene, $, gsap, go) {
  const rows = [...document.querySelectorAll('.record dl div')], foot = $('.record footer'), box = $('.record'), load = $('[data-load]'), btn = $('[data-walk]'); let was = '';
  const ride = () => go(14.2, 70); btn.addEventListener('click', ride);
  if (scene) {
    scene.onLoad = (f) => { load.textContent = f < 1 ? `Opening the gate, ${Math.round(f * 100)} %` : 'or scroll at your own pace'; };
    scene.onWalk = (t) => {
      const n = RECORD.filter((r) => t >= r[0]).length, state = t >= 13.75 ? 'ok' : t >= 13.15 ? 'check' : '', key = n + state; if (key === was) return; was = key;
      rows.forEach((r, i) => { r.classList.toggle('on', i < n); r.classList.toggle('new', i === n - 1 && !state); }); box.classList.toggle('on', n > 0); box.classList.toggle('checked', !!state); foot.className = state; foot.textContent = state === 'ok' ? 'Signed and issued' : state ? 'Checked against the buyer’s requirements' : 'In production';
    };
  } else load.textContent = '';
  return () => btn.removeEventListener('click', ride);
}

// colour, metalness, roughness, what shows through when paint wears, how worn, how dirty
const M = {
  floor: ['#ffffff', 0, 0.62], conc: ['#8d8983', 0, 0.85, '#6f6a62', 0.5, 0.7], wall: ['#8f9a9b', 0.1, 0.62, '#6b4a35', 0.12, 0.38], column: ['#59707c', 0.05, 0.55, '#4a2f22', 0.7, 0.7], grey: ['#a3a9a9', 0.05, 0.5, '#565a5c', 0.5, 0.6],
  steel: ['#b9bcc0', 1, 0.32, '#dfe2e5', 0.6, 0.55], raw: ['#4a4746', 0.75, 0.62, '#8b8784', 0.8, 0.7], rust: ['#70402a', 0.25, 0.85, '#8d8580', 0.4, 0.7], roll: ['#c6cace', 1, 0.2, '#ffffff', 0.1, 0.25], mach: ['#2b5f68', 0.05, 0.42, '#8f9499', 1, 0.75],
  chock: ['#d79a1c', 0.05, 0.42, '#8f9499', 1, 0.8], blue: ['#1f4a86', 0.05, 0.4, '#8f9499', 0.9, 0.65], yellow: ['#eab016', 0.05, 0.42, '#7c7f82', 0.8, 0.55], orange: ['#e0531a', 0.05, 0.38, '#8a8e92', 0.8, 0.55], red: ['#c8281c', 0.05, 0.35, '#8a8e92', 0.4, 0.3],
  pipeg: ['#3c7a55', 0.05, 0.42, '#8f9499', 0.5, 0.6], pipeb: ['#2f68a3', 0.05, 0.42, '#8f9499', 0.5, 0.6], grate: ['#6d7072', 0.85, 0.5, '#a9adb0', 0.6, 0.6], refr: ['#a88f74', 0, 0.95, '#5e4a3b', 0.8, 0.8], graph: ['#35353a', 0.35, 0.5, '#55555c', 0.5, 0.2], copper: ['#c4764a', 1, 0.38, '#e0996c', 0.5, 0.6],
  rubber: ['#16161a', 0, 0.7, '#16161a', 0, 0.5], coil: ['#9aa0a9', 0.82, 0.36, '#b3b7bd', 0.35, 0.22], strap: ['#1c1d21', 0.7, 0.35, '#77797d', 0.6, 0.2], walk: ['#2f7f57', 0, 0.6, '#77736b', 0.6, 0.6], line: ['#e2bd2c', 0, 0.6, '#77736b', 0.9, 0.6], hazard: ['#eab016', 0, 0.5, '#77736b', 0.6, 0.5], screen: ['#0c161c', 0.2, 0.06, '#0c161c', 0, 0.1],
};
const COMMON = `
  uniform sampler2D uMask, uRelief, uFloorC, uFloorN, uLine; uniform vec3 uUnder; uniform vec4 uP; uniform vec3 uLit; uniform float uKind;
  varying vec3 vWp, vWn, vDay, vHot; varying float vEdge;
  vec4 tri(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy)*w.x + texture2D(t, p.xz)*w.y + texture2D(t, p.xy)*w.z; }`;
function surface(kind, shared, env) {
  const [color, metal, rough, under = '#888', wear = 0, dirt = 0] = M[kind], m = new T.MeshStandardMaterial({ color, metalness: metal, roughness: rough, envMap: env, envMapIntensity: kind === 'coil' ? 2.4 : 1.15 });
  const own = { uUnder: { value: new T.Color(under) }, uP: { value: new T.Vector4(wear, dirt, metal, rough) }, uKind: { value: { floor: 1, wall: 2, hazard: 3, grate: 4, coil: 5, roll: 6 }[kind] ?? 0 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, own); m.userData.lit = sh.uniforms.uLit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aN; attribute vec3 aDay, aHot; varying vec3 vWp, vWn, vDay, vHot; varying float vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = position; vWn = aN.xyz; vEdge = aN.w; vDay = aDay; vHot = aHot;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = aN.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + COMMON)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 gn = normalize(vWn), tw = pow(abs(gn), vec3(6.)); tw /= tw.x+tw.y+tw.z; vec3 wn = gn; float rgh = uP.w, mtl = uP.z;
        if (uKind == 1.) { vec2 q = vWp.xz/8.; vec3 fc = texture2D(uFloorC, q).rgb, fn = texture2D(uFloorN, q).rgb; float mac = texture2D(uMask, vWp.xz/41.).r; diffuseColor.rgb = fc*fc*(1.15-.5*mac); wn = normalize(gn + vec3(fn.r-.5, 0., .5-fn.g)*1.3); rgh = clamp(fn.b*1.05-.30*mac, .16, 1.); }
        else {
          vec3 mk = tri(uMask, vWp/3., tw).rgb, rl = tri(uRelief, vWp/3., tw).rgb; vec3 far = tri(uMask, vWp.zxy/17.3+.31, tw.yzx).rgb; float mac = smoothstep(.28,.72, far.b*.6+far.r*.7), low = exp(-max(vWp.y,0.)*.9); float dirtA = clamp(mk.r*(.25+.9*mac) + low*.28*mk.b, 0., 1.)*uP.y, w = smoothstep(.55, .80, vEdge*(.55+.5*mk.b) + mk.g*.35*mac)*uP.x; w = max(w, smoothstep(.45,.8,mk.g)*uP.x*.6*mac*mac);
          diffuseColor.rgb *= (.80+.36*mk.b)*(.84+.3*far.b); diffuseColor.rgb = mix(diffuseColor.rgb, uUnder*(.7+.6*mk.b), w); mtl = mix(mtl, max(mtl, uKind == 2. || uUnder.r > uUnder.b*2. && uP.z < .06 ? .0 : .8), w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030,.026,.022), dirtA*.72); mtl *= 1.-dirtA*.6; if (mtl < .5 && uUnder.r <= uUnder.b*1.3) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105,.078,.062)*(.6+.8*mk.b), smoothstep(.34,.7,vHot.r)*.9);
          rgh = clamp(rgh*(.62+.76*rl.b) + dirtA*.32 - w*.06, .06, 1.); vec2 r2 = rl.rg-.5; wn = normalize(gn + (vec3(0.,r2.y,r2.x)*tw.x + vec3(r2.x,0.,r2.y)*tw.y + vec3(r2.x,r2.y,0.)*tw.z)*(uKind == 6. ? .09 : .75));
          if (uKind == 2.) { float a = (abs(gn.x) > .5 ? vWp.z : vWp.x)*6.2832/.28, c = cos(a), fw = fwidth(a); float k = clamp(1.6-fw*.8,0.,1.); vec3 al = abs(gn.x) > .5 ? vec3(0.,0.,1.) : vec3(1.,0.,0.); wn = normalize(wn + al*c*.85*k); diffuseColor.rgb *= 1.-.28*k*(.5-.5*sin(a)); }
          if (uKind == 3.) { float s = step(.5, fract((vWp.x+vWp.y+vWp.z)*1.9)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018), s*(1.-w)); }
          if (uKind == 4. && tw.y > .5) { vec2 g = fract(vWp.xz*vec2(28.,10.)), f = fwidth(vWp.xz*vec2(28.,10.)); float k = clamp(1.3-max(f.x,f.y)*1.6,0.,1.); float hole = step(.28,g.x)*step(.16,g.y); diffuseColor.rgb *= 1.-.9*hole*k; mtl *= 1.-hole*k; }
          if (uKind == 5.) { float s = abs(gn.z); diffuseColor.rgb *= 1.-.35*s*(.5+.5*mk.r); }
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rgh;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mtl;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix*vec4(wn,0.)).xyz); if (!gl_FrontFacing) normal = -normal;')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        vec3 bake = pow(max(vDay,0.), vec3(${GAMMA.toFixed(1)}))*${DAY_MAX.toFixed(1)}*uLit.x + pow(max(vHot,0.), vec3(${GAMMA.toFixed(1)}))*${HOT_MAX.toFixed(1)}*uLit.y/(1.+vHot.r*vHot.r*2.2); float bump = clamp(dot(wn, gn), 0., 1.); bake *= mix(.75, 1., bump*bump);
        iblIrradiance = vec3(0.); radiance *= clamp(dot(bake, vec3(.4))*2.6 + .05, 0., 1.);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += diffuseColor.rgb*(1.-mtl*.85)*bake;
        if (uKind == 1.) { // the glowing line mirrored in the polished parts of the floor
          vec3 vd = normalize(vWp-cameraPosition), rf = reflect(vd, normalize(gn + (wn-gn)*.35)); if (abs(rf.z) > .02) { float tt = -vWp.z/rf.z; if (tt > 0.) { float hh = vWp.y+rf.y*tt, xx = vWp.x+rf.x*tt, wd = .16+tt*rgh*rgh*.55; vec3 lc = texture2D(uLine, vec2((xx+20.)/310., .5)).rgb; float fr = .05+.95*pow(1.-max(-vd.y,0.),5.); reflectedLight.indirectSpecular += lc*uLit.y*exp(-pow((hh-1.62)/wd,2.))*fr*(.32/wd)*(1.-rgh)*3.; } }
        }`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(max(outgoingLight, vec3(0.)), vec3(5.));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'mill'; return m;
}

// What steel looks like at a given temperature, from 600 to 1,600 degrees.
const HEAT = [[560, 0.02, 0.001, 0], [650, 0.16, 0.012, 0.001], [760, 0.55, 0.05, 0.006], [870, 1.5, 0.19, 0.018], [980, 2.6, 0.52, 0.05], [1080, 3.7, 1.02, 0.13], [1230, 5.4, 2.15, 0.42], [1480, 8.2, 4.6, 1.5], [1650, 10.5, 7.0, 3.1]];
const heat = (t) => { let i = 0; while (i < HEAT.length - 2 && t > HEAT[i + 1][0]) i++; const a = HEAT[i], b = HEAT[i + 1], f = clamp((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * f); };
const GLSL_HEAT = `vec3 heat(float t){ ${HEAT.slice(0, -1).map((a, i) => { const b = HEAT[i + 1], v = (q) => `vec3(${q.slice(1).map((x) => x.toFixed(4)).join(',')})`; return `if (t < ${b[0]}.) return mix(${v(a)},${v(b)},clamp((t-${a[0]}.)/${b[0] - a[0]}.,0.,1.));`; }).join(' ')} return vec3(10.5,7.,3.1); }`;
const FOG = '#14181d', FOGK = 0.0125;
const FOG_V = 'vD = -mv.z;', FOG_F = `float fg = 1.-exp(-pow(max(vD,0.)*${FOGK}, 1.35)); `;

export class MillScene extends Stage {
  constructor(canvas) {
    super(canvas, { fov: 40, background: FOG, exposure: 1.12, tone: T.ACESFilmicToneMapping, bloom: [0.42, 0.7, 0.92], shadows: false });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); this.s = { t: 0, sx: 0.17, sy: 0 }; this.gate = 0; this.ready = false; this.heatNow = { value: 0 };
    this.fine = innerWidth * devicePixelRatio >= 1800 && this.renderer.capabilities.maxTextureSize >= 8192 && (navigator.deviceMemory ?? 8) >= 8;
    this.scene.fog = new T.FogExp2(FOG, 0.0105); this.camera.near = 0.15; this.camera.far = 420; this.uT = { value: 0 }; this.fast = { value: 0 }; this.group = new T.Group(); this.scene.add(this.group); this.group.visible = false;
    this.pos = new T.Vector3(); this.look = new T.Vector3(); this.gone = false; this.load().catch((e) => { console.warn('The mill could not be loaded', e); this.onLoad?.(1); }); this.start((dt, t) => this.tick(dt, t));
  }
  async load() {
    const at = (f) => new URL(`./mill/${f}`, import.meta.url).href, k = this.fine ? '4k' : '2k'; let done = 0; const total = 8, step = (v) => { done++; this.onLoad?.(Math.min(0.98, done / total)); return v; };
    const tex = async (f, srgb = false) => { const t = await new T.TextureLoader().loadAsync(at(f)); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = this.renderer.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = T.SRGBColorSpace; return step(t); };
    const [plan, data, floorC, floorN, mask, relief, scale, envs] = await Promise.all([fetch(at('hall.json')).then((r) => r.json()).then(step), fetch(at('hall.txt')).then((r) => r.text()).then((b) => new Response(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(step), tex(`floor_c_${k}.webp`), tex(`floor_n_${k}.webp`), tex(`metal_m_${k}.webp`), tex(`metal_n_${k}.webp`), tex(`scale_m_${k}.webp`), new T.TextureLoader().loadAsync(at('env.webp')).then(step)]);
    if (this.gone) return; this.buildEnv(envs, plan.env); this.line = this.buildLine();
    this.shared = { uMask: { value: mask }, uRelief: { value: relief }, uFloorC: { value: floorC }, uFloorN: { value: floorN }, uLine: { value: this.line } }; this.zones = new Map(); this.parts = [];
    for (const p of plan.parts) this.addPart(p, data);
    this.buildHot(scale); this.buildGate(); this.buildAir(); this.buildSigns(); this.group.visible = true; this.ready = true; this.onLoad?.(1);
  }
  addPart(p, data) {
    const n = p.v, q = new Uint16Array(data, p.o, n * 3), pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = p.min[i % 3] + (q[i] / 65535) * p.ext[i % 3];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aN', new T.BufferAttribute(new Int8Array(data, p.n, n * 4), 4, true)); g.setAttribute('aDay', new T.BufferAttribute(new Uint8Array(data, p.d, n * 4), 4, true)); g.setAttribute('aHot', new T.BufferAttribute(new Uint8Array(data, p.h, n * 4), 4, true)); g.setIndex(new T.BufferAttribute(p.w ? new Uint32Array(data, p.i, p.t) : new Uint16Array(data, p.i, p.t), 1));
    let mat; if (p.m === 'sky') mat = new T.MeshBasicMaterial({ color: new T.Color(0.62, 0.78, 1.0).multiplyScalar(1.15) }); else if (p.m === 'lamp') mat = new T.MeshBasicMaterial({ color: new T.Color(1, 0.86, 0.62).multiplyScalar(3.4) }); else if (p.m === 'hot' || p.m === 'hotw') mat = this.molten(p.m === 'hot');
    else { const lit = this.zones.get(p.z) ?? { value: new T.Vector3(1, 1, 0) }; this.zones.set(p.z, lit); mat = surface(p.m, { ...this.shared, uLit: lit }, this.envFor(p.min[0] + p.ext[0] / 2)); }
    const m = new T.Mesh(g, mat); g.computeBoundingSphere(); m.userData.x = [p.min[0], p.min[0] + p.ext[0]]; this.group.add(m); this.parts.push(m);
  }
  // reflections: panoramas rendered inside the hall, one per station
  buildEnv(sheet, spots) {
    const pm = new T.PMREMGenerator(this.renderer), n = spots.length; this.envs = spots.map((x, i) => {
      const room = new T.Scene(), ball = new T.Mesh(new T.SphereGeometry(10, 48, 24), new T.ShaderMaterial({ side: T.BackSide, uniforms: { t: { value: sheet }, k: { value: i } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `uniform sampler2D t; uniform float k; varying vec3 d; void main(){ vec3 q = normalize(d); vec2 u = vec2(atan(q.z, q.x)/6.2831853+.5, asin(clamp(q.y,-1.,1.))/3.1415927+.5); u.y = clamp(u.y, .004, .996); u.y = 1.-(k+1.-u.y)/${n}.; vec3 c = textureLod(t, u, 0.).rgb; gl_FragColor = vec4(pow(c, vec3(2.6))*36., 1.); }` }));
      room.add(ball); const e = pm.fromScene(room, 0, 0.1, 40).texture; ball.geometry.dispose(); ball.material.dispose(); return { x, e };
    }); pm.dispose(); sheet.dispose();
  }
  envFor(x) { return this.envs.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).e; }
  buildLine() { // colour of the pass line along the hall, for the floor's reflection
    const n = 620, d = new Float32Array(n * 4), run = [[97, 118, 1060], [119, 135.5, 1230], [146.8, 158.8, 1080], [161, 172, 1040], [172, 184, 960], [184, 200, 880], [200, 212, 720]]; for (let i = 0; i < n; i++) { const x = -20 + ((i + 0.5) / n) * 310, r = run.find((q) => x >= q[0] && x < q[1]), c = r ? heat(r[2]) : [0, 0, 0]; d.set([...c, 1], i * 4); }
    const t = new T.DataTexture(d, n, 1, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = this.renderer.extensions.has('OES_texture_float_linear') ? T.LinearFilter : T.NearestFilter; t.needsUpdate = true; return t;
  }
  molten(pool) {
    return new T.ShaderMaterial({ uniforms: { t: this.uT, arc: this.heatNow }, vertexShader: 'varying vec3 p; varying float vD; void main(){ p = position; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }', side: T.DoubleSide,
      fragmentShader: `varying vec3 p; varying float vD; uniform float t, arc; ${GLSL_HEAT} float h(vec2 q){ return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ vec2 q = ${pool ? 'p.xz' : 'p.xy+p.zz'}*2.2; float c = n(q+vec2(t*.12,0.))*.6+n(q*2.7-vec2(0.,t*.2))*.4; float k = ${pool ? 'mix(1120., 1600., smoothstep(.35,.62,c))' : 'mix(1180., 1420., c)'}; vec3 o = heat(k)*(p.x > 28. && p.x < 41. ? .55+.75*arc : ${pool ? '1.' : '.8'}); float fg = 1.-exp(-pow(max(vD,0.)*${FOGK},1.35)); gl_FragColor = vec4(mix(o, vec3(.02,.022,.026), fg*.8), 1.); }` });
  }
  buildHot(scale) {
    scale.colorSpace = T.NoColorSpace; const mk = (flow) => new T.ShaderMaterial({ uniforms: { s: { value: scale }, run: flow ? this.fast : { value: 0 }, day: { value: 0.3 } }, vertexShader: 'attribute float aT; varying float vT, vD; varying vec3 vN; varying vec2 vU; varying float vE; attribute vec2 aU; attribute float aE; void main(){ vT = aT; vE = aE; vN = normal; vU = aU; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }',
      fragmentShader: `varying float vT, vD, vE; varying vec3 vN; varying vec2 vU; uniform sampler2D s; uniform float run; ${GLSL_HEAT}
        void main(){ vec2 u = vec2(vU.x-run, vU.y); vec3 a = texture2D(s, u*.5).rgb, b = texture2D(s, u*.13+.37).rgb; float solid = (1.-smoothstep(1250.,1500.,vT)); float cool = a.r*(120.+90.*b.b)*solid + (b.b-.5)*70. - a.g*46.*solid; float side = smoothstep(.80,1.,vE)*75.; float k = vT - cool - side; vec3 o = heat(k); vec3 crust = vec3(.050,.046,.044)*(.5+.6*a.b)*max(vN.y*.7+.4,.2); o += crust*(1.-smoothstep(620.,900.,k));
        float fg = 1.-exp(-pow(max(vD,0.)*${FOGK},1.35)); gl_FragColor = vec4(mix(o, vec3(.02,.022,.026), fg*.8), 1.); }` });
    const still = mk(false), flow = mk(true); this.hot = { still, flow };
    // a run of section along the line: path point, normal, thickness and temperature at each step
    const strip = (pts, mat, w = 1.25, ends = true) => {
      const P = [], N = [], U = [], E = [], H = [], I = [], n = pts.length, cols = 8, put = (p, no, u, e, t) => { P.push(...p); N.push(...no); U.push(...u); E.push(e); H.push(t); return H.length - 1; }; let d = 0; const face = (sg) => { const o = H.length; d = 0; pts.forEach((q, i) => { if (i) d += Math.hypot(q.p[0] - pts[i - 1].p[0], q.p[1] - pts[i - 1].p[1]); for (let j = 0; j <= cols; j++) { const z = (j / cols - 0.5) * w; put([q.p[0] + q.n[0] * sg * q.h / 2, q.p[1] + q.n[1] * sg * q.h / 2, z], [q.n[0] * sg, q.n[1] * sg, 0], [d, z], Math.abs(z) / (w / 2), q.t); } }); for (let i = 0; i < n - 1; i++) for (let j = 0; j < cols; j++) { const a = o + i * (cols + 1) + j, b = a + cols + 1; I.push(...(sg > 0 ? [a, a + 1, b + 1, a, b + 1, b] : [a, b + 1, a + 1, a, b, b + 1])); } }; face(1); face(-1);
      for (const sg of [1, -1]) { const o = H.length; d = 0; pts.forEach((q, i) => { if (i) d += Math.hypot(q.p[0] - pts[i - 1].p[0], q.p[1] - pts[i - 1].p[1]); for (const k of [-0.5, 0.5]) put([q.p[0] + q.n[0] * k * q.h, q.p[1] + q.n[1] * k * q.h, sg * w / 2], [0, 0, sg], [d, k * q.h + 3], 0.3, q.t); }); for (let i = 0; i < n - 1; i++) { const a = o + i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2, a, a + 3, a + 1, a, a + 2, a + 3); } }
      if (ends) for (const [i, sg] of [[0, -1], [n - 1, 1]]) { const q = pts[i], o = H.length; for (const k of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) put([q.p[0] + q.n[0] * k * q.h, q.p[1] + q.n[1] * k * q.h, z * w], [sg, 0, 0], [k * q.h + 5, z * w], 0.2, q.t); I.push(o, o + 1, o + 3, o, o + 3, o + 2, o, o + 3, o + 1, o, o + 2, o + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(U, 2)); g.setAttribute('aE', new T.Float32BufferAttribute(E, 1)); g.setAttribute('aT', new T.Float32BufferAttribute(H, 1)); g.setIndex(I); const m = new T.Mesh(g, mat); this.group.add(m); return m;
    };
    const flat = (x0, x1, h, t0, t1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return { p: [x0 + (x1 - x0) * f, PASS + h / 2 + 0.004], n: [0, 1], h, t: t0 + (t1 - t0) * f }; });
    // strand: liquid core cooling through the bow, then flat to the torch
    const bow = Array.from({ length: 61 }, (_, i) => { const a = (Math.PI / 2) * (i / 60), r = 9; return { p: [99 - r * Math.cos(a), 10.61 - r * Math.sin(a)], n: [Math.cos(a), Math.sin(a)], h: 0.22, t: 1330 - 230 * (i / 60) }; });
    strip([...bow, ...flat(99.3, 105.9, 0.22, 1100, 1060, 12)], still); this.cut = strip(flat(107.2, 116.6, 0.22, 1040, 1000), still); this.slab = strip(flat(-9.4, 0, 0.22, 1230, 1225), still); this.bar = strip(flat(147, 158.9, 0.06, 1085, 1070), flow);
    const F = [167.6, 173, 178.4, 183.8, 189.2, 194.6], hs = [0.035, 0.026, 0.019, 0.015, 0.0125, 0.011, 0.01], pts = flat(165, 167.6, 0.035, 1035, 1030, 4); F.forEach((x, i) => { const x1 = F[i + 1] ?? 201, t = 1025 - i * 28; for (let k = 1; k <= 10; k++) { const f = k / 10, lift = i < 5 ? Math.sin(Math.PI * f) * 0.09 : 0; pts.push({ p: [x + (x1 - x) * f, PASS + 0.01 + lift], n: [0, 1], h: hs[i + 1], t: t - 24 * f }); } });
    for (let k = 1; k <= 40; k++) { const f = k / 40; pts.push({ p: [201 + 25.4 * f, PASS + 0.006], n: [0, 1], h: 0.01, t: 868 - 270 * Math.pow(f, 0.8) }); }
    // down through the pinch rolls and round the mandrel
    const C = [230.8, -0.55]; for (let k = 1; k <= 8; k++) { const f = k / 8; pts.push({ p: [226.4 + 1.2 * f, PASS + 0.006], n: [0, 1], h: 0.01, t: 598 }); } for (let k = 1; k <= 10; k++) { const f = k / 10; pts.push({ p: [227.6 + (C[0] + 0.45 - 227.6) * f, PASS + (C[1] + 0.76 - PASS) * f], n: [0.55, 0.83], h: 0.01, t: 596 }); } strip(pts, flow, 1.25, false);
    const wound = []; for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2; wound.push({ p: [C[0] + Math.cos(a) * 0.86, C[1] + Math.sin(a) * 0.86], n: [Math.cos(a), Math.sin(a)], h: 0.01, t: 640 }); } this.coil = new T.Group(); this.coil.position.set(C[0], C[1], 0); this.group.add(this.coil); const skin = strip(wound, flow, 1.25, false); skin.position.set(-C[0], -C[1], 0); this.coil.add(skin);
    const rim = new T.Mesh(new T.RingGeometry(0.38, 0.862, 72, 1), new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; ${GLSL_HEAT} float h(float x){ return fract(sin(x*127.1)*43758.5); } void main(){ float r = length(p.xy), k = floor(r*150.); float t = 610. + 70.*h(k) - 40.*h(floor(r*40.)); gl_FragColor = vec4(heat(t)*(.6+.6*h(k+3.)) + vec3(.03,.028,.028)*h(k+7.), 1.); }` })); for (const z of [0.626, -0.626]) { const q = rim.clone(); q.position.z = z; this.coil.add(q); }
    // the arc, seen through the slag door and the electrode gap
    const flare = textCanvas(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, '#fff'); r.addColorStop(0.18, 'rgba(225,235,255,.55)'); r.addColorStop(1, 'rgba(120,150,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }); this.arc = new T.Sprite(new T.SpriteMaterial({ map: flare, color: new T.Color(1.4, 1.5, 1.9), blending: T.AdditiveBlending, depthWrite: false, fog: false })); this.arc.position.set(34, 7.0, -0.5); this.arc.scale.setScalar(5); this.group.add(this.arc); this.torch = this.arc.clone(); this.torch.material = this.arc.material.clone(); this.torch.position.set(106, 1.78, 0); this.torch.scale.setScalar(1.1); this.group.add(this.torch);
    const pour = new T.Mesh(new T.CylinderGeometry(0.1, 0.13, 1.6, 20, 1, true), this.molten(true)); pour.position.set(37.9, 4.95, -1.2); this.group.add(pour);
  }
  buildGate() {
    const mat = surface('wall', { ...this.shared, uLit: { value: new T.Vector3(0.85, 0.5, 0) } }, this.envs[0].e), slab = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d, 1, 1, 1).translate(x, y, z), n = g.attributes.normal, a = new Int8Array(n.count * 4), c = new Uint8Array(n.count * 4).fill(118), e = new Uint8Array(n.count * 4); for (let i = 0; i < n.count; i++) a.set([n.getX(i) * 127, n.getY(i) * 127, n.getZ(i) * 127, 0], i * 4); g.setAttribute('aN', new T.BufferAttribute(a, 4, true)); g.setAttribute('aDay', new T.BufferAttribute(c, 4, true)); g.setAttribute('aHot', new T.BufferAttribute(e, 4, true)); return new T.Mesh(g, mat); };
    this.leaves = [-1, 1].map((s) => { const g = new T.Group(); g.add(slab(0.1, 10, 5.2, -14.62, 5.1, s * 2.6)); for (let i = 0; i < 5; i++) g.add(slab(0.1, 10, 0.14, -14.72, 5.1, s * (0.12 + i * 1.24))); for (const y of [0.25, 3.4, 6.7, 10]) g.add(slab(0.12, 0.2, 5.2, -14.73, y, s * 2.6)); this.group.add(g); return g; });
  }
  buildAir() {
    const quad = new T.PlaneGeometry(1, 1), add = (n, spots, u, vert, frag, blend = T.NormalBlending) => { const g = new T.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv); const a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a.set(spots(i), i * 4); b.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); } g.setAttribute('aP', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('aR', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = n; const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { t: this.uT, ...u }, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: blend, side: T.DoubleSide })); m.frustumCulled = false; this.group.add(m); return m; };
    const puff = textCanvas(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, r = Math.random() * 74, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, q = 16 + Math.random() * 34, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, 'rgba(255,255,255,.13)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); } });
    const R = Math.random, steam = [[40, 137.6, 2.6, 1.6, 1.3], [26, 96, 3.0, 3.6, 1.0], [26, 146.8, 3.2, 1.4, 1.0], [34, 181, 3.2, 14, 1.0], [54, 210, 2.2, 11, 1.25], [14, 34, 9.8, 1.4, 1.5], [12, 58, 7.0, 0.9, 1.0], [12, 231, 0.6, 1.1, 0.9]], list = steam.flatMap(([n, x, y, w, k]) => Array.from({ length: n }, () => [x + (R() - 0.5) * 2 * w, y, (R() - 0.5) * 1.6, k]));
    add(list.length, (i) => list[i], { m: { value: puff } }, 'attribute vec4 aP, aR; uniform float t; varying vec2 u; varying float a, w; void main(){ float l = 5.+aR.x*4., f = fract(t/l+aR.y); vec3 c = aP.xyz + vec3((aR.z-.5)*1.6*f+f*f*.8, f*(3.+2.5*aR.w)*aP.w, (aR.w-.5)*2.2*f); float s = (.7+3.2*f)*aP.w, r = aR.z*6.28+f*.8; vec2 q = mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*s; vec4 mv = viewMatrix*vec4(c,1.); mv.xy += q; u = uv; a = smoothstep(0.,.12,f)*pow(1.-f,1.6)*.30*clamp((-mv.z-1.5)/4.,0.,1.)*exp(-pow(max(-mv.z,0.)*.013,1.4)); w = exp(-f*3.2); gl_Position = projectionMatrix*mv; }',
      'uniform sampler2D m; varying vec2 u; varying float a, w; void main(){ float d = texture2D(m,u).r; gl_FragColor = vec4(mix(vec3(.34,.38,.43), vec3(1.25,.48,.16), w*.34), d*a); }');
    // laminar curtains: 5 banks of 6 headers
    const W = []; for (let b = 0; b < 5; b++) for (let k = 0; k < 6; k++) W.push([201.5 + b * 4.3 - 1.5 + k * 0.6 + 0.17, 2.62, 0, 1]);
    add(W.length, (i) => W[i], {}, 'attribute vec4 aP, aR; varying vec2 u; varying float r, d; void main(){ u = uv; r = aR.x; vec4 mv = viewMatrix*vec4(aP.x + (uv.y-.5)*-.02, aP.y + position.y*2.2, position.x*1.26, 1.); d = -mv.z; gl_Position = projectionMatrix*mv; }',
      'varying vec2 u; varying float r, d; uniform float t; float h(float x){ return fract(sin(x*91.7)*4371.3); } void main(){ float k = u.x*13., f = fract(k)-.5, id = floor(k); float w = .13+.05*sin(u.y*24.+t*21.+id*7.)*(1.-u.y); float j = (1.-smoothstep(w*.35,w,abs(f))); float g = .62+.38*sin(u.y*46.+t*34.+id*13.+r*40.); float s = (1.-smoothstep(0.,.16,u.y)); vec3 c = mix(vec3(.46,.60,.72), vec3(.95,.46,.22), (1.-smoothstep(0.,.22,u.y))*.55); float px = fwidth(k); float a = mix(j*.42, .06, clamp(px*2.2-.3,0.,1.)); gl_FragColor = vec4(c*(.45+.6*g), clamp(a+s*.22,0.,1.)*exp(-d*.022)); }');
    // sheets of daylight from the high windows
    const L = Array.from({ length: 22 }, (_, i) => [2 + i * 12.6, 13, -6, 1]); add(L.length, (i) => L[i], {}, 'attribute vec4 aP, aR; varying vec2 u; varying float d, r; void main(){ u = uv; r = aR.x; vec3 c = vec3(aP.x + position.x*7.5 + (1.-uv.y)*4., mix(1.0, 23., uv.y), mix(7., -16.6, uv.y)); vec4 mv = viewMatrix*vec4(c,1.); d = -mv.z; gl_Position = projectionMatrix*mv; }',
      'varying vec2 u; varying float d, r; uniform float t; void main(){ float e = smoothstep(0.,.22,u.x)*(1.-smoothstep(.78,1.,u.x)), b = .55+.45*sin(u.x*21.+r*9.+t*.05); gl_FragColor = vec4(vec3(.50,.68,.95), e*b*pow(clamp(u.y,0.,1.),1.4)*.075*smoothstep(3.,14.,d)*exp(-d*.016)); }', T.AdditiveBlending);
    // sparks: slag door, tapping stream, torch
    const S = [[34, 6.7, 0.1, 0], [37.9, 4.3, -1.2, 1], [106, 1.6, 0, 2], [167.6, 1.55, 0, 3]]; add(900, (i) => S[i % 10 < 4 ? 0 : i % 10 < 6 ? 1 : i % 10 < 9 ? 2 : 3], {}, `attribute vec4 aP, aR; uniform float t; varying vec2 u; varying float a; void main(){ float l = .7+aR.x*1.1, f = fract(t/l+aR.y); vec3 v; float k = aP.w; if (k < .5) v = vec3((aR.z-.5)*5.,1.+aR.w*3.5,2.5+aR.x*5.5); else if (k < 1.5) v = vec3((aR.z-.5)*4.,1.5+aR.w*3.,(aR.x-.5)*4.); else if (k < 2.5) v = vec3((aR.z-.5)*3.2,-.6+aR.w*2.2,(aR.x-.35)*5.); else v = vec3(-1.5-aR.z*4.,1.+aR.w*2.5,(aR.x-.5)*3.); float tm = f*l; vec3 c = aP.xyz + v*tm + vec3(0.,-4.9*tm*tm,0.); if (c.y < .02) c.y = .02+abs(c.y)*.25; vec3 q = v + vec3(0.,-9.8*tm,0.); vec4 m0 = viewMatrix*vec4(c,1.), m1 = viewMatrix*vec4(c-q*.022,1.); vec2 s = m0.xy/min(m0.z,-.05)-m1.xy/min(m1.z,-.05); s = length(s) > 1e-6 ? normalize(s) : vec2(0.,1.); vec4 m = mix(m1,m0,uv.y); m.xy += vec2(-s.y,s.x)*position.x*(.012+.0011*-m0.z); u = uv; a = (1.-f)*step(.12,aR.w+.12)*exp(m0.z*.02); gl_Position = projectionMatrix*m; }`,
      'varying vec2 u; varying float a; void main(){ float e = clamp(1.-pow(abs(u.x*2.-1.),2.),0.,1.); gl_FragColor = vec4(mix(vec3(3.,.7,.08), vec3(6.,3.6,1.3), u.y*a)*a*e*clamp(u.y,0.,1.), 1.); }', T.AdditiveBlending);
  }
  buildSigns() {
    const plate = (text, w, h, x, y, z, { ry = 0, bg = null, ink = '#f3f1ea', px = 0.72, glow = 0.55 } = {}) => { const t = textCanvas(1024, Math.round((1024 * h) / w), (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = ink; g.font = `650 ${H * px}px Geist, Arial`; g.textAlign = 'center'; g.letterSpacing = `${-H * 0.02}px`; g.fillText(text, W / 2, H * (0.5 + px * 0.355), W * 0.94); }); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, color: new T.Color().setScalar(glow), polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(x, y, z); m.rotation.y = ry; this.group.add(m); return m; };
    [167.6, 173, 178.4, 183.8, 189.2, 194.6].forEach((x, i) => { plate(`F${i + 1}`, 1.1, 0.62, x, 5.02, 2.02); plate(`F${i + 1}`, 0.6, 0.62, x - 1.55, 4.0, 1.6, { ry: -Math.PI / 2 }); }); plate('R1', 1.1, 0.66, 146.8, 5.4, 2.03); plate('EAF', 2.2, 0.8, 31.0, 5.02, 2.62, { glow: 0.7 }); plate('LF', 1.1, 0.7, 54.1, 8.2, 2.9); plate('CC 1', 2.6, 0.62, 80.4, 11.24, 4.62, { glow: 0.7 });
    plate('Hot strip mill', 9.2, 1.5, -14.75, 13.1, 0, { ry: -Math.PI / 2, glow: 0.95 });
    // the coil this walk has been following
    const g = new T.Group(); g.position.set(257.38, 0.95, -0.2); this.group.add(g); const prof = [], rnd = (i) => { const s = Math.sin(i * 91.7) * 4371.3; return s - Math.floor(s); }, w = 0.625; prof.push(new T.Vector2(0.381, -w)); for (let i = 0; i <= 30; i++) prof.push(new T.Vector2(0.381 + 0.509 * (i / 30), -w - (rnd(i) - 0.5) * 0.018)); for (let i = 30; i >= 0; i--) prof.push(new T.Vector2(0.381 + 0.509 * (i / 30), w + (rnd(i + 50) - 0.5) * 0.018)); prof.push(new T.Vector2(0.381, -w));
    const laps = textCanvas(4, 2048, (x, W, H) => { for (let y = 0; y < H; y++) { const q = 150 + rnd(y >> 1) * 70 + rnd(y >> 5) * 35; x.fillStyle = `rgb(${q},${q},${q + 4})`; x.fillRect(0, y, W, 1); } }); laps.colorSpace = T.SRGBColorSpace;
    const face = new T.MeshStandardMaterial({ color: '#a9aeb6', map: laps, roughnessMap: laps, metalness: 0.95, roughness: 0.6, side: T.DoubleSide, envMap: this.envFor(257), envMapIntensity: 4.2 }); const c = new T.Mesh(new T.LatheGeometry(prof, 96), face); c.rotation.x = Math.PI / 2; g.add(c); for (const z of [-0.32, 0.32]) { const b = new T.Mesh(new T.CylinderGeometry(0.897, 0.897, 0.034, 96, 1, true), new T.MeshStandardMaterial({ color: '#17181b', metalness: 0.6, roughness: 0.35, envMap: this.envFor(257) })); b.rotation.x = Math.PI / 2; b.position.z = z; g.add(b); } const shade = textCanvas(256, 256, (x) => { const q = x.createRadialGradient(128, 128, 10, 128, 128, 128); q.addColorStop(0, 'rgba(4,5,7,.92)'); q.addColorStop(0.45, 'rgba(4,5,7,.6)'); q.addColorStop(1, 'rgba(4,5,7,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }), under = new T.Mesh(new T.PlaneGeometry(2.7, 2.2), new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })); under.rotation.x = -Math.PI / 2; under.position.y = -0.94; g.add(under);
    const tag = textCanvas(1024, 660, (x, W, H) => { x.fillStyle = '#fbfbf8'; x.beginPath(); x.roundRect(0, 0, W, H, 36); x.fill(); x.fillStyle = '#12151a'; x.font = '650 150px Geist, Arial'; x.letterSpacing = '-7px'; x.fillText('MC-4921', 60, 190); x.font = '500 62px Geist, Arial'; x.letterSpacing = '-1px'; x.fillText('S355J2, 8.0 x 1,250 mm', 62, 290); x.fillText('20.1 t', 62, 372); x.fillStyle = '#16df92'; x.beginPath(); x.roundRect(60, 450, 610, 140, 70); x.fill(); x.fillStyle = '#04331f'; x.font = '650 76px Geist, Arial'; x.fillText('Signed', 130, 547); x.strokeStyle = '#04331f'; x.lineWidth = 17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(440, 520); x.lineTo(476, 556); x.lineTo(552, 474); x.stroke(); }); tag.colorSpace = T.SRGBColorSpace; const lab = new T.Mesh(new T.PlaneGeometry(0.62, 0.4), new T.MeshBasicMaterial({ map: tag, transparent: true, color: new T.Color().setScalar(0.92) })); lab.position.set(0.02, 0.63, 0.652); lab.scale.setScalar(0.62); this.tag = lab; g.add(lab);
  }
  tick(dt, t) {
    const s = this.s, w = WALK; let i = 0; while (i < w.length - 2 && s.t > w[i + 1].t) i++; const a = w[Math.max(i - 1, 0)], b = w[i], c = w[i + 1], d = w[Math.min(i + 2, w.length - 1)], h = c.t - b.t, u = clamp((s.t - b.t) / h);
    const curve = (o, k) => { for (const x of ['x', 'y', 'z']) { const m0 = i ? ((c[k][x] - a[k][x]) / (c.t - a.t)) * h * 0.8 : 0, m1 = d !== c ? ((d[k][x] - b[k][x]) / (d.t - b.t)) * h * 0.8 : 0, q = u * u, r = q * u; o[x] = (2 * r - 3 * q + 1) * b[k][x] + (r - 2 * q + u) * m0 + (3 * q - 2 * r) * c[k][x] + (r - q) * m1; } return o; };
    curve(this.pos, 'p'); curve(this.look, 'l'); this.onWalk?.(s.t); this.camera.position.copy(this.pos); if (!reduced) this.camera.position.y += Math.sin(t * 0.7) * 0.012;
    const dist = this.pos.distanceTo(this.look), right = new T.Vector3().subVectors(this.look, this.pos).cross(new T.Vector3(0, 1, 0)).normalize(); this.look.addScaledVector(right, this.lean.x * dist * 0.09); this.look.y += this.lean.y * dist * 0.05; this.camera.lookAt(this.look); const fov = this.wide ? 40 : 62; if (this.camera.fov !== fov) { this.camera.fov = fov; } this.camera.updateProjectionMatrix(); this.shift.set(this.wide ? s.sx : 0, this.wide ? s.sy : -0.12);
    if (!this.ready) return; if (!reduced) { this.uT.value = t; this.fast.value = t * 5.5; }
    const fl = reduced ? 0.8 : clamp(0.62 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7.3) + 0.35 * Math.sin(t * 51 + Math.sin(t * 9) * 3), 0.15, 1.35); this.heatNow.value += (fl - this.heatNow.value) * 0.5; const f = this.heatNow.value; this.arc.material.opacity = 0.18 + 0.55 * f; this.arc.scale.setScalar(3.6 + 1.8 * f); this.torch.material.opacity = 0.5 + 0.35 * f;
    this.zones.forEach((v, z) => v.value.set(z < 0 ? 1.15 : z > 9 ? 3.6 : 2.5, z === 1 ? 0.6 + 0.55 * f : 1, 0));
    // the gate opens as soon as the hall has loaded
    const want = 1; this.gate = reduced ? 1 : Math.min(1, this.gate + (dt * want) / 2.6); const g = Math.max(ease(this.gate) * 0.8, ease(s.t / 0.45)); this.leaves[0].position.z = -g * 5.1; this.leaves[1].position.z = g * 5.1;
    // the slab leaves the furnace as you arrive, the cut slab rolls on
    this.slab.position.x = 126.6 + 9.6 * ease((s.t - 5.7) / 1.3); this.cut.position.x = 1.6 * ease((s.t - 4.6) / 1.2); if (!reduced) this.coil.rotation.z -= dt * 5.4;
    const X = this.camera.position.x, far = 150; for (const m of this.parts) m.visible = m.userData.x[1] > X - far && m.userData.x[0] < X + far;
  }
  destroy() { this.gone = true; this.envs?.forEach((e) => e.e.dispose()); this.line?.dispose(); super.destroy(); }
}

export function story(gsap, tl, scene) { tl.to(scene.s, { t: 14.6, duration: 14.6, ease: 'none' }, 0).to(scene.s, { sx: 0, sy: -0.085, duration: 1.1, ease: 'sine.inOut' }, 0.15); }
