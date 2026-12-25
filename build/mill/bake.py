from stage3d import *
import time, pickle
S.cycles.samples = 160; S.cycles.use_denoising = False; S.render.bake.use_clear = False
def switch(day, hot):
    for k, (c, p) in DAY.items(): mats[k].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = p * day
    for k, (c, p) in HOT.items(): mats[k].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = p * hot
    for k, (c, p) in T.items(): GL[k].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = p * hot
    ARC.data.energy = 26000 * hot; W0.node_tree.nodes['Background'].inputs[1].default_value = .75 * day
out = {}
for name, d, h in (('day', 1, 0), ('hot', 0, 1)):
    switch(d, h)
    for k, o in OBJ.items():
        a = o.data.color_attributes.new(name=name, type='FLOAT_COLOR', domain='POINT'); o.data.color_attributes.active_color = a; o.data.attributes.render_color_index = o.data.color_attributes.find(name)
    t = time.time(); zones = sorted({z for z, _ in OBJ})
    for z in zones:
        bpy.ops.object.select_all(action='DESELECT'); L = [o for (q, m), o in OBJ.items() if q == z and m not in ('sky', 'lamp')]
        for o in L: o.select_set(True)
        if not L: continue
        bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); print(name, 'zone', z, round(time.time() - t), flush=True)
    for k, o in OBJ.items(): b = np.empty(len(o.data.vertices) * 4, 'f'); o.data.color_attributes[name].data.foreach_get('color', b); out[(name, *k)] = b.reshape(-1, 4)[:, :3].copy()
pickle.dump(out, open('bake.pkl', 'wb')); print('BAKED', flush=True)
