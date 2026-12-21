import {T,noiseGL,geometry} from './palette.js';
// Unit board with a narrow chipped bevel. The middle of the tread remains exactly Y=.5.
export function boardBlank(){
  let pos=[],idx=[];
  for(const [y,a,b] of [[-.5,.493,.47],[.33,.5,.5],[.5,.495,.475]]){
    for(const [x,z] of [[-a,-b],[a,-b],[a,b],[-a,b]])pos.push(x,y,z);
  }
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){let k=j*4+i,l=j*4+(i+1)%4;idx.push(k,k+4,l,l,k+4,l+4);}
  idx.push(8,10,9,8,11,10,0,1,2,0,2,3);const g=geometry(pos,idx).toNonIndexed();g.computeVertexNormals();return g;
}
export function boardSkin(){
  const m=new T.MeshStandardMaterial({roughness:.87});
  m.userData.walkingSurface=true;
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 cut; varying float seed;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      cut=position;seed=dot(instanceMatrix[3].xyz,vec3(12.21,3.51,75.17));`);
    s.fragmentShader='varying vec3 cut;varying float seed;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=cut.xz+0.5;float k=fract(sin(seed)*13857.18);
      float knot=length((p-vec2(.14+k*.71,fract(k*7.3)))*vec2(5.2,.8));
      float whorl=exp(-knot*knot*8.);
      float grain=p.y*9.+k*37.+1.9*sin(p.x*3.+k*26.)+.39*sin(p.x*8.+k*3.)+whorl*3.7;
      float ring=smoothstep(.58,.98,sin(grain*6.283));
      float split=washNoise(vec2(p.x*6.+k*99.,p.y*41.+grain*.56));
      float fibre=.5+.5*sin(grain*21.+split*2.);
      float edges=smoothstep(.43,.5,abs(cut.z))+.55*smoothstep(.46,.5,abs(cut.x));
      diffuseColor.rgb*=1.09-.23*ring-.16*whorl-.12*smoothstep(.66,.94,split)+.09*fibre;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.41,.28),.12*edges+.18*smoothstep(.45,.94,washNoise(vec2(p.x*4.+k*40.,p.y*2.))));
    `);
  };return m;
}
