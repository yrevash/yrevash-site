import {templates,umbrella} from './props.js'
import {Run} from './run.js'
import {draw,resizeHUD} from './ui.js'
import * as audio from './sound.js'
import {T,PI,group,clamp,mix,shadow} from './kit.js'
import {actor} from './actors.js'
import {world,lane} from './city.js'
const canvas=document.querySelector('#game'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.12,145)
const sun=new T.DirectionalLight(0xffebc3,2.22)
sun.position.set(-11,17,8);sun.target.position.set(0,0,-6)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-18,top:18,near:.15,far:55})
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00032;sun.shadow.normalBias=.031
scene.add(sun,sun.target,new T.HemisphereLight(0xfff6fc,0xffdbec,1.78))
const city=world(scene),student=actor(scene),checker=actor(scene,true)
const shadows=[shadow(scene,1.82,1.52),shadow(scene,1.82,1.52)]
const models=templates(),trains=[models.train0,models.train1,models.train2]
let aspect
function resize(){
 resizeHUD();aspect=innerWidth/innerHeight;cam.aspect=aspect
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(2200000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const intro=group(scene)
const prizes=[]
for(const s of [-1,1])for(let i=0;i<3;i++){
 const m=models.coin.clone()
 m.position.set(s*(2.953-i*.254),.69,2.82-i*1.371)
 m.scale.setScalar(.652);intro.add(m);prizes.push(m)
}
for(let i=0;i<2;i++){
 const m=trains[i].clone();m.position.set((i?1:-1)*lane,0,i?-5:-2.6);intro.add(m)
}
function menu(t){
 city(0)
 prizes.forEach((m,i)=>{
  m.visible=aspect>1.35
  m.rotation.set(.11,.739*Math.sin(t*2.68+i),.202*Math.cos(t*2+i))
  m.position.y=.61+Math.sin(t*3+i)*.094
 })
 const small=aspect<.79
 const d=small?.799:1
 student.root.position.set(.66*d,0,1);checker.root.position.set(-1.15*d,0,-.16)
 student.root.rotation.y=-.23;checker.root.rotation.y=.28
 student.pose(t,t*4,'title');checker.pose(t,t*4+1.2,'title')
 cam.position.set(0,1.97,7.46*Math.max(1,.436/aspect));cam.fov=small?59:52;cam.updateProjectionMatrix()
 cam.lookAt(0,1.829,0)
}
const canopy=umbrella();scene.add(canopy);canopy.visible=false
const course=group(scene),active=new Map(),pool={}
const coinModel=models.coin.children[0]
const coinBatch=new T.InstancedMesh(coinModel.geometry,coinModel.material,128)
coinBatch.count=0;coinBatch.frustumCulled=false;course.add(coinBatch)
function showItems(){
 const seen=new Set()
 let count=0
 for(const o of a.items){
  if(o.z<-96||o.kind==='gate'&&o.z>1.09)continue
  const key=o.kind==='train'?'train'+o.variant:o.kind
  if(key==='coin'){
   const pull=o.fly||0
   dummy.position.set(mix(o.x,a.x,pull)*lane,mix(o.y+.105*Math.sin(o.d+t*5),a.y+1,pull),o.z*(1-pull))
   dummy.scale.setScalar(1)
   dummy.rotation.set(0,1.02*Math.sin(o.d*.286+t*4),0)
   dummy.updateMatrix()
   coinBatch.setMatrixAt(count++,dummy.matrix)
   continue
  }
  const m=active.get(o)||pool[key]?.pop()||models[key].clone()
  if(!active.has(o)){active.set(o,m);course.add(m);m.name=key}
  seen.add(o)
  m.position.set(o.x*lane,o.y,o.z)
  if(['umbrella','chai','magnet'].includes(key)){
   m.rotation.y=.47*Math.sin(t*4);m.position.y+=.21*Math.sin(t*4)
  }
 }
 coinBatch.count=count;coinBatch.instanceMatrix.needsUpdate=true
 for(const [o,m] of active)if(!seen.has(o)){
  (pool[m.name]??=[]).push(m);course.remove(m);active.delete(o)
 }
}
const particles=new T.InstancedMesh(new T.OctahedronGeometry(.093),new T.MeshBasicMaterial(),90)
particles.count=0;particles.frustumCulled=false;scene.add(particles)
const bits=[],dummy=new T.Object3D()
function burst(o,col,n){
 for(let i=0;i<n;i++)bits.push({x:a.x*lane,y:a.y+1,z:-.48,vx:Math.random()*9-4.5,vy:Math.random()*8-2,vz:Math.random()*6-2,col:i%3?col:0xfff7c0,life:.421})
}
function sparks(dt){
 for(let i=bits.length-1;i>=0;i--){
  const b=bits[i];b.life-=dt
  if(b.life<=0){bits.splice(i,1);continue}
  b.x+=dt*b.vx;b.y+=dt*b.vy;b.z+=b.vz*dt;b.vy-=dt*12
 }
 particles.count=Math.min(90,bits.length)
 for(let i=0;i<particles.count;i++){
  const b=bits[i]
  dummy.position.set(b.x,b.y,b.z);dummy.scale.setScalar(b.life*2.73);dummy.rotation.set(i,t*6,i*12);dummy.updateMatrix()
  particles.setMatrixAt(i,dummy.matrix);particles.setColorAt(i,new T.Color(b.col))
 }
 if(particles.count){particles.instanceMatrix.needsUpdate=true;particles.instanceColor.needsUpdate=true}
}
let best=0
try{best=Number(localStorage.getItem('wtBest'))||0}catch{}
let lastFoot=0,t=0,mode='title',a,quote,elapsed=0,record=false,camX=0,camY=0,patilX=0,patilZ=1.5
const lines=['Running is free. Travel isn’t.','Nice cardio. Ticket, please.','Your legs have a pass?','Even the coins had tickets!','I also skipped leg day.','Platform 1. Student 0.','Your attendance is 100% here.','Next stop, principal’s office!','Beta, use the footbridge.','Full marks in PT. Zero in fare.']
function start(){
 audio.unlock()
 if(mode==='pause'){mode='run';audio.music(true);return}
 if(mode!=='title'&&mode!=='end')return
 a=new Run(audio.fx,burst);mode='run';elapsed=camX=camY=0;patilX=-.9;patilZ=1.49
 bits.length=0;intro.visible=false;course.visible=true;record=false
 audio.music(true);audio.fx('whistle');audio.fx('oye')
}
function pause(){
 if(mode==='run'){mode='pause';audio.music(false)}
 else if(mode==='pause')start()
}
function caught(){
 record=a.score>best;best=Math.max(a.score,best)
 try{localStorage.setItem('wtBest',best)}catch{}
 mode='caught';elapsed=0;audio.music(false);audio.fx('catch')
 const options=lines.filter(line=>line!==quote)
 if(a.power==='magnet')options.push('Coins? Yes. Ticket? No.')
 if(a.coins>49)options.push('Rich enough for a ticket!')
 quote=options[Math.floor(Math.random()*options.length)]
}
function chase(dt){
 city(a.dist);showItems();sparks(dt)
 const air=clamp((a.y-a.floor)*.84),float=a.power==='umbrella',roll=a.roll>0?clamp(Math.min(.647-a.roll,a.roll)*9):0
 student.root.position.set(a.x*lane,a.y+.082,0);student.root.rotation.set(0,PI-a.lean*.19,0)
 student.root.scale.setScalar(1)
 student.pose(t,a.step,float?'float':'run',air,a.lean,roll)

 canopy.visible=float
 if(a.shake>0){student.root.rotation.z=.23*Math.sin(a.shake*24);student.root.rotation.x=-a.shake*.8}
 if(float){
  canopy.position.set(a.x*lane+.449,a.y+3.116,-.33);canopy.rotation.z=a.lean*.19
  student.root.children[0].rotation.x=.04
 }
 const threat=a.threat>0||a.time<2.44
 const foot=Math.floor(a.step/PI)
 if(threat&&foot!==lastFoot)audio.fx('boots',foot)
 lastFoot=foot
 patilZ=mix(patilZ,threat?1.62:7.8,1-Math.exp(-dt*(threat?6:1.31)))
 patilX=mix(patilX,a.x*lane+(a.x<-.33?1:-1)*1.018,1-Math.exp(-dt*7))
 checker.root.visible=patilZ<5.8
 checker.root.position.set(patilX,Math.max(0,a.floor-.232),patilZ);checker.root.rotation.y=PI
 checker.pose(t,a.step-.769)
 shadows[0].position.set(a.x*lane,a.floor+.121,0)
 shadows[0].visible=!float;shadows[1].visible=checker.root.visible
 shadows[1].position.set(patilX,a.floor+.12,patilZ)
 camX=mix(camX,a.x*lane,1-Math.exp(-dt*9))
 camY=mix(camY,Math.max(a.floor,a.y*.73),1-Math.exp(-dt*6))
 if(a.power==='chai'&&Math.random()<.81)burst({x:a.x},0xff7212,2)
 const narrow=clamp((1.05-aspect)/.62)
 cam.fov=56+17*narrow+(a.power==='chai'?5:0)
 const shake=a.shake*Math.sin(t*121)*.468
 // Track the immediate swipe as well as the eased camera on narrow screens.
 const follow=mix(camX,a.x*lane,narrow*.72)
 cam.position.set(follow*.64+shake,4.21+camY*.88+shake,7.51+narrow*1.09+Math.max(0,.445-aspect)*9)
 cam.lookAt(follow*(.212+.306*narrow),1.16+camY*.984,-4.9+narrow*1.7)
 cam.updateProjectionMatrix()
}
function ending(){
 // Freeze the railway chase and cut to the inspector's souvenir portrait.
 course.visible=canopy.visible=false;intro.visible=true;for(const m of prizes)m.visible=false;particles.count=0;city(0)
 const portrait=aspect<.76
 const z=portrait?6.47*Math.max(1,.435/aspect):5.49
 checker.root.visible=student.root.visible=true
 checker.root.position.set(portrait?-.636:-.801,0,.31)
 student.root.position.set(portrait?.666:.864,0,0)
 student.root.rotation.set(0,-.35,0);checker.root.rotation.set(0,.341,0)
 checker.pose(t,.27,'end');student.pose(t,.27,'end')
 for(const [i,obj] of [student,checker].entries()){
  shadows[i].visible=true;shadows[i].position.set(obj.root.position.x,.124,obj.root.position.z)
 }
 cam.position.set(0,1.91,z);cam.fov=portrait?52:46
 cam.lookAt(0,1.417,0);cam.updateProjectionMatrix()
}
function save(){
 renderer.render(scene,cam)
 draw({mode,a,best,record,t,elapsed:1,quote,muted:audio.muted,postcard:true})
 const out=document.createElement('canvas'),hud=document.getElementById('hud')
 out.width=hud.width;out.height=hud.height;const ctx=out.getContext('2d')
 ctx.drawImage(canvas,0,0,out.width,out.height);ctx.drawImage(hud,0,0)
 const link=document.createElement('a')
 link.download='Without-Ticket-'+a.score+'.png';link.href=out.toDataURL();link.click()
 draw({mode,a,best,record,t,elapsed,quote,muted:audio.muted})
}
for(const [name,fn] of Object.entries({play:start,sound:audio.toggle,pause,photo:save})){
 document.getElementById(name).onclick=e=>{e.currentTarget.blur();fn()}
}
const actions={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'}
addEventListener('keydown',e=>{
 const key=e.code
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(key))return
 if(key in actions||['Space','Enter','Escape','KeyP','KeyM'].includes(key))e.preventDefault()
 if(e.repeat)return
 if(key==='KeyM')audio.toggle()
 else if(key==='KeyP'||key==='Escape')pause()
 else if(mode==='run'){
  if(actions[key])a.input(actions[key])
  else if(key==='Space')a.input('up')
 }else if(key==='Space'||key==='Enter'||key in actions&&mode==='title')start()
})
let finger
const hud=document.querySelector('#hud')
hud.onpointerdown=e=>{
 if(!e.isPrimary)return
 if(mode==='title')start()
 if(mode!=='run')return
 hud.setPointerCapture(e.pointerId);finger={x:e.clientX,y:e.clientY,id:e.pointerId}
}
hud.onpointermove=e=>{
 if(!finger||finger.id!==e.pointerId||mode!=='run')return
 const x=e.clientX-finger.x,y=e.clientY-finger.y
 if(Math.max(Math.abs(x),Math.abs(y))<clamp(innerWidth*.043,13,25))return
 a.input(Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down')
 finger=null
}
hud.onpointerup=e=>{hud.onpointermove(e);finger=null}
hud.onpointercancel=()=>finger=null
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pause()})
addEventListener('blur',()=>{if(mode==='run')pause()})
let last=performance.now()
function frame(now){
 requestAnimationFrame(frame)
 const dt=clamp((now-last)*.001,0,.075);last=now
 if(mode!=='pause'){t+=dt;elapsed+=dt}
 if(mode==='title'){
  menu(t)
  for(const [i,obj] of [student,checker].entries())shadows[i].position.set(obj.root.position.x,.119,obj.root.position.z)
 }else if(mode==='run'){
  let left=dt
  while(left>0&&!a.dead){const step=Math.min(1/120,left);a.update(step);left-=step}
  chase(dt);audio.tick(a.speed)
  if(a.dead)caught()
 }else if(mode==='caught'){
  sparks(dt)
  const snap=clamp(elapsed/.416)
  student.root.rotation.x=-.86*Math.sin(snap*PI)
  student.root.rotation.z=.282*snap
  checker.root.visible=true
  checker.root.position.set(a.x*lane-(a.x<-.34?-1:1)*.75,a.y,3.24-2.283*snap)
  checker.pose(t,a.step+snap*6)
  cam.position.z-=dt*1.19
  if(elapsed>.412){mode='end';elapsed=0}
 }
 if(mode==='end'){
  ending()
  if(elapsed>=.29&&elapsed-dt<.29)audio.fx('stamp')
 }
 renderer.render(scene,cam);draw({mode,a,best,record,t,elapsed,quote,muted:audio.muted})
}
requestAnimationFrame(frame)
