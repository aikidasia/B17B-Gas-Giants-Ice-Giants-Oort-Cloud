import bpy
import bmesh
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, base_color, metallic=0.1, roughness=0.5, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and emission_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, size, loc, mat, bevel=0.03, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
    # Add UVs via box projection
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            co = l.vert.co
            if ax == 0:
                l[uv_layer].uv = (co.y, co.z)
            elif ax == 1:
                l[uv_layer].uv = (co.x, co.z)
            else:
                l[uv_layer].uv = (co.x, co.y)
    # Vertex color subtle AO based on Z
    vc_layer = bm.loops.layers.color.new("Col")
    zs = [v.co.z for v in bm.verts]
    zmin, zmax = min(zs), max(zs)
    span = max(zmax - zmin, 0.001)
    for f in bm.faces:
        for l in f.loops:
            t = (l.vert.co.z - zmin) / span
            shade = 0.78 + 0.22 * t
            l[vc_layer] = (shade, shade, shade, 1.0)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_cyl(name, radius, depth, loc, mat, segments=12, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=depth,
    )
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for l in f.loops:
            co = l.vert.co
            l[uv_layer].uv = (math.atan2(co.y, co.x) / (2 * math.pi) + 0.5, co.z / max(depth, 0.01) + 0.5)
    vc_layer = bm.loops.layers.color.new("Col")
    for f in bm.faces:
        for l in f.loops:
            l[vc_layer] = (0.9, 0.9, 0.9, 1.0)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def finalize_and_export(filepath):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    # Shift all objects so lowest Z is 0
    min_z = 1e9
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH':
            for v in obj.data.vertices:
                wz = (obj.matrix_world @ v.co).z
                if wz < min_z:
                    min_z = wz
    if min_z < 1e8 and abs(min_z) > 1e-5:
        for obj in bpy.context.scene.objects:
            if obj.parent is None:
                obj.location.z -= min_z
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        export_lights=False,
        export_image_format='WEBP',
        export_image_quality=85,
        export_attributes=True,
    )
    print(f"Exported {filepath}")


def build_rover():
    clear_scene()
    m_white = make_mat("RoverWhite", (0.86, 0.89, 0.93), metallic=0.18, roughness=0.38)
    m_dark = make_mat("RoverDark", (0.14, 0.17, 0.22), metallic=0.45, roughness=0.45)
    m_gold = make_mat("RoverGold", (0.88, 0.66, 0.18), metallic=0.85, roughness=0.28)
    m_tire = make_mat("RoverTire", (0.09, 0.10, 0.12), metallic=0.1, roughness=0.85)
    m_cyan = make_mat("RoverCyan", (0.1, 0.9, 1.0), metallic=0.1, roughness=0.2, emission=(0.08, 0.88, 1.0), emission_strength=2.2)
    m_warm = make_mat("RoverHeadlight", (1.0, 0.92, 0.72), metallic=0.0, roughness=0.15, emission=(1.0, 0.9, 0.65), emission_strength=2.4)

    # Main voxel-inspired chassis
    add_box("ChassisBase", (1.05, 1.35, 0.42), (0, 0, 0.52), m_white, bevel=0.05)
    add_box("GoldThermalCore", (0.82, 0.95, 0.26), (0, -0.05, 0.76), m_gold, bevel=0.03)
    add_box("FrontBumper", (0.98, 0.22, 0.22), (0, 0.72, 0.46), m_dark, bevel=0.03)
    # Dual headlights on front (+Y is forward in Blender, becomes -Z or +Z in glTF, let's check: Blender +Y -> glTF -Z)
    add_box("HeadlightL", (0.20, 0.10, 0.12), (-0.30, 0.80, 0.54), m_warm, bevel=0.02)
    add_box("HeadlightR", (0.20, 0.10, 0.12), (0.30, 0.80, 0.54), m_warm, bevel=0.02)
    # Rear winch anchor block
    add_box("WinchMount", (0.36, 0.24, 0.26), (0, -0.74, 0.62), m_dark, bevel=0.03)
    add_cyl("WinchSpool", 0.10, 0.22, (0, -0.84, 0.66), m_gold, segments=10, rot=(0, math.pi / 2, 0))
    # Top LiDAR scanner turret
    add_cyl("LidarMast", 0.08, 0.34, (0, 0.22, 0.96), m_dark, segments=10)
    add_box("LidarHead", (0.30, 0.26, 0.22), (0, 0.22, 1.18), m_white, bevel=0.03)
    add_box("LidarVisor", (0.26, 0.08, 0.10), (0, 0.34, 1.18), m_cyan, bevel=0.01)
    add_cyl("LidarBeacon", 0.06, 0.08, (0, 0.22, 1.32), m_cyan, segments=10)

    # 4 chunky wheels + suspension struts
    wheel_positions = [
        (-0.68, 0.46, 0.30),
        (0.68, 0.46, 0.30),
        (-0.68, -0.46, 0.30),
        (0.68, -0.46, 0.30),
    ]
    for idx, (wx, wy, wz) in enumerate(wheel_positions):
        add_cyl(f"Wheel_{idx}", 0.28, 0.24, (wx, wy, wz), m_tire, segments=14, rot=(0, math.pi / 2, 0))
        add_cyl(f"Hub_{idx}", 0.13, 0.27, (wx, wy, wz), m_gold, segments=8, rot=(0, math.pi / 2, 0))
        strut_x = wx * 0.72
        add_box(f"Strut_{idx}", (0.30, 0.12, 0.12), (strut_x, wy, wz + 0.14), m_dark, bevel=0.02)

    finalize_and_export(os.path.join(OUTPUT_DIR, "rover.glb"))


def build_drone():
    clear_scene()
    m_white = make_mat("DroneWhite", (0.85, 0.9, 0.95), metallic=0.2, roughness=0.35)
    m_dark = make_mat("DroneDark", (0.12, 0.15, 0.20), metallic=0.5, roughness=0.4)
    m_cyan = make_mat("DroneCyan", (0.05, 0.92, 1.0), metallic=0.1, roughness=0.15, emission=(0.05, 0.92, 1.0), emission_strength=2.6)

    # Compact hovering octagonal/voxel scout drone
    add_box("DroneCore", (0.42, 0.42, 0.22), (0, 0, 0.25), m_white, bevel=0.04)
    add_box("DroneEye", (0.20, 0.10, 0.10), (0, 0.21, 0.25), m_cyan, bevel=0.02)
    add_cyl("DroneRing", 0.14, 0.08, (0, 0, 0.12), m_cyan, segments=12)

    arm_offsets = [(-0.34, 0.34), (0.34, 0.34), (-0.34, -0.34), (0.34, -0.34)]
    for i, (ax, ay) in enumerate(arm_offsets):
        add_box(f"Arm_{i}", (0.10, 0.36, 0.06), (ax * 0.65, ay * 0.65, 0.26), m_dark, bevel=0.01, rot=(0, 0, math.atan2(ay, ax) - math.pi / 2))
        add_cyl(f"RotorPod_{i}", 0.14, 0.08, (ax, ay, 0.28), m_dark, segments=10)
        add_cyl(f"RotorGlow_{i}", 0.11, 0.03, (ax, ay, 0.33), m_cyan, segments=10)

    finalize_and_export(os.path.join(OUTPUT_DIR, "drone.glb"))


def build_lander():
    clear_scene()
    m_gold = make_mat("LanderGold", (0.90, 0.68, 0.16), metallic=0.88, roughness=0.28)
    m_white = make_mat("LanderWhite", (0.88, 0.90, 0.92), metallic=0.2, roughness=0.4)
    m_dark = make_mat("LanderDark", (0.16, 0.18, 0.22), metallic=0.5, roughness=0.45)
    m_solar = make_mat("LanderSolar", (0.08, 0.18, 0.42), metallic=0.65, roughness=0.22)
    m_amber = make_mat("LanderAmber", (1.0, 0.72, 0.2), metallic=0.1, roughness=0.2, emission=(1.0, 0.68, 0.18), emission_strength=2.2)

    # Octagonal/boxy descent stage wrapped in gold thermal foil
    add_box("DescentStage", (2.6, 2.6, 1.25), (0, 0, 1.55), m_gold, bevel=0.12)
    add_box("UpperDeck", (2.0, 2.0, 0.95), (0, 0, 2.60), m_white, bevel=0.08)
    add_cyl("CommsDish", 0.65, 0.12, (-0.55, -0.4, 3.45), m_white, segments=14, rot=(0.45, 0.2, 0))
    add_cyl("CommsMast", 0.08, 0.6, (-0.55, -0.4, 3.20), m_dark, segments=8)
    add_box("BeaconLight", (0.28, 0.28, 0.22), (0.55, 0.4, 3.18), m_amber, bevel=0.03)

    # Solar panels left/right
    add_box("SolarL", (1.8, 0.95, 0.08), (-2.35, 0, 2.45), m_solar, bevel=0.02)
    add_box("SolarR", (1.8, 0.95, 0.08), (2.35, 0, 2.45), m_solar, bevel=0.02)

    # Extended Tether Winch Boom pointing forward (+Y in Blender -> -Z in glTF)
    add_box("WinchBoom", (0.34, 2.8, 0.30), (0, 2.15, 2.10), m_dark, bevel=0.03)
    add_cyl("WinchDrum", 0.34, 0.65, (0, 1.05, 2.35), m_amber, segments=12, rot=(0, math.pi / 2, 0))
    add_box("BoomTip", (0.44, 0.44, 0.38), (0, 3.48, 2.02), m_gold, bevel=0.03)

    # 4 Landing legs with footpads
    leg_angles = [math.pi * 0.25, math.pi * 0.75, math.pi * 1.25, math.pi * 1.75]
    for i, ang in enumerate(leg_angles):
        lx = math.cos(ang) * 1.75
        ly = math.sin(ang) * 1.75
        add_box(
            f"Leg_{i}",
            (0.20, 0.20, 1.85),
            (lx * 0.78, ly * 0.78, 0.82),
            m_dark,
            bevel=0.02,
            rot=(math.sin(ang) * 0.36, -math.cos(ang) * 0.36, 0),
        )
        add_cyl(f"Pad_{i}", 0.42, 0.14, (lx, ly, 0.07), m_white, segments=10)

    finalize_and_export(os.path.join(OUTPUT_DIR, "lander.glb"))


def build_power_node():
    clear_scene()
    m_dark = make_mat("NodeDark", (0.16, 0.19, 0.24), metallic=0.45, roughness=0.42)
    m_white = make_mat("NodeWhite", (0.82, 0.86, 0.90), metallic=0.2, roughness=0.38)
    m_glow = make_mat("NodeGlow", (0.15, 0.95, 0.78), metallic=0.1, roughness=0.15, emission=(0.15, 0.95, 0.78), emission_strength=2.5)
    m_gold = make_mat("NodeGold", (0.9, 0.68, 0.2), metallic=0.8, roughness=0.3)

    add_cyl("NodeBase", 0.34, 0.14, (0, 0, 0.07), m_dark, segments=6)
    add_cyl("NodeCore", 0.20, 0.56, (0, 0, 0.42), m_glow, segments=8)
    add_cyl("NodeCap", 0.26, 0.16, (0, 0, 0.74), m_white, segments=6)
    add_cyl("NodeAntenna", 0.04, 0.32, (0, 0, 0.96), m_gold, segments=8)
    add_box("NodeRing", (0.48, 0.48, 0.08), (0, 0, 0.42), m_dark, bevel=0.02)

    finalize_and_export(os.path.join(OUTPUT_DIR, "power_node.glb"))


if __name__ == "__main__":
    build_rover()
    build_drone()
    build_lander()
    build_power_node()
