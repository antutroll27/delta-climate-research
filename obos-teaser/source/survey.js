import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import data from './data/buildings.json'
const $=id=>document.getElementById(id),host=$('viewport')
let mode=2,show=()=>{},reset=()=>{}
const buttons=document.querySelectorAll('nav button')
function select(n){
 mode=n;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('delta').textContent=['4.5','7.7','+3.2'][n];$('what').textContent=['Modelled height','Proposed height','Illustrative addition'][n]
 $('bars').innerHTML=Array.from({length:24},(_,i)=>'<b style="background:'+(i<14?'#83d8c1':n?'#ffb96e':'#475e5f')+'"></b>').join('')
 $('tag').textContent=['4.5 m','7.7 m','+3.2 m'][n];show()
}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
$('flag').onclick=()=>{let flag=$('flag').getAttribute('aria-pressed')!=='true';$('flag').setAttribute('aria-pressed',flag);$('flag').innerHTML=flag?'Flagged for review <span>✓</span>':'Flag for review <span>＋</span>';$('status').textContent=flag?'Local session · Click to undo':'Demo only · No report sent'}
$('reset').onclick=()=>reset()
let seed=835
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function boot(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.2,700),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio))
 host.append(renderer.domElement)
 const control=new OrbitControls(cam,renderer.domElement)
 control.enableDamping=true;control.enablePan=false;control.minDistance=36;control.maxDistance=158;control.minPolarAngle=.18;control.maxPolarAngle=1.37
 reset=()=>{cam.position.set(-38,53,65);control.target.set(0,4.5,0);control.update()}
 reset()
 const center=data.b[1427],ox=-1040.6,oy=-364.3
 let base=new T.Group(),change=new T.Group()
 scene.add(base,change)
 const clock={value:0},focus={value:1}
 const material=new T.ShaderMaterial({uniforms:{uTime:clock,uMode:focus},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 uniform float uTime;uniform float uMode;varying vec3 v;varying float alpha;
 void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 float beam=exp(-abs(position.x+position.z*.35-(mod(uTime*13.,104.)-52.))*.95);
 float gain=mix(1.,.56,uMode);
 v=color*gain+vec3(.36,.88,.82)*beam;
 if(color.r>color.g*1.2)v=color*1.65;
 alpha=1.-smoothstep(21.,75.,length(position.xz));
 gl_PointSize=clamp(210./-eye.z,1.1,5.);
 gl_Position=projectionMatrix*eye;}`,fragmentShader:`varying vec3 v;varying float alpha;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v,(1.-smoothstep(.15,.5,d))*alpha);
 #include <colorspace_fragment>
 }`})
 function layer(parent,buildings,extra){
 const points=[],colors=[],triangles=[],edges=[]
 function tri(a,b,c,col){
 triangles.push(...a,...b,...c)
 const A=new T.Vector3(...a),B=new T.Vector3(...b).sub(A),C=new T.Vector3(...c).sub(A)
 const area=B.clone().cross(C).length()*.5
 for(let i=0;i<area*(extra?40:10);i++){
 let x=rand(),y=rand();if(x+y>1){x=1-x;y=1-y}
 const p=A.clone().addScaledVector(B,x).addScaledVector(C,y)
 points.push(p.x,p.y+.035,p.z)
 const f=.23+rand()*.7
 colors.push(...col.map(v=>v*f))
 }
 }
 for(const [h,poly,low,special] of buildings){
 const top=poly.map(([x,z])=>[x,h,z])
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[])){
 tri(top[i],top[j],top[k],extra?[1,.21,.015]:special?[.45,.9,.79]:[.13,.35,.36])
 }
 top.forEach((a,i)=>{
 const b=top[(i+1)%top.length],c=[b[0],low,b[2]],d=[a[0],low,a[2]],col=extra?[1,.12,.01]:[.06,.18,.18]
 edges.push(...a,...b,...a,...d)
 tri(a,b,c,col);tri(a,c,d,col)
 })
 }
 if(!extra)for(let i=0;i<33000;i++){points.push(rand()*130-65,0,rand()*130-65);colors.push(.034,.11,.1)}
 function geometry(arr){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));return g}
 let g=geometry(points);g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 parent.add(new T.Mesh(geometry(triangles),new T.MeshBasicMaterial({color:extra?0x6e2b12:0x092023,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2})),new T.Points(g,material),new T.LineSegments(geometry(edges),new T.LineBasicMaterial({color:extra?0xffcf77:0x90e7dc,opacity:extra?.95:.28,transparent:true})))
 }
 const nearby=[]
 data.b.forEach(([h,...p],idx)=>{
 if(Math.hypot(p[0]-ox,p[1]-oy)>76)return
 let poly=[]
 for(let i=0;i<p.length;i+=2)poly.push([p[i]-ox,oy-p[i+1]])
 nearby.push([h,poly,0,idx===1427])
 })
 layer(base,nearby,false)
 layer(change,[[7.7,[[-6,-4],[6,-4],[6,4],[-6,4]],4.5,true]],true)
 show=()=>{focus.value=mode===2?1:0;change.visible=mode!==0}
 const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
 function resize(){const w=host.clientWidth,h=host.clientHeight;cam.aspect=w/h;cam.setViewOffset(w,h,w>900?w*.08:0,0,w,h);renderer.setSize(w,h)}
 new ResizeObserver(resize).observe(host);resize()
 function frame(t){
 control.update();clock.value=motion?t/1000:0
 renderer.render(scene,cam)
 let p=new T.Vector3(0,mode?7.7:4.5,0).project(cam)
 $('tag').style.left=(p.x+1)*host.clientWidth/2+'px';$('tag').style.top=(1-p.y)*host.clientHeight/2-48+'px'
 requestAnimationFrame(frame)
 }
 frame(0)
}
try{boot()}catch(e){console.warn(e);$('fallback').hidden=false;$('tag').hidden=true;$('hint').textContent='Static reference · 3D unavailable';$('reset').hidden=true}
select(2)
