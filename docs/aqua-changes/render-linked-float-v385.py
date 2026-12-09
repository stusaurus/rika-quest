"""Original linked water float artwork. Procedural Blender materials only."""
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
from math import cos,sin,copysign
wood=material('oiled straight-grained cedar flotation core',(.133,.047,.016),(.365,.171,.076),.18,.49,(.46,8.6,9.2))
brass=material('warm polished yellow brass, scuffed and mineral stained',(.181,.085,.019),(.74,.45,.16),.74,.36,(2,2,1.3))
outer=material('oxide-patinated casting on long submerged rim',(.035,.082,.072),(.214,.228,.10),.57,.46,(2,2,1.4))
dark=material('water darkened inner joint',(.035,.026,.015),(.095,.069,.040),.40,.57)
bright=material('heat-stained drawn brass on the marker eye',(.20,.13,.045),(.65,.42,.15),.77,.32)
def capsule(name,a,b,rings,m):
 verts=[];N=96
 for z,ax,ay,dy in rings:
  for i in range(N):
   c,s=cos(i*2*pi/N),sin(i*2*pi/N);verts.append((copysign(abs(c)**.64,c)*a*ax,copysign(abs(s)**.87,s)*b*ay+dy,z))
 faces=[tuple(reversed(range(N)))]
 for j in range(len(rings)-1):
  for i in range(N):
   k=(i+1)%N;faces.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
 faces.append(tuple((len(rings)-1)*N+i for i in range(N)))
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
 return mod(m,0)
# Two nesting cast edges below the rounded front timber. Their upper curve
# catches the glasshouse's cool light; muted green stays in the wet lower seam.
capsule('lower cast sealed envelope',1.65,.83,[(-.29,.89,.91,.006),(-.12,1,.995,.006),(.025,1,1,.025),(.09,.95,.93,.045),(.13,.89,.87,.062)],outer)
capsule('sunken smoked gasket seam',1.57,.78,[(.035,.986,1,.076),(.101,1,1,.081),(.135,1,.99,.086),(.177,.98,.96,.089)],dark)
capsule('thin hammered brass frame',1.55,.76,[(.139,.998,.994,.09),(.178,1,1,.091),(.236,.978,.979,.092),(.26,.933,.914,.093)],brass)
capsule('cedar capsule face',1.479,.705,[(.18,1,1,.113),(.252,1,1,.113),(.309,.995,.994,.126),(.363,.943,.93,.138),(.391,.872,.831,.153)],wood)
# Four cylindrical rivets and flush screwdriver slots. Their low relief keeps
# this object distinct from a rotating wheel or clickable control.
for q in (-1,1):
 for v in (-1,1):
  x=q*1.03;y=.15+v*.32
  rod((x,y,.292),(x,y,.343),.125,dark,32,.014)
  rod((x,y,.342),(x,y,.389),.098,brass,40,.022)
  box((x,y,.387),(.103,.015,.017),dark,.005).rotation_euler.z=q*.59+v*.57
# Physical carrier under the existing pale indicator circle, not a change
# to the exact level datum (its SVG center stays at y=313).
capsule('lower mount for the level bead',.42,.24,[(.06,.77,.80,-.769),(.14,1,1,-.77),(.235,.99,1,-.77),(.285,.92,.92,-.766)],outer)
rim((0,-.804,.308),.29,.04,bright)
rod((0,-.805,.222),(0,-.805,.274),.287,dark,44,.03)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,(0,0,0))
area((-3.7,3.4,5.0),(.81,.91,1),385,3.5)
area((3.0,2.1,4.3),(1,.77,.51),174,2.0)
area((-2.4,-3.1,3.7),(.58,.85,.87),100,3.8)
bpy.ops.object.camera_add(location=(0,0,12));o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=3.8;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=34
s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.12,.128,.135);s.render.film_transparent=True;s.view_settings.view_transform='AgX'
s.render.resolution_x=380;s.render.resolution_y=233;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve())
bpy.ops.render.render(write_still=True)
