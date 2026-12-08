"""Original game-prop rendering. Blender 4.3 CPU; procedural materials only."""
from math import pi
from pathlib import Path
from mathutils import Vector
import bpy,random,sys
random.seed(380)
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
part=sys.argv[-2]
if part=='body':
 # Boiler casting, pipe seats and bolted cap. Contact plate stays registered
 # to the original pipe and is separate from the moving element.
 box((0,0,.02),(1.55,1.64,.21),iron,.24)
 box((0,.03,.14),(1.46,1.40,.29),base,.25)
 for x in [-1,1]:
  rod((x*.57,-.10,.16),(x*.91,-.10,.16),.24,iron)
  rod((x*.70,-.10,.18),(x*.81,-.10,.18),.283,base)
  rod((x*.755,-.10,.18),(x*.785,-.10,.18),.286,brass)
 box((0,-.62,.20),(1.40,.32,.25),base,.09)
 box((0,-.76,.21),(1.40,.061,.14),metal,.02)
 box((0,.59,.30),(1.30,.27,.18),base,.085)
 for x in [-.53,.53]:
  for y in [-.56,.53]:screw(x,y,.31)
 rod((0,.08,.28),(0,.08,.45),.44,iron)
 rod((0,.08,.42),(0,.08,.53),.352,base)
 rim((0,.08,.52),.319,.027,brass)
 for i in range(22):
  x=random.uniform(-.56,.56);y=random.uniform(-.58,.53)
  if x*x+(y-.08)**2>.16:
   ell((x,y,.302),(random.uniform(.018,.064),random.uniform(.027,.058),.012),oxide)
 width,height,scale,target=480,555,2.05,(0,0,-.04)
else:
 # Hand-shaped T grip and pinned crank lug. Rotation about the same hex
 # pivot centre with no separate overlay replacing the actual control.
 rod((0,0,.13),(0,0,.31),.264,iron)
 rod((0,0,.284),(0,0,.378),.216,metal)
 rim((0,0,.37),.184,.018,brass)
 rod((0,0,.348),(0,0,.455),.129,brass,6,.014)
 box((0,.56,.205),(.239,1.13,.25),metal,.084)
 rod((0,.44,.31),(0,.86,.34),.105,brass)
 rim((0,1.025,.31),.113,.024,brass,(pi/2,0,0))
 # Wide black walnut grip with four turner's grooves, two visible collars.
 rod((-.58,1.30,.30),(.58,1.30,.30),.174,wood,64,.077)
 ell((0,1.30,.30),(1.05,.362,.355),wood)
 for x in [-.53,.53]:
  rod((x-.048,1.30,.30),(x+.048,1.30,.30),.155,metal,48,.016)
  rim((x,1.30,.30),.151,.019,brass,(0,pi/2,0))
 for x in [-.404,-.357,.357,.404]:
  rim((x,1.30,.30),.166,.012,iron,(0,pi/2,0))
 for x in [-.61,.61]:
  rod((x-.033,1.30,.30),(x+.033,1.30,.30),.081,iron,16)
 width,height,scale,target=380,665,1.43,(0,.57,.22)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,(0,.25,0))
area((-3,1.8,4.1),(.77,.88,1),295,3.0)
area((2.3,2.1,3.1),(1,.72,.41),194,2.3)
area((.6,-3.6,2.3),(.67,.95,.94),80,3.4)
bpy.ops.object.camera_add(location=(0,target[1]-2.0,8.5));o=bpy.context.object
aim(o,target);o.data.type='ORTHO';o.data.ortho_scale=scale*height/width;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=40;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.08,.08,.08);s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.render.resolution_x=width;s.render.resolution_y=height;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
