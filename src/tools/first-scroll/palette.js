import * as T from 'three';
import mineralURL from './rock-grain.jpg';
export {T};
export let rng=113019;
export function resetSeed(seed){rng=seed;}
export function rand(a=0,b=1){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return a+(b-a)*(rng/4294967296);}
export const pick=a=>a[Math.floor(rand(0,a.length))];
export const world=new T.Scene();
export const walkingSurfaces=[];
export const box=new T.BoxGeometry(), stick=new T.CylinderGeometry(1,1,1,8), orb=new T.SphereGeometry(1,12,8);
export const wash=new T.MeshLambertMaterial({color:0xffffff});
export const batches=new Map(), temp=new T.Object3D(),up=new T.Vector3(0,1,0);
let omitStamp=false;
export function omitStamps(omit){omitStamp=omit;}
export function stamp(geo,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,mat=wash){
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(sx,sy,sz);temp.updateMatrix();
  instance(geo,mat,col);
}
function instance(g,m,c){
  if(omitStamp)return;
  const key=g.uuid+m.uuid;
  if(!batches.has(key))batches.set(key,{g,m,items:[]});
  batches.get(key).items.push([temp.matrix.clone(),new T.Color(c)]);
}
export function beam(a,b,r,color,r2=r,geo=stick,mat=wash){
  const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  temp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  temp.scale.set(r,dir.length(),r2);temp.quaternion.setFromUnitVectors(up,dir.normalize());
  temp.updateMatrix();instance(geo,mat,color);
}
export function flush(parent=world){
  for(const {g,m,items} of batches.values()){
    const mesh=new T.InstancedMesh(g,m,items.length);
    items.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c);});
    mesh.castShadow=!m.userData.noCast;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);
    if(m.userData.walkingSurface)walkingSurfaces.push(mesh);
  }
  batches.clear();
}
export function geometry(pos,idx,cols){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(cols)g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
export const noiseGL=`
float hash21(vec2 p){ vec3 a=fract(p.xyx*vec3(.1071,.1039,.0973));a+=dot(a,a.yzx+19.57);return fract((a.x+a.y)*a.z); }
float washNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);}
`;
const mineral=new T.TextureLoader().load(mineralURL);
mineral.wrapS=mineral.wrapT=T.MirroredRepeatWrapping;mineral.anisotropy=4;
export function pigments(stone=false,rangeDepthScale=null){
  const range=rangeDepthScale!==null;
  const m=new T.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=s=>{
    s.uniforms.mineral={value:mineral};
    s.vertexShader='varying vec3 vPig;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 wp=vec4(position,1.);
      #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;
      #endif
      vPig=(modelMatrix*wp).xyz;`);
    if(range){
      // Both the scene fog and the fading brushwork read this optical depth.
      s.uniforms.rangeDepthScale={value:rangeDepthScale};
      s.vertexShader='uniform float rangeDepthScale;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
        #ifdef USE_FOG
          vFogDepth*=rangeDepthScale;
        #endif`);
    }
    s.fragmentShader='varying vec3 vPig;uniform sampler2D mineral;\n'+noiseGL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=vec2(vPig.x+.55*vPig.z,vPig.y+.31*vPig.z);
      float broad=washNoise(q*.87), fray=washNoise(q*vec2(4.,1.6)+broad);
      float ink=washNoise(vec2(q.x*8.+broad*6.+q.y*1.4,q.y*1.3));
      float stipple=washNoise(q*36.);
      vec2 plane=vec2(vPig.x+vPig.z*.48,vPig.y+vPig.z*.26);
      float brush=texture2D(mineral,plane*${stone?'.41':'.22'}+vec2(broad*.19,fray*.07)).r;
      float fleck=texture2D(mineral,vPig.xz*.83+vec2(0.,fray*.08)).r;
      float pigmentGrain=(.77+.22*broad+.16*fray+.09*stipple-.21*smoothstep(.66,.93,ink))*
        (.76+.46*brush)*(.90+.17*fleck);
      ${range?`#if defined(USE_FOG) && defined(FOG_EXP2)
        float airDepth=max(vFogDepth-20.,0.)*fogDensity;
        pigmentGrain=mix(pigmentGrain,.94,smoothstep(.12,.99,airDepth)*.95);
      #endif`:''}
      diffuseColor.rgb*=pigmentGrain;
    `);
    if(range)s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
      #if defined(USE_FOG) && defined(FOG_EXP2)
        float veil=smoothstep(.13,1.10,airDepth);
        vec3 rangeInk=gl_FragColor.rgb;
        float value=dot(rangeInk,vec3(.2126,.7152,.0722));
        gl_FragColor.rgb=mix(mix(rangeInk,vec3(value),veil*.34),fogColor,veil*.40);
      #endif`);
  };m.customProgramCacheKey=()=>range?'range-air':stone?'stone':'land';return m;
}
export function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export const wood=new T.MeshLambertMaterial({map:texture(256,96,(g,w,h)=>{
  g.fillStyle='#efdec1';g.fillRect(0,0,w,h);
  for(let i=0;i<450;i++){let x=rand(-40,w),y=rand(0,h);
    g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+10,y-1,x+22,y+1,x+rand(26,85),y+rand(-1.7,1.7));
    g.strokeStyle=i%4?'rgba(76,50,27,.16)':'rgba(255,249,222,.52)';g.lineWidth=rand(.3,1.4);g.stroke();}
})});
