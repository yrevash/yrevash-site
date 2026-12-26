import {clamp,PI} from './kit.js'
const canvas=document.querySelector('#hud'),c=canvas.getContext('2d')
let w,h,scale,W,H,cx,mobile
const navy='#101f41',cream='#fffae5',yellow='#ffcf21',red='#f43e38',teal='#0dcdb8'
const buttons=Object.fromEntries(['play','sound','pause','photo'].map(k=>[k,document.getElementById(k)]))
export function resizeHUD(){
 w=innerWidth;h=innerHeight;scale=Math.min(w/414,h/800)
 const dpr=Math.min(devicePixelRatio,2)
 canvas.width=w*dpr;canvas.height=h*dpr
 W=w/scale;H=h/scale;cx=W/2;mobile=w/h<.82||matchMedia('(pointer:coarse)').matches
 c.setTransform(dpr*scale,0,0,dpr*scale,0,0)
}
function button(k,x,y,w,h,txt){
 const b=buttons[k],hash=[x,y,w,h,txt,scale].join()
 if(b.dataset.hash!==hash){
  Object.assign(b.style,{left:(x-w/2)*scale+'px',top:(y-h/2)*scale+'px',width:w*scale+'px',height:h*scale+'px'})
  b.textContent=txt;b.dataset.hash=hash
 }
 b.hidden=false
}
function rect(x,y,w,h,r,fill,edge,sw=3){
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r)
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.lineWidth=sw;c.strokeStyle=edge;c.stroke()}
}
function circle(x,y,r,col,border,sw=3){rect(x,y,r*2,r*2,r,col,border,sw)}
function text(s,x,y,size,col='#fff',edge='',max=1000,weight=1000){
 c.fillStyle=col;c.font=weight+' '+size+'px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle'
 if(edge){c.strokeStyle=edge;c.lineWidth=size*.19;c.strokeText(s,x,y,max)}
 c.fillText(s,x,y,max)
}
function path(points,fill,stroke,lw=2){
 c.beginPath();c.moveTo(...points[0]);for(const pt of points.slice(1))c.lineTo(...pt)
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function grad(y,h,...cols){
 const g=c.createLinearGradient(0,y,0,y+h)
 cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g
}
// Lettering is drawn on a 48 by 64 unit grid.
const letters={
 W:'M0 0H13L16 39L21 11H29L34 39L37 0H50L43 64H29L25 45L21 64H7Z',
 I:'M3 0H25V64H3Z',
 T:'M0 0H48V16H33V64H15V16H0Z',
 H:'M0 0H17V24H31V0H48V64H31V40H17V64H0Z',
 O:'M9 0H39L48 9V55L39 64H9L0 55V9ZM17 16V48H31V16Z',
 U:'M0 0H17V48H31V0H48V55L39 64H9L0 55Z',
 C:'M9 0H39L48 9V25H31V16H17V48H31V39H48V55L39 64H9L0 55V9Z',
 K:'M0 0H17V24L30 0H49L31 30L50 64H30L17 39V64H0Z',
 E:'M0 0H46V15H17V25H41V39H17V49H46V64H0Z'
}
function lettering(s,width,y,height,col){
 const n=[...s].reduce((x,k)=>x+(k==='I'?28:53),0)-5
 c.save();c.translate(-width/2,y);c.scale(width/n,height/64)
 const word=new Path2D()
 let x=0
 for(const k of s){word.addPath(new Path2D(letters[k]),new DOMMatrix().translate(x,0));x+=k==='I'?28:53}
 c.lineJoin='round'
 for(let i=9;i>=0;i-=3){
  c.save();c.translate(0,i);c.lineWidth=10;c.strokeStyle=navy;c.stroke(word);c.restore()
 }
 c.translate(0,4);c.fillStyle=col?'#fa5b10':'#64bbdf';c.fill(word,'evenodd');c.translate(0,-4)
 c.fillStyle=col?grad(0,64,'#fffa85','#ffda16','#ff960e'):grad(0,64,'#ffffff','#fff4d5')
 c.fill(word,'evenodd');c.restore()
}
function star(x,y,r,col){
 path([[x-r,y],[x-r*.22,y-r*.23],[x,y-r*1.28],[x+r*.21,y-r*.23],[x+r,y],[x+r*.22,y+r*.2],[x,y+r*1.27],[x-r*.22,y+r*.24]],col)
}
function logo(t){
 const s=Math.min(1.18,W/470,H/780)
 c.save();c.translate(cx,H*.198+2*Math.sin(t*2.9));c.scale(s,s);c.rotate(-.075);c.transform(1,0,-.076,1,0,0)
 for(const a of [-1,1]){
  c.save();c.scale(a,1)
  for(let i=0;i<3;i++)path([[117,4+i*20],[218-i*12,-5+i*21],[206-i*12,14+i*21],[113,24+i*20]],i===1?cream:'#ff4634',navy,6)
  c.restore()
 }
 rect(0,4,316,147,14,'#163154',navy,11)
 rect(0,-87,206,32,11,red,navy,5)
 text('M U M B A I   L O C A L',0,-86,14,cream,'',164)
 for(const a of [-1,1])circle(a*90,-87,3,yellow)
 lettering('WITHOUT',280,-65,55,false)
 lettering('TICKET',326,-1,75,true)
 star(-154,-65,12,'#fff');star(143,-36,7,'#fff');star(127,72,10,'#fff')
 c.restore()
}
function sound(x,y,mute){
 circle(x,y+3,23,navy)
 circle(x,y,23,'#183456',cream,2)
 path([[x-11,y-5],[x-6,y-5],[x+1,y-11],[x+1,y+11],[x-6,y+5],[x-11,y+5]],cream)
 if(mute){
  for(const s of [-1,1])path([[x+6,y+5*s],[x+14,y-5*s]],null,cream,2.8)
 }else for(const r of [8,13]){
  c.beginPath();c.arc(x,y,r,-.767,.767);c.lineWidth=2.6;c.strokeStyle=cream;c.stroke()
 }
 button('sound',x,y,50,50,mute?'Unmute':'Mute')
}
function coin(x,y,r){
 circle(x,y+1,r,'#ff8910',navy,2)
 circle(x,y-1,r*.91,'#ffc000','#ffef6a',2)
 path([[x,y-r*.65],[x+r*.46,y],[x,y+r*.57],[x-r*.46,y]],'#fff8ac')
}
function crown(x,y){
 path([[x-12,y-8],[x-5,y-3],[x,y-11],[x+5,y-3],[x+12,y-8],[x+9,y+6],[x-9,y+6]],yellow)
 rect(x,y+9,18,2,1,'#ff9d18')
}
function play(x,y,title,width=230){
 rect(x,y+7,width,62,21,navy,navy,5)
 rect(x,y+4,width,62,21,'#ed690b',navy,4)
 rect(x,y-2,width,60,20,grad(y-34,61,'#fff56a','#ffcd14','#ffac0b'),navy,4)
 rect(x,y-26,width-38,4,2,'#fff7b1')
 path([[x-width*.37,y-15],[x-width*.37+21,y-2],[x-width*.37,y+11]],navy,navy,2)
 text(title,x+14,y,30,navy,'',width*.638)
 button('play',x,y,width,72,title)
}
function hints(y){
 const wide=W>620
 const msg=mobile?'SWIPE  ← →  MOVE     ↑  JUMP     ↓  SLIDE':wide?'←  →    MOVE           ↑    JUMP           ↓    SLIDE':'← →  MOVE      ↑  JUMP      ↓  SLIDE'
 rect(cx,y,wide?458:357,39,18,'#0b1b37df','#ffffff72',1.5)
 text(msg,cx,y+1,wide?17:16,cream,'',wide?419:327)
}
function catchCard(a,best,t,quote,record,postcard){
 const scoreY=H*.721
 c.fillStyle=grad(H*.56,H*.44,'#17153200','#101632e6');c.fillRect(0,H*.56,W,H*.44)
 c.save();c.translate(cx,H*.134);c.rotate(-.038)
 rect(0,5,364,99,22,navy)
 rect(0,0,364,99,22,cream,navy,4)
 path([[-104,46],[-77,46],[-96,69]],cream)
 text('INSPECTOR  PATIL',0,-23,15,'#a23a27')
 text(quote,0,11,26,navy,'',334)
 c.restore()
 c.save();c.translate(cx,scoreY)
 rect(0,6,362,142,15,navy)
 rect(0,0,362,142,15,cream,navy,4)
 for(const side of [-1,1])circle(side*181,-16,9,navy)
 c.setLineDash([6,6]);path([[-164,-16],[164,-16]],null,'#c4a897',2);c.setLineDash([])
 text('MUMBAI LOCAL',-85,-41,17,navy)
 const stamp=clamp((t-.29)*6)
 if(stamp>0){
  c.save();c.translate(82,-43);c.rotate(-.101)
  c.scale(2-stamp,2-stamp)
  rect(0,0,146,39,4,'#fff6de','#e53032',3)
  text('CAUGHT!',0,2,25,'#e53032');c.restore()
 }
 for(const [i,k,v] of [[-1,'SCORE',a.score],[0,'COINS',a.coins],[1,record?'NEW BEST':'BEST',best]]){
  text(k,115*i,7,14,i===1&&record?'#e7312c':'#73555b')
  text(String(v),i*115,39,30,navy,'',99)
 }
 c.restore()
 if(postcard){
  c.save();c.translate(cx,H*.893);c.rotate(-.047)
  rect(0,0,320,58,10,navy,cream,3)
  c.translate(-66,0);lettering('WITHOUT',133,-16,29,false)
  c.translate(143,0);lettering('TICKET',120,-17,30,true);c.restore()
  return
 }
 play(cx-32,H*.906,'PLAY AGAIN',258)
 const x=cx+138,y=H*.906
 rect(x,y+4,57,61,16,navy);rect(x,y,57,61,16,teal,navy,4)
 rect(x,y,33,24,5,navy);rect(x,y-12,15,7,3,navy);circle(x,y,8,cream);circle(x,y,5,navy)
 button('photo',x,y,57,61,'Save catch photo')
}
export function draw({mode,a,best,record,t,elapsed,quote,muted,postcard=false}){
 c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round'
 for(const [k,b] of Object.entries(buttons))if(k!=='sound'&&!(k==='play'&&['title','end','pause'].includes(mode)||k==='pause'&&mode==='run'||k==='photo'&&mode==='end'))b.hidden=true
 const margin=22
 if(mode==='title'){
  c.fillStyle=grad(H*.7,H*.3,'#140e2e00','#191635aa');c.fillRect(0,H*.7,W,H*.3)
  logo(t)
  rect(margin+57,45,119,43,21,'#112345ef',cream,2)
  crown(margin+21,44);text('BEST',margin+72,36,11,yellow)
  text(best,margin+72,53,19,cream,'',65)
  play(cx,H*.85,'PLAY',211);hints(H*.945)
 }else if(mode==='end')catchCard(a,best,elapsed,quote,record,postcard)
 else if(mode==='pause'){
  c.fillStyle='#09163499';c.fillRect(0,0,W,H)
  text('PAUSED',cx,H*.365,52,cream,navy);play(cx,H*.5,'RESUME');hints(H*.634)
 }else if(mode==='run'){
  if(a.threat>0||a.power){
   const col=a.power?teal:red
   const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,col+'92');g.addColorStop(.067,col+'00');g.addColorStop(.933,col+'00');g.addColorStop(1,col+'92')
   c.fillStyle=g;c.fillRect(0,0,W,H)
  }
  rect(91,48,150,57,19,'#0d2044ed',cream,2)
  text('SCORE',91,34,12,yellow);text(String(a.score).padStart(5,'0'),91,59,28,cream)
  rect(69,102,102,36,18,'#0d2044ed',cream,2);coin(39,101,12);text(a.coins,84,103,20,cream,'',58)
  circle(W-104,45,23,'#183456',cream,2)
  for(const s of [-1,1])rect(W-104+s*5,45,6,21,2,cream)
  button('pause',W-104,45,49,49,'Pause')
  if(a.power&&a.threat>0){
   rect(cx,H*.818,176,33,14,red,navy,3)
   text('PATIL IS CLOSE!',cx,H*.818+1,16,cream)
  }
  if(a.power||a.threat>0){
   const name=({magnet:'COIN MAGNET',chai:'CUTTING CHAI',umbrella:'UMBRELLA'})[a.power]||'PATIL IS CLOSE!'
   const color=a.power?teal:'#ff614b'
   rect(cx,Math.max(146,H*.135),184,45,14,navy,cream,2)
   text(name,cx,Math.max(146,H*.135)-5,16,cream)
   const ratio=a.power?a.timer/8:a.threat/5.2
   rect(cx-77*(1-ratio),Math.max(146,H*.135)+10,154*ratio,6,3,color)
  }
  if(a.power==='chai'){
   c.save();c.translate(cx,H*.457)
   c.strokeStyle='#ffed8b'
   for(let i=0;i<24;i++){
    const f=(t*2+i*.381)%1,x=(i%2?1:-1)*cx,y=H*(Math.sin(i*8.623)*.442+.03)
    c.globalAlpha=.69*f;c.lineWidth=1+4*f
    c.beginPath();c.moveTo(x*(.5+f*.452),y*(.5+f*.452));c.lineTo(x*(.618+f*.562),y*(.618+f*.562));c.stroke()
   }
   c.restore()
  }
  if(a.speech>0){
   c.save();c.translate(cx,H*.903);c.rotate(-.027);c.globalAlpha=clamp(a.speech*5)
   rect(0,0,251,46,14,cream,navy,3)
   text(a.quote,0,1,22,navy,'',224);c.restore()
  }
  if(a.flash){c.fillStyle='rgba(255,89,25,'+a.flash+')';c.fillRect(0,0,W,H)}
 }
 if(mode==='caught'||mode==='end'&&elapsed<.156){
  c.fillStyle='rgba(255,248,223,'+clamp(mode==='caught'?(elapsed-.284)*7.8:1-elapsed/.156)+')'
  c.fillRect(0,0,W,H)
 }
 if(mode!=='caught'&&!postcard)sound(W-margin-23,45,muted)
}
