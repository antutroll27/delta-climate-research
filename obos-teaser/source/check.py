import bpy as b
from pathlib import Path
root=Path(__file__).resolve().parents[1]
b.ops.wm.read_factory_settings(use_empty=True)
for filename in ['HYD_Lakefront','HYD_Camera']:
 b.ops.import_scene.fbx(anim_offset=0,filepath=str(root/f'unreal/{filename}.fbx'))
m=[o for o in b.context.scene.objects if o.type=='MESH']
cam=[o for o in b.context.scene.objects if o.type=='CAMERA']
print('ROUNDTRIP',len(m),sum(len(o.data.polygons) for o in m),len(cam),[(o.name,tuple(o.dimensions)) for o in m if 'Lake' in o.name])
for f in [1,144,145,289]:
 b.context.scene.frame_set(f)
 print('POSE',f,[(tuple(o.location),o.data.type) for o in cam])
import json
truth=json.loads((root/'unreal/camera-24fps.json').read_text())
for delta in [-1,0,1,2]:
 errors=[]
 for i,row in enumerate(truth):
    b.context.scene.frame_set(i+delta)
    errors.append(max(abs(row['matrix_world'][n][3]-cam[0].location[n]) for n in range(3)))
 print(delta,max(errors),sum(errors)/432)
