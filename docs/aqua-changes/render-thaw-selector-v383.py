"""Original split valve artwork. Procedural Blender materials, no imported assets."""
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
from math import cos,sin
part=sys.argv[-2]
zinc=material('cold-water weathered blued iron',(.019,.031,.040),(.115,.19,.184),.68,.55)
edge=material('tool-burnished worn yellow brass',(.135,.064,.021),(.665,.375,.126),.64,.37,(.8,1.4,1))
patina=material('soaked mottled sea-green bronze',(.022,.061,.061),(.143,.226,.190),.57,.51,(1.2,1.1,1.0))
handle=material('dark oiled walnut grain',(.021,.007,.005),(.267,.103,.030),.12,.41,(5.2, .31,3.5))
if part=='base':
 # Pressed mounting plate behind the hub, four corroded recessed hex fasteners.
 rod((0,0,-.46),(0,0,-.04),2.42,zinc,96,.15)
 rod((0,0,-.08),(0,0,.12),2.18,patina,96,.09)
 rim((0,0,.105),2.02,.10,zinc)
 for i in (41,139,221,319):
  q=i*pi/180;x=1.75*cos(q);y=1.75*sin(q)
  rod((x,y,.069),(x,y,.19),.185,zinc,28,.025)
  rod((x,y,.15),(x,y,.238),.125,edge,6,.010)
  box((x,y,.243),(.144,.025,.012),zinc,.005).rotation_euler.z=q
 rod((0,0,.01),(0,0,.34),1.23,edge,96,.09)
 rod((0,0,.19),(0,0,.43),1.03,metal,96,.065)
 rim((0,0,.425),.83,.068,patina)
 rod((0,0,.33),(0,0,.472),.63,zinc,8,.045)
 for i in (-135,0,135):
  q=i*pi/180; x=1.44*cos(q);y=1.44*sin(q)
  o=box((x,y,.115),(.29,.055,.035),edge,.012);o.rotation_euler.z=q
else:
 # Own transparent moving layer. Root at y=-1.44 matches the game pivot.
 rod((0,-1.44,-.02),(0,-1.44,.20),.57,zinc,48,.047)
 rod((0,-1.44,.15),(0,-1.44,.27),.435,edge,24,.035)
 box((0,-.48,.128),(.41,1.81,.39),metal,.105)
 box((-.10,-.34,.341),(.087,1.04,.035),edge,.023)
 box((0,.55,.18),(.82,.31,.54),edge,.075)
 rod((0,.56,.19),(0,1.65,.19),.535,handle,48,.12)
 for i in (.72,1.50):
  rod((0,i-.06,.19),(0,i+.06,.19),.535,edge,48,.033)
 ell((0,1.74,.19),(1.05,.42,1.01),handle)
 rod((0,-1.44,.236),(0,-1.44,.303),.21,zinc,6,.026)
 box((0,-1.44,.315),(.22,.049,.023),metal,.008)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,(0,0,0))
area((-3.6,3.2,4.5),(.75,.89,1),372,3.0)
area((3.0,2.1,3.3),(1,.67,.36),191,2.1)
area((-2.2,-3.9,3.2),(.69,.90,.91),105,3.9)
bpy.ops.object.camera_add(location=(0,0,12));o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=5.82 if part=='base' else 4.95;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=29;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.102,.109,.118);s.render.film_transparent=True;s.view_settings.view_transform='AgX'
s.render.resolution_x=380 if part=='base' else 290;s.render.resolution_y=380 if part=='base' else 358;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve())
bpy.ops.render.render(write_still=True)
