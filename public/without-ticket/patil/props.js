import {T,PI,box,oval,tube,group,line,bake,label,texture} from './kit.js'
import {roof,train} from './city.js'
const white=0xfff9da,ink=0x24243e,gold=0xffb800,red=0xff3530
function barricade(high){
 const p=group(),y=high?2.114:.649
 for(const s of [-1,1]){
  box(p,ink,1.145*s,y/2,0,.181,y,.257)
  box(p,ink,s*1.145,.118,0,.44,.235,.82)
  if(high){
   for(let j=0;j<4;j++)box(p,j%2?gold:ink,s*1.145,.272+j*.364,0,.217,.364,.315)
  }
  tube(p,red,s*1.11,y+.545,0,.111,.224)
  oval(p,0xffae16,s*1.11,y+.662,0,.116,.082,.115)
 }
 box(p,ink,0,y,0,2.82,.986,.32,.067)
 box(p,white,0,y,0,2.704,.826,.365)
 for(const s of [-1,1])for(let i=0;i<2;i++)box(p,red,s*(.706+i*.383),y,0,.232,.792,.403).rotation.z=-s*.328
 box(p,high?0x1465bb:0xe82b30,0,y,.221,.946,.939,.134,.062)
 for(const s of [-1,1])box(p,white,s*.137,y,.294,.442,.161,.027).rotation.z=s*(high?1:-1)*.818
 bake(p);return p
}
function ramp(){
 const p=group(),g=group(p,0,roof/2,-4),len=Math.hypot(8,roof);g.rotation.x=Math.atan(roof/8)
 box(g,0x167974,0,-.125,0,2.877,.253,len)
 for(let j=0;j<13;j++)box(g,0x20b8a2,0,0,j*len/13-len/2+.33,2.741,.045,len/13-.041)
 for(const s of [-1,1]){
  box(g,gold,s*1.303,.013,0,.166,.115,len)
  for(let j=-1;j<=1;j++)box(g,white,s*.393,.037,j*2.77,.376,.048,1.201).rotation.y=s*.934
 }
 bake(p);return p
}
function coin(){
 const p=group()
 tube(p,0xff8e04,0,0,0,.354,.109,.354,24).rotation.x=PI/2
 for(const s of [-1,1]){
  tube(p,0xffdf1a,0,0,.057*s,.347,.036,.347,24).rotation.x=PI/2
  tube(p,0xffa509,0,0,.079*s,.279,.017,.279,24).rotation.x=PI/2
  tube(p,0xffc009,0,0,.091*s,.241,.015,.241,24).rotation.x=PI/2
  box(p,0xfff380,0,0,.107*s,.224,.224,.032,.012).rotation.z=PI/4
 }
 const m=bake(p,false,false);m.material=new T.MeshBasicMaterial({vertexColors:true})
 return p
}
export function umbrella(){
 const p=group()
 tube(p,ink,0,-.616,0,.033,1.452)
 for(let j=0;j<12;j++){
  const g=group(p);g.rotation.y=PI*j/6
  const m=tube(g,[red,gold,0x14c4e4,white][j%4],0,-.136,.532,.312,1.204,.005,3)
  m.scale.x*=1.24;m.scale.z*=.316;m.rotation.x=-1.176
  oval(g,ink,0,-.369,1.096,.042,.042,.042)
 }
 oval(p,gold,0,.134,0,.061,.128,.061)
 bake(p,false);return p
}
function power(kind){
 const p=group(),c={chai:0x3df79a,magnet:0xff4a6d,umbrella:0x26cbff}[kind]
 const ring=new T.Mesh(new T.TorusGeometry(.81,.065,8,32),new T.MeshBasicMaterial({color:c}))
 p.add(ring)
 if(kind==='magnet'){
  for(let i=0;i<9;i++){
   const a=PI*i/8
   box(p,red,.345*Math.cos(a),-.041-.345*Math.sin(a),0,.246,.202,.277).rotation.z=-a
  }
  for(const s of [-1,1]){
   box(p,red,s*.345,.137,0,.235,.392,.273)
   box(p,white,s*.345,.432,0,.235,.218,.273)
  }
 }else if(kind==='chai'){
  tube(p,white,0,-.127,0,.248,.762,.414)
  tube(p,0x1cab62,0,-.106,0,.287,.403,.38)
  tube(p,0x8f3f16,0,.261,0,.396,.02)
  for(let j=0;j<3;j++)line(p,white,[-.17+j*.16,.312,0],[-.093+j*.16,.553,0],.036)
  box(p,gold,0,-.094,.347,.218,.218,.046).rotation.z=PI/4
 }else{
  const u=umbrella();u.position.y=.194;u.scale.setScalar(.599);u.rotation.z=-.31;p.add(u)
 }
 bake(p,false)
 const sprite=new T.Sprite(new T.SpriteMaterial({map:texture(128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,9,64,64,64);g.addColorStop(0,'#ffffffff');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 }),color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 sprite.scale.setScalar(3.84);sprite.position.z=-.61;p.add(sprite)
 return p
}
export function templates(){
 return {train0:train(0),train1:train(1),train2:train(2),coin:coin(),bar:barricade(false),gate:barricade(true),ramp:ramp(),chai:power('chai'),magnet:power('magnet'),umbrella:power('umbrella')}
}
