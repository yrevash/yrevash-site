import {T,PI,group,box,tube,line,oval,rock,bake,label,texture,rng,shadow} from './kit.js'
export const lane=3.32, roof=3.48, span=24
const ink=0x24344b,bone=0xfff6da,rust=0xb35438,purple=0xaf2878,steel=0x687689
const boards=['BANDRA','DADAR','MAHIM','PAREL','MATUNGA','CHURCHGATE','MUMBAI','SION']
function station(p,x,y,z,id){
 const g=group(p,x,y,z)
 tube(g,0xf43c37,0,0,0,1.19,.154,1.19,32).rotation.x=PI/2
 tube(g,bone,0,0,.025,.883,.18,.883,32).rotation.x=PI/2
 box(g,0x223779,0,0,.139,3.16,.691,.085)
 label(g,boards[id%8],0,0,.187,3.1,.66,'#ffffff','#213a87')
 label(g,['बांद्रा','दादर','माहिम','परेल','माटुंगा','चर्चगेट','मुंबई','सायन'][id%8],0,.589,.123,1.074,.352,'#192d59','#fff7e1')
}
function palm(p,x,y,z,rand){
 const h=5+rand()*3
 const end=x-Math.sign(x)*1.2
 line(p,0x86503a,[x,y,z],[end,y+h,z],.232,7,.114)
 for(let i=0;i<10;i++){
  const a=i*PI*.764,dx=Math.cos(a),dz=Math.sin(a),b=rand()*1.84
  const c=[0x23884c,0x15985a,0x70c535,0x42ad37][i%4]
  const start=[end,y+h,z],mid=[end+dx*1.46,y+h+b,z+dz*1.46],tip=[end+dx*2.96,y+h+b-1.23,z+dz*2.96]
  line(p,c,start,mid,.133,4,.493);line(p,c,mid,tip,.492,4,.016)
 }
}
function block(p,s,z,rand,i){
 const h=5+Math.floor(rand()*4)*2.48,x=s*(11.9+rand()*2),w=6,d=7.68
 const color=[0xf58c58,0xffc355,0x53bfb6,0xec7261,0xffdd90,0x83c6e3,0xf8ad87][Math.floor(rand()*7)]
 box(p,color,x,h/2,z,w,h,d)
 box(p,bone,x,h,z,w+.29,.24,d+.24)
 box(p,0x513645,x,h+.134,z,w+.064,.15,d)
 tube(p,0x32445b,x,h+.882,z,.86,1.59,.9)
 tube(p,ink,x,h+1.68,z,.963,.18)
 for(let y=1.66;y<h-.55;y+=2.48){
  const face=x-s*3
  for(let j=-1;j<=1;j++){
   const zz=z+j*2.32
   box(p,ink,face,y,zz,.124,1.47,1.37)
   box(p,0x648ba2,face-s*.078,y+.165,zz,.05,.888,1.17)
   box(p,bone,face-s*.126,y,zz,.08,1.37,.061)
   box(p,0xfff0bc,face-s*.24,y+.781,zz,.628,.116,1.707)
   box(p,0x456582,x+2.19*j,y,z+d/2,1.26,1.477,.091)
   box(p,bone,x+2.19*j,y+.697,z+d/2+.154,1.515,.128,.435)
  }
  if(rand()<.66){
   box(p,bone,face-s*.39,y-.677,z,1,.17,d-.48)
   box(p,steel,face-s*.809,y+.066,z,.077,.09,d-.52)
   for(let k=0;k<12;k++)box(p,steel,face-s*.809,y-.273,z-3.3+k*.605,.06,.728,.058)
   for(let j=0;j<5;j++)if(rand()<.68){
    const cloth=box(p,[0xda2c47,0x1e9dcc,0xf49014,bone,0x7c439b][j],face-s*.874,y-.223,z-2.63+j*1.29,.054,.71,.846)
    cloth.rotation.x=rand()*.26
   }
  }else{
   box(p,0xdce2ca,face-s*.266,y-.403,z-1,.595,.524,.814)
   box(p,steel,face-s*.563,y-.403,z-1,.035,.389,.526)
  }
 }
}
// A stretch of the line opens onto the water and the cable-stayed bridge.
function shoreline(p,s,i,rand){
 const g=group(p)
 // Use rotations for the opposite shore to keep all triangle winding intact.
 g.rotation.y=s<0?PI:0
 box(g,0x22bed8,25,-.68,0,40,.24,24)
 box(g,0x4e7284,5.59,.143,0,.39,.793,24)
 for(let j=0;j<12;j++){
  box(g,0xd0e6e0,5.59,.706,j*2-11,.237,1.051,.223)
  rock(g,0x475375,6.23,-.47,j*2-11,.86,.764,1.8)
 }
 box(g,0xf88341,5.59,1.236,0,.199,.166,24)
 for(let j=0;j<45;j++)box(g,j%3?0x8ae8e1:bone,rand()*30+7,-.53,rand()*24-12,.337+rand()*1.48,.04,.124)
 box(g,0x627b96,26,3.486,0,2.156,.61,24)
 box(g,bone,24.94,3.869,0,.153,.323,24)
 for(const z of [-9,9])box(g,steel,26,1.52,z,1.36,4.17,.721)
 if(i===7){
  for(const x of [25,27]){
   line(g,bone,[x,0,0],[26,17,0],.354,8,.181)
   for(let k=-6;k<=6;k++)if(k)line(g,bone,[26,16.54-Math.abs(k)*.359,0],[x,3.83,k*3.713],.048,4)
  }
 }
 if(s>0){
  const boat=group(g,13+rand()*5,0,rand()*12-6)
  box(boat,rust,0,-.223,0,1.045,.711,3.532,.245)
  box(boat,bone,0,.124,0,1.054,.268,3.637,.069)
  box(boat,ink,0,1.931,0,.074,3.921,.072)
  for(const a of [-1,1]){
   const sail=tube(boat,a===1?0xffcd21:bone,0,1.928,a*.604,.995,2.935,.012,3)
   sail.scale.x*=.074;sail.rotation.x=-a*.25
  }
 }
}
function segment(i){
 const p=group(),rand=rng(705+i*493)
 // sleepers and continuously welded rails
 for(const s of [-1,0,1]){
  const x=s*lane
  for(let j=0;j<28;j++){
   const z=-12+(j+.5)*24/28
   box(p,j%3?0x735455:0x875f56,x,-.114,z,2.56,.156,.292)
   for(const a of [-1,1])box(p,0x443848,x+a*.831,-.023,z,.368,.084,.21)
  }
  for(const a of [-1,1]){
   box(p,0x63434a,x+a*.831,.003,0,.133,.15,24)
   box(p,0xc8c5bc,x+a*.831,.089,0,.167,.049,24)
  }
 }
 for(const s of [-1,1]){
  if(i>=6)shoreline(p,s,i,rand)
  else{
  const platform=i%3===1&&s===1
  box(p,0xd89764,s*8,.22,0,5.3,1.08,24)
  box(p,0xffd697,s*7,.755,0,3.48,.204,24)
  for(let k=0;k<12;k++)box(p,k%2?bone:0xf8573a,s*5.315,.553,k*2-11,.16,.411,2)
  for(let j=0;j<3;j++)block(p,s,-8+j*8,rand,i)
  if(platform){
   box(p,0x166284,7.61,4.76,0,4.72,.238,22)
   box(p,0x27aec6,5.233,4.77,0,.139,.493,22)
   for(let j=-2;j<=2;j++){
    box(p,0x2672a1,7,2.72,j*4,.183,4,.23)
    line(p,steel,[7,3.468,j*4],[5.68,4.68,j*4],.089)
    box(p,0xff8e28,6.79,1.36,j*4,.734,.22,2.7)
    box(p,0xdb6536,7.124,1.64,j*4,.124,.69,2.7)
   }
   station(p,7.13,2.75,8.56,i)
  }else{
   box(p,0xd77b4c,s*5.937,1.15,0,.385,1.28,24)
   box(p,0xffe180,s*5.937,1.808,0,.459,.148,24)
   for(let k=0;k<8;k++){
    const z=k*3-11
    rock(p,0x298e51,s*6.77,1.65,z,1.134,1.287,2.382)
    rock(p,k%2?0x8ebe35:0x5caf34,s*6.632,2.339,z,1.03,.797,2.04)
   }
   palm(p,s*7.78,1,-6+rand()*4,rand)
   palm(p,s*7.79,1,7+rand()*3,rand)
   if(s<0||i%2===0){
    box(p,ink,s*6.42,2.38,3,.122,3.85,.124)
    station(p,s*6.42,3.776,3,i)
   }
  }
  }
  // trackside signals
  const x=s*5.12
  box(p,steel,x,1.59,-4,.143,3.19,.142)
  box(p,ink,x,3.024,-4,.496,1.416,.325)
  for(let j=0;j<3;j++){
   tube(p,j===i%3?[0x03ff80,0xffce00,0xff3737][j]:0x10182e,x,2.624+j*.398,-3.801,.154,.092).rotation.x=PI/2
   box(p,ink,x,2.81+j*.398,-3.74,.38,.054,.258)
  }
  box(p,0x40506a,s*5.31,5.68,-9,.211,11.58,.263)
  line(p,steel,[s*5.31,9.346,-9],[s*3.067,11.18,-9],.085)
  for(let j=0;j<2;j++)box(p,j?bone:ink,s*5.31,.426+j*.83,-9,.248,.83,.314)
 }
 const gantry=group(p,0,4)
 for(const y of [7.21,7.774])box(gantry,0x455571,0,y,-9,10.9,.109,.156)
 for(let j=0;j<15;j++)line(gantry,steel,[j*.72-5.4,7.21,-9],[j*.72-4.68,7.774,-9],.046,4)
 for(const x of [-lane,0,lane]){
  box(gantry,ink,x,6.82,-9,.093,.84,.103)
  box(gantry,ink,x,6.45,0,.04,.04,24)
 }
 if(i%3!==2||i>=6){
  for(let j=0;j<22;j++){
   const x=j*.652-6.88,y=6.294+.036*x*x
   const m=tube(gantry,[0xff5431,0xffbc04,0x00b8c1,0xec3371,bone][j%5],x,y,1,.009,.625,.266,3)
   m.rotation.z=x*.074;m.rotation.y=.52
   box(gantry,ink,x,y+.32,1,.69,.034,.034).rotation.z=x*.072
  }
 }else{
  box(gantry,0x11748b,0,6.633,2,16,1.52,2.56)
  for(let k=-8;k<=8;k++)box(gantry,0x74d2dd,k*.82,6.594,3.292,.723,.797,.05)
  box(gantry,bone,0,7.423,2,16,.158,2.74)
  label(gantry,'मुंबई     •     MUMBAI',0,6.606,3.34,4.091,.94,'#162440','#ffbd18')
 }
 bake(p,true,true)
 return p
}
export function world(scene){
 scene.background=texture(8,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#159af6');g.addColorStop(.31,'#66d5ff');g.addColorStop(.59,'#ffeec6');g.addColorStop(1,'#fff2df')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 scene.fog=new T.FogExp2(0xfff5e2,.0125)
 const distant=group(scene),rand=rng(678)
 for(let i=0;i<16;i++){
  const x=rand()*164-82,y=16+rand()*36,z=-53-rand()*33
  for(let j=0;j<5;j++)oval(distant,0xffffff,x+j*3,y,z,5,1.32+rand()*3.67,4)
 }
 for(let i=0;i<52;i++){
  const x=rand()*105-52,h=8+rand()*23
  const z=-95+rand()*17
  box(distant,i%2?0x387eb2:0x629fcb,x,h/2,z,4,h,4)
  box(distant,0x356a92,x,h,z,2.55,1.493,3)
  for(let j=3;j<h;j+=2.651)box(distant,0x306190,x,j,z+2.021,3.22,.84,.07)
 }
 bake(distant,false,false)
 const map=texture(512,512,(c,w,h)=>{
  c.fillStyle='#9b8174';c.fillRect(0,0,w,h)
  for(let j=0;j<11200;j++){
   c.fillStyle=['#b89b85','#907260','#967866','#caab90','#795e58'][j%5]
   const x=rand()*512,y=rand()*512
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*11,y-3);c.lineTo(x+9,y+6);c.lineTo(x-3,y+6);c.fill()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.87,18)
 const ground=new T.Mesh(new T.PlaneGeometry(11.22,108),new T.MeshLambertMaterial({map}))
 ground.rotation.x=-PI/2;ground.position.set(0,-.164,-42);ground.receiveShadow=true;scene.add(ground)
 const chunks=Array.from({length:9},(_,i)=>{const g=segment(i);scene.add(g);return g})
 return dist=>{
  map.offset.y=-dist/6
  chunks.forEach((g,i)=>{g.position.z=(dist-i*span+192)%216-192;g.visible=g.position.z>-104})
 }
}
export function train(variant){
 const p=group(),stripe=[purple,0x008e9b,0xf14d39][variant]
 box(p,ink,0,.439,-9,2.47,.573,17.87)
 box(p,bone,0,1.947,-9,2.92,2.89,18,.179)
 box(p,stripe,0,1.109,-9,2.951,.816,17.912,.063)
 box(p,stripe,0,2.914,-9,2.948,.193,17.93)
 box(p,0xadbaca,0,3.297,-9,2.856,.361,17.924,.157)
 for(let i=0;i<8;i++)box(p,0xcdd6da,0,3.46,-1.246-i*2.21,2.222,.06,1.96,.03)
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   const z=-1.087-j*1.44,door=j%4===2
   if(door){
    box(p,ink,1.482*s,1.721,z,.051,2.395,1.162)
    box(p,0x7198ac,1.518*s,1.721,z,.038,2.219,1.043)
    box(p,ink,1.54*s,1.721,z,.018,2.219,.037)
    for(const a of [-1,1])box(p,0x133858,1.547*s,2.132,z+a*.249,.035,.762,.372)
   }else{
    box(p,0x1a2740,s*1.467,2.185,z,.072,1.016,1.235)
    box(p,0x245478,s*1.506,2.198,z,.019,.849,1.091)
    box(p,0x4791ae,s*1.517,2.464,z,.015,.289,1.089)
    box(p,ink,s*1.533,2.25,z,.016,.056,1.109)
   }
  }
  for(const z of [-1,-2,-16,-17])tube(p,ink,s*1.257,.36,z,.374,.139).rotation.z=PI/2
 }
 for(const side of [0,1]){
  const f=group(p,0,0,-18*side);f.rotation.y=side*PI
  box(f,0xffb617,0,1.943,.009,2.825,2.71,.237,.115)
  box(f,ink,0,2.299,.134,2.56,1.487,.113,.054)
  for(const s of [-1,1]){
   box(f,0x256187,s*.61,2.126,.198,1.122,.871,.041)
   box(f,0x448dab,s*.61,2.347,.223,1.102,.37,.016)
   line(f,ink,[s*.859,1.703,.253],[s*.423,2.162,.253],.028)
   box(f,ink,s*.956,1.325,.151,.603,.378,.123,.05)
   for(const x of [.835,1.078])tube(f,x>1?0xff582e:0xfffbd2,s*x,1.33,.218,.095,.054).rotation.x=PI/2
   box(f,ink,s*.798,.576,.185,.497,.38,.306,.066)
  }
  box(f,stripe,0,.864,.152,2.782,.239,.062)
  label(f,['C • CHURCHGATE','V • VIRAR','D • DADAR'][variant],0,2.795,.214,2.17,.31,'#ffdf5c','#141731')
  label(f,'मुंबई',0,1.37,.168,.831,.35,'#201e36','#ffb617')
  box(f,steel,0,.409,.055,1.067,.452,.174)
  for(let i=-3;i<=3;i++)box(f,ink,i*.134,.387,.159,.052,.314,.047)
 }
 bake(p);return p
}
