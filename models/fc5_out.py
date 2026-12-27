# fc5.py'nin ikinci yarısı: AO pişirme, normal haritası, .glb/.blend çıktısı ve deneme görüntüsü
import time
MODEL = globals().get('MODEL', 'fc5')
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = max(2, (os.cpu_count() or 4)//2)
def mat(name, col=None, rough=.35, metal=0, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if tint: b.inputs['Base Color'].default_value = (*hexc(tint), 1)
    else: m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m
MT = {'paint': mat('paint', tint='#4b4f55', rough=.28, metal=.3), 'apil': None, 'glass': mat('glass', rough=.05), 'chrome': mat('chrome', rough=.18, metal=.6), 'matte': mat('matte', rough=.8), 'head': mat('head', rough=.2),
      'tail': mat('tail', tint='#b01018', rough=.2), 'L': mat('sinyal', tint='#ffa31a'), 'tyre': mat('tyre', rough=.9), 'rim': mat('rim', rough=.3, metal=.7)}
MT['apil'] = MT['paint']; MT['R'] = MT['L']
for D in (main, far):
    for k, o in D.items(): o.data.materials.append(MT[k])
def img(name, A, nc=True):
    im = bpy.data.images.new(name, TW, TH, alpha=False, is_data=nc); im.pixels.foreach_set(np.dstack([A if A.ndim == 3 else np.dstack([A]*3), np.ones((TH, TW))]).astype(np.float32).ravel()); im.update(); return im
grooves(); H = height()
# metre cinsinden derinlik / piksel -> eğim. Doku satırı yukarı doğru artar (Blender ve glTF dışa aktarımı çevirir)
gx, gy = np.gradient(-H, axis=1)*1.5, np.gradient(-H, axis=0)*1.5; l = np.sqrt(gx**2+gy**2+1)
NRM = np.dstack([-gx/l, -gy/l, 1/l])*.5+.5
# AO: bütün araba + zemin, tekerler yerinde
wheels = []
for x in (-1, 1):
    for F in (FA, RA):
        for k in ('tyre', 'rim'):
            o = main[k].copy(); o.location = (x*TX, F, WR); o.scale.x = x; bpy.context.collection.objects.link(o); wheels.append(o)
for k in ('tyre', 'rim'): main[k].hide_render = True
for o in far.values(): o.hide_render = True
bpy.ops.mesh.primitive_plane_add(size=14); ground = bpy.context.object
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.light_settings.distance = .55
t0 = time.time(); AO = np.ones((TH, TW), np.float32); bi = bpy.data.images.new('ao', TW, TH, alpha=False, is_data=True); bi.generated_color = (1, 1, 1, 1)
nt = MT['paint'].node_tree; tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = bi; nt.nodes.active = tn
sc.cycles.samples = 8 if FAST else 48; bpy.ops.object.select_all(action='DESELECT')
# aynalı yarı aynı dokuya düşer: yalnız sağ yarıyı pişir
# 106 bagaj yazısının gölgesi simetrik UV ile ters tarafta tekrarlanmasın.
if MODEL == 'p106': main['chrome'].hide_render = True
bk = []
for k in ('paint', 'apil'):
    o = main[k].copy(); o.data = o.data.copy(); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().x < 0 or max(l[bm.loops.layers.uv.active].uv.x for l in f.loops) < .004], context='FACES'); bm.to_mesh(o.data); bm.free(); bpy.context.collection.objects.link(o); o.select_set(True); main[k].hide_render = True; bk.append(o)
    m2 = main[k].copy(); m2.data = m2.data.copy(); bm = bmesh.new(); bm.from_mesh(m2.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().x >= 0], context='FACES'); bm.to_mesh(m2.data); bm.free(); m2.data.materials.clear(); m2.data.materials.append(MT['matte']); bpy.context.collection.objects.link(m2); bk.append(m2)
bpy.context.view_layer.objects.active = bk[0]; bpy.ops.object.bake(type='AO', margin=8, use_clear=False)
px = np.empty(TW*TH*4, np.float32); bi.pixels.foreach_get(px); AO = px.reshape(TH, TW, 4)[..., 0]; print('AO', round(time.time()-t0, 1), 'sn', AO.min(), AO.mean())
for o in bk: bpy.data.objects.remove(o)
if MODEL == 'p106': main['chrome'].hide_render = False
for k in ('paint', 'apil'): main[k].hide_render = False
for _ in range(2): AO = (AO+np.roll(AO, 1, 0)+np.roll(AO, -1, 0)+np.roll(AO, 1, 1)+np.roll(AO, -1, 1))/5
AO = np.clip(.30+.70*np.clip(AO*1.08, 0, 1), 0, 1); MAP = AO*(1-.80*H); MAP[:6, :6] = .5; NRM[:6, :6] = (.5, .5, 1)
IM = {MODEL+'_ao': img(MODEL+'_ao', MAP), MODEL+'_normal': img(MODEL+'_normal', NRM)}
nt.nodes.remove(tn)
b = nt.nodes['Principled BSDF']; ta = nt.nodes.new('ShaderNodeTexImage'); ta.image = IM[MODEL+'_ao']; tb = nt.nodes.new('ShaderNodeTexImage'); tb.image = IM[MODEL+'_normal']; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tb.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[6].default_value = (*hexc('#4b4f55'), 1); nt.links.new(ta.outputs[0], mx.inputs[7])
def cam(name, loc, at, lens=50):
    c = bpy.data.objects.new(name, bpy.data.cameras.new(name)); c.data.lens = lens; c.location = loc; c.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(c); return c
print('kurulum bitti', time.process_time())
if RENDER:
    nt.links.new(mx.outputs[2], b.inputs['Base Color']); os.makedirs(RENDER, exist_ok=True)
    w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .66, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
    su = bpy.data.objects.new('gunes', bpy.data.lights.new('gunes', 'SUN')); su.data.energy = 3.2; su.data.angle = .05; su.rotation_euler = (.75, .35, .5); bpy.context.collection.objects.link(su)
    ground.data.materials.append(mat('zemin', tint='#55585c', rough=.9)); sc.view_settings.view_transform = 'Standard'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 960, 540; sc.render.image_settings.file_format = 'JPEG'
    for n, loc, at, lens in (('on', (3.6, 5.2, 1.5), (0, .25, .62), 55), ('yan', (9.5, 0, 1.0), (0, 0, .68), 65), ('arka', (3.4, -5.4, 1.7), (0, -.25, .65), 55), ('onduz', (0, 8.5, .95), (0, 0, .7), 85), ('arkaduz', (0, -8.5, 1.1), (0, 0, .7), 85), ('ust', (2.6, 3.2, 4.6), (0, 0, .5), 45), ('ayna', (2.4, 2.2, 1.7), (.75, .75, .95), 85)):
        sc.camera = cam(n, loc, at, lens); sc.render.filepath = os.path.join(RENDER, 'b_'+n+'.jpg'); bpy.ops.render.render(write_still=True)
nt.links.new(ta.outputs[0], b.inputs['Base Color'])   # .glb'de renk oyundan gelir, doku yalnız gölge taşır
for o in wheels: o.hide_render = False
bpy.ops.object.select_all(action='DESELECT')
for D in (main, far):
    for o in D.values(): o.hide_render = False; o.hide_set(False); o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, MODEL+'.glb'), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='JPEG', export_jpeg_quality=88, export_vertex_color='NAME', export_vertex_color_name='Color', export_animations=False, export_skins=False, export_morph=False)
for D in (far,):
    for o in D.values(): o.hide_render = True; o.hide_set(True)
for i in IM.values(): i.pack()
bpy.context.preferences.filepaths.save_version = 0; bpy.data.orphans_purge(do_recursive=True); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, MODEL+'.blend'), compress=True)
print('GLB', os.path.getsize(os.path.join(HERE, MODEL+'.glb'))//1024, 'KB', 'BLEND', os.path.getsize(os.path.join(HERE, MODEL+'.blend'))//1024, 'KB')
