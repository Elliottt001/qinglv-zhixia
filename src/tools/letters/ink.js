import {routes} from './hand.js';
import sides from '../../../letter-text.cjs';
import front from './art/front.png';
import back from './art/back.png';
export {sides};
const S=78,cache=new Map(),pages={};
export const prepareHand=Promise.all(Object.entries({front,back}).map(async([side,url])=>{const pic=new Image();pic.src=url;await pic.decode();pages[side]=pic;}));
const canvas=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function glyph(ch,side,x0,y0,size){
 if(cache.has(ch))return cache.get(ch);
 const c=canvas(S),ctx=c.getContext('2d',{willReadFrequently:true}),strokes=routes(ch);
 // Dense centreline samples give each ink pixel a time of arrival. An
 // intersecting stroke keeps the ink deposited by the earlier stroke.
 const tips=[];let length=0;
 for(const path of strokes){let prev=null;for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],steps=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*S/1.9));
   for(let j=0;j<=steps;j++){const t=j/steps,x=7+(a[0]+(b[0]-a[0])*t)*63,y=7+(a[1]+(b[1]-a[1])*t)*63;
     length+=prev?Math.hypot(x-prev.x,y-prev.y):3;tips.push({x,y,t:length});prev={x,y};
   }
 }}
 ctx.drawImage(pages[side],x0,y0,size,size,0,0,S,S);
 const full=ctx.getImageData(0,0,S,S),arrival=new Uint8Array(S*S),small=canvas(S),sc=small.getContext('2d'),frame=sc.createImageData(S,S);
 for(let j=0;j<S*S;j++){if(!full.data[j*4+3])continue;const x=j%S,y=j/S|0;let best=1e9,at=0;
   for(const p of tips){const dist=(p.x-x)**2+(p.y-y)**2;if(dist<best-.8){best=dist;at=p.t;}}
   arrival[j]=Math.round(250*at/length);}
 frame.data.set(full.data);
 const g={c,length,draw(dst,x,y,w,progress){let source=c;if(progress<1){const k=progress*254;
   for(let i=0;i<arrival.length;i++)frame.data[4*i+3]=full.data[4*i+3]*Math.min(1,Math.max(0,(k-arrival[i])*.67));
   sc.putImageData(frame,0,0);source=small;}dst.drawImage(source,x,y,w,w);}};
 cache.set(ch,g);return g;
}
export function paperStock(){
 const c=canvas(1200,970),ctx=c.getContext('2d'),w=c.width,h=c.height;
 let seed=0xa1596c;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const wash=ctx.createRadialGradient(w*.53,h*.40,38,w*.43,h*.46,w*.73);
 wash.addColorStop(0,'#fbf3df');wash.addColorStop(.73,'#f0e6d0');wash.addColorStop(1,'#e8d9bc');ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
 for(let i=0;i<49000;i++){const x=rnd()*w,y=rnd()*h,l=.4+6*rnd();ctx.strokeStyle=i%3?'rgba(105,83,49,.063)':'rgba(255,253,220,.35)';
   ctx.lineWidth=.3+rnd()*.8;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+l*.45,y-1.1,x+l,y+(rnd()-.5)*3);ctx.stroke();}
 for(const axis of ['x','y'])for(const f of (axis==='x'?[.27,.73]:[.28,.72])){
   const d=(axis==='x'?w:h)*f,g=axis==='x'?ctx.createLinearGradient(d-5,0,d+5,0):ctx.createLinearGradient(0,d-5,0,d+5);
   ['#72603b00','#83704842','#fffae2a0','#fff9dc00'].forEach((v,i)=>g.addColorStop([0,.44,.56,1][i],v));ctx.fillStyle=g;
   if(axis==='x')ctx.fillRect(d-5,0,10,h);else ctx.fillRect(0,d-5,w,10);
 }
 // Print into the stock, so the same mountains turn with every folded wing.
 ctx.fillStyle='#66988342';ctx.fill(new Path2D('M0 845 Q49 820 85 842 T161 860 Q193 865 221 850 T291 848 Q336 860 394 868 Q293 865 235 879 T87 879 L0 892Z'));
 ctx.fillStyle='#407b7040';ctx.fill(new Path2D('M0 866 Q38 868 80 847 Q98 836 126 850 T187 873 Q224 867 263 878 Q209 877 158 889 T50 889 L0 901Z'));
 ctx.strokeStyle='#577d7060';ctx.lineWidth=1.3;ctx.stroke(new Path2D('M0 883 Q24 879 63 858 T115 851 Q135 861 155 862'));
 return c;
}
export function inkSurface(stock,side){
 const c=canvas(stock.width,stock.height),ctx=c.getContext('2d'),back=side==='back';
 function clear(){ctx.save();if(back){ctx.translate(c.width,0);ctx.scale(-1,1);}ctx.drawImage(stock,0,0);ctx.restore();}
 clear();let t=0;const script=[],columns=sides[side];
 for(const [col,line] of columns.entries()){
   let row=0;for(const ch of line){const punct='，。：'.includes(ch),size=punct?43:69,x=1000-col*117+(punct?16:0),y=Math.round(101+row*69+(side==='front'&&col===0?-24:0)),g=glyph(ch,side,x,y,size);
     const d=punct?.12:.27+Math.min(.37,g.length*.00085);
     script.push({ch,col,row,x,y,size,g,start:t,end:t+d});
     t+=d+(punct?.17:.016);row+=punct?.54:1;
   }t+=.14;
 }
 let completed=0;
 function paint(age){clear();completed=0;for(const a of script){if(age<a.start)break;
   const q=Math.min(1,(age-a.start)/(a.end-a.start));a.g.draw(ctx,a.x,a.y,a.size,q);if(q>=1)completed++;}}
 return {canvas:c,paint,script,duration:t,get completed(){return completed;},font:'STXingkai · fixed typeset page'};
}
