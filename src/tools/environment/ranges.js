import {groveGeometry,treeBark} from './ink-trees.js';
import {T, geometry, pigments, world} from '../first-scroll/palette.js';

const TAU = Math.PI * 2;
const clamp = T.MathUtils.clamp;
export function seeded(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + (b - a) * seed / 4294967296;
  };
}
// Direction of the open water, ridge orientation, scale of the principal massif.
const studies = [[.25, -.18, .91], [1.9, .27, 1.08], [-.72, -.16, 1.01],
  [-1.57, .45, .73], [.92, -.32, 1.28], [2.43, .18, .96]];
const earth = ['#ae956e','#8b8e65','#63936a','#368e7b','#287b8a','#2c668a'];
const air = ['#aaac91','#9da68a','#89a198','#80a49d','#71a2a7','#6999aa'];
const ramp = earth.map(c => new T.Color(c));
const hazeRamp = air.map(c => new T.Color(c));
const pigment = new T.Color(), fog = new T.Color();
function tone(h, face, distant, grain, accent) {
  const u = clamp(h * 5 + face * .49 + accent, 0, 4.998), j = Math.floor(u);
  pigment.copy(ramp[j]).lerp(ramp[j+1], u-j);
  fog.copy(hazeRamp[j]).lerp(hazeRamp[j+1], u-j);
  return pigment.lerp(fog, distant).multiplyScalar(grain);
}
// Rounded local relief, with a level tangent at both the centre and the rim.
function knoll(dx,dz){
  const t=Math.max(0,1-dx*dx-dz*dz);
  return t*t;
}
function flankStudy(crowns,phase,side){
  return crowns.map(([p,w,h],i)=>{
    const turn=Math.sin(phase+i*2.3+side*1.8);
    return {p:p+w*.26*turn,w:.045+.45*w,reach:.53+.10*turn,
      sweep:.085*turn,strength:.63+.37*h};
  });
}
function flankRelief(study,u,v){
  let lift=0,cut=0;
  for(const {p,w,reach,sweep,strength} of study){
    const d=(u-p-sweep*(v-reach))/w, r=(v-reach)/.31;
    lift=Math.max(lift,strength*knoll(d,r));
    // A second, lower shoulder spreads sideways into the foot of the slope.
    lift=Math.max(lift,.61*strength*knoll((d-.67)/1.18,(v-reach-.18)/.22));
    cut=Math.max(cut,strength*knoll((d+.8)/.66,(r-.08)/1.12));
  }
  return .23*lift-.088*cut;
}
// Work in ridge coordinates: three rooted spurs, each with its own diagonal
// spine, rounded nose and a neighbouring ravine that drains towards the toe.
function spurStudy(crowns,phase){
  return [0,2,4].map((i,k)=>{
    const a=crowns[i],b=crowns[i+1],p=a[2]>b[2]?a:b;
    const turn=Math.sin(phase+2.17*k);
    return {root:p[0],breadth:.084+.23*p[1],skew:.055+.054*turn,
      side:Math.cos(phase+k*2.4)>0?1:-1,nose:.65+.12*turn,reach:.77+.19*Math.cos(phase-k)};
  });
}
function shoulderForm(spurs,u,v){
  let bench=0,gully=0;
  for(const s of spurs){
    const path=s.root+s.side*s.skew*(v-.26);
    const d=(u-path)/(s.breadth*(1.15-.30*v));
    const rib=knoll(d,0), tongue=1-T.MathUtils.smoothstep(v,s.nose,.99);
    bench=Math.max(bench,rib*tongue*(.80-.20*v));
    gully=Math.max(gully,knoll((d+s.side*.99)/.72,0));
  }
  return {bench,gully};
}
function addButtresses(spurs,{pos,cols,idx,along,across,front,width,ca,sa}){
  const steps=18, bands=16;
  const mix=(buffer,k,f)=>buffer[k]+(buffer[k+3]-buffer[k])*f;
  for(const s of spurs){
    const start=pos.length/3;
    for(let row=0;row<=steps;row++){
      const t=row/steps;
      // A spur leaves the parent ridge diagonally, then flattens into a blunt nose.
      const travel=Math.min(.055+.11*s.reach,.67*(s.side>0?1-s.root:s.root));
      const axis=s.root+s.side*travel*T.MathUtils.smoothstep(t,0,.96);
      const arch=Math.sin(Math.PI*(.07+.89*t))**.58;
      for(let j=0;j<=bands;j++){
        const v=2*j/bands-1;
        const u=axis+v*Math.min(s.breadth*arch,.96*(v<0?axis:1-axis));
        const f=u*along,i=Math.min(along-1,Math.floor(f));
        const k=3*((across/2)*(along+1)+i);
        const peak=mix(pos,k+1,f-i)+1.2;
        const dx=front*width*(.18+t*(.87+s.reach*.42));
        const x=mix(pos,k,f-i)-dx*sa,z=mix(pos,k+2,f-i)+dx*ca;
        const shoulder=(.82-.23*t)*(1-T.MathUtils.smoothstep(t,s.nose,.995));
        // Round the crown across its width, with a steeper outer escarpment.
        const profile=(1-v*v)**(v*s.side>0?.80:1.20), h=shoulder*profile;
        pos.push(x,-1.24+peak*h,z);
        // Carry pigment from the existing hillside, not a separate accent material.
        const band=Math.round((1+front*(1-h))*across/2);
        const col=3*(band*(along+1)+i);
        cols.push(mix(cols,col,f-i),mix(cols,col+1,f-i),mix(cols,col+2,f-i));
        if(row<steps&&j<bands){
          const a=start+row*(bands+1)+j,b=a+bands+1;
          if(front>0)idx.push(a,b,a+1,a+1,b,b+1);
          else idx.push(a,a+1,b,a+1,b+1,b);
        }
      }
    }
  }
}
function ridge({cx,cz,angle,length,width,height,far,phase}, random, bark, foliage, strokes) {
  const along = far ? 42 : 76, across = far ? 16 : 28;
  const ca = Math.cos(angle), sa = Math.sin(angle), pos=[], cols=[], idx=[];
  // Unequal buttresses rise from a shared foot. The crest wanders rather than
  // following the centre of a radially symmetric mound.
  const crowns = Array.from({length: 6}, (_,i) =>
    [i/5*.84+.07+random(-.033,.033),random(.054,.165),random(.31,1),random(.65,1.55)]);
  const flanks=[flankStudy(crowns,phase,-1),flankStudy(crowns,phase,1)], referenceY=[];
  const front=Math.sign(cx*sa-cz*ca)||1, spurs=far?null:spurStudy(crowns,phase);
  const crownsAt = u => {
    let tallest=0, rest=0;
    for (const [p,w,h,k] of crowns) {
      const a=(u-p)/w, hill=h*Math.exp(-Math.pow(Math.abs(a*(a<0?k:1/k)),1.76));
      rest+=hill; tallest=Math.max(tallest,hill);
    }
    return .21 + .68*tallest+.13*rest;
  };
  for(let j=0;j<=across;j++) for(let i=0;i<=along;i++){
    const u=i/along, v=2*j/across-1, av=Math.abs(v), end=Math.sin(Math.PI*u);
    const bend=.19*Math.sin(7*u+phase)+.073*Math.sin(17*u-phase);
    const seam = u*31+phase+v*(1.6+.82*Math.sin(13*u+phase));
    const flute=Math.sin(seam*2)+.37*Math.sin(seam*5.1+.8);
    const widthScale=(.65+.35*end)*(1+.19*Math.sin(10*u+phase+v))*(v<0?1.33:.86);
    const transverse=(v*widthScale+bend)*width;
    const summit=crownsAt(u)*Math.pow(end,.64);
    const rib=Math.sin(16*u+phase)*.5+.5;
    // Alternate exposed bluffs and sloping spurs; preserve a small uneven
    // summit table on the bluff instead of pinching every cross-section shut.
    const bench=Math.max(0,av-.07*rib)/(1-.07*rib);
    const shoulder=1-Math.pow(bench,(v<0?.84:1.16)+.50*rib);
    const shelf=Math.sin(shoulder*17+1.7*Math.sin(8*u+phase));
    const bulk=Math.pow(Math.max(0,shoulder),1.05)*summit;
    const y=-1.2+height*(bulk+end*av*(1-av)*(.26*flute+.16*shelf));
    const axial=(u-.5)*length+v*width*.13*Math.sin(5*u+phase);
    const x=cx+axial*ca-transverse*sa, z=cz+axial*sa+transverse*ca;
    // Keep the original crown (including off-centre high points), saddles and toe.
    const aboveFoot=(y+1.2)/height, headroom=.76*summit-aboveFoot;
    let offset=0;
    if(av>.28&&av<1&&headroom>0&&aboveFoot>0){
      const mask=T.MathUtils.smoothstep(av,.28,.46)*T.MathUtils.smoothstep(1-av,0,.16);
      const detail=summit*flankRelief(flanks[v<0?0:1],u,av)*mask;
      offset=clamp(detail,-aboveFoot*.45,headroom*.75)*T.MathUtils.smoothstep(headroom,0,.12);
    }
    if(spurs&&Math.sign(v)===front&&av>.28&&headroom>0){
      const {bench,gully}=shoulderForm(spurs,u,av);
      const blend=T.MathUtils.smoothstep(av,.28,.52)*T.MathUtils.smoothstep(headroom,0,.09);
      const channel=gully*.20*summit*T.MathUtils.smoothstep(1-av,0,.20);
      const lifted=Math.max(aboveFoot+offset-channel,summit*bench);
      offset+=blend*(Math.min(lifted,.76*summit)-(aboveFoot+offset));
    }
    pos.push(x,y+height*offset,z);
    if(!far)referenceY.push(y);
    const face=Math.sin(seam*2.03)+.25*shelf;
    const c=tone((y+1)/height+.10*(1-av),face,far?.26:.07,.88+.088*face+.035*shelf, .17*Math.sin(u*23+v*4+phase));
    cols.push(c.r,c.g,c.b);
    const k=j*(along+1)+i;
    if(i<along&&j<across)idx.push(k,k+along+1,k+1,k+1,k+along+1,k+along+2);
  }
  if(!far){
    const point=(i,j)=>pos.slice(3*(j*(along+1)+i),3*(j*(along+1)+i)+3);
    // A broken ridge vein follows the actual vertices of the flank, not a
    // floating screen-space hatch. Interrupt it at shelves and below water.
    for(let i=2;i<along-2;i+=2)for(const side of [-1,1]){
      const start=across/2+side*Math.floor(random(1,7)), n=Math.floor(random(2,7));
      for(let d=0;d<n;d++){
        const j=start+side*d, jj=j+side;
        if(jj<1||jj>=across)break;
        const a=point(i,j), b=point(i,jj);
        if(Math.min(a[1],b[1])<.4||a[1]-b[1]<.14)break;
        strokes.push(a[0],a[1]+.065,a[2],b[0],b[1]+.065,b[2]);
      }
    }
    for(let n=0;n<120;n++){
      const i=Math.floor(random(4,along-4)),j=Math.floor(random(2,across-2));
      const a=point(i,j), b=point(i+1,j), c=point(i,j+1);
      const k=j*(along+1)+i, y=referenceY[k], dyX=Math.abs(y-referenceY[k+1]),dyZ=Math.abs(y-referenceY[k+along+1]);
      if(y<.6||y>height*.68||dyX>1.4||Math.cos(i*.27+j*.21+phase)<.22)continue;
      const h=random(.44,1.68), lean=random(-.22,.22)*h;
      if(dyX/Math.hypot(a[0]-b[0],a[2]-b[2])>.87||dyZ/Math.hypot(a[0]-c[0],a[2]-c[2])>.93)continue;
      bark.push(a[0],a[1]-.07,a[2],a[0]+lean,a[1]+h,a[2]);
      for(let s=0;s<3;s++)foliage.push([a[0]+lean*(s*.4)+Math.sin(i*2+s)*h*.17,a[1]+h*(.61+s*.19),a[2],h*(.54-s*.084),i+s]);
    }
  }
  if(spurs)addButtresses(spurs,{pos,cols,idx,along,across,front,width,ca,sa});
  return geometry(pos,idx,cols);
}
function hillsideGroves(list) {
  const geo=groveGeometry(true),mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true}),list.length);
  const o=new T.Object3D();
  list.forEach(([x,y,z,s,rot],i)=>{o.position.set(x,y,z);o.rotation.y=rot;o.scale.setScalar(s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
  mesh.computeBoundingSphere();mesh.name='Hillside groves';world.add(mesh);
}
export function paintedRanges(section){
  const [gap,twist,amp]=studies[section], random=seeded(1681+331*section);
  const materials={shore:pigments(true,.42),middle:pigments(true,.46),far:pigments(true,.50)};
  const strokes=[],bark=[],foliage=[],valleys=[];
  function addRange(geo,layer,name){
    const mesh=new T.Mesh(geo,materials[layer]);mesh.name=name;world.add(mesh);
    const far=layer==='far';
    // Find a low saddle and the foot of its inward face on the actual ridge grid.
    const p=geo.attributes.position,n=far?43:77,mid=far?8:14;
    const crest=i=>p.getY(mid*n+i);
    let saddle=Math.floor(n*.24);
    for(let i=saddle+1;i<n*.76;i++)if(crest(i)<crest(saddle))saddle=i;
    const other=2*mid*n+saddle,dist=k=>Math.hypot(p.getX(k),p.getZ(k));
    const toe=dist(saddle)<dist(other)?saddle:other;
    valleys.push([p.getX(toe)*.97,p.getZ(toe)*.97,crest(saddle),layer]);
    return mesh;
  }
  for(const far of [true,false]){
    const count=far?10:9;
    for(let k=0;k<count;k++){
      const a=gap+TAU*(k+.46)/count+random(-.12,.12);
      if(!far&&(k===0||k===count-1))continue;
      const r=(far?99:67)+random(-5,8), height=(far?random(18,34):random(13,26))*amp;
      const geo=ridge({cx:r*Math.sin(a),cz:r*Math.cos(a),angle:-a+twist+random(-.2,.2),
        length:far?random(59,84):random(40,66),width:far?random(11,20):random(9,16),height,far,phase:random(0,14)},
        random,bark,foliage,strokes);
      addRange(geo,far?'far':'middle',far?'Distant ink ridge':'Mineral ridge');
    }
  }
  // Each near shore borrows a different composition: a screen of folded
  // bluffs, a cleft for the falls, wooded bridge abutments, or a receding cape.
  const nearShore=[
    [[3,-48,-.22,43,10,28],[-33,-35,.64,24,8,12]],
    [[9,-47,.18,37,11,34],[-18,-45,-.33,28,8,16]],
    [[-17,-47,-.42,36,10,24],[22,-49,.65,30,9,17]],
    [[-54,20,.92,32,8,13],[34,-37,-.30,41,9,17]],
    [[-22,-49,-.31,42,9,26],[31,-45,.62,32,7,21]],
    [[-21,-47,-.51,32,10,25],[19,-45,.21,38,9,20]]
  ][section];
  for(const [cx,cz,angle,length,width,height] of nearShore){
    const g=ridge({cx,cz,angle,length,width,height,phase:random(0,14),far:false},random,bark,foliage,strokes);
    const mesh=addRange(g,'shore','Principal shore ridge');
    if(section===2&&cx===-17)mesh.userData.bridgeSpur=true;
  }
  for(const [p,color,opacity] of [[strokes,'#435d59',.46],[bark,treeBark.pine[1],.95]]){
    const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3));
    world.add(new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})));
  }
  hillsideGroves(foliage);
  return valleys;
}
