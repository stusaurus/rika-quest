"""Three share-registered original renders for an inlaid floor mosaic."""
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
import bpy,random,sys
R=random.Random(392)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene
def material(name,a,b,metal,rough,scale=11):
 m=bpy.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=4.7
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.25;ramp.color_ramp.elements[0].color=(*a,1)
 ramp.color_ramp.elements[1].position=.77;ramp.color_ramp.elements[1].color=(*b,1)
 l.new(t.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],p.inputs['Base Color'])
 noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=86
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.24;bump.inputs['Distance'].default_value=.012
 l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal'])
 return m
anchor=material('slate undercut',(.024,.031,.038),(.112,.134,.13),.16,.62)
bed=material('oil-darkened clay grout',(.017,.032,.039),(.059,.079,.084),.13,.68)
green=material('humid verdigris on bronze',(.03,.08,.07),(.21,.32,.22),.51,.51)
warm=material('foot-polished bronze',(.179,.080,.026),(.72,.447,.163),.70,.31)
dull=material('recessed bronze shadow',(.047,.030,.018),(.23,.143,.062),.66,.52)
deep=material('smoked obsidian tile',(.014,.033,.047),(.072,.117,.142),.17,.48)
glazed=material('blue-green kiln-glazed tesserae',(.019,.072,.09),(.125,.300,.297),.18,.43)
light=material('inlaid moonlit river glass',(.035,.21,.213),(.31,.62,.58),.28,.30)
moon=material('pale amber gilded river branch',(.23,.09,.028),(.78,.52,.22),.58,.31)
memory=material('pale slate of a remembered dry bed',(.075,.074,.102),(.195,.208,.245),.26,.48)
pale=material('old bronze route marks',(.117,.084,.055),(.33,.24,.136),.58,.44)
def finish(obj,mat,bevel=.011):
 obj.data.materials.append(mat)
 if bevel:
  mod=obj.modifiers.new('hand-finished bevel','BEVEL');mod.width=bevel;mod.segments=3
 for face in obj.data.polygons:face.use_smooth=True
 obj.modifiers.new('weighted normals','WEIGHTED_NORMAL')
 return obj
def solid(name,poly,z0,z1,mat,bevel=.011):
 n=len(poly);verts=[(x,y,z) for z in (z0,z1) for x,y in poly]
 fs=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],fs);mesh.update()
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);return finish(o,mat,bevel)
def elliptical(x,y,rx,ry,z0,z1,mat,n=96):
 return solid('hand-set ellipse',[(x+rx*cos(i*2*pi/n),y+ry*sin(i*2*pi/n)) for i in range(n)],z0,z1,mat)
def strip(name,points,w,z0,z1,mat):
 # Individual short tesserae outline an original map rather than floating over stone.
 for (x,y),(u,v) in zip(points,points[1:]):
  dx,dy=u-x,v-y;length=(dx*dx+dy*dy)**.5
  if length<.001:continue
  a,b=-dy*w/length,dx*w/length
  solid(name,[(x-a,y-b),(u-a,v-b),(u+a,v+b),(x+a,y+b)],z0,z1,mat,.003)
def box(x,y,size,z,mat):
 h=size*.5
 o=solid('hand-cut tile',[(x-h,y-h),(x+h,y-h),(x+h,y+h),(x-h,y+h)],z-.016,z,mat,.004)
 return o
mode=sys.argv[-2]
if mode=='socket':
 elliptical(0,-.01,1.051,.392,-.104,-.053,anchor)
 elliptical(0,0,1.015,.373,-.067,.001,dull)
 elliptical(0,.004,.987,.356,-.014,.036,green)
 elliptical(0,.008,.953,.332,.021,.057,warm)
 elliptical(0,.008,.911,.295,.051,.075,anchor)
 elliptical(0,.012,.889,.276,.067,.084,bed)
 # A spaced circle of visible hammered brass tabs frames the floor device.
 for t in (pi/10,.34*pi,.66*pi,.9*pi,1.1*pi,1.34*pi,1.66*pi,1.9*pi):
  x,y=.952*cos(t),.323*sin(t)
  elliptical(x,y,.026,.018,.053,.087,dull,24)
  elliptical(x,y,.019,.012,.075,.094,warm,20)
  strip('worn slot',[(x-.01,y),(x+.01,y)],.0025,.091,.097,dull)
 for i in range(24):
  t=2*pi*i/24
  r=R.uniform(.929,.959)
  x,y=r*cos(t),.334*sin(t)
  box(x,y,R.uniform(.009,.023),R.uniform(.072,.084),warm if i%4 else green)
else:
 current=mode=='live'
 elliptical(0,.012,.881,.268,.083,.102,deep if current else bed)
 for j in range(-4,5):
  y=j*.049+.012
  for i in range(-17,18):
   x=i*.048+(j%2)*.024
   if (x/.848)**2+((y-.012)/.239)**2>.91:continue
   size=R.uniform(.032,.042)
   box(x+R.uniform(-.003,.003),y+R.uniform(-.003,.003),size,.116+R.uniform(0,.008),glazed if (i*17+j*7)%13<5 and current else deep)
 # Four basin marks linked by the watercourse in current view, or a broken bed in memory.
 river=[(-.65,-.028),(-.50,.041),(-.359,.049),(-.216,-.013),(-.045,-.064),(.113,-.063),(.225,.009),(.373,.071),(.514,.064),(.65,.017)]
 for i in range(len(river)-1):
  if not current and i in (1,3,6,7):continue
  strip('wadi set in glass',[river[i],river[i+1]],.018 if current else .013,.116,.142,light if current else memory)
 stations=[(-.64,-.026),(-.215,-.014),(.23,.009),(.65,.017)]
 for i,(x,y) in enumerate(stations):
  elliptical(x,y,.047,.044,.112,.144,moon if current else pale,28)
  elliptical(x,y,.025,.023,.137,.157,light if current else deep,28)
  if current:
   o=(.072 if i%2==0 else -.072)
   strip('inscribed tributary',[(x,y),(x+.091,y+o)],.008,.125,.145,moon)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(p,col,energy,size):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=col;o.data.energy=energy;o.data.size=size;aim(o,(0,0,0))
lamp((-3,2.6,4.5),(.66,.9,1),270,3.5);lamp((3.4,.5,4.1),(1,.74,.43),174,2.0)
lamp((.3,-3.2,3.9),(.65,.82,.73),76,2.7)
bpy.ops.object.camera_add(location=(0,0,10));o=bpy.context.object;o.rotation_euler=(0,0,0);o.data.type='ORTHO';o.data.ortho_scale=2.16;sc.camera=o
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=34;sc.cycles.use_denoising=False
sc.render.threads_mode='FIXED';sc.render.threads=3;sc.world.color=(.125,.147,.142)
sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.22
sc.render.resolution_x=296;sc.render.resolution_y=124;sc.render.resolution_percentage=100
from bpy_extras.object_utils import world_to_camera_view
p=world_to_camera_view(sc,o,Vector((0,0,0)));assert abs(.5-p.x)<1e-6 and abs(.5-p.y)<1e-6
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
