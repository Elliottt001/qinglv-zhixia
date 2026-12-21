import {T,world} from '../first-scroll/palette.js';

// A painted surface per rigid assembly. Moving leaves, gates and sails bake
// separately so their parent pivots remain usable without per-frame uploads.
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const inks=new Map();
export const tone={tile:'#596d70',lip:'#425558',ridge:'#82918b',beam:'#80573c',end:'#bb9266',
  dark:'#594636',hemp:'#b29d76',wall:'#c9c2aa',stone:'#95998b'};
export const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
export function sheet(){
  const p=[],colors=[],indices=[];
  function face(points,color,shade=1){
    const k=p.length/3;
    if(!inks.has(color))inks.set(color,new T.Color(color));
    const c=inks.get(color);
    for(const v of points){p.push(...v);colors.push(c.r*shade,c.g*shade,c.b*shade);}
    for(let i=2;i<points.length;i++)indices.push(k,k+i-1,k+i);
  }
  function finish(name,parent=world){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geom.setIndex(indices);geom.computeVertexNormals();geom.computeBoundingSphere();
    const mesh=new T.Mesh(geom,paint);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  }
  function rod(a,b,r,c,s=r,n=8){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.93?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    const ring=(o,size)=>Array.from({length:n},(_,i)=>{
      const angle=2*Math.PI*i/n;
      return new T.Vector3(...o).addScaledVector(u,size*Math.cos(angle)).addScaledVector(v,size*Math.sin(angle)).toArray();
    });
    const lo=ring(a,r),hi=ring(b,s);
    face([...lo].reverse(),c);face(hi,c);
    for(let i=0;i<n;i++){const j=(i+1)%n;face([lo[i],lo[j],hi[j],hi[i]],c);}
  }
  function path(points,r,c,n=6){
    for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,r,n);
  }
  function block(x,y,z,w,h,d,c){
    const ring=dy=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([sx,sz])=>[x+sx*w/2,y+dy*h/2,z+sz*d/2]);
    const a=ring(-1),b=ring(1);face(b,c);face([...a].reverse(),c);
    for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],a[j],b[j],b[i]],c);}
  }
  return {face,rod,path,block,finish};
}

// A half-hip at the end of each arm closes the lower tiled skirt while
// leaving a plaster gable above it. Cross arms meet exactly on the valleys.
export function tiledHall(x,y,z,L,W,h,{cross=0,turn=0,name='wharf-tiled-hall'}={}){
  const a=sheet(),sill=.57,cut=Math.min(.54,L*.31);
  for(const dir of (cross?[0,1,2,3]:[0,2])){
    const angle=dir*Math.PI/2+turn,cs=Math.cos(angle),sn=Math.sin(angle);
    const len=dir%2?cross:L,depth=u=>len-cut*(1-Math.max(0,(Math.abs(u)-sill)/(1-sill)));
    const profile=u=>h*(1-Math.abs(u))**1.55;
    const map=(u,d,dy)=>[x+d*cs-u*W*sn,y+dy,z+u*W*cs+d*sn];
    const point=(u,v)=>{
      const d=(cross?W*Math.abs(u):0)*(1-v)+depth(u)*v;
      return map(u,d,profile(u)+.13*Math.abs(u)**3*v**3);
    };
    const N=10,M=18;
    for(let sign of [-1,1]){
      // Corrugation runs downslope, not along the ridge.
      for(let j=0;j<M;j++)for(let i=0;i<N;i++){
        const tile=(iu,jv)=>{
          const u=sign*iu/N,v=jv/M,p=point(u,v);
          p[1]+=.023*(jv%2)*Math.sin(Math.PI*v)*Math.min(1,Math.abs(u)*5);return p;
        };
        a.face([tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1)],tone.tile,
          .91+.08*(j%2)+.036*Math.cos(i*1.8));
      }
      for(let j=0;j<6;j++){const p=point(sign,j/6),q=point(sign,(j+1)/6);
        a.face([p,q,[q[0],q[1]-.115,q[2]],[p[0],p[1]-.115,p[2]]],tone.lip);}
      a.path(Array.from({length:7},(_,i)=>point(sign*i*sill/6,1)),.045,tone.ridge);
      for(let i=0;i<6;i++){
        const u=sign*sill*i/6,v=sign*sill*(i+1)/6;
        a.face([point(u,1),point(v,1),map(v,len-cut,profile(sill)-.012),map(u,len-cut,profile(sill)-.012)],tone.wall);
      }
    }
    a.rod(point(0,0),point(0,1),.072,tone.ridge);
    for(let i=0;i<20;i++){
      const cap=(k,v)=>{
        const u=k/10-1,r=u*(sill+v*(1-sill));
        return map(r,len-cut+v*cut,profile(sill+v*(1-sill))+.13*(Math.abs(u)*(sill+v*(1-sill)))**3+.014*(k%2)*Math.sin(v*Math.PI));
      };
      for(let j=0;j<4;j++)a.face([cap(i,j/4),cap(i+1,j/4),cap(i+1,(j+1)/4),cap(i,(j+1)/4)],tone.tile,.94+.06*(i%2));
      const p=cap(i,1),q=cap(i+1,1);
      a.face([p,q,[q[0],q[1]-.12,q[2]],[p[0],p[1]-.12,p[2]]],tone.lip);
    }
    a.rod(map(-sill,len-cut,profile(sill)+.025),map(sill,len-cut,profile(sill)+.025),.043,tone.beam);
    a.rod(map(0,len-cut+.007,profile(sill)),map(0,len-cut+.007,h-.045),.042,tone.beam);
  }
  return a.finish(name);
}
