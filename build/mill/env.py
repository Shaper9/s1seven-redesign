from stage3d import *
import json, os, time
for k, (me, ro) in METAL.items(): mats[k].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = me
cam = bpy.data.cameras.new('p'); co = bpy.data.objects.new('p', cam); S.collection.objects.link(co); S.camera = co; cam.type = 'PANO'
try: cam.panorama_type = 'EQUIRECTANGULAR'
except Exception: cam.cycles.panorama_type = 'EQUIRECTANGULAR'
S.render.resolution_x, S.render.resolution_y = 1024, 512; S.cycles.samples = 40; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '16'; S.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in S.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
SP = [(-20, -4, 3), (32, -5.5, 4.5), (57, -4.5, 4), (94, -5, 4), (128, -6, 3), (145, -4.2, 3), (180, -4.0, 2.6), (208, -3.6, 2.8), (231, -4, 2.5), (256, -5, 2.2)]; rows = []
for i, p in enumerate(SP):
    t = time.time(); co.location = p; co.rotation_euler = (pi / 2, 0, -pi / 2); S.render.filepath = os.path.abspath(f'env{i}.exr'); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(S.render.filepath); a = np.array(im.pixels[:], 'f').reshape(512, 1024, 4)[::-1, :, :3]; rows.append(a); print('env', i, round(time.time() - t), a.max(), flush=True)
np.save('env.npy', np.array(rows)); json.dump([p[0] for p in SP], open('env.json', 'w')); print('ENVDONE', flush=True)
