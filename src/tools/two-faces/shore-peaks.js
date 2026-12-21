import {T,world} from '../first-scroll/palette.js';
import {femur,ribs,skull,steel} from '../rainbow-trial/ridge-ossuary.js';
import {isReduced} from '../shared/presentation.js';
import stations from '../../../stations.json';
import {sliced} from '../rainbow-trial/stall-sign.js';
// Sample the actual two reliefs. Each exposed course has a second course
// beneath it; gaps between ribs reveal bone instead of the green source mesh.
export function shorePeaks(id,book,api){
 const relief=world.children.filter(o=>['Principal shore ridge','Mineral ridge','Distant ink ridge'].includes(o.name));
 if(location.search.includes('survey=1')){
   const masks=relief.map((o,i)=>new T.MeshBasicMaterial({color:new T.Color('rgb(255,'+(5+i*10)+',255)'),fog:false,toneMapped:false,side:T.DoubleSide}));
   window.sampleRelief=()=>{const original=relief.map(o=>[o.material,o.visible]);const result=relief.map((o,i)=>({i,name:o.name,pixels:0,center:0}));
     try{relief.forEach((o,i)=>{o.visible=true;o.material=masks[i];});api.capture(false,canvas=>{
       const c=document.createElement('canvas');c.width=256;c.height=155;const ctx=c.getContext('2d');ctx.drawImage(canvas,0,0,256,155);const p=ctx.getImageData(0,0,256,155).data;
       for(let j=0;j<p.length;j+=4){if(p[j]<249||p[j+2]<249)continue;
         const i=Math.round((p[j+1]-5)/10);if(!result[i]||Math.abs(p[j+1]-(5+i*10))>2)continue;
         result[i].pixels++;if((j/4)%256>28&&(j/4)%256<224)result[i].center++;} });}
     finally{relief.forEach((o,i)=>{[o.material,o.visible]=original[i];});}return result;};
 }
 const picks=stations[id]?.map(s=>s.index);
 const sources=picks?picks.map(i=>relief[i]):relief.filter(o=>o.name==='Principal shore ridge');
 if(sources.length!==2)return ()=>{};
 const primitive=[femur(),ribs(),skull(),steel(true)],mat=new T.MeshLambertMaterial({color:0xffffff});
 const peaks=sources.map((src,n)=>{
   const pos=src.geometry.attributes.position;src.geometry.computeBoundingBox();const box=src.geometry.boundingBox,root=new T.Group();world.add(root);
   const piles=primitive.map(()=>[]),d=new T.Object3D();let random=Number(id.slice(-2))*6391+n*5167;
   const rand=()=>((random=(random*1664525+1013904223)>>>0)/4294967296);
   const cell=1.75,heights=new Map(),idx=(x,z)=>Math.round(x/cell)+':'+Math.round(z/cell);
   // Original shore grid has 77 samples on each transverse row. Rasterise
   // its triangles so narrow saddles are not bridged by an AABB fill.
   const ix=src.geometry.index.array;
   for(let k=0;k<ix.length;k+=3){
     const a=ix[k],b=ix[k+1],c=ix[k+2],ax=pos.getX(a),az=pos.getZ(a),bx=pos.getX(b),bz=pos.getZ(b),cx=pos.getX(c),cz=pos.getZ(c);
     const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(den)<.0001)continue;
     for(let i=Math.ceil(Math.min(ax,bx,cx)/cell);i<=Math.floor(Math.max(ax,bx,cx)/cell);i++)
     for(let j=Math.ceil(Math.min(az,bz,cz)/cell);j<=Math.floor(Math.max(az,bz,cz)/cell);j++){
       const x=i*cell,z=j*cell,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den;
       if(u<0||v<0||u+v>1)continue;const h=u*pos.getY(a)+v*pos.getY(b)+(1-u-v)*pos.getY(c);
       heights.set(i+':'+j,Math.max(heights.get(i+':'+j)??-4,h));}
   }
   for(const [key,h] of heights){
     const [i,j]=key.split(':').map(Number),x=i*cell,z=j*cell;
     const min=Math.min(...[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>heights.get(idx(x+a*cell,z+b*cell))??-.8));
     for(let y=Math.max(-.65,min-1.45);y<=h+.2;y+=.94){
       const r=rand(),k=r<.49?0:r<.77?1:r<.975?2:3;
       d.position.set(x+(rand()-.5)*.69,Math.min(y,h-.21),z+(rand()-.5)*.71);
       d.rotation.set(rand()*.9,(rand()-.5)*Math.PI,(rand()-.5)*.72);d.scale.setScalar(.77+rand()*.46);d.updateMatrix();piles[k].push(d.matrix.clone());
     }
   }
   piles.forEach((ps,k)=>{const m=new T.InstancedMesh(primitive[k],mat,ps.length);ps.forEach((p,i)=>{m.setMatrixAt(i,p);
     m.setColorAt(i,new T.Color(k===3?'#88918a':['#baae93','#c9bda2','#a69883'][i%3]).multiplyScalar(.84+.19*rand()));});m.computeBoundingSphere();root.add(m);});
   root.visible=false;
   const u={floor:{value:box.min.y},bands:{value:new T.Vector4()},shift:{value:0}};
   return {root,src,u,height:box.max.y-box.min.y,original:src.material,frontCut:sliced(src.material,false,u),backCut:sliced(mat,true,u),split:false,
     center:box.getCenter(new T.Vector3()).toArray(),id:id+'-'+(n?'B':'A'),count:piles.map(p=>p.length)};
 });
 let t=0;
 const names=new Set(['Broken dwelling','Other register','Carpal arch','Breached west room','Missing household','Bare bearer']);
 const evidence=[],point=new T.Vector3();world.traverse(o=>{if(names.has(o.name)&&o.children.length)evidence.push(o);});
 // The peg hand and the missing cell have known local register periods.
 // Leave their entire return stroke clear, rather than truncating a peak
 // that happened to start during the foreground hold.
 const tuned=id==='SEC-02'||id==='SEC-06',stride=id==='SEC-06'?7.6:8,lead=tuned?5.04:3,period=tuned?stride*2:18;
 const tick=dt=>{t+=dt;const u=t%period;
   const done=book.storyCount(id)===(id==='SEC-03'||id==='SEC-01'||id==='SEC-05'?2:1);
   const cameraDir=api.camera.getWorldDirection(new T.Vector3());
   const competing=evidence.some(o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;
     o.getWorldPosition(point);point.y+=.45;point.project(api.camera);return point.z>0&&point.z<1&&Math.abs(point.x)<.73&&Math.abs(point.y)<.78;});
   peaks.forEach((p,i)=>{
     const to=new T.Vector3(...p.center).sub(api.camera.position).normalize();
     // Only the peak the player is looking up at can turn. Looking down at a
     // nearby evidence object, or entering a held comparison, cancels it.
     const selectedAngle=stations[id][i].angle,aligned=Math.cos(api.yaw()-selectedAngle)>.978;
     const visible=!location.search.includes('survey=1')&&!done&&!competing&&!world.userData.observing&&(cameraDir.dot(to)>.93||aligned)&&cameraDir.y>-.24&&
       (isReduced()?cameraDir.dot(to)>.993:u>lead+i*stride&&u<lead+i*stride+2.30);
     const edge=u-(lead+i*stride),split=visible&&!isReduced()&&(edge<.19||edge>2.09);
     if(split!==p.split){p.src.material=split?p.frontCut:p.original;for(const m of p.root.children)m.material=split?p.backCut:mat;p.split=split;}
     if(split){const q=(Math.floor(edge*13)&1)!==0;p.u.bands.value.set(...(q?[.13,.32,.59,.85]:[.26,.34,.69,.78])).multiplyScalar(p.height);p.u.shift.value=q?-.39:.27;}
     p.root.visible=visible;p.src.visible=!visible||split;
   });
   if(location.search.includes('inspect=1'))window.shoreView=peaks.map((p,i)=>({id:p.id,center:p.center,count:p.count,back:p.root.visible&&!p.split,cut:p.split,until:(lead+i*stride-u+period)%period}));
 };
 tick.dispose=()=>{for(const p of peaks){p.src.material=p.original;for(const o of p.root.children)o.material=mat;p.frontCut.dispose();p.backCut.dispose();}
   delete window.shoreView;delete window.sampleRelief;};
 return tick;
}
