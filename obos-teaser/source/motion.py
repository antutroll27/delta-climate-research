"""Run on the freshly built Hussain-Sagar.blend. Keep a separate editable cut."""
import bpy as b,json,math
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
root=Path(__file__).resolve().parents[1]
s=b.context.scene
b.context.preferences.filepaths.save_version=0
s.render.filepath='//frames/'
s.frame_set(1)
eye=s.camera
geo=lambda name:json.loads((root/'source/data'/f'{name}.json').read_text())
def collection(name):
 c=b.data.collections.new(name);s.collection.children.link(c);return c
flow=collection('01  Mobility  |  illustrative')
wet=collection('02  Monsoon  |  150 m study radius')
pv=collection('03  Solar  |  selected roofs')
def glow(name,color,strength):
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes.get('Principled BSDF')
 m.diffuse_color=(*color,1)
 n.inputs['Base Color'].default_value=(*color,1)
 n.inputs['Emission Color'].default_value=(*color,1)
 n.inputs['Emission Strength'].default_value=strength
 return m
mint=glow('Flow | mint',(.09,1,.63),3)
ice=glow('Flow | ice',(.55,.83,1),3)
rain=glow('Water | blue',(.08,.56,1),4)
gold=glow('Roof | gold',(1,.59,.08),4)
def path(c,name,pts,r,m,cyclic=False):
 data=b.data.curves.new(name,'CURVE');data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=2
 a=data.splines.new('POLY');a.points.add(len(pts)-1)
 for p,v in zip(a.points,pts):p.co=(*v,1)
 a.use_cyclic_u=cyclic
 o=b.data.objects.new(name,data);c.objects.link(o);data.materials.append(m)
 return o
def key(o,field,value,f):
 setattr(o,field,value);o.keyframe_insert(data_path=field,frame=f)
def gate(o,a,d):
 for f in sorted(set([1,max(1,a-1),a,d,min(d+1,432),432])):
  key(o,'hide_render',not a<=f<=d,f)
  key(o,'hide_viewport',not a<=f<=d,f)
def ring(c,name,center,r,t,m,a,d):
 obj=path(c,name,[(r*math.cos(i*math.pi/64),r*math.sin(i*math.pi/64),0) for i in range(128)],t,m,True)
 obj.location=center;gate(obj,a,d);return obj
routes=[]
for w in geo('roads')['ways']:
 if w['w']!=2:continue
 coords=[(x,y,1.3) for x,y in zip(w['p'][::2],w['p'][1::2])]
 screen=[world_to_camera_view(s,eye,Vector(p)) for p in coords]
 if not any(-.05<v.x<1.05 and -.05<v.y<1.05 for v in screen):continue
 routes.append(coords)
for i in [5,6,8,9,11,12]:
 pts=routes[i];m=mint if i in [6,9,12] else ice
 track=path(flow,'Corridor %02d'%i,pts,.32,m);gate(track,1,144)
 length=sum((Vector(q)-Vector(p)).length for p,q in zip(pts,pts[1:]))
 for j in range(int(length/52)+1):
  dot=path(flow,'Tracer %02d.%02d'%(i,j),pts,1.1,m);gate(dot,1,144)
  for f in range(1,145,3):
   progress=(52*j-48+f*1.4)/length
   key(dot.data,'bevel_factor_start',min(1,max(0,progress)),f)
   key(dot.data,'bevel_factor_end',min(1,max(0,progress+10/length)),f)
site=(-993,-517,12)
ring(wet,'Search radius',site,150,.54,rain,145,288)
for i in range(4):
 obj=ring(wet,'Scan %s'%i,site,150,.44,rain,145,288)
 for f in range(145,289,2):
  k=((f-145+i*18)%72)/72
  key(obj,'scale',(k,k,1),f)
  key(obj.data,'bevel_depth',.62*(1-k),f)
for j in range(64):
 angle=j*math.pi/32
 def rad(r):return (site[0]+r*math.cos(angle),site[1]+r*math.sin(angle),12.1)
 gate(path(wet,'Radius tick',[rad(150),rad(145 if j%8 else 140)],.27,rain),145,288)
buildings=geo('buildings')['b']
roofs={}
for idx,a,d in [(1427,289,360),(1653,361,432)]:
 h,*p=buildings[idx]
 outline=[(x,y,h+.6) for x,y in zip(p[::2],p[1::2])]
 gate(path(pv,'Roof %d'%idx,outline,.46,gold,True),a,d)
 xyz=tuple(sum(c)/len(outline) for c in zip(*outline))
 roofs[idx]=outline
 o=ring(pv,'PV selection %d'%idx,xyz,12,.23,gold,a,d)
 for f in range(a,d+1,2):
  k=.55+((f-a)%36)/36
  key(o,'scale',(k,k,1),f)
  key(o.data,'bevel_depth',.46*(1.55-k),f)
# Camera and effect anchors in the local metre frame, for re-authoring in Sequencer.
poses=[]
for f in [1,144,145,288,289,432]:
 s.frame_set(f);poses.append(dict(frame=f-1,matrix_world=[list(r) for r in eye.matrix_world],width_m=eye.data.ortho_scale))
(root/'unreal/anchors.json').write_text(json.dumps(dict(axes='east north up, metres',origin_lat_lon=[17.425,78.4745],routes=[routes[i] for i in [5,6,8,9,11,12]],site=site,roofs=roofs,cameras=poses),indent=2))
s.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=str(root/'scene/OBOS-Motion.blend'),compress=True)
for i,f in enumerate([72,216,372]):
 s.frame_set(f);s.render.resolution_percentage=50;s.cycles.samples=4
 s.render.filepath=str(root/'scene'/('check-%s.png'%i))
 b.ops.render.render(write_still=True)
