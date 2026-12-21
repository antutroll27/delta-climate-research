const $=id=>document.getElementById(id),el=q=>document.querySelector(q)
const stage=$('stage'),map=$('map'),nav=el('nav'),slider=el('footer input')
const icons={
 Mobility:'<path d="m4 10 2-5h12l2 5"/><rect x="3" y="10" width="18" height="8" rx="3" fill="currentColor" fill-opacity=".18"/><path d="M6 14h2m8 0h2M6 18v2m12-2v2"/>',
 Monsoon:'<path fill="currentColor" fill-opacity=".18" d="M6 15a5 5 0 0 1 .4-10 7 7 0 0 1 12.2 2.6A4 4 0 0 1 19 15"/><path d="m9 13-2 5m7-5-3 8m7-4-1 3"/>',
 Solar:'<circle cx="12" cy="12" r="5" fill="currentColor" fill-opacity=".25"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
 Play:'<path fill="currentColor" d="m8 5 11 7-11 7Z"/>',Pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',Clean:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>'
}
const icon=(key,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+icons[key]+'</svg>'
const names=['Mobility','Monsoon','Solar']
const colors=['#77f1cb','#86defc','#ffd16a']
const titles=['Necklace Road','MS Maqtha','Hussain Sagar']
const subtitles=['Hussain Sagar  ·  Illustrated traffic flow','Somajiguda  ·  Waterlogging inventory','Lakefront  ·  Rooftop solar potential']
const refs=['OBOS Mobility, Sprint B4. A moving-camera Hyderabad recording processed with Metal and Core ML. The replay has no verified crossing totals. The illustrated route shows no vehicle locations from the recording.','OBOS monsoon inventory, 17 Dec 2026. GHMC site 105. The estimate uses mapped roof area × rain depth. It omits losses, drainage capacity and terrain.','OBOS solar screening model, NASA POWER and mapped building geometry. Capacity and annual yield are estimates for the study area. Site visits are needed to check roof suitability.']
const p=new URLSearchParams(location.search),film=p.has('film'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
if(film)stage.classList.add('film')
if(p.has('alpha'))document.documentElement.classList.add('alpha')
if(p.has('hud'))stage.classList.add('flat')
let current=-1,at=0,playing=false,previous=0,idle=true,flow=0,rain=50,roof=0
const roofs=views[2].roofs.filter(([x,y])=>x>420&&x<1310&&y>250&&y<780).sort((a,b)=>b[2]-a[2]).slice(0,3)
function row(a,b){return '<div class="row">'+a+'<b>'+b+'</b></div>'}
function value(a,b){return '<div><span class="value">'+a+'</span><span class="unit">'+b+'</span></div>'}
function segment(list,active,cb){
 $('actions').innerHTML='<div class="segment">'+list.map((a,i)=>'<button aria-pressed="'+(active===i)+'">'+a+'</button>').join('')+'</div>'
 $('actions').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{cb(i);update();draw(at);$('actions').querySelectorAll('button')[i].focus({preventScroll:true})})
}
function update(){
 const n=current
 $('category').textContent=['Hyderabad replay','Rainfall scenario','Solar screening'][n]
 $('symbol').innerHTML=icon(names[n],29)
 if(n===0){
 const count=[12,4,8][flow],known=[3,2,1][flow]
 $('details').innerHTML='<h2>Motorcycle crossings</h2>'+value(count,'crossings')+'<div class="chart">'+Array.from({length:count},(_,i)=>'<b class="'+(i<known?'':'dim')+'"></b>').join('')+'</div>'+row('Rider count estimated',known)+row('Occupancy unknown',count-known)
 segment(['Both','Direction A','Direction B'],flow,i=>flow=i)
 $('note').textContent='Pilot counts from a separate Hyderabad clip. Road motion is illustrative.'
 } else if(n===1){
 $('details').innerHTML='<h2>Rain on roofs</h2>'+value((11366.1*rain/1000).toFixed(1),'m³')+'<div class="pair"><span>Rainfall</span><strong>'+rain+' mm</strong></div><div class="chart">'+Array.from({length:40},(_,i)=>'<b class="'+(i<rain/5?'':'dim')+'"></b>').join('')+'</div>'+row('Search radius','150 m')+row('Mapped buildings','158')
 segment(['25 mm','50 mm','100 mm','192 mm'],[25,50,100,192].indexOf(rain),i=>rain=[25,50,100,192][i])
 $('note').textContent='Rain volume over 11,366 m² of mapped roofs. The ring marks the study area, not flood extent.'
 } else {
 const r=roofs[roof]
 $('details').innerHTML='<h2>Roof '+(roof+1).toString().padStart(2,'0')+' potential</h2>'+value(r[2],'kWp')+'<div class="pair"><span>Annual generation</span><strong>'+r[3].toLocaleString('en-IN')+' kWh</strong></div><div class="chart">'+Array.from({length:30},(_,i)=>'<b class="'+(i<30*r[2]/roofs[0][2]?'':'dim')+'"></b>').join('')+'</div>'+row('Study area capacity','13.42 MWp')+row('Annual generation','17.87 GWh')
 segment(['Roof 01','Roof 02','Roof 03'],roof,i=>roof=i)
 $('note').textContent='Modelled yield for a proposed installation. Roof values are screening estimates.'
 }
 $('source').textContent=refs[n]
}
const pin=(x,y,label,color,dx=98,dy=-108)=>'<g transform="translate('+x+' '+y+')"><circle r="33" fill="none" stroke="'+color+'" stroke-width="2" opacity=".8"/><circle class="pulse" r="44" stroke="'+color+'" fill="none"/><circle r="8" fill="'+color+'"/><path d="M0 0l'+dx+' '+dy+'h37" stroke="'+color+'" stroke-width="1.7" fill="none"/><g transform="translate('+(dx+37)+' '+dy+')"><rect x="0" y="-23" rx="23" width="'+(label.length*12+57)+'" height="46" fill="#081e20"/><circle cx="22" r="5" fill="'+color+'"/><text x="38" y="7" font-family="Geist,monospace" font-size="19" fill="#eef6f3">'+label+'</text></g></g>'
function draw(t){
 const v=views[current],c=colors[current],loop=t%6
 let out=''
 if(current===0){
  v.paths.forEach((path,i)=>{
    if(i<5||i===7||i===10)return
    const a=[6,9,12].includes(i)
    if((flow===1&&!a)||(flow===2&&a))return
    const hue=a?c:'#e0f3ff'
    const d='M'+path.map(a=>a.join(',')).join('L')
    out+='<g fill="none" stroke="'+hue+'" stroke-linejoin="round"><path d="'+d+'" opacity=".14" stroke-width="16"/><path d="'+d+'" opacity=".64" stroke-width="2"/><path d="'+d+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="24 106" stroke-dashoffset="'+(-t*130)+'"/></g>'
  })
  out+=pin(827,498,'FLOW  /  01',c,120,-110)+'<text x="1340" y="262" text-anchor="middle" font-size="15" font-family="Geist" letter-spacing="5" fill="#c1dedf">HUSSAIN SAGAR</text>'
 }else if(current===1){
  const [x,y]=v.site,r=v.radius
  out+='<g transform="translate('+x+' '+y+') scale(1 '+v.tilt+')" stroke="'+c+'" fill="none"><circle r="'+r+'" stroke-width="2" stroke-dasharray="6 6" fill="#55cce0" fill-opacity=".085"/>'
  for(let j=0;j<3;j++){let f=(t*.32+j/3)%1;out+='<circle r="'+(f*r)+'" opacity="'+(1-f)+'" stroke-width="2"/>'}
  for(let j=0;j<96;j++)out+='<path transform="rotate('+(j*3.75)+')" d="M0 '+r+'v-'+(j%8?7:21)+'"/>'
  out+='</g>'+pin(x,y,'150 M',c,75,-120)
  for(let j=0;j<rain*2;j++){
   const a=j*2.398,R=r*Math.sqrt((j*.32519)%1),q=(t*1.2+j*.129)%1
   out+='<path d="M'+(x+R*Math.sin(a))+' '+(y+R*v.tilt*Math.cos(a)-140*(1-q))+'l-4 18" stroke="'+c+'" stroke-width="2" opacity="'+(.7*Math.sin(Math.PI*q))+'"/>'
  }
 }else{
 for(const [x,y,k] of v.roofs)if(x>0&&x<1920&&y>0&&y<1080&&!(x<900&&y>675))out+='<path transform="translate('+x+' '+y+') scale(1 .68) rotate(32)" d="M-12 -9h24v18h-24Z M0 -9v18M-12 0h24" fill="'+c+'" fill-opacity=".48" stroke="'+c+'" stroke-width="2"/>'
 let [x,y]=roofs[roof];out+=pin(x,y,'PV  /  0'+(roof+1),c,80,-105)
 }
 map.innerHTML=out
 const pulse=map.querySelector('.pulse');pulse.setAttribute('r',35+55*((t*.65)%1));pulse.setAttribute('opacity',1-((t*.65)%1))
}
function setTime(t){
 at=Math.min(17.99,Math.max(0,t));let i=Math.floor(at/6)
 if(current!==i){
  current=i;stage.style.setProperty('--accent',colors[i])
  document.querySelectorAll('#city img').forEach((img,k)=>img.hidden=k!==i)
  nav.querySelectorAll('button').forEach((btn,k)=>btn.setAttribute('aria-pressed',i===k))
  $('caption').textContent='0'+(i+1)+' / 03   ·   '+names[i]
  el('h1').textContent=titles[i];$('sub').textContent=subtitles[i]
  $('source').hidden=true;$('method').setAttribute('aria-expanded','false');update()
 }
 slider.value=at;slider.style.setProperty('--pct',at/18*100+'%')
 $('time').textContent='00:'+String(Math.floor(at)).padStart(2,'0')+' / 00:18'
 draw(at)
}
window.frame=t=>{if(film){$('city').style.scale='1';$('city').style.transform='translate(-50%,-50%) scale('+(1.005+.07*(t%6)/6)+')';rain=t<8?25:t<10?50:100;roof=t>=15?1:0;flow=0}
 setTime(t);if(film){update();let f=t%6;let enter=Math.min(1,f/.55),fade=Math.min(1,(6-f)/.28);for(let e of [el('aside'),$('title')]){e.style.opacity=enter*fade;e.style.translate=(e.id==='title'?-24:24)*(1-enter)**3+'px 0'}}
}
function play(state){idle=false;playing=state;$('play').innerHTML=icon(state?'Pause':'Play');$('play').setAttribute('aria-label',state?'Pause tour':'Play tour');previous=performance.now()}
let stillTime=0;function tick(now){
 if(playing){let t=at+(now-previous)/1000;window.frame(t);if(t>=18)play(false)}
 else if(motion&&!film&&!document.hidden&&now-previous>50&&idle){stillTime+=Math.min(.1,(now-previous)/1000);draw(stillTime);previous=now}
 if(!film)requestAnimationFrame(tick)
}
names.forEach((n,i)=>{let btn=document.createElement('button');btn.innerHTML=icon(n)+n;btn.onclick=()=>{play(false);idle=true;setTime(i*6)};nav.append(btn)})
$('method').onclick=()=>{let e=$('source');e.hidden=!e.hidden;$('method').setAttribute('aria-expanded',!e.hidden);if(!e.hidden)el('aside').scrollTop=el('aside').scrollHeight}
$('play').onclick=()=>{if(at>=17.98)setTime(0);play(!playing)}
slider.oninput=()=>{play(false);setTime(+slider.value)}
$('clean').innerHTML=icon('Clean')
function clean(on){stage.classList.toggle('clean',on);$('back').hidden=!on}
$('clean').onclick=()=>clean(true);$('back').onclick=()=>clean(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')clean(false);if(/^[123]$/.test(e.key)){play(false);idle=true;setTime(6*(+e.key-1))}})
play(false);idle=true;setTime(0);if(!film)requestAnimationFrame(tick)
