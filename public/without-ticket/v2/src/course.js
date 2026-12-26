// The route: what stands where, and what the runner is standing on. Same rules every time, new layout every run.
import{rng,stAt,stOf,SEG,PLAT,LIV}from'./world.js';
export const LANE=4,ROOF=4,CSP=.88,CF=1.15,RAMP=9;
export const KIND={ // h: height to clear, d: half depth, t: how to pass
  dabba:{t:'jump',h:.8,d:.5},sacks:{t:'jump',h:.95,d:.4},cart:{t:'jump',h:.95,d:.6},barri:{t:'jump',h:.95,d:.2},luggage:{t:'jump',h:.9,d:.5},bench:{t:'jump',h:.85,d:.5},bags:{t:'jump',h:.45,d:.35},
  sari:{t:'slide',d:.2},hibar:{t:'slide',d:.2},bedroll:{t:'slide',d:.3},tank:{t:'dodge',h:2.2,d:.95},panto:{t:'dodge',h:2,d:1.1},relay:{t:'dodge',h:2.05,d:.5},stall:{t:'dodge',h:2.6,d:1.2},people:{t:'dodge',h:1.7,d:.5},rider:{t:'dodge',h:1.8,d:.35}};
const MID=['roof','mix','coach','ground','roof','mix','coach','roof','mix','roof','roof','coach','mix','ground','roof','coach','mix','roof','roof','roof','coach'],ISL=new Set([3,8,13,17]);
export const speedAt=D=>14.5+10.5*(1-Math.exp(-D/3300));
export class Course{
  constructor(seed,from=0){this.r=rng(seed);this.trains=[];this.obs=[];this.coins=[];this.pw=[];this.areas=[];this.path=1;this.gen=0;this.nextPw=from+140;this.from=from;this.mv=[];
    for(let i=0;i<=21;i++){const s=stAt(i);const add=(t,a,b)=>{const p=this.areas[this.areas.length-1];if(p&&p.t==t&&t=='roof'&&p.s1==a)p.s1=b;else this.areas.push({t,s0:a,s1:b,i})};
      if(i==0)add('roof',-60,s+PLAT);else add(ISL.has(i)?'island':'roof',s,s+PLAT);if(i<21)add(MID[i],s+PLAT,s+SEG)}
    this.end=stAt(21)+PLAT-14}
  area(s){for(const a of this.areas)if(s>=a.s0&&s<a.s1)return a;return this.areas[this.areas.length-1]}
  isle(s){const a=this.area(s);return a.t=='island'}
  // lane spacing: lanes squeeze together to enter a coach
  coachSpan(a){const n=Math.floor((a.s1-a.s0-62)/20);return[a.s0+34,a.s0+34+n*20]}
  spacing(s){const a=this.area(s);if(a.t!='coach')return LANE;const[c0,c1]=this.coachSpan(a);const k=s<c0-22?0:s<c0-8?(s-c0+22)/14:s<c1+1?1:s<c1+15?1-(s-c1-1)/14:0;const e=k*k*(3-2*k);return LANE+(CSP-LANE)*e}
  inCoach(s){const a=this.area(s);if(a.t!='coach')return 0;const[c0,c1]=this.coachSpan(a);return s>c0-1.5&&s<c1+1.5?1:0}
  floor(x,s,y){ // height of the surface below (x,s) for feet at y; also the solid thing in the way, if any
    const a=this.area(s);let g=0,solid=null,mat='gravel';
    if(a.t=='island'){const u=Math.min((s-a.s0)/10,(a.s1-s)/10,1);g=1.1*Math.max(0,u);mat='stone';return{g,solid,mat}}
    if(a.t=='coach'){const[c0,c1]=this.coachSpan(a);if(s>=c0&&s<=c1)return{g:CF,solid,mat:'metal'};if(s>c0-6&&s<c0&&Math.abs(x)<1.8)return{g:CF*(s-c0+6)/6,solid,mat:'metal'};return{g:0,solid,mat}}
    for(const t of this.trains){if(s>t.s1+.01||s<t.s0-(t.ramp?RAMP:0))continue;const lx=(t.lane-1)*LANE;if(Math.abs(x-lx)>1.95)continue;
      if(s<t.s0){g=ROOF*(s-t.s0+RAMP)/RAMP;mat='metal';if(y<g-1.4)g=0;continue}
      if(y>ROOF-.75){g=ROOF;mat='metal'}else solid=t}
    return{g,solid,mat}}
  // ---- building the route ahead of the runner
  ensure(to){while(this.gen<this.areas.length&&this.areas[this.gen].s0<to){this.make(this.areas[this.gen],this.areas[this.gen-1],this.areas[this.gen+1]);this.gen++}}
  pick(a){return a[Math.floor(this.r()*a.length)]}
  step(s){const d=Math.max(0,s-this.from);return speedAt(s)*(1.34-.34*Math.min(1,d/3800))}
  nextPath(allowed=[0,1,2]){const o=[this.path-1,this.path,this.path+1].filter(l=>allowed.includes(l));this.path=o.length?this.pick(o):allowed[0];return this.path}
  coinLine(l,s0,s1,base,arc){const n=Math.floor((s1-s0)/2.3);for(let i=0;i<=n;i++){const s=s0+i*2.3;this.coins.push({lane:l,s,y:base+.95,on:1})}if(arc!=null){for(let i=-2;i<=2;i++)this.coins.push({lane:l,s:arc+i*1.9,y:base+1.05+1.45*(1-(i/2.6)**2),on:1})}}
  row(s,base,sets,allowed=[0,1,2],prev=s-18){const p=this.nextPath(allowed),hard=Math.min(1,Math.max(0,s-this.from)/3000);const kinds=[null,null,null];const j=()=>this.pick(sets.jump),sl=()=>this.pick(sets.slide),dg=()=>this.pick(sets.dodge);
    const x=this.r();const mine=x<.34?null:x<.70?j():sl();kinds[p]=mine;for(const l of allowed)if(l!=p){const q=this.r();kinds[l]=q<.18+.15*(1-hard)?null:q<.55?dg():q<.8?j():sl()}
    allowed.forEach(l=>{if(kinds[l])this.obs.push({k:kinds[l],lane:l,s,base,n:this.r()})});
    const jump=mine&&KIND[mine].t=='jump';if(this.r()<.72)this.coinLine(p,prev+7,s-(jump?6:mine?2:4),base,jump?s:null);
    if(s>this.nextPw){const l=allowed.find(l=>!kinds[l])??p;if(!kinds[l]||l==p){this.pw.push({k:this.pick(['chai','magnet','umbrella','pass']),lane:l,s:s-this.step(s)*.5,y:base+1.1,on:1});this.nextPw=s+230+this.r()*90}}
    return p}
  make(a,pv,nx){const R=this.r;const roofS={jump:['dabba','sacks','dabba'],slide:['sari','hibar'],dodge:['tank','panto','tank']},groundS={jump:['cart','barri','sacks'],slide:['hibar','sari'],dodge:['relay','tank']},platS={jump:['luggage','bench','luggage'],slide:['hibar'],dodge:['stall','people','people']},coachS={jump:['bags'],slide:['bedroll'],dodge:['rider']};
    const last=a.i==21;
    if(a.t=='roof'){const fromRoof=!pv||pv.t=='roof';let s=fromRoof?a.s0:a.s0+22;const toRoof=false;const end=last?this.end+4:a.s1-6;
      const first=s;const cuts=[];let prev=Math.max(s,this.from+4);let q=Math.max(s+(fromRoof&&a.i==0?30:26),this.from+48);
      while(q<end-10){if(q-(cuts.length?cuts[cuts.length-1]:first)>95&&q>this.from+170&&R()<.42&&end-q>45){cuts.push(q);if(R()<.7)this.coinLine(this.nextPath(),prev+7,q-7,ROOF,q);prev=q+6;q+=this.step(q)*1.1;continue}
        if(!(last&&q>end-30))this.row(q,ROOF,roofS,[0,1,2],prev);prev=q;q+=this.step(q)}
      const marks=[first,...cuts,end];for(let l=0;l<3;l++){const liv=Math.floor(R()*4);for(let c=0;c<marks.length-1;c++){const g=c?3+R()*.6:0,h=c<marks.length-2?3+R()*.6:0;this.trains.push({lane:l,s0:marks[c]+g,s1:marks[c+1]-h,liv:c?Math.floor(R()*4):liv,ramp:c==0&&!fromRoof&&(l!=(this.path+2)%3||R()<.4),seed:R()})}}
    }else if(a.t=='island'){let q=a.s0+30,prev=a.s0+4;while(q<a.s1-16){this.row(q,1.1,platS,[0,1,2],prev);prev=q;q+=this.step(q)*1.05}
    }else if(a.t=='ground'){const ml=this.path==0?2:0;const al=[0,1,2].filter(l=>l!=ml);if(!al.includes(this.path))this.path=1;let q=a.s0+34,prev=a.s0+14;while(q<a.s1-14){this.row(q,0,groundS,al,prev);prev=q;q+=this.step(q)*1.05}
      for(let k=0;k<2;k++)this.trains.push({lane:ml,s0:a.s0+165+k*105,s1:a.s0+165+k*105+60,L:60,v:-13,at:a.s0-70,liv:Math.floor(R()*4),seed:R(),mov:1,lo:a.s0+6})
    }else if(a.t=='mix'){let s=a.s0+30;for(let k=0;k<2;k++){const tl=this.pick([0,1,2]),L=54,s0=s+RAMP;if(s0+L>a.s1-8)break;this.trains.push({lane:tl,s0,s1:s0+L,liv:Math.floor(R()*4),ramp:true,seed:R()});
        this.coinLine(tl,s+1,s+1,.4);for(let i=0;i<4;i++)this.coins.push({lane:tl,s:s+1.5+i*2.1,y:(1.5+i*2.1)/RAMP*4+.95,on:1});this.coinLine(tl,s0+6,s0+L*.45,ROOF);if(R()<.8)this.obs.push({k:this.pick(roofS.jump),lane:tl,s:s0+L*.62,base:ROOF,n:R()});
        const al=[0,1,2].filter(l=>l!=tl);if(!al.includes(this.path))this.path=al[0];let q=s0+9;while(q<s0+L-6){this.row(q,0,groundS,al);q+=this.step(q)*1.08}s=s0+L+18;this.path=1}
    }else if(a.t=='coach'){const[c0,c1]=this.coachSpan(a);this.coinLine(1,a.s0+14,c0-3,.2);let q=c0+15,prev=c0;while(q<c1-6){this.row(q,CF,coachS,[0,1,2],prev);prev=q;q+=this.step(q)*.92}this.path=1}
  }
  tick(D,dt){for(const t of this.trains)if(t.mov&&D>t.at&&!t.off){t.s0+=t.v*dt;t.s1+=t.v*dt;if(!t.horn&&t.s0-D<95&&t.s0>D){t.horn=1;this.onHorn&&this.onHorn(t)}if(!t.pass&&t.s0<D+3){t.pass=1;this.onPass&&this.onPass(t)}if(t.s1<D-40)t.off=1}
    const cut=D-45;if((this._c=(this._c||0)+dt)>1){this._c=0;this.trains=this.trains.filter(t=>t.s1>cut);this.obs=this.obs.filter(o=>o.s>cut);this.coins=this.coins.filter(c=>c.s>cut&&c.on);this.pw=this.pw.filter(c=>c.s>cut&&c.on)}}
  laneX(l,s){return(l-1)*this.spacing(s)}
  // everything that can stop the runner: drawn before the scenery, so a full pool can never hide it
  drawObs(w,D,view){const P=w.pools,Z=s=>-(s-D);
    for(const o of this.obs){if(o.s<D-30||o.s>D+view*.7)continue;const x=this.laneX(o.lane,o.s),z=Z(o.s);
      if(o.k=='people'){w.group(P,x,o.base,z,o.n)}else if(o.k=='rider')w.rider(P,x,o.base,z,o.n);else if(o.k=='stall')P.draw('stall',x,o.base,z,-Math.PI/2+.0,[[.75,.08,.06],[.05,.3,.18],[.05,.2,.5]][Math.floor(o.n*3)],[.95,.9,.75]);else if(o.k=='bench')P.draw('bench',x,o.base,z,-Math.PI/2);
      else{P.draw(o.k,x,o.base-(o.base?0:.06)-(o.k=='panto'?3.88:0),z,0,null,null,1,1,1,o.n);if(o.k=='panto')P.draw('ebox',x,o.base,z);if(o.k=='hibar')P.draw('danger',x,o.base+1.835-(o.base?0:.06),z+.075)}}}
  draw(w,D,view,t){const P=w.pools,Z=s=>-(s-D);
    for(const a of this.areas){if(a.s1<D-40||a.s0>D+view)continue;
      if(a.t=='island'){P.draw('iramp',0,0,Z(a.s0));P.draw('iramp',0,0,Z(a.s1),Math.PI);for(let s=a.s0+10;s<a.s1-10;s+=20){const f=Math.min(20,a.s1-10-s)/20;P.draw('island',0,0,Z(s),0,null,null,1,1,f);if(f==1){P.draw('icanopy',0,0,Z(s),0,a.i%2?[.30,.46,.36]:[.28,.42,.55],[.70,.67,.58])}}
        const k=a.i%2;for(const s of[a.s0+18,a.s0+70])for(const x of[-5.0,5.0]){P.draw('nameboard',x,1.1,Z(s),Math.PI/2);P.draw('st'+k,x,3.65,Z(s)+.08)}for(const s of[a.s0+38,a.s0+88]){P.draw('ledboard',0,.95,Z(s),Math.PI/2);P.draw('led'+k,0,4.6,Z(s)+.15)}
        if(w.crowd)for(let q=0;q<14;q++){const h=(q*.618+a.i*.37)%1;w.crowd(P,(q%2?1:-1)*(5.35+h*.4),1.1,Z(a.s0+12+q*7.2),h,q%2?1:-1)}}
      if(a.t=='coach'){const[c0,c1]=this.coachSpan(a);for(let s=c0;s<c1-1;s+=20)P.draw('coachin',0,0,Z(s),0,...LIV[a.i%4],1,1,1,a.i*.13+s*.01);P.draw('ramp',0,0,Z(c0-6),0,null,null,.62,CF/4,6/9)
        if(w.crowd)for(let s=c0;s<c1-1;s+=20)for(const sd of[-1,1])for(const d of[6.0,7.3,12.8,14.1,18.9])w.seat(P,sd*1.42,CF+.47,Z(s+d),(d*3.7+s)%1,sd)}}
    for(const t of this.trains){if(t.off||t.s1<D-40||t.s0>D+view)continue;const x=(t.lane-1)*LANE,L=t.s1-t.s0,n=Math.max(1,Math.round(L/20)),k=L/n/20;for(let c=0;c<n;c++){const s=t.s0+c*20*k;if(s+20<D-30||s>D+view)continue;P.draw(c==0?'cab':'coach',x,0,Z(s),0,...LIV[t.liv],1,1,k,(t.seed+c*.17)%1)}
      if(t.ramp)P.draw('ramp',x,0,Z(t.s0-RAMP));if(t.s0>D-5)P.draw('dest'+(t.mov?1:0),x,3.42,Z(t.s0)-.36+.52,0,null,null,1,1,1,0,-.5)}
    const sp=t*3.2;for(const c of this.coins)if(c.on&&c.s>D-6&&c.s<D+130){P.draw('coin',c.x??this.laneX(c.lane,c.s),c.yy??c.y,c.z??Z(c.s),sp+c.s*.25)}
    for(const p of this.pw)if(p.on&&p.s>D-6&&p.s<D+150){const x=this.laneX(p.lane,p.s);P.draw('p_'+p.k,x,p.y+Math.sin(t*3+p.s)*.1,Z(p.s),t*2.2,null,null,1.5,1.5,1.5);w.halo(x,p.y,Z(p.s),p.k)}}
}
