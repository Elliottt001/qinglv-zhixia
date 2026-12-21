import * as T from 'three';

// Model dimensions are relative to the height of the unfolded letter.
export function writingDesk(scene,grain){
 const group=new T.Group();scene.add(group);
 const make=(parent,geometry,color,roughness=1)=>{
   const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness}));
   mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
 };
 const map=new T.CanvasTexture(grain);map.colorSpace=T.SRGBColorSpace;
 const top=make(group,new T.PlaneGeometry(1,1),'#ffffff');top.material.map=map;
 top.position.z=-.009;top.castShadow=false;
 const brush=new T.Group();group.add(brush);brush.rotation.z=.28;
 const turned=(points,color,roughness)=>{
   const part=make(brush,new T.LatheGeometry(points.reverse().map(([r,y])=>new T.Vector2(r,y)),24),color,roughness);
   part.position.z=.014;return part;
 };
 turned([[0,.325],[.010,.325],[.012,.308],[.010,.304],[.011,.20],[.013,.194],[.011,.19],[.014,-.19]],'#a37643',.62);
 turned([[.014,-.185],[.015,-.19],[.015,-.245],[.013,-.25]],'#43362c',.5);
 turned([[.013,-.245],[.017,-.263],[.015,-.283],[.008,-.311],[0,-.34]],'#352b24',.85);
 const stone=new T.Group();group.add(stone);stone.rotation.z=-.23;
 const outline=new T.Shape();
 outline.moveTo(-.14,-.185);outline.quadraticCurveTo(-.17,-.185,-.17,-.15);outline.lineTo(-.17,.15);
 outline.quadraticCurveTo(-.17,.185,-.14,.185);outline.lineTo(.14,.185);outline.quadraticCurveTo(.17,.185,.17,.15);
 outline.lineTo(.17,-.15);outline.quadraticCurveTo(.17,-.185,.14,-.185);outline.closePath();
 const well=new T.Path();well.absellipse(0,.04,.119,.103,0,2*Math.PI,false);outline.holes.push(well);
 make(stone,new T.ExtrudeGeometry(outline,{depth:.033,bevelThickness:.006,bevelSize:.006,bevelSegments:2}), '#504b42',.79);
 const pool=make(stone,new T.CircleGeometry(1,48),'#242821',.28);pool.scale.set(.122,.106,1);pool.position.set(0,.04,.012);
 return {
   frame(width,height){
     top.scale.set(width+.04,height+.04,1);
     brush.position.set(-Math.max(.79,width*.39),.025,0);
     stone.position.set(Math.max(.81,width*.485),height*.44,0);
   },
   dispose(){group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});map.dispose();scene.remove(group);}
 };
}
