"""Run with Blender: blender -b -t 2 --python scripts/build_evidence_scene.py."""

from pathlib import Path
import math

import bpy


bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    surface = mat.node_tree.nodes.get('Principled BSDF')
    surface.inputs['Base Color'].default_value = (*color, 1)
    surface.inputs['Metallic'].default_value = metallic
    surface.inputs['Roughness'].default_value = roughness
    return mat


glass = material('Glass', (0.05, 0.24, 0.14), 0.38, 0.24)
edge = material('Beveled edge', (0.48, 0.68, 0.27), 0.62, 0.22)
inlay = material('Frosted label', (0.26, 0.39, 0.23), 0.04, 0.43)


def slab(name, parent, location, dimensions, surface, radius, bevel_surface=None):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.parent = parent
    obj.location = location
    obj.data.materials.append(surface)
    bevel = obj.modifiers.new('Polished edges', 'BEVEL')
    bevel.width = radius
    bevel.segments = 3
    if bevel_surface:
        obj.data.materials.append(bevel_surface)
        bevel.material = 1
    bpy.ops.object.modifier_apply(modifier=bevel.name)


for index in range(4):
    pivot = bpy.data.objects.new(f'Slide_{index + 1}', None)
    bpy.context.scene.collection.objects.link(pivot)
    pivot.location = (1.4, -0.36, index * 0.12)
    pivot.rotation_euler.z = math.radians(-14 * index - 6)
    slab(f'Glass_{index + 1}', pivot, (-1.45, 0.37, 0), (3.24, 1.01, 0.071), glass, 0.032, edge)
    slab(f'Label_{index + 1}', pivot, (0.02, 0.37, 0.037), (0.22, 0.89, 0.009), inlay, 0.004)

output = Path(__file__).resolve().parents[1] / 'public' / 'editorial' / 'evidence-slides.glb'
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_yup=True)
