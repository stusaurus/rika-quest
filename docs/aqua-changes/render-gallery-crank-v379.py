"""Original game-prop rendering. Blender 4.3 CPU; procedural materials only."""
from math import pi
from pathlib import Path
from mathutils import Vector
import bpy,random,sys
random.seed(379)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
def material(name,a,b,metal,rough,scale=(1,1,1)):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF')
 bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 tc=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=scale;l.new(tc.outputs['Generated'],v.inputs[0])
 def noise(freq,detail):
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=freq;tex.inputs['Detail'].default_value=detail;l.new(v.outputs[0],tex.inputs['Vector']);return tex
 r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.24;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.77;r.color_ramp.elements[1].color=(*b,1)
 l.new(noise(6.8,5).outputs['Fac'],r.inputs[0]);l.new(r.outputs['Color'],bs.inputs['Base Color'])
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.31;bump.inputs['Distance'].default_value=.043;l.new(noise(82 if scale==(1,1,1) else 36,2).outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal'])
 return m
base=material('verdigris on cold cast foundation',(.022,.082,.069),(.17,.259,.169),.68,.56)
brass=material('worn brass rim',(.13,.064,.018),(.73,.421,.143),.75,.36)
iron=material('wet charcoal iron',(.016,.026,.032),(.112,.158,.155),.53,.57)
metal=material('warm forged bronze',(.075,.033,.014),(.48,.236,.088),.67,.41)
wood=material('oil-darkened turned walnut',(.063,.02,.006),(.43,.177,.061),.17,.43,(.38,4.3,6.5))
oxide=material('mineral deposits',(.014,.071,.056),(.122,.292,.22),.37,.65)
def mod(m,b=.035):
 o=bpy.context.object;o.data.materials.append(m)
 if b:
  v=o.modifiers.new('fillet','BEVEL');v.width=b;v.segments=4
 for f in o.data.polygons:f.use_smooth=True
 o.modifiers.new('weighted normals','WEIGHTED_NORMAL');return o
def box(p,dim,m,b=.05):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);bpy.context.object.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return mod(m,b)
def rod(a,b,r,m,num=48,bevel=.018):
 a,b=Vector(a),Vector(b);d=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=num,radius=r,depth=d.length,location=(a+b)/2)
 bpy.context.object.rotation_euler=d.to_track_quat('Z','Y').to_euler();return mod(m,bevel)
def rim(p,R,r,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(location=p,rotation=rot,major_segments=64,minor_segments=12,major_radius=R,minor_radius=r)
 return mod(m,0)
box((0,0,.077),(3.66,1.30,.154),iron,.12)
box((0,0,.164),(3.48,1.19,.19),base,.115)
for y in [-.525,.525]:box((0,y,.255),(3.10,.044,.026),metal,.013)
for x in [-1.42,1.42]:
 for y in [-.38,.38]:
  rod((x,y,.242),(x,y,.271),.112,iron)
  rod((x,y,.271),(x,y,.315),.084,brass,6,.012)
  box((x,y,.317),(.092,.021,.010),iron,.005)
for i in range(20):
 x=random.uniform(-1.22,1.18);y=random.choice([-1,1])*random.uniform(.467,.505)
 box((x,y,.262),(random.uniform(.01,.07),random.uniform(.008,.028),.004),oxide,.003).rotation_euler.z=random.uniform(-.6,.6)
px=-.38;py=-.035
rod((px,py,.23),(px,py,.344),.43,iron);rod((px,py,.316),(px,py,.428),.366,brass)
rod((px,py,.388),(px,py,.438),.304,base);rim((px,py,.446),.289,.017,brass)
rod((px,py,.43),(px,py,.64),.137,metal,36)
el=(-.29,.047,.89);up=(.19,.112,1.152)
rod((px,py,.54),el,.116,metal);rod(el,up,.104,metal)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.11,location=el);mod(metal,0)
rod(up,(.55,.112,1.152),.096,metal)
rod((.29,.112,1.152),(1.53,.112,1.152),.113,wood,64,.034)
rod((.43,.112,1.152),(1.39,.112,1.152),.146,wood,64,.056)
for x in [.343,1.485]:
 rod((x-.054,.112,1.152),(x+.054,.112,1.152),.131,brass,48,.012)
 rim((x,.112,1.152),.128,.013,brass,(0,pi/2,0))
for x in [.53,.57,1.29,1.33]:rim((x,.112,1.152),.141,.008,metal,(0,pi/2,0))
rod((1.533,.112,1.152),(1.57,.112,1.152),.066,iron,20,.009)
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,color,watt,size):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=color;o.data.energy=watt;o.data.size=size;aim(o,(0,0,.25))
light((-3.5,-3.2,4.5),(.73,.85,1),385,3.2)
light((1.9,2.2,2.8),(1,.72,.4),260,2.7)
light((2.1,-4.1,1.3),(.54,.84,.86),100,3.5)
bpy.ops.object.camera_add(location=(.10,-8.1,5.65));o=bpy.context.object
aim(o,(.04,0,.53));o.data.type='ORTHO';o.data.ortho_scale=4.18;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=48;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=3;s.world.color=(.075,.075,.075)
s.render.film_transparent=True;s.view_settings.view_transform='AgX'
s.render.resolution_x=600;s.render.resolution_y=290;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
