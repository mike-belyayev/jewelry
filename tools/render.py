"""Photo-like pictures (Cycles) of the 30 mm pair: front, back and close-ups."""
import bpy,math,numpy as np,sys
from mathutils import Vector,Matrix
sys.path.insert(0,str(__import__("pathlib").Path(__file__).parent)); from build_meshes import *
def scene(res,samples):
    reset(); s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=8
    s.render.resolution_x,s.render.resolution_y=res; s.view_settings.view_transform="AgX"; s.view_settings.look="AgX - Punchy"
    w=bpy.data.worlds.new("w"); s.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(.16,.155,.15,1); w.node_tree.nodes["Background"].inputs[1].default_value=.5; return s
def light(loc,to,size,power,col=(1,1,1),sy=None):
    d=bpy.data.lights.new("l","AREA"); d.energy=power; d.shape="RECTANGLE"; d.size=size; d.size_y=sy or size; d.color=col
    o=bpy.data.objects.new("l",d); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
def cam(loc,to,lens=85):
    c=bpy.data.cameras.new("c"); c.lens=lens; c.dof.use_dof=False; o=bpy.data.objects.new("c",c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); bpy.context.scene.camera=o
def earring(n,x,turn,g,size=30):
    z=np.load(TMP/f"{n}{size}.npz")
    for nm,v,f in((n+"p",z["pv"],z["pf"]),(n+"w",z["wv"],z["wf"])):
        o=add(nm,v,f,g,.1); o.location=(x,0,3.3); o.rotation_euler=(0,0,math.radians(turn))
def wall():
    m=bpy.data.materials.new("bg"); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value=(.055,.075,.07,1); b.inputs["Roughness"].default_value=.75
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,7,0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(m)
def panel():
    """A big softbox behind the camera with a smooth light-to-dark sweep: polished flat faces mirror it."""
    m=bpy.data.materials.new("panel"); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    tc=nt.nodes.new("ShaderNodeTexCoord"); mp=nt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value=(0,0,math.radians(28)); gr=nt.nodes.new("ShaderNodeTexWave"); gr.wave_profile="SIN"; gr.inputs["Scale"].default_value=1.9; gr.inputs["Distortion"].default_value=0
    ra=nt.nodes.new("ShaderNodeValToRGB"); ra.color_ramp.elements[0].color=(.13,.12,.11,1); ra.color_ramp.elements[1].color=(1,.98,.95,1); ra.color_ramp.elements[0].position=.05; ra.color_ramp.elements[1].position=.8
    em=nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value=1.7; out=nt.nodes.new("ShaderNodeOutputMaterial")
    for a,b in((tc.outputs["Generated"],mp.inputs[0]),(mp.outputs[0],gr.inputs[0]),(gr.outputs[0],ra.inputs[0]),(ra.outputs[0],em.inputs[0]),(em.outputs[0],out.inputs[0])): nt.links.new(a,b)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-32,6),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(90,56,1); o.data.materials.append(m); o.visible_diffuse=False
def shot(fn,parts,res=(1200,1200),dist=30,spp=96,z=2.75):
    s=scene(res,spp); wall(); panel(); g=gold(.05)
    for p in parts: earring(p[0],p[1],p[2],g)
    light((-6,-8,8),(0,0,2),3,420,(1,.97,.92),6); light((7,-6,3),(0,0,2),1.5,220,(.93,.97,1),7)
    cam((0,-dist,z),(0,0,z),125); s.render.filepath=str(ROOT/"renders"/fn); s.render.image_settings.file_format="JPEG"; s.render.image_settings.quality=90; bpy.ops.render.render(write_still=True)
if __name__=="__main__":
    spp=int(sys.argv[1]) if len(sys.argv)>1 else 96
    if len(sys.argv)>2: shot("test.jpg",[("hearts",-1.95,13),("hearts",1.95,-10)],res=(600,600),spp=spp); sys.exit()
    for n in("hearts","stars"):
        shot(f"{n}-front.jpg",[(n,-1.95,13),(n,1.95,-10)],spp=spp); shot(f"{n}-back.jpg",[(n,-1.95,180+13),(n,1.95,180-10)],spp=spp)
