"""Original lift-yard counterweight stop, fixed bronze bracket and moving forged pawl."""
from math import radians
from pathlib import Path
from mathutils import Vector
import bpy,sys
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
def mat(name,a,b,m,r):
 result=bpy.data.materials.new(name);result.use_nodes=True
 n=result.node_tree.nodes; l=result.node_tree.links; bs=n.get('Principled BSDF')
 bs.inputs['Metallic'].default_value=m;bs.inputs['Roughness'].default_value=r
 tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=9.0;tex.inputs['Detail'].default_value=5
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.24;ramp.color_ramp.elements[0].color=(*a,1)
 ramp.color_ramp.elements[1].position=.76;ramp.color_ramp.elements[1].color=(*b,1)
 l.new(tex.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],bs.inputs['Base Color'])
 grit=n.new('ShaderNodeTexNoise');grit.inputs['Scale'].default_value=115
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.23;bump.inputs['Distance'].default_value=.027
 l.new(grit.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal'])
 return result
bronze=mat('cold oxidized cast bronze',(.022,.046,.044),(.225,.265,.171),.65,.52)
lip=mat('worn yellow bronze edges',(.126,.052,.011),(.623,.367,.113),.71,.35)
iron=mat('hand-forged iron darkened by damp',(.013,.022,.025),(.17,.191,.169),.69,.49)
grip=mat('warm hammered latch paddle',(.17,.064,.018),(.65,.37,.102),.61,.42)
seam=mat('jade corrosion in unpolished corners',(.018,.055,.044),(.101,.249,.171),.56,.56)
def finish(ob,m,b):
 ob.data.materials.append(m)
 if b:
  v=ob.modifiers.new('soft forged edges','BEVEL');v.width=b;v.segments=4
 for f in ob.data.polygons:f.use_smooth=True
 ob.modifiers.new('weighted normals','WEIGHTED_NORMAL');return ob
def box(p,dim,m,b=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p)
 ob=bpy.context.object;ob.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(ob,m,b)
def rod(x,y,z,d,r,m,count=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=count,radius=r,depth=d,location=(x,y,z));return finish(bpy.context.object,m,.015)
def profile(name,poly,z0,z1,m,b):
 n=len(poly); verts=[(x,y,z) for z in (z0,z1) for x,y in poly]
 faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
 return finish(ob,m,b)
mode=sys.argv[-2]
if mode=='bracket':
 # Two bolt ears and an open jaw emerging from a patinated mounting rail.
 poly=[(-.70,-.47),(-.48,-.62),(.57,-.62),(.70,-.45),(.69,.42),(.51,.60),(-.51,.6),(-.7,.43)]
 profile('cast wall bracket with clipped corners',poly,-.18,.013,iron,.055)
 profile('rounded upper casting',[(x*.95,y*.94) for x,y in poly],-.02,.13,bronze,.048)
 box((.075,.28,.156),(1.06,.13,.105),seam,.048)
 box((.19,-.31,.149),(.80,.14,.11),seam,.047)
 profile('right-facing receiver jaw',[(.27,-.43),(.59,-.43),(.72,-.27),(.72,-.09),(.59,-.06),(.49,-.23),(.27,-.23)],.10,.235,lip,.03)
 for x,y in [(-.52,-.36),(.50,.31),(-.51,.31),(.48,-.37)]:
  rod(x,y,.165,.093,.106,iron,24);rod(x,y,.226,.057,.078,lip,6)
  bar=box((x,y,.259),(.093,.021,.009),iron,.004);bar.rotation_euler.z=x+y
 rod(0,0,.174,.16,.255,iron);rod(0,0,.239,.108,.201,bronze)
 w,h,px,py,scale=138,128,69,64,1.58
else:
 # The wider hand end stays distinct from the hinge screw at all angles.
 profile('forged narrow throat and hinged iron pawl',[(-.26,-.16),(-.09,-.22),(.57,-.17),(.87,-.24),(1.02,-.15),(1.04,.10),(.88,.21),(.57,.17),(-.09,.20),(-.25,.16)],.10,.26,iron,.047)
 profile('hand-flattened thumb paddle',[(.47,-.115),(.69,-.22),(.91,-.22),(1.04,-.1),(1.04,.08),(.91,.20),(.71,.2),(.47,.12)],.24,.385,grip,.04)
 box((.75,.073,.39),(.32,.035,.031),lip,.013).rotation_euler.z=.062
 box((.84,-.008,.391),(.18,.029,.025),seam,.009).rotation_euler.z=-.06
 rod(0,0,.24,.13,.19,bronze);rod(0,0,.32,.045,.131,lip,12)
 box((0,0,.345),(.141,.028,.012),iron,.006).rotation_euler.z=-.38
 w,h,px,py,scale=174,79,40,40,1.53
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,col,amount,size):
 bpy.ops.object.light_add(type='AREA',location=p);ob=bpy.context.object
 ob.data.color=col;ob.data.energy=amount;ob.data.size=size;aim(ob,(0,0,0))
light((-3,3.2,5),(.7,.91,1),340,2.9);light((3,1.4,4.1),(1,.72,.37),210,1.9)
light((.2,-3.6,3.7),(.46,.64,.61),58,3)
cx=(.5-px/w)*scale;cy=(py/h-.5)*scale*h/w
bpy.ops.object.camera_add(location=(cx,cy,10));o=bpy.context.object;o.rotation_euler=(0,0,0)
o.data.type='ORTHO';o.data.ortho_scale=scale;s.camera=o
s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
from bpy_extras.object_utils import world_to_camera_view
p=world_to_camera_view(s,o,Vector((0,0,0)));assert abs(p.x*w-px)<.02 and abs((1-p.y)*h-py)<.02
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=32;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=2;s.world.color=(.147,.151,.144)
s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=.29
s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.filepath=str(Path(sys.argv[-1]).resolve());bpy.ops.render.render(write_still=True)
