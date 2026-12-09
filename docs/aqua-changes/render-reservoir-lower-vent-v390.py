"""Original low draw-off collar and its slotted stopper, fitted as two layers."""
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
zinc=material('mottled leaded bronze mounting plate',(.036,.083,.079),(.24,.262,.19),.67,.49,(1.2,1.7,1.3))
bronze=material('thick warm phosphor bronze being wiped clean at the lip',(.16,.072,.024),(.74,.397,.095),.65,.33,(1.0,1.8,1.1))
inside=material('wet recess, not painted black',(.010,.017,.021),(.059,.091,.099),.43,.55)
verdigris=material('teal mineral seam',(.019,.093,.069),(.183,.267,.136),.47,.58)
cork=material('fiber in soaked compressed stopper',(.057,.025,.011),(.35,.151,.044),.063,.61,(3.7,.94,1.15))
scuff=material('tool-worn rim glints',(.21,.098,.032),(.87,.56,.18),.56,.35)
def annulus(inner,outer,z0,z1,mat):
 vs=[];fs=[];n=96
 for r,z in ((inner,z0),(outer,z0),(outer,z1),(inner,z1)):
  vs.extend((r*cos(j*2*pi/n),r*sin(j*2*pi/n),z) for j in range(n))
 for l in range(4):
  fs.extend((l*n+j,l*n+(j+1)%n,((l+1)%4)*n+(j+1)%n,((l+1)%4)*n+j) for j in range(n))
 mesh=bpy.data.meshes.new('cast metal circular seat');mesh.from_pydata(vs,[],fs);mesh.update()
 ob=bpy.data.objects.new('annular collar with recessed mouth',mesh);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
 return mod(mat,.018)
deep=material('deep unlit drain bore',(.003,.006,.007),(.018,.031,.025),.73,.66)
mode=sys.argv[-2]
if mode=='collar':
 # Cast bolt ears hold the flange tightly to the flat vessel wall.
 ell((-.012,-.055,-.155),(1.62,1.38,.20),inside)
 ell((-.01,-.03,-.075),(1.70,1.44,.22),verdigris)
 ell((-.01,-.01,.012),(1.63,1.35,.25),zinc)
 annulus(.409,.622,.10,.270,bronze)
 annulus(.366,.415,.091,.259,verdigris)
 rim((0,0,.310),.462,.058,scuff)
 rim((0,-.01,.277),.568,.025,verdigris)
 rim((0,0,.278),.368,.023,bronze)
 rod((0,0,.131),(0,0,.169),.37,deep,80,.018)
 for x,y in [(-.58,.347),(.56,.36),(-.56,-.37),(.58,-.377)]:
  ell((x,y,.12),(.315,.261,.16),zinc)
  rod((x,y,.18),(x,y,.245),.096,bronze,6,.016)
  box((x,y,.248),(.105,.025,.014),inside,.005).rotation_euler.z=(x-y)*1.2
 for x,y in [(-.26,.48),(-.39,.38),(.32,.43),(.50,-.25)]:
  ell((x,y,.312),(.031,.023,.022),scuff)
else:
 # A low-profile slotted grip, with the undercut gasket separate from the hand-contact metal.
 ell((0,-.035,-.075),(1.12,.94,.218),cork)
 ell((0,-.007,.022),(1.13,.91,.277),zinc)
 ell((0,.011,.144),(.99,.81,.233),bronze)
 ring=rim((0,.009,.228),.447,.035,scuff);ring.scale.y=.826
 box((0,-.014,.249),(.66,.174,.070),inside,.052).rotation_euler.z=.095
 box((0,.081,.285),(.68,.095,.10),bronze,.042).rotation_euler.z=.095
 box((-.006,.127,.30),(.54,.036,.032),scuff,.014).rotation_euler.z=.095
 for x in (-.351,.337):
  rod((x,-.11,.196),(x,-.11,.232),.040,zinc,8,.009)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,color,power,sz):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=color;o.data.energy=power;o.data.size=sz;aim(o,(0,0,0))
light((-3.4,3.7,5.0),(.75,.985,1),365,2.6)
light((3.0,1.0,4.3),(1,.74,.50),206,2.3)
light((.2,-3.5,3.7),(.55,.79,.71),65,3.1)
w,h=(165,144) if mode=='collar' else (117,96)
scale=1.84 if mode=='collar' else 1.50
px,py=(81.0,72.0) if mode=='collar' else (57.0,45.0)
cx=(.5-px/w)*scale;cy=(py/h-.5)*(scale*h/w)
bpy.ops.object.camera_add(location=(cx,cy,11))
o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=scale;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=36;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=3;s.world.color=(.127,.142,.139)
s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=.20
s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
from bpy_extras.object_utils import world_to_camera_view
p=world_to_camera_view(s,o,Vector((0,0,0)));assert abs(p.x*w-px)<.02 and abs((1-p.y)*h-py)<.02
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve())
bpy.ops.render.render(write_still=True)
