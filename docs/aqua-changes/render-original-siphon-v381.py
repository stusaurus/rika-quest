"""Original game-prop rendering. Blender 4.3 CPU; procedural materials only."""
from math import pi
from pathlib import Path
from mathutils import Vector
import bpy,random,sys
random.seed(381)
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
def pt(x,y,z=0):return (x/16,-y/16,z)
def elbow(coords,r,mat):
 data=bpy.data.curves.new('swept brass conduit','CURVE');data.dimensions='3D';data.resolution_u=28;data.bevel_depth=r;data.bevel_resolution=6
 k=data.splines.new('BEZIER');k.bezier_points.add(len(coords)-1)
 for p,t in zip(k.bezier_points,coords):
  p.co=pt(*t);p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new('cast siphon bore',data);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
def axisring(p,a,R,r,mat):
 o=rim(p,R,r,mat);o.rotation_euler=Vector(a).to_track_quat('Z','Y').to_euler()
def ringjoint(p,a):
 p=Vector(p);a=Vector(a).normalized()
 rod(p-a*.14,p+a*.14,.235,iron)
 rod(p-a*.105,p-a*.043,.241,brass,48,.013)
 rod(p+a*.043,p+a*.104,.241,base,48,.01)
 rimdir=tuple(a);axisring(p+a*.132,rimdir,.215,.022,brass)
def threadwork(x,y,z,p,metallic):
 for i in range(p):
  rim(pt(x+i*.53,y,z),.189,.014,metallic,(0,pi/2,0))
if part=='body':
 # Siphon follows the old image exactly: intake under vessel, drop,
 # behind the grip, outlet centered above the 756,378 animation.
 centre=pt(46,27,.1);width,height=460,270;scale=92/16
 elbow([(13,8,.10),(13,29,.1),(15,34,.1),(21,39,.1),(42,39,.1),(63,39,.1),(75,40,.1),(80,43,.1),(80,50,.1)],.163,metal)
 ringjoint(pt(13,10,.10),(0,1,0));ringjoint(pt(13,29,.10),(0,1,0));ringjoint(pt(35,39,.1),(1,0,0));ringjoint(pt(63,39,.10),(1,0,0))
 # Dark recessed nozzle aperture faces diagonally towards the player.
 jet=Vector(pt(80,49,.1));a=Vector((0,-.9,.38)).normalized()
 rod(jet-a*.13,jet+a*.045,.273,base,48,.018)
 axisring(jet+a*.064,a,.219,.045,brass)
 rod(jet+a*.033,jet+a*.038,.175,iron,48,.003)
 axisring(jet+a*.067,a,.169,.017,metal)
 # Copper paint flakes only along the cast elbow, not on a floating plane.
 for i in range(10):
  xx=8+random.uniform(.5,2.7); yy=13+i*1.37
  ell(pt(xx+3.1,yy,.238),(random.uniform(.012,.035),.045,.019),base)
 threadwork(51,39,.1,6,metal)
elif part=='seat':
 centre=pt(12,12,.16);width,height=144,144;scale=24/16
 rod(pt(12,12,0),pt(12,12,.22),.53,iron,40,.055)
 rod(pt(12,12,.20),pt(12,12,.30),.43,base,48,.025)
 rim(pt(12,12,.3),.363,.042,brass)
 for x,y in [(8,9),(15.5,14.8),(9,15.6)]:
  rod(pt(x,y,.29),pt(x,y,.37),.056,brass,6,.006)
else:
 # This body rotates about the existing cast seat, not around the end grip.
 centre=pt(23.5,14,.15);width,height=282,168;scale=47/16
 rod(pt(10,14,.17),pt(10,14,.43),.264,metal,48,.024)
 rim(pt(10,14,.44),.218,.026,brass)
 rod(pt(10,14,.43),pt(10,14,.51),.127,iron,6,.01)
 a=pt(11,14,.29);b=pt(34,11,.31)
 rod(a,b,.17,metal,32,.023)
 rod(pt(15,13.5,.3),pt(28.5,11.7,.32),.134,brass,32,.023)
 rod(pt(26.4,12,.30),pt(28.8,11.75,.31),.210,base,48,.024)
 # End grain and dark turned handle at the right hand end.
 ell(pt(37,10,.34),(1.03,.85,.63),wood)
 axisring(pt(36.0,10,.42),(0,.10,1),.38,.027,metal)
 rod(pt(37,10,.63),pt(37,10,.655),.17,brass,6,.015)
 box(pt(37,10,.663),(.147,.02,.015),iron,.003)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,centre)
area((centre[0]-3,centre[1]+2,4.9),(1,.81,.54),345,2.7)
area((centre[0]+4,centre[1]-1,3.2),(.65,.85,1),236,3.4)
area((centre[0]-1,centre[1]-3,2.6),(.59,.87,.75),58,3.4)
bpy.ops.object.camera_add(location=(centre[0],centre[1]-.611,8.9));o=bpy.context.object
aim(o,centre);o.data.type='ORTHO';o.data.ortho_scale=scale;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=32;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.11,.11,.11);s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.render.resolution_x=width;s.render.resolution_y=height;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
