"""Original game-prop rendering. Blender 4.3 CPU; procedural materials only."""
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
part=sys.argv[-2]
P=lambda y,z:(0,(48-y)/15,z)
centre=P(48,.08)
bronze=material('blue-green rain-patinated observatory bronze',(.023,.072,.071),(.199,.340,.298),.52,.54,(1.18,1.41,.91))
shoulder=material('warm wear around the observation gasket',(.116,.044,.019),(.56,.282,.092),.63,.41)
damp=material('blue-green optical glass before illumination',(.020,.070,.090),(.075,.207,.248),.25,.25,(1.32,.85,.58))
mottled=material('tumbled smoky glass around lens',(.014,.039,.054),(.098,.219,.248),.30,.24)
amber=material('illuminated honey optical glass',(.30,.104,.014),(.81,.49,.126),.12,.24)
lamp=material('muted amber Fresnel edges',(.34,.12,.026),(.94,.68,.22),.19,.26)
for mat,tint,strength in [(amber,(.90,.42,.113,1),1.7),(lamp,(1,.48,.088,1),0.65)]:
 bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Color'].default_value=tint;bs.inputs['Emission Strength'].default_value=strength
# Light falls off across the illuminated pane itself, with a natural amber edge.
bs=amber.node_tree.nodes.get('Principled BSDF');n=amber.node_tree.nodes;l=amber.node_tree.links
tc=n.new('ShaderNodeTexCoord');p=n.new('ShaderNodeVectorMath');p.operation='MULTIPLY';p.inputs[1].default_value=(1,1,0);l.new(tc.outputs['Generated'],p.inputs[0])
r=n.new('ShaderNodeVectorMath');r.operation='DISTANCE';r.inputs[1].default_value=(.43,.55,0);l.new(p.outputs[0],r.inputs[0])
t=n.new('ShaderNodeValToRGB');style=[(.02,(1,.74,.31,1)),(.22,(1,.41,.082,1)),(.46,(.48,.116,.007,1)),(.69,(.17,.015,.001,1))]
for i,(x,c) in enumerate(style):
 a=t.color_ramp.elements[i] if i<2 else t.color_ramp.elements.new(x);a.position=x;a.color=c
l.new(r.outputs['Value'],t.inputs[0]);l.new(t.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=2.25;bs.inputs['Specular IOR Level'].default_value=.23
def band(c,r1,r2,f,b,mat):
 # Connected annulus, with beveled rim. Inner lip is a separate surface.
 from math import sin,cos
 n=96; verts=[]; faces=[]
 for z,rad in ((b,r2),(f,r2),(f,r1),(b,r1)):
  for i in range(n):
   a=2*pi*i/n;verts.append((c[0]+rad*cos(a),c[1]+rad*sin(a),z))
 for j in range(4):
  for i in range(n):
   k=(i+1)%n;faces.append((j*n+i,j*n+k,((j+1)%4)*n+k,((j+1)%4)*n+i))
 v=bpy.data.meshes.new('continuous annular casting');v.from_pydata(verts,[],faces);v.update()
 o=bpy.data.objects.new('beveled casting',v);bpy.context.collection.objects.link(o)
 bpy.context.view_layer.objects.active=o;mod(mat,.029)
from math import sin,cos
if part=='body':
 # Back iron, catch lugs and stepped foot, all aligned to the old small plate.
 rod(P(63,-.16),P(63,.11),2.055,iron,96,.09)
 for x in (-1,1):
  box((x*.93,P(91,.08)[1],.05),(.61,.39,.42),bronze,.12)
 box((0,P(93.0,.12)[1],.08),(2.52,.25,.52),iron,.072)
 box((0,P(91.9,.20)[1],.20),(2.32,.16,.31),shoulder,.045)
 # Dark rolled gasket inside a verdigris outer ring and concentric polished lip.
 band(P(63,0),1.48,1.97,.27,.05,bronze)
 band(P(63,0),1.47,1.78,.38,.26,shoulder)
 band(P(63,0),1.32,1.54,.43,.36,bronze)
 rim(P(63,.443),1.38,.032,brass)
 rim(P(63,.337),1.88,.041,shoulder)
 for deg in [46,134,226,314]:
  q=pi*deg/180;x=1.70*cos(q);y=P(63,0)[1]+1.70*sin(q)
  rod((x,y,.38),(x,y,.438),.105,iron,28,.016)
  rod((x,y,.407),(x,y,.470),.075,brass,6,.014)
  box((x,y,.472),(.084,.016,.011),iron,.004).rotation_euler.z=q
 ell(P(63,.392),(2.59,2.59,.35),damp)
 for i,rad in enumerate((.37,.70,1.04,1.19)):rim(P(63,.53-i*.018),rad,.014,mottled)
 rim(P(63,.485),1.233,.029,mottled)
else:
 # Matched relief and diameter; only warm light in the existing optic.
 ell(P(63,.405),(2.56,2.56,.38),amber)
 for i,rad in enumerate((.37,.70,1.04,1.19)):
  rim(P(63,.551-i*.02),rad,.016,lamp)
 rim(P(63,.463),1.239,.022,amber)

def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(p,c,w,r):
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.color=c;o.data.energy=w*(1 if part=='body' else .070);o.data.size=r;aim(o,P(63,0))
area((-3.25,2.1,4.0),(.72,.84,1),340,3.25)
area((3.3,1.5,3.9),(1,.73,.42),157,2.1)
area((-1,-4.6,3.8),(.67,.92,.91),82,3.4)
bpy.ops.object.camera_add(location=(0,0,11.5));o=bpy.context.object;o.rotation_euler=(0.,0.,0.);o.data.type='ORTHO';o.data.ortho_scale=6.40;s.camera=o
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=35;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=3
s.world.color=(.11,.11,.11);s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.render.resolution_x=340;s.render.resolution_y=480;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=str(Path(sys.argv[-1]).resolve())
bpy.ops.render.render(write_still=True)
