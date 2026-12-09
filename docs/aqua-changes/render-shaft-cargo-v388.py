"""Original stage 3 cargo props, made from geometry and procedural materials."""
from math import pi
from pathlib import Path
from mathutils import Matrix,Vector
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
from math import sin,cos,sqrt
import bmesh
rock=material('dark cool grey green basalt',(.051,.073,.074),(.279,.351,.316),.03,.78,(1.0,1.3,.9))
stone2=material('fractured dull sage slate',(.055,.081,.076),(.359,.418,.339),.06,.76,(1.5,.93,1.1))
stone3=material('weathered ash brown stone',(.090,.072,.048),(.385,.329,.224),.025,.79,(1.1,1.7,.9))
crack=material('weathered basalt fissure',(.013,.023,.023),(.055,.089,.080),.015,.8)
quartz=material('soft worn mineral vein',(.101,.156,.142),(.281,.334,.281),.025,.71)
strap=material('dark worked chestnut leather',(.038,.012,.006),(.193,.077,.027),.06,.62,(2.2,5,4))
seam=material('worn saddle stitch linen',(.25,.126,.050),(.69,.425,.188),.02,.69)
reed=[material('natural hand-woven willow '+str(i),a,b,.025,.53,(1.3,.92,2.1)) for i,(a,b) in enumerate([
 ((.104,.045,.015),(.49,.255,.088)),((.163,.075,.029),(.66,.362,.151)),((.084,.030,.009),(.42,.225,.092)),((.198,.112,.036),(.72,.423,.177))])]
def tube(name,steps,r,m,cyclic=False):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_resolution=2;c.bevel_depth=r
 f=c.splines.new('POLY');f.points.add(len(steps)-1)
 for el,p in zip(f.points,steps):el.co=(*p,1)
 f.use_cyclic_u=cyclic;o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def mesh(name,v,f,m):
 z=bpy.data.meshes.new(name);z.from_pydata(v,[],f);z.update();o=bpy.data.objects.new(name,z);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;mod(m,0);return o
def rock_chunk(name,pos,dim,m,roll=0,seed=1):
 rng=random.Random(seed);loc=Vector(pos)
 verts=[]
 # Sculpt distinct buried bevels instead of using a clean box; large flat
 # planes read at play scale, while the procedural shader adds fractures.
 for j,(x,y,z) in enumerate(((-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1))):
  a=x*dim[0]/2*(.89+.16*rng.random());b=y*dim[1]/2*(.81+.18*rng.random());c=z*dim[2]/2*(.82+.16*rng.random())
  verts.append(loc+Vector((a*cos(roll)-b*sin(roll),a*sin(roll)+b*cos(roll),c)))
 o=mesh(name,verts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
 for f in o.data.polygons:f.use_smooth=False
 bevel=o.modifiers.new('chipped edges','BEVEL');bevel.width=.109 if max(dim)>1 else .071;bevel.segments=2;bevel.limit_method='NONE'
 o.modifiers.new('stone weighted normals','WEIGHTED_NORMAL');return o
def heavy():
 rock_chunk('heavy dressed granite load',(0,-.04,0),(2.34,1.39,.96),rock,.018,201)
 # Two broken vein paths in the front face, lightly catching an edge.
 for points in [
  [(-.96,.05,.480),(-.80,-.021,.488),(-.57,.032,.492),(-.44,-.08,.495),(-.29,-.13,.498),(-.17,-.27,.495)],
  [(.02,.36,.497),(.23,.22,.500),(.31,.24,.503),(.55,.07,.506),(.74,.10,.507),(.97,-.045,.505)],
  [(.20,-.41,.508),(.40,-.25,.504),(.53,-.28,.507),(.69,-.21,.508)]
 ]:
  tube('broken fissure on selected granite face',points,.009,crack)
  tube('bare mineral edge below fissure',[(x,y-.014,z-.004) for x,y,z in points[1:-1]],.003,quartz)
 for idx,x in enumerate((-.61,.65)):
  # Stock wraps all four faces; visible bindings show why this is the heavy load.
  coords=[(-.57,.414),(-.49,.522),(.46,.524),(.58,.456),(.62,-.343),(.51,-.480),(-.57,-.45),(-.65,.35)]
  v=[];f=[]
  for y,z in coords:v.extend([(x-.085,y,z),(x+.085,y,z)])
  for k in range(len(coords)):
   a=k*2;b=((k+1)%len(coords))*2;f.append((a,a+1,b+1,b))
  o=mesh('closed leather carrying loop',v,f,strap)
  w=o.modifiers.new('loop thickness','SOLIDIFY');w.thickness=.022
  for y in [-.477,-.347,-.217,-.087,.043,.173,.303,.433]:
   for e in (-.063,.063):
    tube('short hand stitched seam',[(x+e,y,.541),(x+e+.004,y+.036,.542)],.008,seam)
  box((x,.391,.555),(.154,.20,.027),iron,.021)
  rod((x,.402,.568),(x,.402,.591),.031,seam,12,.006)
def basket():
 N=46
 def place(t,y,r=None):
  h=(y+.62)/.90;rr=.69+.45*max(0,min(1,h))**.90 if r is None else r
  return (rr*cos(t),y,rr*.56*sin(t))
 # Closed weave floor and dark interior visible through the open mouth.
 for q in range(12):
  rr=.047+q*.055
  tube('coiled woven base',[(rr*cos(t*2*pi/104),-.612,rr*.56*sin(t*2*pi/104)) for t in range(104)],.039,reed[q%4],True)
 for i in range(N):
  a=i*2*pi/N
  pts=[place(a+.009*sin(k*.35),-.613+k*.044) for k in range(20)]
  tube('upright bent willow rib',pts,.019,reed[i%4])
 for j in range(17):
  y=-.595+j*.047
  arr=[]
  for i in range(276):
   t=i*2*pi/276;h=(y+.62)/.90;r=.69+.45*h**.90+.019*cos(N*t*.5+j*pi)
   arr.append(place(t,y+.008*sin(N*t*.5+j*pi),r))
  tube('continuous alternating over-under willow',arr,.028,reed[(j*7)%4],True)
 for yy,rr in ((.205,1.115),(.238,1.128),(.264,1.130)):
  tube('rolled reinforced wicker lip',[place(t*2*pi/128,yy,rr) for t in range(128)],.031,reed[1],True)
 for k in range(3):
  pts=[]
  for i in range(90):
   t=i*pi/89;pts.append((.83*cos(t),.238+.754*sin(t)+.017*cos(14*t+k*2*pi/3),.025+.023*sin(14*t+k*2*pi/3)))
  tube('three-strand bound arch handle',pts,.030,reed[1+k%3])
 for x in (-.83,.83):
  for i in range(4):
   y=.25+i*.034
   tube('braided handle binding',[(x+.053*cos(t*2*pi/27),y,.025+.055*sin(t*2*pi/27)) for t in range(27)],.012,reed[(i+1)%4],True)
def pebbles():
 for name,p0,dim,m,roll,seed in [
 ('rounded chipped basalt',(-.65,-.03,.13),(1.12,.70,.72),rock,.31,196),
 ('slate with fractured facets',(.52,.04,.10),(.94,.86,.67),stone2,-.19,42),
 ('warm river stone',(-.02,-.26,.36),(.64,.42,.56),stone3,.07,796)]:
  rng=random.Random(seed)
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.5,location=p0)
  o=bpy.context.object;o.name=name;o.rotation_euler.z=roll
  for v in o.data.vertices:
   c=v.co.copy();deform=.86+.27*rng.random()
   v.co=(c.x*dim[0]*deform,c.y*dim[1]*deform,c.z*dim[2]*deform)
  o.data.materials.append(m)
  for face in o.data.polygons:face.use_smooth=True
  o.modifiers.new('fracture weighted normals','WEIGHTED_NORMAL')
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w;o.data.size=r;aim(o,(0,0,0))
mode=sys.argv[-2];{'stone':heavy,'basket':basket,'pebbles':pebbles}[mode]()
area((-3.6,4.6,5.4),(1,.81,.60),390,3.3)
area((3.4,1.6,4.4),(.59,.78,1.0),198,3.1)
area((.5,-3.3,3.1),(.91,.69,.53),37,3.3)
bpy.ops.object.camera_add(location=(.24 if mode=='basket' else .7,3.0 if mode=='basket' else 3.4,13))
cam=bpy.context.object
# Vertical height is Y in this sprite authoring coordinate system.
forward=(Vector((0,.08 if mode=='basket' else -.02,0))-cam.location).normalized()
right=forward.cross(Vector((0,1,0))).normalized()
up=right.cross(forward).normalized()
cam.rotation_euler=Matrix((right,up,-forward)).transposed().to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=2.95;s.camera=cam
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=38;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=3;s.world.color=(.141,.146,.14)
s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=.50 if mode=='basket' else 0
s.render.resolution_x=345;s.render.resolution_y=284;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
