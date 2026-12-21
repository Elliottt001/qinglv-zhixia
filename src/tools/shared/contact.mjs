// Static triangles are indexed once, in world space. A vertical slice keeps
// openings, eaves and thin rails distinct instead of filling an assembly's box.
const radius=.21,sole=.09,crown=1.53,cell=1.6;
function clip(points,h,above){
  const out=[];
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[j],b=points[i],ia=above?a[1]>=h:a[1]<=h,ib=above?b[1]>=h:b[1]<=h;
    if(ia!==ib){const t=(h-a[1])/(b[1]-a[1]);out.push([a[0]+t*(b[0]-a[0]),h,a[2]+t*(b[2]-a[2])]);}
    if(ib)out.push(b);
  }return out;
}
export function field(){
  const cells=new Map(),key=(i,j)=>i+','+j;
  function add(a,b,c){
    const points=[a,b,c],min=k=>Math.min(a[k],b[k],c[k]),max=k=>Math.max(a[k],b[k],c[k]);
    const t={points,x:min(0)-radius,X:max(0)+radius,z:min(2)-radius,Z:max(2)+radius,y:min(1),Y:max(1)};
    for(let i=Math.floor(t.x/cell);i<=Math.floor(t.X/cell);i++)for(let j=Math.floor(t.z/cell);j<=Math.floor(t.Z/cell);j++){
      const id=key(i,j);if(!cells.has(id))cells.set(id,[]);cells.get(id).push(t);
    }
  }
  function contact(x,y,z){
    const list=cells.get(key(Math.floor(x/cell),Math.floor(z/cell)));if(!list)return null;
    let best=radius*radius,hit=null;
    for(const t of list){
      if(x<t.x||x>t.X||z<t.z||z>t.Z||y+sole>t.Y||y+crown<t.y)continue;
      let pts=t.points;if(t.y<y+sole)pts=clip(pts,y+sole,true);if(t.Y>y+crown)pts=clip(pts,y+crown,false);
      let pos=false,neg=false,nearest=Infinity,nx=0,nz=0;
      for(let i=0,j=pts.length-1;i<pts.length;j=i++){
        const a=pts[j],b=pts[i],dx=b[0]-a[0],dz=b[2]-a[2],vx=x-a[0],vz=z-a[2];
        const cross=dx*vz-dz*vx;if(cross>1e-10)pos=true;if(cross< -1e-10)neg=true;
        const u=Math.max(0,Math.min(1,(vx*dx+vz*dz)/(dx*dx+dz*dz||1)));
        const ax=vx-u*dx,az=vz-u*dz,d=ax*ax+az*az;if(d<nearest){nearest=d;nx=ax;nz=az;}
      }
      if(pts.length>=3&&pos!==neg){
        // A genuine horizontal footprint, rather than a vertical projected line.
        let area=0;for(let i=1;i+1<pts.length;i++)area+=(pts[i][0]-pts[0][0])*(pts[i+1][2]-pts[0][2])-(pts[i][2]-pts[0][2])*(pts[i+1][0]-pts[0][0]);
        if(Math.abs(area)>1e-10)nearest=0;
      }
      if(nearest<best){best=nearest;const n=Math.hypot(nx,nz)||1;hit={nx:nx/n,nz:nz/n,d:Math.sqrt(best)};}
    }return hit;
  }return {add,contact};
}
export function guard(advance,field){
  return function move(p,dx,dz){
    if(!dx&&!dz)return;
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.065)),q={x:0,y:0,z:0};
    function trial(x,z){q.x=p.x;q.y=p.y;q.z=p.z;advance(q,x,z);return field.contact(q.x,q.y,q.z);}
    function commit(){p.x=q.x;p.z=q.z;p.y=q.y;}
    for(let i=0;i<n;i++){
      const x=dx/n,z=dz/n,hit=trial(x,z);
      if(!hit){commit();continue;}
      const old=field.contact(p.x,p.y,p.z);
      if(old&&hit.d>old.d+1e-7){commit();continue;} // Escape, never teleport, if an old spawn touches a surface.
      const dot=x*hit.nx+z*hit.nz;
      let a=0,b=1;for(let k=0;k<9;k++){const mid=(a+b)/2;if(trial(x*mid,z*mid))b=mid;else a=mid;}
      if(a){trial(x*a,z*a);commit();}
      if(dot<0&&!trial((x-hit.nx*dot)*(1-a),(z-hit.nz*dot)*(1-a)))commit();
    }
  };
}
