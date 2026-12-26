import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const PI=Math.PI,clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v)),mix=(a,b,t)=>a+(b-a)*t
export function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g
}
const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,14,10), low=new T.IcosahedronGeometry(1,0)
const paint=new T.MeshLambertMaterial({vertexColors:true})
const geos=new Map()
function cached(key,create){if(!geos.has(key))geos.set(key,create());return geos.get(key)}
function piece(p,geo,c,x,y,z,w=1,h=1,d=1){
 const m=new T.Mesh(geo,paint);m.userData.c=c;m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
 if(r)return piece(p,cached([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z)
 return piece(p,cube,c,x,y,z,w,h,d)
}
export const oval=(p,c,x,y,z,w,h,d)=>piece(p,ball,c,x,y,z,w,h,d)
export const rock=(p,c,x,y,z,w,h,d)=>piece(p,low,c,x,y,z,w,h,d)
export function tube(p,c,x,y,z,r,h,top=r,n=12){
 return piece(p,cached('t'+[top/r,n].join(),()=>new T.CylinderGeometry(top/r,1,1,n)),c,x,y,z,r,h,r)
}
export function line(p,c,a,b,r,n=8,end=r){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a))
 const m=tube(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),end,n)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
// Flatten static pieces within each joint or scenery block into a single draw.
export function bake(p,cast=true,receive=true){
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert(),mat=new T.Matrix4(),normal=new T.Matrix3(),v=new T.Vector3(),color=new T.Color()
 const verts=[],norms=[],cols=[],idx=[],pieces=[]
 p.traverse(m=>{if(m.userData.c!==undefined)pieces.push(m)})
 for(const m of pieces){
  const geo=m.geometry,{position,normal:n}=geo.attributes,offset=verts.length/3
  mat.multiplyMatrices(inv,m.matrixWorld);normal.getNormalMatrix(mat);color.set(m.userData.c)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(mat);verts.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal);norms.push(v.x,v.y,v.z)
   cols.push(color.r,color.g,color.b)
  }
  if(geo.index)for(const i of geo.index.array)idx.push(i+offset)
  else for(let i=0;i<position.count;i++)idx.push(offset+i)
  m.removeFromParent()
 }
 if(!verts.length)return
 const geo=new T.BufferGeometry()
 for(const [name,arr] of [['position',verts],['normal',norms],['color',cols]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3))
 geo.setIndex(idx);geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,paint);mesh.castShadow=cast;mesh.receiveShadow=receive;p.add(mesh);return mesh
}
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
const plane=new T.PlaneGeometry(),labels=new Map()
export function label(p,txt,x,y,z,w,h,fg='#fff',bg='#102345',ry=0){
 const key=[txt,w/h,fg,bg].join()
 if(!labels.has(key)){
  const map=texture(Math.round(128*w/h),128,(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font='1000 88px Arial, sans-serif';c.fillText(txt,W/2,70,W*.92)
  })
  labels.set(key,new T.MeshBasicMaterial({map}))
 }
 const m=new T.Mesh(plane,labels.get(key));p.add(m);m.scale.set(w,h,1);m.position.set(x,y,z);m.rotation.y=ry;return m
}
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{
 const grad=c.createRadialGradient(64,64,2,64,64,64);grad.addColorStop(0,'#211534b0');grad.addColorStop(.58,'#24173780');grad.addColorStop(1,'#21153400');c.fillStyle=grad;c.fillRect(0,0,128,128)
})})
export function shadow(p,w,d){
 const m=new T.Mesh(plane,shade);p.add(m);m.rotation.x=-PI/2;m.scale.set(w,d,1);m.position.y=.025;return m
}
