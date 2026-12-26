import {group,box,oval,tube,line,bake,label,PI,clamp,mix} from './kit.js'
const ink=0x20182c,hair=0x29182a,white=0xfff8dc,red=0xf52d35,blue=0x1262d9,navy=0x172749,gold=0xffb916
export function actor(scene,tc=false){
 const root=group(scene),body=group(root,0,.88),head=group(body,0,1.05,.04)
 const skin=tc?0xb9582f:0xd9783c, light=tc?0xe88c4e:0xffa456,coat=tc?navy:blue
 const arms=[],legs=[],eyes=[],brows=[]
 const gag=group(head)
 if(tc){
  // A perfectly timed glint on his spectacles.
  for(const s of [-1,1]){
   const bar=box(gag,0xfffbe4,.212,.057,.552,s===1?.135:.018,s===1?.018:.169,.015)
   bar.rotation.z=.25
  }
 }else{
  for(const [x,y] of [[.36,.172],[.431,.005]]){
   oval(gag,0x25caff,x,y,.403,.042,.066,.043)
   oval(gag,white,x+.012,y+.017,.44,.014,.026,.011)
  }
 }
 bake(gag,false,false)
 // Face
 box(head,skin,0,0,0,tc?1.04:.93,.91,.85,.30)
 oval(head,light,0,-.078,.287,tc?.488:.428,.365,.20)
 for(const s of [-1,1]){
  oval(head,skin,s*(tc?.52:.46),-.052,0,.138,.162,.12)
  oval(head,0xa84431,s*(tc?.55:.50),-.046,.09,.068,.088,.035)
  const eye=group(head,s*.192,.01,.466);eyes.push(eye)
  oval(eye,white,0,0,0,.124,.148,.048)
  oval(eye,ink,-s*.009,0,.036,.078,.11,.047)
  oval(eye,0xffffff,-.025,.048,.081,.025,.032,.01)
  if(tc){
   box(eye,ink,s*.20,.08,-.134,.039,.036,.29).rotation.y=-s*.64
   for(let i=0;i<16;i++){
    const a=i*PI/8,b=a+PI/8
    line(eye,0x4b2730,[.165*Math.cos(a),.159*Math.sin(a),.067],[.165*Math.cos(b),.159*Math.sin(b),.067],.014)
   }
  }
  bake(eye)
  const brow=group(head,s*.203,.195,.51);brows.push(brow)
  box(brow,hair,0,0,0,.29,.081,.073,.035);bake(brow)
  box(head,hair,s*(tc?.48:.435),.156,.021,.102,.304,.5,.05)
 }
 oval(head,skin,0,-.096,.495,tc?.117:.078,tc?.093:.06,.078)
 const mouth=group(head,0,-.248,.46)
 oval(mouth,0x641d2b,0,0,0,.144,.083,.035)
 oval(mouth,0xff7261,0,-.036,.019,.094,.038,.018)
 box(mouth,white,0,.028,.029,.208,.04,.027,.013);bake(mouth)
 if(tc){
  box(head,ink,0,.04,.54,.107,.03,.03)
  for(const s of [-1,1]){
   oval(head,hair,s*.158,-.185,.53,.193,.087,.079).rotation.z=-s*.24
   oval(head,hair,s*.31,-.201,.517,.085,.041,.058).rotation.z=s*.57
  }
  box(head,hair,0,.11,-.19,1.02,.59,.56,.21)
  tube(head,ink,0,.327,0,.563,.146,.584,28)
  tube(head,navy,0,.477,0,.576,.187,.666,28)
  oval(head,0x29406a,0,.565,0,.664,.083,.664)
  oval(head,0x161329,0,.32,.414,.528,.049,.32)
  tube(head,gold,0,.384,0,.59,.038,.59,28)
  oval(head,gold,0,.485,.623,.108,.12,.036)
  oval(head,red,0,.486,.656,.066,.073,.016)
  box(head,white,0,.486,.673,.104,.033,.015)
 }else{
  box(head,hair,0,.175,-.175,1.008,.68,.683,.25)
  for(let i=-2;i<=2;i++){
   oval(head,i%2?0x382039:hair,i*.16,.40+.05*Math.cos(i),.067,.24,.249,.407).rotation.z=-.34
  }
  oval(head,0x40233a,-.071,.446,.27,.465,.228,.247).rotation.z=.24
  oval(head,hair,.205,.38,.279,.326,.195,.211).rotation.z=-.32
  oval(head,0x5b3040,-.126,.537,.43,.245,.042,.052).rotation.z=.29
  // Headphones
  for(const s of [-1,1]){
   oval(head,ink,s*.505,-.03,-.013,.103,.203,.192)
   oval(head,0xff9312,s*.575,-.03,-.013,.058,.155,.144)
   oval(head,gold,s*.618,-.03,-.013,.026,.097,.091)
   line(head,ink,[s*.52,.08,-.05],[s*.493,.479,-.05],.047)
  }
 }
 bake(head)
 tube(body,skin,0,.72,0,.156,.228)
 box(body,coat,0,.35,0,tc?.848:.673,.81,tc?.623:.493,.162)
 if(tc){
  oval(body,navy,0,.284,.067,.485,.454,.375)
  box(body,0x344465,0,.35,.399,.029,.414,.031)
  line(body,white,[0,.769,.241],[0,.512,.406],.194,4,.01)
  line(body,red,[0,.71,.32],[0,.49,.439],.044,5,.061)
  for(const s of [-1,1]){
   line(body,0x384f77,[s*.27,.708,.229],[s*.085,.412,.424],.085,4,.036)
   for(let i=0;i<2;i++)oval(body,gold,s*.136,.316-i*.136,.43,.031,.031,.022)
  }
  box(body,0x28395e,0,.431,-.316,.644,.23,.035,.017)
  label(body,'T • C',0,.431,-.336,.462,.184,'#ffdb5a','#233859',PI)
  box(body,gold,.296,.515,.331,.151,.082,.021)
  label(body,'TC',.296,.515,.345,.14,.073,'#261c32','#ffbd23')
  for(let i=0;i<10;i++)oval(body,gold,-.13-i*.033,.412-.106*Math.sin(i*.32),.433-i*.018,.021,.023,.023)
  box(body,0x5a2a24,-.457,.04,.069,.212,.321,.39,.053)
  box(body,0x924622,-.475,.092,.084,.223,.151,.403,.036)
 }else{
  box(body,white,0,.388,.211,.234,.659,.11,.036)
  for(const s of [-1,1]){
   line(body,0x153476,[s*.21,.698,.235],[s*.21,.103,.231],.051)
   box(body,gold,s*.214,.298,.285,.094,.077,.032)
   line(body,blue,[s*.246,.711,.233],[s*.126,.535,.274],.068)
  }
  box(body,red,0,.348,-.291,.674,.743,.345,.129)
  box(body,0xb51d37,0,.361,-.435,.619,.601,.117,.056)
  box(body,0xff5533,0,.22,-.479,.526,.312,.158,.063)
  box(body,white,0,.303,-.566,.421,.029,.019)
  box(body,gold,-.146,.26,-.582,.034,.078,.021)
  box(body,gold,0,.539,-.51,.157,.157,.038,.025).rotation.z=PI/4
  oval(body,blue,0,.698,-.181,.39,.14,.269)
 }
 bake(body)
 for(const s of [-1,1]){
  const a=group(body,s*(tc?.465:.368),.58),el=group(a,0,-.364)
  const sleeve=tc?navy:white
  line(a,sleeve,[0,0,0],[0,-.395,0],.135,12,.122)
  oval(a,sleeve,0,0,0,.14,.136,.137)
  tube(a,tc?gold:blue,0,-.122,0,.14,.059)
  bake(a)
  oval(el,sleeve,0,0,0,.125,.129,.126)
  tube(el,sleeve,0,-.135,0,.104,.274,.124)
  tube(el,tc?white:blue,0,-.291,0,.115,.075)
  oval(el,light,0,-.417,0,.134,.154,.145)
  oval(el,skin,-s*.084,-.4,.084,.074,.084,.072)
  if(tc && s===-1){
   box(el,0x673025,0,-.554,0,.31,.148,.24,.04)
   box(el,white,0,-.58,.228,.225,.033,.267)
   for(let i=0;i<3;i++)box(el,ink,0,-.601,.19+i*.053,.144,.012,.017)
  }
  if(tc && s===1)oval(el,light,0,-.567,.057,.054,.151,.061)
  bake(el);arms.push({a,el,s})
  const leg=group(body,s*.173,0),knee=group(leg,0,-.382)
  const jeans=tc?0x263656:0x263469
  tube(leg,jeans,0,-.181,0,.134,.405,.166);bake(leg)
  oval(knee,jeans,0,0,0,.138,.134,.137)
  tube(knee,jeans,0,-.149,0,.102,.302,.135)
  tube(knee,tc?ink:0x5378ac,0,-.254,0,.12,.083)
  box(knee,tc?0x351f27:red,0,-.342,.049,.29,.222,.467,.08)
  box(knee,tc?ink:white,0,-.433,.055,.304,.086,.49,.036)
  if(!tc){
   box(knee,white,0,-.355,.21,.29,.11,.168,.052)
   box(knee,white,0,-.313,-.176,.162,.058,.025)
   box(knee,gold,0,-.478,.064,.216,.018,.277)
  }
  bake(knee);legs.push({leg,knee,s})
 }
 function pose(t,phase,mode='run',air=0,lean=0,roll=0){
  const face=mode==='title',end=mode==='end',run=!end,up=Math.cos(phase),bounce=Math.sin(phase)**2
  gag.visible=end&&(!tc||Math.sin(t*3)>.336)
  if(!tc)gag.position.y=-.086*(t*1.631%1)
  const kick=face?.81+Math.sin(t*3.8)*.106:up
  body.position.y=end?.86:mix(.858+.105*bounce+air*.05,.424,roll)
  body.rotation.set(mix(end?(tc?0:.176):.153+air*.074,-1.318,roll),(tc?-.12:-.201)*kick*(run?1:.2),-lean*.27)
  head.rotation.set((end&&!tc?.192:-.126)+.037*Math.sin(t*4),-body.rotation.y+(face||end?(tc?.27:-.248):-.13*lean),end?(tc?-.115:.137):-.072*kick)
  head.rotation.x+=roll*.777
  if(end){
   if(tc)head.rotation.z+=.044*Math.sin(t*5)
   else head.position.x=.02*Math.sin(t*23)
  }else head.position.x=0
  mouth.scale.set(tc?1.05:1,(tc&&end?.52:.87)+.22*Math.sin(t*6),1)
  eyes.forEach((o,i)=>{
   o.scale.y=(!tc&&!end&&(t+1.4)%3.43<.087)?.11:1
   brows[i].rotation.z=(i?1:-1)*(tc?.368:(end?-.29:i?.175:-.205))
  })
  for(const {leg,knee,s} of legs){
   const stride=s*kick
   leg.rotation.x=end?-.086:mix(-.32-1.07*stride,-.417-s*.243,roll)
   knee.rotation.x=end?.136:mix(.287+1.36*clamp(-s*Math.sin(phase))+.36*air,.441+s*.235,roll)
   if(face)knee.rotation.x=stride>0?.62:1.23
   if(mode==='float'){leg.rotation.x=-.153-s*.351;knee.rotation.x=.719+.167*Math.sin(phase*.34)}
   else if(air&&!roll)leg.rotation.x=mix(leg.rotation.x,s>0?-1.42:.417,air)
   leg.rotation.z=s*(end?.17:.063)
  }
  for(const {a,el,s} of arms){
   a.rotation.x=end?(tc?-.077:.29):mix(.155+.98*s*kick,1.196,roll)
   a.rotation.z=s*(roll*.329+.211+.59*air+.13*Math.sin(phase)**2)
   el.rotation.x=end?(tc?-1.437:-.273):mix(-1.26-.264*s*kick,-.594,roll)
   if(mode==='float'&&s<0){a.rotation.z=-2.789;a.rotation.x=-.76;el.rotation.x=.13}
   if((face||end)&&tc&&s===1){
    a.rotation.z=1.21+.114*Math.sin(t*5);a.rotation.x=-.912;el.rotation.x=-1.86
   }
   if(end&&tc&&s===-1){a.rotation.z=-.22;el.rotation.x=-1.93+.176*Math.sin(t*4)}
   if(end&&tc&&s===1){a.rotation.z=1.52;a.rotation.x=.58;el.rotation.x=.03}
  }
 }
 return {root,head,pose}
}
