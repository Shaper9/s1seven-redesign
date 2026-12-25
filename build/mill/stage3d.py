"""Loads the mill into Blender with simple materials, daylight, lamps and the hot steel as light."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from plant import *
C = dict(floor=(.17,.165,.155), conc=(.30,.29,.27), wall=(.34,.38,.38), column=(.20,.25,.28), grey=(.42,.44,.44), steel=(.38,.38,.38), raw=(.13,.125,.12), rust=(.17,.085,.05), roll=(.33,.33,.33), mach=(.075,.19,.22), chock=(.62,.36,.05), blue=(.045,.12,.27), yellow=(.75,.46,.03), orange=(.72,.20,.03), red=(.55,.05,.03), pipeg=(.08,.24,.14), pipeb=(.06,.18,.36), grate=(.16,.165,.17), refr=(.36,.27,.20), graph=(.045,.045,.05), copper=(.55,.26,.13), rubber=(.02,.02,.022), coil=(.20,.20,.215), strap=(.05,.05,.06), walk=(.07,.20,.13), line=(.72,.60,.12), hazard=(.55,.40,.04), sky=(.8,.8,.8), lamp=(.9,.9,.9), screen=(.05,.09,.12), hot=(.9,.5,.2), hotw=(.8,.35,.12))
METAL = {'steel': (.9, .32), 'roll': (.95, .22), 'raw': (.6, .55), 'coil': (.85, .4), 'copper': (.9, .35), 'chock': (.1, .5), 'graph': (.2, .5)}
def mat(name, col, emit=None, power=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); me, ro = METAL.get(name, (0, .6)); b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = ro
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = power
    return m
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
DAY = dict(sky=((.55,.74,1.0), 1.5), lamp=((1.0,.86,.62), 17))
HOT = dict(hot=((1.0,.50,.16), 26), hotw=((1.0,.36,.08), 9))
mats = {k: mat(k, c, *(DAY.get(k) or HOT.get(k) or (None, 0))) for k, c in C.items()}; OBJ = {}
for (z, m), (P, N, E, F) in M.items():
    me = bpy.data.meshes.new(f'{z}_{m}'); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype('f').ravel()); me.loops.add(len(F) * 3); me.loops.foreach_set('vertex_index', F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, len(F) * 3, 3, dtype='i')); me.polygons.foreach_set('loop_total', np.full(len(F), 3, dtype='i')); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(F), dtype=bool))
    o = bpy.data.objects.new(me.name, me); me.materials.append(mats[m]); S.collection.objects.link(o); OBJ[(z, m)] = o
def glow(name, col, power):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (.03, .02, .02, 1); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = power; return m
# the steel itself, coloured by its temperature at each point of the line
T = {1600: ((1.0,.62,.26), 40), 1480: ((1.0,.50,.16), 26), 1230: ((1.0,.36,.07), 15), 1080: ((1.0,.25,.035), 8), 980: ((1.0,.17,.018), 5), 880: ((1.0,.105,.010), 2.6), 700: ((1.0,.05,.004), .5)}
GL = {k: glow(f'g{k}', *v) for k, v in T.items()}; HOTOBJ = []
def slab(x0, x1, z, th, t, w=W):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, 0, z + th / 2), scale=(x1 - x0, w, th)); o = bpy.context.object; o.data.materials.append(GL[t]); HOTOBJ.append(o)
V, FF = [], []; n = 48
for i in range(n + 1):
    a = pi / 2 * i / n; [V.append(tuple(arc(r, a) + [0, s * W / 2, 0])) for r in (RC - .11, RC + .11) for s in (-1, 1)]
for i in range(n): a = i * 4; b = a + 4; FF += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
me = bpy.data.meshes.new('strand'); me.from_pydata(V, [], FF); me.materials.append(GL[1230]); o = bpy.data.objects.new('strand', me); S.collection.objects.link(o); HOTOBJ.append(o)
slab(99, 105.9, ZP, .22, 1080); slab(107.4, 116.8, ZP, .22, 980); slab(126.5, 135.9, ZP, .22, 1230); slab(149.6, 158.8, ZP, .06, 1080); slab(165, 172.8, ZP, .035, 1080); slab(172.8, 183.6, ZP, .022, 980); slab(183.6, 201, ZP, .012, 880); slab(201, 210, ZP, .012, 700)
def cylobj(p, r, h, g, ax=(0, 0, 0)): bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=p, rotation=ax); o = bpy.context.object; o.data.materials.append(GL[g]); HOTOBJ.append(o)
cylobj((fx + 3.4, 1.2 + .3, 5.0), .13, 2.2, 1600)  # tapping stream
bpy.ops.object.light_add(type='POINT', location=(fx, fy, fz + 1.6)); ARC = bpy.context.object; ARC.data.energy = 26000; ARC.data.color = (.80,.87,1.0); ARC.data.shadow_soft_size = .5
W0 = bpy.data.worlds.new('w'); S.world = W0; W0.use_nodes = True; W0.node_tree.nodes['Background'].inputs[0].default_value = (.55,.70,.95,1); W0.node_tree.nodes['Background'].inputs[1].default_value = .75
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 4; S.view_settings.view_transform = 'AgX'
