import bpy, sys
src, dst = sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x <= 0.04045 else ((x+0.055)/1.055)**2.4 for x in c] + [1.0]

def bsdf(m): return m.node_tree.nodes['Principled BSDF']

def solid(name, hexcol, rough=0.7, metal=0.0, glow=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = bsdf(m)
    b.inputs['Base Color'].default_value = lin(hexcol)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if glow:
        b.inputs['Emission Color'].default_value = lin(glow)
        b.inputs['Emission Strength'].default_value = strength
    return m

def recolor(name, hexcol=None, rough=None, metal=None, glow=None, strength=None):
    b = bsdf(bpy.data.materials[name])
    if hexcol: b.inputs['Base Color'].default_value = lin(hexcol)
    if rough is not None: b.inputs['Roughness'].default_value = rough
    if metal is not None: b.inputs['Metallic'].default_value = metal
    if glow: b.inputs['Emission Color'].default_value = lin(glow)
    if strength is not None: b.inputs['Emission Strength'].default_value = strength

def swap(obj, old, new):
    for s in bpy.data.objects[obj].material_slots:
        if s.material and s.material.name == old: s.material = new

# --- palette (taken from the site: ink #2a2733, pen #4a3ae8, highlight #ffe45c, night #c4beff)
INDIGO, LAVENDER, MUSTARD, CREAM = '#5048C8', '#C4BEFF', '#F2C14E', '#FBF4E6'
tile_indigo   = solid('Tile Indigo', INDIGO, 0.75)
tile_lavender = solid('Tile Lavender', LAVENDER, 0.75)
tile_mustard  = solid('Tile Mustard', MUSTARD, 0.75)
tile_cream    = solid('Tile Cream', CREAM, 0.75)
led_warm      = solid('LED Warm', '#000000', 1.0, 0.0, '#FFB45E', 6.0)
led_lavender  = solid('LED Lavender', '#000000', 1.0, 0.0, '#B7AEFF', 6.0)

# Hexagon wall art and hex shelves: matte painted tiles instead of neon
swap('wall art', 'Material.012', tile_lavender)
swap('wall art', 'Material.013', tile_indigo)
swap('wall art', 'Material.010', tile_mustard)
swap('shelf.004', 'Material.012', tile_mustard)
swap('shelf.004', 'Material.013', tile_indigo)
# LED strips under bed/desk: warm amber + lavender
for o in ('Cube.001', 'Cube.003', 'Cube.005', 'Cube.008'): swap(o, 'Material.012', led_warm)
for o in ('Cube.002', 'Cube.004', 'Cube.006'): swap(o, 'Material.106', led_warm)

# Walls, desk, chair, peripherals
recolor('Material.008', '#E6E0EE', rough=0.85)           # walls: soft lavender-grey
recolor('Black', '#C29467', rough=0.55)                  # desk top: light oak (also keyboard/electronics base)
recolor('White', CREAM, rough=0.6)                       # drawers, keyboard keys
recolor('Gray', '#2A2733', rough=0.6)                    # chair: site ink
recolor('Pink', LAVENDER)                                # keyboard / speaker accents
recolor('Light Blue', MUSTARD)
recolor('Material.005', '#D9A066')                       # guitar body: honey
# PC case RGB: pink/cyan -> lavender/amber
recolor('Material.040', LAVENDER, glow='#B7AEFF')
recolor('Material.097', '#FFB45E', glow='#FFB45E')
recolor('Material.106', glow='#FFB45E')
recolor('Material.012', glow='#FFB45E')
recolor('Material.013', glow='#B7AEFF')

# Shared colour atlas (furniture_01): repaint a few swatches
img = bpy.data.images['Textures']
W, H = img.size; N = 11
px = list(img.pixels)
def paint(col, row, hexcol):
    c = lin(hexcol)
    x0, x1 = round(col*W/N), round((col+1)*W/N)
    # atlas rows count from the top; Blender pixel rows from the bottom
    y0, y1 = H - round((row+1)*H/N), H - round(row*H/N)
    for y in range(y0, y1):
        base = y*W*4
        for x in range(x0, x1):
            i = base + x*4; px[i:i+3] = c[:3]
paint(8, 1, '#C9AB88'); paint(8, 2, '#D6BC9A'); paint(8, 3, '#C2A27F')   # floor: light oak
paint(8, 6, '#4B4797')                                                     # door panel: indigo
paint(9, 9, CREAM)                                                         # bed frame, pillows, lamp shade
img.pixels[:] = px
img.update()
img.pack()

# Bed gets its own copy of the atlas so the blanket colour doesn't spread to the phone/monitors
bed_img = img.copy(); bed_img.name = 'Textures Bed'
px = list(bed_img.pixels)
paint(9, 3, MUSTARD); paint(9, 6, '#E9DCC4')
bed_img.pixels[:] = px; bed_img.update(); bed_img.pack()
bed_mat = bpy.data.materials['furniture_01'].copy(); bed_mat.name = 'furniture_bed'
for n in bed_mat.node_tree.nodes:
    if n.type == 'TEX_IMAGE' and n.image == img: n.image = bed_img
swap('bed.005', 'furniture_01', bed_mat)

bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=6, export_image_format='AUTO', export_extras=True)
print('EXPORTED', dst)
