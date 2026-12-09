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
from math import sin,cos
from mathutils import Vector
cast=material('damp bronze with green-black casting pits',(.042,.071,.051),(.22,.155,.072),.66,.55,(1.85,1.2,.8))
rimmetal=material('bronze rubbed bright along a rounded rim',(.153,.067,.023),(.75,.416,.152),.76,.38,(1.6,1.7,1.0))
iron=material('blackened aged spindle',(.018,.024,.021),(.134,.112,.078),.65,.5)
dark=material('recessed bronze surface mottled by verdigris',(.021,.064,.052),(.132,.181,.087),.59,.55)
warm=material('warmed rib metal, dark seams',(.072,.042,.019),(.49,.255,.094),.70,.42,(1,1,1.8))
def swept_spoke(angle):
 pts=[(.126,-.024,.251),(.35,-.083,.25),(.55,-.104,.26),(.70,-.061,.291),(.805,-.022,.313),(.878,.025,.32)]
 radii=[(.118,.062),(.094,.055),(.082,.05),(.074,.045),(.103,.05),(.104,.046)]
 N=36;verts=[];faces=[]
 def rotate(x,y):return (x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle))
 for j,((x,y,z),(a,b)) in enumerate(zip(pts,radii)):
  for i in range(N):
   theta=i*2*pi/N;X,Y=rotate(x,y+a*cos(theta));verts.append((X,Y,z+b*sin(theta)))
 for j in range(len(pts)-1):
  for i in range(N):k=(i+1)%N;faces.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
 faces.extend([tuple(reversed(range(N))),tuple((len(pts)-1)*N+i for i in range(N))])
 mesh=bpy.data.meshes.new('forged formed spoke');mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new('swept structural bronze spoke',mesh);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;mod(warm,0)
def handwheel():
 # Scalloped shallow ridges are cast, not an embroidered outline.
 rings=[(-.09,.86),(-.045,.888),(.025,.965),(.13,.99),(.21,.964),(.239,.89),(.202,.815),(.111,.774),(.018,.817)]
 N=152;v=[];f=[]
 for k,(z,r) in enumerate(rings):
  for i in range(N):
   a=2*pi*i/N;wave=(.018*cos(16*a)+.0037*sin(31*a))*(1 if 2<=k<=5 else .25);R=r+wave
   v.append((cos(a)*R,sin(a)*R,z))
 m=bpy.data.meshes.new('rolled grip-ring casting')
 for k in range(len(rings)):
  q=(k+1)%len(rings)
  for i in range(N):j=(i+1)%N;f.append((k*N+i,k*N+j,q*N+j,q*N+i))
 m.from_pydata(v,[],f);m.update()
 obj=bpy.data.objects.new('cast wheel with rolled grip',m);bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj
 mod(rimmetal,0)
 rim((0,0,.084),.804,.032,dark)
 for i in range(3):
  a=i*2*pi/3+.48
  swept_spoke(a)
  x,y=.818*cos(a),.818*sin(a)
  rod((x,y,.33),(x,y,.381),.051,rimmetal,36,.010)
  box((x,y,.381),(.062,.011,.010),iron,.003).rotation_euler.z=.92+a
 rod((0,0,.024),(0,0,.282),.219,dark,48,.023)
 rod((0,0,.240),(0,0,.383),.173,rimmetal,6,.024)
 rod((0,0,.379),(0,0,.402),.092,iron,42,.012)
 box((0,0,.398),(.120,.027,.013),dark,.004).rotation_euler.z=.56
def housing():
 box((0,-.07,-.10),(1.94,.89,.28),iron,.13)
 box((0,0,.012),(1.91,.883,.311),cast,.10)
 box((0,0,.162),(1.78,.764,.09),dark,.073)
 box((0,0,.210),(1.60,.632,.082),cast,.052)
 for x in [-.87,.87]:
  box((x,0,.161),(.106,.77,.103),rimmetal,.034)
 for x in [-.72,.72]:
  for y in [-.24,.24]:
   rod((x,y,.212),(x,y,.251),.064,dark,36,.009)
   rod((x,y,.244),(x,y,.272),.045,rimmetal,6,.008)
   box((x,y,.270),(.050,.012,.009),iron,.003).rotation_euler.z=.35+x+y
 rod((0,0,.179),(0,0,.332),.268,iron,48,.025)
 rim((0,0,.30),.246,.034,rimmetal)
 rod((0,0,.271),(0,0,.344),.153,cast,48,.021)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,(0,0,0))
mode=sys.argv[-2];handwheel() if mode=='wheel' else housing()
area((-3.5,4,5.8),(.78,.91,1.0),335,2.8)
area((3.4,1.2,4.8),(1,.72,.44),215,2.8)
area((-.7,-4.2,3.2),(.39,.66,.77),68,4)
bpy.ops.object.camera_add(location=(0,0,12));o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=2.40;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=40;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.116,.126,.147);s.render.film_transparent=True;s.view_settings.view_transform='AgX'
s.render.resolution_x=285;s.render.resolution_y=285 if mode=='wheel' else 195;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve())
bpy.ops.render.render(write_still=True)
