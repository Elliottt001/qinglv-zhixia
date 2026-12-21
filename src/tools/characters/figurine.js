import * as T from 'three';

// A single indexed, vertex-painted surface per rigid assembly. Rings can change
// section, lean and twist along a path; the same loom shapes cheeks, hems and cuffs.
export function sculpt(parent, name) {
  const p=[], c=[], ix=[];
  const vertex=(v,col,k=1)=>{p.push(...v);c.push(col.r*k,col.g*k,col.b*k);return p.length/3-1;};
  function rows(grid,paint,closed=true){
    const start=p.length/3,n=grid[0].length,col=new T.Color(paint);
    for(let j=0;j<grid.length;j++) for(let i=0;i<n;i++){
      vertex(grid[j][i],col,.985+.015*Math.cos(i*2*Math.PI/n)+.025*j/(grid.length-1));
      if(j&&(closed||i<n-1)){
        const a=start+(j-1)*n+i,b=start+(j-1)*n+(i+1)%n;
        ix.push(a,b,b+n,a,b+n,a+n);
      }
    }
  }
  // Section: [height, half-width, half-depth, centre-x, centre-z].
  function loft(rings,paint,fold=0,n=24){
    rows(rings.map(([y,w,d,x=0,z=0],j)=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n,f=1+fold*Math.cos(7*a+j*.12);
      return [x+w*f*Math.sin(a),y,z+d*f*Math.cos(a)];
    })),paint);
  }
  function oval(x,y,z,w,h,d,col){
    loft(Array.from({length:11},(_,i)=>{const a=i*Math.PI/10;
      return [y-h*Math.cos(a),w*Math.max(.001,Math.sin(a)),d*Math.max(.001,Math.sin(a)),x,z];
    }),col,0,20);
  }
  // Parallel section frames around a bent centreline; radii can vary per ring.
  function sweep(path,radii,col,depth=1,n=12){
    const pts=path.map(a=>new T.Vector3(...a));
    const grid=pts.map((v,j)=>{
      const axis=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(j-1,0)]).normalize();
      const ref=Math.abs(axis.z)>.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1);
      const u=new T.Vector3().crossVectors(axis,ref).normalize(),w=new T.Vector3().crossVectors(u,axis);
      return Array.from({length:n},(_,i)=>v.clone().addScaledVector(u,radii[j]*Math.sin(i*2*Math.PI/n))
        .addScaledVector(w,radii[j]*depth*Math.cos(i*2*Math.PI/n)).toArray());
    });
    rows(grid,col);
    for(const j of [0,grid.length-1]){
      const colr=new T.Color(col),o=vertex(path[j],colr),s=p.length/3;
      grid[j].forEach(v=>vertex(v,colr));for(let i=0;i<n;i++)ix.push(o,s+(j?i:(i+1)%n),s+(j?(i+1)%n:i));
    }
  }
  const cord=(path,r,col,n=8)=>sweep(path,path.map(()=>r),col,1,n);
  function finish(){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    m.castShadow=m.receiveShadow=true;m.name=name;parent.add(m);return m;
  }
  return {rows,loft,oval,sweep,cord,finish};
}
