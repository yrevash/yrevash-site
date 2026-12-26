// All voices and percussion come from oscillators and filtered noise.
let ctx,out,hiss,beat=0,next=0,playing=false
export let muted=false
try{muted=localStorage.wtMuted==='yes'}catch{}
export function unlock(){
 if(!ctx){
  ctx=new AudioContext()
  out=ctx.createGain();out.gain.value=muted?0:.54;out.connect(ctx.destination)
  hiss=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 }
 if(ctx.state==='suspended')ctx.resume()
}
export function toggle(){
 unlock();muted=!muted;out.gain.setTargetAtTime(muted?0:.54,ctx.currentTime,.01)
 try{localStorage.wtMuted=muted?'yes':'no'}catch{}
}
function voice(f,end,d,v,type='sine',delay=0,filter=0,q=1){
 const t=ctx.currentTime+delay,g=ctx.createGain(),o=f?ctx.createOscillator():ctx.createBufferSource()
 if(f){
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 }else o.buffer=hiss
 if(filter){
  const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=filter;b.Q.value=q;o.connect(b);b.connect(g)
 }else o.connect(g)
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(d*.14,.016));g.gain.exponentialRampToValueAtTime(.0001,t+d)
 g.connect(out);o.start(t);o.stop(t+d+.008)
}
export function music(on){playing=on;beat=0;next=0}
export function tick(speed){
 if(!ctx||!playing||muted)return
 const now=ctx.currentTime
 if(next<now)next=now+.012
 while(next<now+.105){
  const i=beat%32,u=next-now,r=[146.83,174.61,130.81,164.81][Math.floor(beat/16)%4]
  if([0,3,6].includes(i%8)){
   voice(160,44,.225,.5,'sine',u)
   voice(r/2,r/2,.31,.172,'triangle',u)
  }
  if(i%4===2){voice(352,197,.145,.174,'sine',u);voice(0,0,.12,.17,'',u,1200)}
  if(i%2===1)voice(0,0,.075,.096,'',u,7600)
  const note=beat%128>=64?[17,19,-1,22,24,-1,22,17,15,-1,12,14,15,-1,19,-1,22,-1,19,17,15,14,-1,10,12,-1,-1,10,7,-1,10,-1][i]:[12,-1,15,19,-1,22,19,-1,14,-1,-1,17,15,-1,12,-1,19,-1,22,24,-1,19,-1,17,15,14,-1,12,-1,10,12,-1][i]
  if(note>=0){
   const f=293.66*2**(note/12)
   voice(f*1.021,f,.23,.082,'triangle',u)
   voice(f*2,f*2,.114,.033,'sine',u)
   voice(f,f,.18,.024,'triangle',u+.181)
  }
  next+=.134-.00079*speed;beat++
 }
}
export function fx(name,index=0){
 if(!ctx||muted)return
 if(name==='boots'){
  voice(index%2?107:133,55,.127,.247,'sine',.032)
  voice(0,0,.084,.118,'',.042,1661)
 }else if(name==='coin'){
  const f=987.77*2**([0,3,5,7,10][index%5]/12)
  voice(f,f,.144,.235);voice(f*1.498,f*1.498,.258,.102,'sine',.048)
 }else if(name==='jump')voice(313,893,.23,.19,'triangle')
 else if(name==='lane'||name==='slide')voice(0,0,.184,.198,'',0,name==='lane'?1802:720)
 else if(name==='power')for(let j=0;j<6;j++)voice(330*2**(j/4),332*2**(j/4),.332,.226,'triangle',j*.062)
 else if(name==='train')for(const f of [294,369])voice(f,f*.88,.87,.123,'sawtooth',0,540)
 else if(name==='stamp'){voice(174,40,.293,.75);voice(0,0,.16,.56,'',0,913)}
 else if(name==='hit'){voice(0,0,.232,.563,'',0,634);voice(246,42,.325,.601,'triangle')}
 else if(name==='whistle'){
  for(const t of [0,.164]){voice(1540,1893,.292,.15,'sine',t);voice(1557,1903,.218,.115,'sine',t)}
 }else if(name==='oye'||name==='catch'){
  // Pitch contour with parallel vowel formants for the checker's call.
  const vowel=(f,end,t,d,a,b)=>{
   for(const hz of [a,b,2650])voice(f,end,d,hz===2650?.172:.57,'sawtooth',t,hz,5)
   voice(f,end,d,.136,'triangle',t)
  }
  vowel(178,321,0,.224,480,880);vowel(293,181,.156,.346,549,2042)
  if(name==='catch'){
   for(const t of [.589,.823]){voice(0,0,.068,.27,'',t,4020);vowel(214,t>.7?117:267,t+.033,.216,388,t>.7?1536:2250)}
   for(const t of [1.29,1.48,1.68])vowel(179,108,t,.169,783,1189)
  }
 }
}
