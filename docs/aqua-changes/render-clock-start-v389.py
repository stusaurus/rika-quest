"""Original clock start lever and pedestal with a common fixed/moving pivot."""
from math import pi
from pathlib import Path
from mathutils import Vector
import bpy,random,sys
random.seed(382)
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
def ell(p,dim,mat):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=p);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return mod(mat,0)
def screw(x,y,z):
 rod((x,y,z-.02),(x,y,z+.045),.078,iron,32)
 rod((x,y,z+.03),(x,y,z+.085),.05,brass,6,.008)
 box((x,y,z+.082),(.064,.012,.012),iron,.003).rotation_euler.z=(x+y)*3
from math import sin,cos
aged=material('damp casting with muted mineral green tarnish',(.081,.127,.113),(.39,.292,.18),.62,.48,(1.3,1.7,1.14))
rimmetal=material('polished edges of cast bronze',(.18,.089,.027),(.82,.470,.128),.63,.32,(1.9,1.1,1))
insert=material('deep blackened bronze bushing',(.024,.041,.040),(.145,.144,.102),.72,.58)
walnut=material('dark reddish walnut with close grain',(.145,.037,.011),(.68,.251,.057),.07,.40,(3.9,.53,4.1))
iron=material('oil-dark bolts',(.013,.022,.028),(.092,.106,.106),.66,.49)
if sys.argv[-2]=='stand':
 box((0,-3.14,-.09),(1.63,.22,.41),aged,.101)
 box((0,-3.03,.017),(1.47,.16,.28),rimmetal,.075)
 box((0,-2.97,.135),(1.33,.078,.13),insert,.029)
 for x in (-.48,.48):
  rod((x,-3.00,.115),(x,-3.0,.198),.075,iron,8)
  box((x,-3.0,.201),(.082,.014,.011),rimmetal,.003)
 box((0,-2.82,-.022),(1.04,.24,.33),aged,.075)
 box((0,-1.53,-.04),(.49,2.57,.34),aged,.08)
 box((0,-1.52,.102),(.34,2.51,.125),insert,.054)
 box((-.135,-1.52,.135),(.079,2.42,.085),rimmetal,.022)
 box((.136,-1.52,.137),(.069,2.42,.079),aged,.018)
 for y in (-2.57,-1.89,-.95,-.47):
  box((0,y,-.006),(.70,.155,.36),aged,.055)
  box((0,y+.049,.138),(.63,.049,.108),rimmetal,.019)
 box((0,.012,-.013),(1.06,.92,.30),aged,.11)
 box((0,.034,.179),(.91,.78,.099),rimmetal,.077)
 box((0,.025,.246),(.78,.66,.062),insert,.054)
 rod((0,0,.257),(0,0,.300),.291,aged,64,.016)
 rod((0,0,.301),(0,0,.331),.218,insert,48,.014)
 rim((0,0,.317),.213,.028,rimmetal)
 for x in [-.34,.34]:
  for y in [-.24,.259]:
   rod((x,y,.265),(x,y,.305),.047,rimmetal,8,.010)
   box((x,y,.31),(.052,.01,.011),iron,.004).rotation_euler.z=.7-x-y
else:
 # The very first model origin is the geometric pivot, exactly on old SVG (0,0).
 box((.91,0,-.04),(1.89,.21,.195),aged,.07)
 box((.89,.034,.077),(1.62,.083,.119),rimmetal,.026)
 box((.95,-.047,.067),(1.54,.063,.068),insert,.020)
 for x in (.66,1.48):
  box((x,0,.083),(.098,.19,.071),aged,.027)
  rod((x,0,.124),(x,0,.143),.037,rimmetal,10,.006)
 rod((0,0,-.095),(0,0,.154),.246,aged,56,.020)
 rod((0,0,.149),(0,0,.191),.180,insert,56,.015)
 rim((0,0,.192),.177,.022,rimmetal)
 rod((0,0,.19),(0,0,.215),.094,rimmetal,8,.013)
 box((0,0,.218),(.122,.016,.01),iron,.003).rotation_euler.z=.70
 rod((1.86,0,-.108),(1.86,0,.168),.205,insert,55,.030)
 rod((2.015,0,-.126),(2.015,0,.202),.310,aged,48,.031)
 rim((2.015,0,.164),.274,.019,rimmetal)
 ell((2.045,0,.190),(.686,.673,.268),walnut)
 for i in range(19):
  a=i*2*pi/19
  x=2.015+.279*cos(a);y=.279*sin(a)
  rod((x,y,.113),(x,y,.161),.023,aged,10,.007)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,color,w,sz,focus):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=color;o.data.energy=w;o.data.size=sz;aim(o,focus)
kind=sys.argv[-2];width,height=(350,840) if kind=='stand' else (310,140)
if kind=='stand':
 cx=0;cy=-1.25;sc=4.20;focus=(0,-1.2,0)
else:
 cx=1.09;cy=0;sc=3.22;focus=(1.0,0,0)
light((-3.6,3.1,5.6),(1,.85,.62),382,2.8,focus)
light((3.3,-.7,4.4),(.53,.78,1.0),255,2.3,focus)
light((.6,-4.4,4.9),(.54,.79,.86),62,3.3,focus)
bpy.ops.object.camera_add(location=(cx,cy,15));cam=bpy.context.object;cam.rotation_euler=(0,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=sc;s.camera=cam
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=34;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=3;s.world.color=(.12,.134,.139);s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=.31
s.render.resolution_x=width;s.render.resolution_y=height;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
