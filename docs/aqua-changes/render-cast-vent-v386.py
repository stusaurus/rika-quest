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
# The upper vent needs a hollow, readable bore; the stopper is its own
# moving part. Match the old alignment in a deterministic separate step.
from math import sin,cos
cast=material('damp brush-finished bronze',(.075,.060,.030),(.325,.207,.079),.66,.51,(1.3,1.7,1.2))
lip=material('polished only where hands and stopper touch',(.155,.076,.018),(.68,.428,.136),.79,.38,(1.6,1.6,1.1))
seal=material('dark compressed cork',(.088,.036,.013),(.342,.192,.082),.06,.61,(1.4,1.2,2.6))
black=material('interior shadow',(.012,.017,.014),(.067,.059,.032),.25,.71)
salt=material('oxidised bronze along seams',(.018,.062,.048),(.161,.208,.091),.54,.57)
def tube_line(pts,rr,mat,inner=False):
 mesh=bpy.data.meshes.new('swept hollow pipe')
 vs=[];faces=[];N=80
 for i,((x,y,z),r) in enumerate(zip(pts,rr)):
  tangent=Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])
  tangent.normalize(); side=tangent.cross(Vector((0,0,1))).normalized(); up=tangent.cross(side).normalized()
  for j in range(N):
   a=j*2*pi/N; v=Vector((x,y,z))+r*(cos(a)*side+sin(a)*up);vs.append(tuple(v))
 for i in range(len(pts)-1):
  for j in range(N):
   k=(j+1)%N;face=(i*N+j,i*N+k,(i+1)*N+k,(i+1)*N+j)
   faces.append(tuple(reversed(face)) if inner else face)
 mesh.from_pydata(vs,[],faces);mesh.update()
 ob=bpy.data.objects.new('bore' if inner else 'cast body',mesh);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
 return mod(mat,0)
mode=sys.argv[-2]
if mode=='neck':
 ell((-.24,-.76,-.18),(1.37,.82,.27),black)
 ell((-.29,-.70,-.07),(1.38,.80,.27),salt)
 ell((-.29,-.64,.03),(1.27,.68,.27),cast)
 for x,y in [(-.79,-.66),(.20,-.66)]:
  rod((x,y,.115),(x,y,.191),.117,black,32,.014);rod((x,y,.190),(x,y,.229),.084,lip,36,.010)
  box((x,y,.228),(.098,.023,.015),black,.006).rotation_euler.z=.41 if x<0 else -.58
 pts=[(-.30,-.64,.07),(-.31,-.56,.17),(-.32,-.42,.22),(-.32,-.23,.26),(-.30,-.04,.28),(-.25,.13,.31),(-.17,.29,.34),(-.045,.43,.38),(.09,.56,.44),(.18,.68,.50),(.20,.78,.55),(.205,.87,.62),(.207,.96,.66)]
 tube_line(pts,[.323,.34,.342,.331,.317,.306,.302,.303,.31,.326,.353,.37,.353],cast)
 tube_line(pts[-5:],[.212,.214,.225,.243,.251],black,True)
 rot=(.92,.07,.04)
 rim((.207,.954,.642),.303,.071,lip,rot)
 rim((.186,.782,.527),.309,.04,salt,rot)
 rim((-.306,-.60,.172),.324,.027,salt,(pi/2-.23,0,0))
else:
 # Under the ring: cork taper, fitted shoulder, separate ferrule and grip.
 tube_line([(0,-.72,.12),(0,-.61,.15),(0,-.43,.22),(0,-.23,.25),(0,-.12,.27)],[.25,.275,.311,.395,.40],seal)
 ell((0,-.64,.14),(.48,.22,.32),seal)
 ell((0,-.20,.26),(.94,.38,.40),cast)
 ell((0,-.154,.34),(.96,.27,.39),lip)
 box((0,-.017,.37),(.24,.18,.202),cast,.065)
 rim((0,.285,.39),.30,.084,lip,(.20,.19,-.05))
 rim((0,.297,.389),.303,.025,cast,(.20,.19,-.05))
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,(0,0,0))
area((-3.7,3.7,5),(.86,.95,1),330,2.65)
area((3.1,1.4,4),(1,.79,.53),170,2.3)
area((-1.8,-2.6,3),(.54,.79,.79),82,3.2)
bpy.ops.object.camera_add(location=(0,.03,11));o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=2.55 if mode=='neck' else 1.83;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=38;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.12,.128,.135);s.render.film_transparent=True;s.view_settings.view_transform='AgX'
s.render.resolution_x=240;s.render.resolution_y=271;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve())
bpy.ops.render.render(write_still=True)
