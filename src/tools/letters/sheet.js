import * as T from 'three';
import {paperStock,inkSurface,prepareHand,sides} from './ink.js';
import {isReduced} from '../shared/presentation.js';
import {writingDesk} from './desk.js';
const W=1.24,H=1,folds=['左翼','右翼','上翼','下翼'],bounds=[[-.5,-.23,.23,.5],[-.5,-.22,.22,.5]];
let stock;const tables={};
function woodGrain(night){
 const c=document.createElement('canvas');c.width=960;c.height=660;const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height);let seed=914718;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const bend=7*Math.sin(x*.003+y*.015)+2.5*Math.sin(x*.007-y*.026)+9*Math.exp(-((x-181)**2/19000+(y-510)**2/1600));
   const w=y+bend+.04*x,grain=2.5*Math.sin(w*.15)+1.5*Math.sin(w*.47+x*.001)-3*Math.max(0,Math.sin(w*.81))**9;
   const l=grain+2.5*(seed/4294967296-.5)+11*Math.exp(-((x-280)**2/240000+(y-190)**2/80000));
   const glow=Math.exp(-((x-(night?845:155))**2/220000+(y-85)**2/132000));
   const i=4*(y*c.width+x);im.data[i]=(night?81:112)+l+glow*(night?67:34);im.data[i+1]=(night?68:92)+l*.87+glow*26;im.data[i+2]=(night?56:70)+l*.68+glow*12;im.data[i+3]=255;
 }ctx.putImageData(im,0,0);
 for(const [offset,color] of [[0,'#312a245e'],[2,'#c3aa7f36']]){
   ctx.beginPath();ctx.moveTo(0,583+offset);ctx.bezierCurveTo(280,570+offset,615,596+offset,960,579+offset);ctx.strokeStyle=color;ctx.stroke();
 }return c;
}
function makePaper(host,side){
 stock??=paperStock();const ink=inkSurface(stock,side),blank=document.createElement('canvas');blank.width=stock.width;blank.height=stock.height;
 const ctx=blank.getContext('2d');if(side==='front'){ctx.translate(blank.width,0);ctx.scale(-1,1);}ctx.drawImage(stock,0,0);
 if(side==='back'){const original=inkSurface(stock,'front');original.paint(original.duration);ctx.drawImage(original.canvas,0,0);}
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,12);camera.position.set(0,0,4);
 const root=new T.Group();scene.add(root);root.rotation.set(-.010,.004,-.014);root.position.z=.008;
 const maps=[ink.canvas,blank].map(c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;});
 const mats=maps.map(map=>new T.MeshLambertMaterial({map}));mats.push(new T.MeshLambertMaterial({color:'#b9a788'}));
 const night=side==='back';
 const light=new T.DirectionalLight(night?0xffdaab:0xfff6e9,night?1.62:1.48);light.position.set(night?2.6:-1.8,2.7,4);light.castShadow=true;
 Object.assign(light.shadow.camera,{left:-1.8,right:1.8,top:1.8,bottom:-1.8,near:.1,far:10});
 light.shadow.mapSize.set(1024,1024);light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.0008;light.shadow.bias=-.00012;scene.add(light,new T.AmbientLight(night?0xf1e6d4:0xfffcf4,night?1.64:1.8));
 const desk=writingDesk(scene,tables[side]??=woodGrain(night));
 const sheets=[];
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const x=bounds[0],y=bounds[1],corners=[[x[i],y[j]],[x[i+1],y[j]],[x[i+1],y[j+1]],[x[i],y[j+1]]];
   const vertices=[],uv=[],g=new T.BufferGeometry();function tri(a,b,c,reverse){for(const k of [a,b,c]){
     const [x,y]=corners[k%4];vertices.push([x*W,y*H,k<4?.0009:-.0009]);uv.push(reverse?.5-x:x+.5,y+.5);}}
   tri(0,1,2,false);tri(0,2,3,false);tri(4,6,5,true);tri(4,7,6,true);g.addGroup(0,6,0);g.addGroup(6,6,1);
   for(let k=0;k<4;k++){const n=(k+1)%4;tri(k,k+4,n,false);tri(n,k+4,n+4,false);}g.addGroup(12,24,2);
   const p=new T.Float32BufferAttribute(vertices.flat(),3);g.setAttribute('position',p);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const m=new T.Mesh(g,mats);m.name='LCR'[i]+'BMT'[j];m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);sheets.push({i,j,g,p,vertices});
 }
 const resize=()=>{const {width:w,height:h}=host.getBoundingClientRect();if(!w||!h)return;
   renderer.setSize(w,h,false);const span=Math.max(1.52,1.39*h/w);camera.left=-span*w/h/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();desk.frame(span*w/h,span);renderer.render(scene,camera);};
 const obs=new ResizeObserver(resize);obs.observe(host);resize();
 function pose(a){
   for(const {i,j,g,p,vertices} of sheets){vertices.forEach(([x,y,z],v)=>{
     if(i!==1){const left=i===0,ang=a[left?0:1]*Math.PI*(left?-1:1),hinge=(left?-.23:.23)*W,h=left?.00155:.0038,dx=x-hinge,dz=z-h;
       x=hinge+Math.cos(ang)*dx-Math.sin(ang)*dz;z=h+Math.sin(ang)*dx+Math.cos(ang)*dz;}
     if(j!==1){const top=j===2,ang=a[top?2:3]*Math.PI*(top?1:-1),hinge=(top?.22:-.22)*H,h=top?.0093:.0155,dy=y-hinge,dz=z-h;
       y=hinge+Math.cos(ang)*dy-Math.sin(ang)*dz;z=h+Math.sin(ang)*dy+Math.cos(ang)*dz;}
     p.setXYZ(v,x,y,z);
   });p.needsUpdate=true;g.computeVertexNormals();}
 }
 function stack(){
   for(const {g} of sheets)g.computeBoundingSphere();root.updateWorldMatrix(true,true);
   const ray=new T.Raycaster(root.localToWorld(new T.Vector3(.012,.014,.82)),new T.Vector3(0,0,-1).applyQuaternion(root.quaternion));
   return [...new Set(ray.intersectObjects(root.children,false).map(h=>h.object.name))].join(' ');
 }
 return {ink,pose,stack,write(t){ink.paint(t);maps[0].needsUpdate=true;},render:()=>renderer.render(scene,camera),dispose(){
   obs.disconnect();sheets.forEach(s=>s.g.dispose());mats.forEach(m=>m.dispose());maps.forEach(m=>m.dispose());desk.dispose();light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
 }};
}
export function readLetter(host,{side='front',land,footsteps,closed}){
 host.className='letter-scene';host.dataset.side=side;
 const view=document.createElement('div'),actions=document.createElement('div'),action=document.createElement('button'),transcript=document.createElement('p');
 view.className='letter-view';actions.className='letter-actions';action.type='button';action.textContent='显全';actions.append(action);
 transcript.className='letter-transcript';host.replaceChildren(view,actions,transcript);
 let page,raf,dead=false,state='loading',age=0,last=0,painted=-1;
 const set=s=>{state=s;age=0;host.dataset.phase=s;};
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 function ready(){page.write(page.ink.duration);page.render();set('read');host.dataset.count=page.ink.script.length;transcript.textContent=sides[side].join('');action.disabled=false;action.textContent='收信';}
 function press(){if(state==='write')ready();else if(state==='read'){set('fold');action.disabled=true;action.textContent='收信';}}
 action.onclick=press;action.disabled=true;
 const noRepeat=e=>{if(e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();}};host.addEventListener('keydown',noRepeat);
 function next(now){if(dead)return;const dt=last&&!document.hidden?Math.min(.08,(now-last)/1000):0;last=now;age+=dt;
   const still=isReduced(),step=still?.40:.69,pause=still?.24:.42;
   if(state==='unfold'||state==='fold'){
     const closing=state==='fold',f=[0,0,0,0];let wing=-1;
     for(let k=0;k<4;k++){const slot=closing?k:3-k,start=slot*(step+.12)+(slot>=2?pause:0),u=(age-start)/step;
       const q=still?(u<.45?0:1):ease(u);f[k]=closing?q:1-q;if(u>=0&&u<1)wing=k;}
     page.pose(f);page.render();host.dataset.wing=folds[wing]||'';host.dataset.folds=f.map(x=>x.toFixed(3)).join(',');
     if(f.every(x=>x===0||x===1))host.dataset.stack=page.stack();
     if(age>=4*step+3*.12+pause+.48){if(closing){set('closed');footsteps?.();closed();return;}set('lead');land?.();}
   }else if(state==='lead'&&age>.48){set('write');action.disabled=false;action.focus({preventScroll:true});}
   else if(state==='write'){
     if(still||age>=page.ink.duration)ready();
     else if(age-painted>=1/40||painted<0){page.write(age);page.render();painted=age;host.dataset.count=page.ink.completed;
       transcript.textContent=page.ink.script.slice(0,page.ink.completed).map(x=>x.ch).join('');}
   }
   raf=requestAnimationFrame(next);
 }
 prepareHand.then(()=>{if(dead)return;page=makePaper(view,side);page.write(0);host.dataset.font=page.ink.font;
   if(side==='back'){page.pose([1,1,1,1]);set('unfold');}else{set('write');action.disabled=false;action.focus({preventScroll:true});}
   page.render();raf=requestAnimationFrame(next);});
 return ()=>{dead=true;cancelAnimationFrame(raf);host.removeEventListener('keydown',noRepeat);page?.dispose();host.replaceChildren();};
}
