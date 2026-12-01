import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
OUT = sys.argv[-1] if len(sys.argv) > 1 and sys.argv[-1].endswith('.glb') else '/home/claude/work/blender/lobster.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, hexc, rough=.72):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = tuple(int(hexc[i:i+2], 16) / 255 for i in (0, 2, 4))
    lin = tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
    b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = rough
    return m
AZUL = mat('azul', '394DA5'); AZUL2 = mat('azul_hondo', '2C3C86'); TINTA = mat('tinta', '1D2340', .5)

# ---- cuerpo: elipsoides que luego se funden en una sola superficie (remallado por vóxeles)
pieces = []
def ell(c, r, yaw=0, pitch=0, roll=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=1, location=c)
    o = bpy.context.active_object; o.scale = r; o.rotation_euler = (roll, pitch, yaw); pieces.append(o); return o
def seg(p0, p1, rw, rh, pad=.03):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    yaw = math.atan2(d.y, d.x); pitch = -math.atan2(d.z, math.hypot(d.x, d.y))
    return ell((p0 + p1) / 2, (L / 2 + pad, rw, rh), yaw, pitch)
# caparazón y cabeza
ell((.22, 0, .05), (.44, .24, .21)); ell((.6, 0, .07), (.2, .16, .15)); ell((.83, 0, .1), (.13, .03, .035))
# cola
for i in range(6):
    t = i / 5; ell((-.2 - i * .155, 0, .04 - t ** 1.5 * .13), (.13, .22 - .013 * i, .15 - .01 * i), pitch=t * .35)
# abanico
for k, ang in enumerate([-.8, -.4, 0, .4, .8]):
    d = Vector((-math.cos(ang), math.sin(ang), 0)); c = Vector((-1.1, 0, -.1)) + d * .19
    ell(c, (.22 if k != 2 else .24, .095, .024), yaw=math.pi - ang)
# brazos y pinzas
for g in (1, -1):
    seg((.45, .15 * g, .0), (.66, .32 * g, .02), .07, .065)
    seg((.66, .32 * g, .02), (.92, .37 * g, .04), .08, .07)
    ell((.95, .37 * g, .045), (.1, .095, .085))
    ell((1.17, .38 * g, .055), (.28, .17, .115), yaw=-.06 * g)                       # palma
    for j in range(3):                                                                   # dedo fijo (afuera)
        u = j / 2; seg((1.38 + u * .17, (.47 + u * .005) * g, .06), (1.52 + u * .17, (.47 - u * .025) * g, .055), .06 - u * .02, .05 - u * .016, .02)
    for j in range(3):                                                                   # dedo móvil (adentro)
        u = j / 2; seg((1.36 + u * .16, (.27 - u * .005) * g, .05), (1.5 + u * .16, (.28 + u * .03) * g, .05), .05 - u * .017, .044 - u * .014, .02)
bpy.ops.object.select_all(action='DESELECT')
for o in pieces: o.select_set(True)
bpy.context.view_layer.objects.active = pieces[0]
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.ops.object.join()
body = bpy.context.active_object; body.name = 'langosta'
rm = body.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = .011; rm.adaptivity = 0
bpy.ops.object.modifier_apply(modifier='rm')
body.data.materials.append(AZUL)
# ---- tubos: patas, antenas, ojos
def tube(points, r0, r1, name, m=AZUL, res=24):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.resolution_u = res
    sp = cu.splines.new('NURBS'); sp.points.add(len(points) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for i, p in enumerate(points):
        sp.points[i].co = (*p, 1); sp.points[i].radius = r0 + (r1 - r0) * i / (len(points) - 1)
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); cu.materials.append(m)
    cu.use_fill_caps = True
    return o
parts = []
for sgn in (1, -1):
    for k in range(4):
        x = .4 - k * .13
        parts.append(tube([(x, .12 * sgn, -.06), (x + .03, .28 * sgn, .04), (x, .42 * sgn, .02), (x - .05, .52 * sgn, -.16), (x - .08, .56 * sgn, -.3)], .026, .011, f'pata{k}{sgn}'))
    # antenas largas que se abren hacia atrás
    parts.append(tube([(.7, .07 * sgn, .14), (.95, .12 * sgn, .24), (1.2, .2 * sgn, .3), (1.35, .45 * sgn, .32), (1.1, .85 * sgn, .3), (.5, 1.05 * sgn, .25), (-.2, 1.1 * sgn, .2)], .028, .005, f'antena{sgn}', res=48))
    parts.append(tube([(.86, .04 * sgn, .1), (1.0, .06 * sgn, .16), (1.12, .1 * sgn, .17)], .014, .006, f'antenula{sgn}'))
    # ojos
    parts.append(tube([(.68, .06 * sgn, .14), (.74, .11 * sgn, .2)], .025, .03, f'tallo{sgn}'))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.042, location=(.75, .12 * sgn, .215))
    e = bpy.context.active_object; e.data.materials.append(TINTA); bpy.ops.object.shade_smooth(); parts.append(e)
for o in parts:
    o.select_set(True)
bpy.ops.object.select_all(action='DESELECT')
for o in parts:
    if o.type == 'CURVE':
        o.select_set(True); bpy.context.view_layer.objects.active = o
bpy.ops.object.convert(target='MESH')

# ---- acabado: suavizado y relieve sutil del caparazón (bandas de los segmentos)
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
md = body.modifiers.new('suave', 'SMOOTH'); md.iterations = 4; md.factor = .5
bpy.ops.object.modifier_apply(modifier='suave')
bm = bmesh.new(); bm.from_mesh(body.data)
for v in bm.verts:
    x = v.co.x
    pass
bm.to_mesh(body.data); bm.free()
for p in body.data.polygons: p.use_smooth = True
# unir todo
bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active = body
for o in bpy.context.selected_objects:
    if o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
bpy.ops.object.join()
body = bpy.context.active_object
dec = body.modifiers.new('dec', 'DECIMATE'); dec.ratio = 1.0
tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
if tris > 90000: dec.ratio = 90000 / tris
bpy.ops.object.modifier_apply(modifier='dec')
# centrar: origen en el centro, base a la altura de las patas
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS'); body.location = (0, 0, 0)
print('TRIS', sum(len(p.vertices) - 2 for p in body.data.polygons), 'DIM', tuple(round(d, 3) for d in body.dimensions))
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/work/blender/lobster.blend')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('OK', OUT)
