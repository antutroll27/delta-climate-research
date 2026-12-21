from pathlib import Path
import bpy as b,json
root=Path(__file__).resolve().parents[1]
s=b.context.scene
frames=[]
for f in range(1,433):
 s.frame_set(f)
 frames.append(dict(frame=f-1,width_m=s.camera.data.ortho_scale,matrix_world=[list(r) for r in s.camera.matrix_world]))
(root/'unreal/camera-24fps.json').write_text(json.dumps(frames))
s.frame_set(1)
b.ops.export_scene.fbx(filepath=str(root/'unreal/HYD_Camera.fbx'),object_types={'CAMERA'},bake_anim=True,bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False,bake_anim_simplify_factor=0,axis_forward='-Y',axis_up='Z')
