const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const lanes=[-1,0,1],roof=3.48
const powerNames=['magnet','umbrella','chai']
export class Run {
 constructor(sound,burst){
  this.sound=sound;this.burst=burst
  this.items=[];this.time=0;this.dist=0;this.speed=13.6;this.score=0;this.coins=0
  this.x=this.target=this.y=this.vy=this.lean=this.floor=0
  this.step=this.roll=this.buffer=this.grace=this.stun=this.threat=this.shake=this.flash=0
  this.grounded=true;this.power='';this.timer=0;this.dead=false;this.mistakes=0
  this.say('Oye! Ticket?',1.38)
  this.stage=0;this.next=0;this.powerIdx=0
  this.generate()
 }
 say(quote,dur=1.6){this.quote=quote;this.speech=dur}
 add(kind,x,d,y=0,variant=0,motion=1){
  this.items.push({kind,x,d,y,variant,motion,z:(this.dist-d)*motion})
 }
 generate(){
  const add=(...a)=>this.add(...a)
  const coins=(x,d,n,y=1.08,spacing=2.22)=>{for(let k=0;k<n;k++)add('coin',x,d+k*spacing,typeof y==='function'?y(k):y)}
  const train=(x,d,m=1)=>add('train',x,d,0,Math.floor(Math.random()*3),m)
  const ramp=(x,d)=>{
   add('ramp',x,d);train(x,d+8)
   coins(x,d+1,4,k=>1+(1+k*2)*roof/8,2)
   coins(x,d+9.4,8,roof+1)
  }
  const pickup=(x,d)=>add(powerNames[this.powerIdx++%3],x,d,1.26)
  while(this.next<this.dist+118){
   const d=this.next,i=this.stage++,choice=Math.random()
   if(i===0){
    train(-1,10);train(1,18,1.48);coins(0,4,8)
    add('bar',0,26);coins(0,21.5,5,k=>1.12+1.68*Math.sin(k*Math.PI/4))
    coins(0,34,5);ramp(0,47);add('gate',-1,55);coins(1,49,8)
    pickup(0,83);coins(0,87,5)
    this.next=104;continue
   }
   const open=i===1?1:lanes[Math.floor(Math.random()*3)]
   const rest=lanes.filter(x=>x!==open)
   if(Math.random()<.5)rest.reverse()
   const [a,b]=rest
   // Entire rows have a clear lane. Leave a full reaction interval after the
   // longest car, even for a two-lane change at the maximum running speed.
   let length=0
   if(i===1){
    train(-1,d);add('gate',0,d);coins(0,d-3,6,.83);length=18
   }else if(choice<.26){
    train(a,d,1.72);add('bar',b,d);length=30
   }else if(choice<.56){
    ramp(a,d);train(b,d+1);length=26
   }else if(choice<.8){
    train(a,d);train(b,d+2);length=20
   }else{
    add('gate',a,d);add('bar',b,d)
    coins(b,d-5,5,k=>1.11+1.67*Math.sin(k*Math.PI/4),2.5)
   }
   coins(open,d-9,Math.floor((length+15)/2.42),1.086,2.42)
   if(i===2||i===5||i>5&&i%5===0)pickup(open,d+length+9)
   else coins(open,d+length+8,4)
   this.next+=length+Math.max(24,Math.min(33,22+d*.019))
  }
 }
 input(action){
  if(this.dead)return
  if(action==='left'||action==='right'){
   const wanted=clamp(this.target+(action==='left'?-1:1),-1,1)
   if(this.target!==wanted){this.target=wanted;this.sound('lane')}
  }else if(action==='up'){
   this.buffer=.166
   if(this.grounded||this.grace>0)this.jump()
  }else if(action==='down'&&this.power!=='umbrella'){
   this.roll=.647;this.buffer=0;this.vy=-24;this.sound('slide')
  }
 }
 jump(){
  if(this.power==='umbrella')return
  this.roll=this.grace=this.buffer=0;this.vy=11.3;this.grounded=false;this.sound('jump')
 }
 hit(fatal=false){
  if(this.power==='chai'||this.power==='umbrella'||this.stun>0)return
  this.sound('hit');this.shake=.29;this.flash=.32;this.mistakes++
  if(fatal||this.threat>0){
   this.dead=true;return
  }
  this.stun=.93;this.threat=5.2
  this.say(['Aha! Slow coach!','Next stop, my office!','I can see your ID!','No shortcut, boss!'][Math.floor(Math.random()*4)],1.92)
  this.sound('oye')
 }
 collect(o){
  o.taken=true
  if(o.kind==='coin'){
   this.sound('coin',this.coins++);this.burst(o,0xffdf12,5)
  }else{
   this.power=o.kind;this.timer=8;this.roll=this.threat=0
   this.say(({chai:'Two chais, please!',umbrella:'Oi! This isn’t the airport!',magnet:'Save some for the fare!'})[o.kind])
   this.sound('power');this.burst(o,0x51fff2,18)
  }
 }
 update(dt){
  if(this.dead)return
  this.time+=dt
  for(const key of ['shake','speech','timer','stun','threat','buffer','grace','roll','flash'])this[key]=Math.max(0,this[key]-dt)
  if(this.timer<=0&&this.power){
   if(this.power!=='magnet')this.stun=1.15
   this.power=''
  }
  this.speed=(13.6+12.4*(1-Math.exp(-this.dist/702)))*(this.power==='chai'?1.46:1)
  this.dist+=this.speed*dt;this.step+=dt*(11+this.speed*.399)
  this.generate()
  const prevX=this.x
  this.x+=clamp((this.target-this.x)*24,-8.44,8.44)*dt
  if(Math.abs(this.x-this.target)<.001)this.x=this.target
  this.lean+=((this.x-prevX)/dt/8.44-this.lean)*Math.min(1,dt*18)
  let floor=0,auto=0
  for(const o of this.items){
   const z=o.z;o.z=(this.dist-o.d)*o.motion
   const dx=Math.abs(o.x-this.x)
   if(o.kind==='train'){
    if(o.motion>1&&z<-36&&o.z>=-36)this.sound('train')
    if(this.power==='chai'&&dx<.63&&o.z>=-7&&o.z<18)auto=Math.max(auto,roof*clamp(1+o.z/7))
    if(dx>.477||o.z<-.23||o.z>18.23)continue
    // Complete an already requested dodge instead of penalising animation lag.
    if(o.z<2.4&&this.target!==o.x&&(this.x-o.x)*(this.target-o.x)>0)continue
    if(this.y>=roof-.31||this.power==='umbrella'||this.power==='chai'||this.stun>0&&z<-.23){
     floor=roof;continue
    }
    if(z<-.23&&dx<.388){
     this.hit(true)
     if(this.dead)return
     floor=roof
    }else{
     const side=Math.sign(prevX-o.x)||1
     this.target=clamp(o.x+side,-1,1)
     this.x=o.x+.505*side
     this.hit()
     if(this.dead)return
    }
   }else if(o.kind==='ramp'&&dx<.505&&o.z>=0&&o.z<=8.28)floor=Math.max(floor,roof*clamp(o.z/8))
  }
  if(this.power==='umbrella'){
   this.y+= (5.26+.145*Math.sin(this.time*3.1)-this.y)*dt*6
   this.vy=0;this.grounded=false
  }else{
   floor=Math.max(floor,auto)
   if(this.grounded&&this.y-floor>.17){this.grace=.117;this.grounded=false}
   this.vy-=28.5*dt;this.y+=this.vy*dt
   if(this.y<=floor+.001&&this.vy<=0||this.y<floor-.165){
    this.y=floor;this.vy=0;this.grounded=true
    if(this.buffer>0)this.jump()
   }
  }
  this.floor=floor
  for(const o of this.items){
   if(o.taken||o.z<-13||o.z>3)continue
   const dx=Math.abs(o.x-this.x)
   if(o.kind==='bar'||o.kind==='gate'){
    if(dx<.43&&o.z>=-.265&&o.z<.385){
     const dodging=this.target!==o.x&&(this.x-o.x)*(this.target-o.x)>0
     const rising=this.vy>0&&this.y>.24
     const clear=dodging||(o.kind==='bar'?this.y>.80||rising:this.y>2.49||this.roll>0)
     if(!clear){
      o.taken=true;this.hit();this.burst(o,0xff8855,14)
      if(this.dead)return
     }
    }
   }else if(o.kind==='coin'||powerNames.includes(o.kind)){
    const magnet=o.kind==='coin'&&this.power==='magnet'
    const sky=o.kind==='coin'&&this.power==='umbrella'
    if(magnet||sky&&dx<.45){
     const pull=clamp(1+o.z/11)
     o.fly=pull*pull
    }
    if(o.z>=-1.04&&o.z<=1.13&&(magnet||dx<.44&&(sky||Math.abs(o.y-this.y-1.04)<1.65)))this.collect(o)
   }
  }
  this.score=Math.floor(this.dist*2)+10*this.coins
  this.items=this.items.filter(o=>!o.taken&&o.z<(o.kind==='train'?28:o.kind==='ramp'?18:10))
 }
}
