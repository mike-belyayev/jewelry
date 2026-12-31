"""Blender (bpy): writes OBJ, FBX and GLB for each size from the CAD's STL data, then the photo-like renders."""
import bpy,sys,json,math,numpy as np
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent; TMP=Path("/tmp/jw")
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def gold(rough=.06):
    m=bpy.data.materials.new("Gold_585"); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value=(.93,.60,.20,1); b.inputs["Metallic"].default_value=1; b.inputs["Roughness"].default_value=rough; m.diffuse_color=(.9,.62,.26,1); return m
def add(name,v,f,mat,scale=1,sharp=.35):
    me=bpy.data.meshes.new(name); me.from_pydata((v*scale).tolist(),[],f.tolist()); me.materials.append(mat); me.validate(); me.update()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.shade_smooth(); me.set_sharp_from_angle(angle=.9)
    for p in me.polygons:
        if abs(p.normal.y)>.9995 and name.startswith('pend') or abs(p.normal.y)>.9995 and name.endswith('p'): p.use_smooth=False  # flat faces stay mirror-flat
    return o  # keeps the flat faces mirror-flat
def files():
    info=json.loads((ROOT/"models/models.json").read_text())
    for n in("hearts","stars"):
        for s in info["sizes"]:
            z=np.load(TMP/f"{n}{s}.npz"); stem=str(ROOT/f"models/{n}/{s}/maple-{n}-{s}mm")
            # OBJ: plain millimetre numbers, Z up. FBX and GLB: true size through their own units.
            reset(); g=gold(); add("pendant",z["pv"],z["pf"],g); add("lock",z["wv"],z["wf"],g)
            bpy.ops.wm.obj_export(filepath=stem+".obj",forward_axis="Y",up_axis="Z",export_materials=True)
            reset(); u=bpy.context.scene.unit_settings; u.system="METRIC"; u.scale_length=.001; u.length_unit="MILLIMETERS"; g=gold(); add("pendant",z["pv"],z["pf"],g); add("lock",z["wv"],z["wf"],g)
            bpy.ops.export_scene.fbx(filepath=stem+".fbx",apply_unit_scale=True,global_scale=1,mesh_smooth_type="FACE",bake_anim=False)
            reset(); g=gold(); add("pendant",z["pv"],z["pf"],g,.001); add("lock",z["wv"],z["wf"],g,.001)
            bpy.ops.export_scene.gltf(filepath=stem+".glb",export_format="GLB",export_yup=True,export_apply=True)
            print(n,s,flush=True)
if __name__=="__main__": files()
