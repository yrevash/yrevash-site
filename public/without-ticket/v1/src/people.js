// Real people: skinned characters, movement blending, and the still crowd.
import * as T from 'three';import{GLTFLoader}from'../vendor/addons/loaders/GLTFLoader.js';import{clone}from'../vendor/addons/utils/SkeletonUtils.js';import{MeshoptDecoder}from'../vendor/addons/libs/meshopt_decoder.module.js';import{hazePatch}from'./gfx.js';
const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const cache={};let clips=null;
export const load=n=>cache[n]??=L.loadAsync(`assets/char/${n}.glb`);
export async function loadClips(){if(clips)return clips;const g=await load('anims');clips={};for(const a of g.animations)clips[a.name]=a;return clips}
const skin=m=>{const n=new T.MeshStandardMaterial({map:m.map,normalMap:m.normalMap,normalScale:m.normalScale,roughness:.78,metalness:0,color:m.color,alphaTest:m.alphaTest||(m.transparent?.4:0),side:m.side,vertexColors:m.vertexColors});if(n.map)n.map.anisotropy=4;return hazePatch(n,s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWet;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.42,uWet*.7);').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=mix(1.,.72,uWet);')})};
const LOOP=new Set(['idle','run','run_tc','fall','slide','caught','cheer','tc_shout','tc_tired']);
export class Actor{
  static async make(name,scene){const[g,c]=await Promise.all([load(name),loadClips()]);return new Actor(name,clone(g.scene),c,scene)}
  constructor(name,obj,c,scene){this.name=name;this.o=new T.Group();this.o.add(obj);obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.material=Array.isArray(m.material)?m.material.map(skin):skin(m.material)}if(/Head$/.test(m.name))this.head=m;if(/Spine1$/.test(m.name))this.spine=m});
    this.mx=new T.AnimationMixer(obj);this.a={};for(const k in c){const a=this.mx.clipAction(c[k]);if(!LOOP.has(k)){a.setLoop(T.LoopOnce);a.clampWhenFinished=true}this.a[k]=a}this.cur=null;scene.add(this.o)}
  play(k,f=.12,ts=1,from=0){if(!this.a[k])k={slide_in:'slide',lookback:'run',roll:'run',run_tc:'run',fall:'jump',tc_shout:'idle',tc_tired:'idle',caught:'idle',cheer:'idle',hit:'idle',stumble:'run'}[k]||'idle';const n=this.a[k];if(!n)return;if(this.cur==k){n.timeScale=ts;return}const p=this.a[this.cur];n.reset();n.time=from;n.enabled=true;n.timeScale=ts;n.setEffectiveWeight(1);n.play();if(p&&f>0)n.crossFadeFrom(p,f,false);else if(p)p.stop();this.cur=k;this.at=0}
  dur(k){return this.a[k]?this.a[k].getClip().duration:.5}
  tick(dt){this.at+=dt;this.mx.update(dt)}
  headPos(v){return this.head?this.head.getWorldPosition(v):v.copy(this.o.position).add(new T.Vector3(0,1.7,0))}
}
export async function loadCrowd(w){let g;try{g=await load('crowd')}catch{return false}const names=[];g.scene.updateMatrixWorld(true);
  g.scene.traverse(m=>{if(!m.isMesh)return;const nm=m.name.startsWith('crowd')?m.name:m.parent.name;const geo=m.geometry.clone();for(const k of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);
    const f=k=>{const a=geo.attributes[k],n=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)n[i*a.itemSize+j]=a.getComponent(i,j);geo.setAttribute(k,new T.BufferAttribute(n,a.itemSize))};f('position');f('normal');f('uv');geo.applyMatrix4(m.matrixWorld);
    const mt=(loadCrowd.mat??=skin(m.material));w.pools.add(nm,geo,46,{mat:mt});names.push(nm)});
  const stand=names.filter(n=>/phone|bag|walk|chai/.test(n)),sit=names.filter(n=>/sit/.test(n)),hold=names.filter(n=>/handle/.test(n));if(!stand.length)return false;const pk=(a,h)=>a[Math.floor(h*997)%a.length];
  w.crowd=(P,x,y,z,h,sd)=>{const n=pk(stand,h);const s=.94+h*.1;P.draw(n,x,y,z,(sd>0?1:-1)*(1.2+h*1.1)+(h>.6?1.6:0),null,null,s,s,s)};
  w.seat=(P,x,y,z,h,sd)=>{if(h>.72||!sit.length)return;P.draw(pk(sit,h),x,y,z,sd>0?Math.PI/2:-Math.PI/2)};
  w.group=(P,x,y,z,h)=>{P.draw(pk(stand,h),x-.75,y,z,2.4+h);P.draw(pk(stand,h+.31),x+.1,y,z-.25,3.4+h);P.draw(pk(stand,h+.67),x+.85,y,z+.1,-2.2-h)};
  w.rider=(P,x,y,z,h)=>{P.draw(pk(hold.length?hold:stand,h),x,y,z,h>.5?1.4:-1.4)};return true}
