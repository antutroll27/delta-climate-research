"""Blender 5.3. Run with factory startup. World metres east, north, up."""
import bpy as b,os,math,json,random
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from math import sin,cos,pi,hypot
root=Path(__file__).resolve().parents[1]
src=root/'source/data'
def read(name):return json.loads((src/(name+'.json')).read_text())
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.unit_settings.system='METRIC'
s.render.engine='CYCLES'
s.cycles.samples=int(os.getenv('SAMPLES','6'))
s.cycles.max_bounces=3
s.cycles.use_denoising=True
s.render.resolution_x=1920;s.render.resolution_y=1080
s.render.resolution_percentage=int(os.getenv('RES','100'))
s.render.fps=24;s.frame_end=432
s.render.image_settings.file_format='PNG'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Hyderabad dusk')
s.world.use_nodes=True
sky=s.world.node_tree.nodes.get('Background')
sky.inputs[0].default_value=(.18,.32,.52,1)
sky.inputs[1].default_value=.35
rng=random.Random(411)
mats={}
def mat(name,c,rough=.65,metal=.0,emit=0):
 m=b.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*c,1)
 shader=m.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Roughness',rough),('Metallic',metal),('Emission Color',(*c,1)),('Emission Strength',emit)]:shader.inputs[k].default_value=v
 mats[name]=m
 return m
mat('Earth',(.043,.062,.062))
mat('Rim',(.37,.44,.41))
mat('Lane',(.20,.245,.24))
mat('Asphalt',(.046,.072,.087))
mat('Brass',(.95,.42,.085),emit=3)
mat('Ice',(.54,.9,1),emit=3)
mat('Glass',(.044,.102,.125),.24,.38)
mat('Window',(.98,.55,.21),emit=2.6)
mat('PV',(.045,.15,.25),.18,.38)
for i,c in enumerate([(.19,.25,.26),(.3,.37,.38),(.42,.45,.42),(.50,.54,.52),(.24,.31,.35)]):mat('Stone'+str(i),c)
for i,c in enumerate([(.022,.084,.062),(.04,.13,.083),(.06,.16,.105)]):mat('Grove'+str(i),c)
water=mat('Lake',(.023,.103,.134),.27,.44)
nodes=water.node_tree.nodes;link=water.node_tree.links.new
noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=.33;noise.inputs['Detail'].default_value=4.5
coord=nodes.new('ShaderNodeTexCoord');mapping=nodes.new('ShaderNodeMapping')
mapping.inputs['Scale'].default_value=(.55,2.2,1)
drift=mapping.inputs['Location'];drift.keyframe_insert('default_value',frame=1);drift.default_value=(3,5,0);drift.keyframe_insert('default_value',frame=432)
link(coord.outputs['Object'],mapping.inputs[0]);link(mapping.outputs[0],noise.inputs[0])
bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.26;bump.inputs['Distance'].default_value=.36
link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],nodes.get('Principled BSDF').inputs['Normal'])
ramp=nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position=.34
ramp.color_ramp.elements[0].color=(.007,.024,.041,1)
ramp.color_ramp.elements[1].position=.68
ramp.color_ramp.elements[1].color=(.14,.37,.42,1)
link(noise.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
noise.inputs['Scale'].default_value=.14
water.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.14
batches={}
def face(m,vs):
 if len(vs)<3:return
 verts,faces=batches.setdefault(m,([],[]))
 faces.append(tuple(range(len(verts),len(verts)+len(vs))));verts.extend(vs)
def points(p):
 a=list(zip(p[::2],p[1::2]))
 if a[0]==a[-1]:a.pop()
 return a
def top(m,a,z):
 if sum(x*v-y*u for (x,y),(u,v) in zip(a,a[1:]+a[:1]))<0:a=a[::-1]
 face(m,[(x,y,z) for x,y in a])
def strip(m,x,y,u,v,w,z):
 l=hypot(u-x,v-y)
 if l<.01:return
 dx=(y-v)*w/l/2;dy=(u-x)*w/l/2
 face(m,[(x-dx,y-dy,z),(u-dx,v-dy,z),(u+dx,v+dy,z),(x+dx,y+dy,z)])
def rect(m,x,y,w,h,z):strip(m,x-w/2,y,x+w/2,y,h,z)
rect('Earth',0,0,3200,3200,0)
for a in read('water')['polys']:top('Lake',points(a['p']),.24)
roads=read('roads')['ways']
for way in roads:
 a=points(way['p']);large=way['w']==2
 for (x,y),(u,v) in zip(a,a[1:]):
  width=8 if large else 4
  strip('Lane',x,y,u,v,width+1.1,.27)
  strip('Asphalt',x,y,u,v,width,.3)
  if not large:continue
  length=hypot(u-x,v-y)
  for k in range(0,int(length)-2,7):
   dx=(u-x)/length;dy=(v-y)/length
   j=x+dx*k;q=y+dy*k
   strip('Rim',j,q,j+dx*2.8,q+dy*2.8,.17,.34)
   if k%28==0:rect('Brass',j+dy*3.6,q-dx*3.6,1.05,1.05,.6)
   if rng.random()<.32:
    j-=dy*1.6;q+=dx*1.6
    strip('Stone3',j,q,j+dx*4,q+dy*4,1.8,.83)
    strip('Ice',j+dx*3.6,q+dy*3.6,j+dx*4.15,q+dy*4.15,1.65,.91)
data=read('buildings');pv=read('pv')
roof=[]
for idx,(h,*p) in enumerate(data['b']):
 a=points(p)
 if len(a)<3:continue
 if sum(x*v-y*u for (x,y),(u,v) in zip(a,a[1:]+a[:1]))<0:a.reverse()
 x0=sum(x for x,y in a)/len(a);y0=sum(y for x,y in a)/len(a)
 detail=-1400<x0<-550 and -1250<y0<360
 stone='Stone'+str(rng.randrange(5))
 top(stone,a,h)
 for (x,y),(u,v) in zip(a,a[1:]+a[:1]):
  l=hypot(u-x,v-y)
  face(stone,[(x,y,0),(u,v,0),(u,v,h),(x,y,h)])
  if not detail or l<2:continue
  strip('Rim',x,y,u,v,.24,h+.09)
  dx=(u-x)/l;dy=(v-y)/l
  for z in range(2,int(h)-1,4):
   for j in range(1,int(l)-2,3):
    m='Window' if rng.random()<.145 else 'Glass'
    r=x+j*dx+.04*dy;t=y+j*dy-.04*dx
    face(m,[(r,t,z),(r+dx*2,t+dy*2,z),(r+dx*2,t+dy*2,z+1.6),(r,t,z+1.6)])
 if detail and pv['kwp'][idx]>3:
  roof.append((x0,y0,h,idx))
  rect('PV',x0,y0,3.8,2.3,h+.22)
  strip('Rim',x0,y0-1.15,x0,y0+1.15,.09,h+.24)
for x,y,hh,rr,*_ in read('trees')['trees']:
 if x>-470 or y>450:continue
 h=hh/10;r=rr/10
 m='Grove'+str(rng.randrange(3))
 a=[(x+r*cos(i*pi/3),y+r*sin(i*pi/3),h*.62) for i in range(6)]
 for A,B in zip(a,a[1:]+a[:1]):
  face(m,[A,B,(x+.18*r,y,h)]);face(m,[B,A,(x,y,0)])
for m,(verts,faces) in batches.items():
 mesh=b.data.meshes.new(m);mesh.from_pydata(verts,[],faces);mesh.update()
 obj=b.data.objects.new('HYD_'+m,mesh);s.collection.objects.link(obj);obj.data.materials.append(mats[m])
sun=b.data.lights.new('Sun','SUN');sun.angle=.12
sol=b.data.objects.new('Key',sun);s.collection.objects.link(sol)
cam=b.data.cameras.new('Survey');cam.type='ORTHO';cam.clip_end=6000
eye=b.data.objects.new('Survey',cam);s.collection.objects.link(eye);s.camera=eye
# Each shot starts at its surveyed camera pose.
shots=[('mobility',-946,-445,734,.36,.77,2.05,.69),('monsoon',-1010,-542,650,-.18,1.0,1.25,.72),('solar',-1101,-398,470,.58,.78,5.2,1.45)]
meta=[]
for i,(name,x,y,width,az,tilt,power,ambient) in enumerate(shots):
 f=1+i*144;s.timeline_markers.new(name,frame=f)
 sun.energy=power;sun.color=[(1,.67,.39),(.64,.84,1),(1,.72,.4)][i]
 sol.rotation_euler=(1.18,.15,2.3)
 sky.inputs[1].default_value=ambient
 for ob,prop in [(sun,'energy'),(sun,'color'),(sky.inputs[1],'default_value')]:
  ob.keyframe_insert(prop,frame=f);ob.keyframe_insert(prop,frame=f+143)
 for j in (0,143):
  a=az+j*.00055
  eye.location=(x-1300*sin(a)*cos(tilt),y-1300*cos(a)*cos(tilt),1300*sin(tilt))
  eye.rotation_euler=(Vector((x,y,0))-eye.location).to_track_quat('-Z','Y').to_euler()
  cam.ortho_scale=width*(1-j*.00055)
  for ob,prop in [(eye,'location'),(eye,'rotation_euler'),(cam,'ortho_scale')]:ob.keyframe_insert(prop,frame=f+j)
 s.frame_set(f);b.context.view_layer.update()
 def proj(x,y,z=0):
  v=world_to_camera_view(s,eye,Vector((x,y,z)))
  return [round(v.x*1920,2),round((1-v.y)*1080,2)]
 routes=[]
 for w in roads:
  if w['w']==2:
   path=[proj(*p,.55) for p in points(w['p'])]
   if any(-80<u<2000 and -80<v<1160 for u,v in path):routes.append(path)
 roofs=[[ *proj(X,Y,Z+.5),round(pv['kwp'][idx],1),pv['kwh'][idx],idx] for X,Y,Z,idx in roof if abs(X-x)<width and abs(Y-y)<width]
 meta.append(dict(name=name,paths=routes,roofs=roofs,site=proj(-993,-517,12),radius=150/width*1920,tilt=sin(tilt)))
(root/'assets/views.js').write_text('window.views='+json.dumps(meta,separators=(',',':')))
s.frame_set(1)
s.render.filepath='//preview/'
s.render.use_file_extension=True
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(root/'scene/Hussain-Sagar.blend'),compress=True)
b.ops.export_scene.fbx(filepath=str(root/'unreal/HYD_Lakefront.fbx'),object_types={'MESH'},bake_anim=False,use_mesh_modifiers=True,axis_forward='-Y',axis_up='Z',use_triangles=True)
b.ops.export_scene.fbx(filepath=str(root/'unreal/HYD_Camera.fbx'),object_types={'CAMERA'},bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False,bake_anim_simplify_factor=0,axis_forward='-Y',axis_up='Z')
for i,(name,*_) in enumerate(shots):
 s.frame_set(1+144*i)
 s.render.filepath=str(root/('assets/'+name+'.png'))
 b.ops.render.render(write_still=True)
