import {T,world,texture} from '../first-scroll/palette.js';
// Lantern sockets are attached to built landmarks, never screen-space decorations.
const sockets=[
  [[-7.63,3.09,-7.45],[-8.7,3.47,-6.6],[-4.8,3.47,-6.6],[3.12,4.24,16.3],[-35.7,2.8,.8],[-33.5,2.8,.8]],
  [[-30.1,3.08,-.9],[-28.6,3.08,-.9],[-1.92,5.65,-21.53],[.22,5.65,-21.53],[2.1,5.38,-22.15],[-8.5,3.2,-12.88]],
  [[-1.65,4.5,1.25],[1.65,4.5,1.25],[2.3,3.6,17.9],[4.6,3.6,17.9],[-11.5,3.5,-8.64],[-9.4,3.5,-8.64]],
  [[19.35,2.14,20.85],[20.65,2.14,20.85],[21.35,2.14,19.85],[22.65,2.14,19.85],[-35.65,2.14,2.05],[-34.35,2.14,2.05]],
  [[-5.8,6.6,1.13],[-3.55,6.6,1.13],[10.42,4.78,-3.34],[12.62,4.78,-3.34],[-1.1,11.05,-15.65],[1.1,11.05,-15.65]],
  [[2.18,2.42,20.97],[3.59,2.42,20.97],[-3,2.25,19.21],[2.52,1.82,-.16],[3.56,1.82,-.16],[-2.73,1.78,-1.26]]
];
const paper={
  dawn:[[1.05,.88,.67],0xede4bf,0xffde9f,1.85,.22],
  noon:[[1,1,1],0xdadcc4,0xffedcf,1.94,0],
  dusk:[[1.04,.63,.38],0xccab91,0xffc18c,1.54,.56],
  night:[[.079,.145,.185],0x667f80,0xc6dbd7,.83,.92]
};
const eddies=[[-9.9,.042,-6.5],[4.95,4.76,-21.15],[-9.2,.055,-8.5],[13.3,.055,2.5],[6.83,.09,-5.4],[-5.42,.06,2.1]];
export function lighting(i){
  const sky=[],body=world.getObjectByName('silk-sky')?.material.uniforms.moonlit,sun=world.children.find(o=>o.isDirectionalLight),hemi=world.children.find(o=>o.isHemisphereLight);
  world.traverse(o=>{if(o.material?.uniforms?.silkLight)sky.push(o.material.uniforms.silkLight.value);});
  const ink=new T.Vector3(),fog=new T.Color(),warm=new T.Color(),map=texture(48,48,g=>{
    const r=g.createRadialGradient(24,24,0,24,24,23);for(const [n,c] of [[0,'#fff8db'],[.17,'#ffeacaff'],[.34,'#ffb45caa'],[1,'#ffb45c00']])r.addColorStop(n,c);
    g.fillStyle=r;g.fillRect(0,0,48,48);});
  const mat=new T.SpriteMaterial({map,transparent:true,depthWrite:false});
  const group=new T.Group();for(const xyz of sockets[i]){const m=new T.Sprite(mat);m.position.set(...xyz);group.add(m);}
  world.add(group);let last=null,alpha=0,night=0,remaining=0,prevTime=0;
  const upper=new T.Color(),lower=new T.Color();
  const noonMist=new T.Color([0xe3d7ae,0xc2d9cc,0xdbcaa8,0xbdd2cb,0xcdd5cb,0xe7cfa8][i]);
  const water=new T.Group();world.add(water);water.position.set(...eddies[i]);
  const rings=Array.from({length:3},(_,j)=>{const m=new T.Mesh(new T.RingGeometry(.95,1,48),new T.MeshBasicMaterial({color:'#d5d5b4',transparent:true,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(j*.3,j*.004,j*.05);water.add(m);return m;});
  return (phase,t,still,vitality)=>{
    const [tint,mist,light,intensity,glow]=paper[phase],target=Number(phase==='night'),changed=last!==phase;
    const now=performance.now()/1000;
    if(changed){
      // Reversals start at the rendered mix, not the last button state.
      remaining=last&&!still?2.6*Math.abs(target-night):0;
      ink.set(...tint);fog.setHex(mist);warm.setHex(light);
      if(phase==='noon')fog.lerp(noonMist,.34);
      upper.setHex(target?0xbcd4d1:0xe6f1ec);lower.setHex(target?0x8d998b:0xc4bb91);
      prevTime=now;last=phase;
    }
    if(changed||remaining>0){
      const dt=Math.max(0,now-prevTime),k=still||remaining<=dt?1:dt/remaining;
      remaining=k===1?0:remaining-dt;prevTime=now;
      night=T.MathUtils.lerp(night,target,k);if(body)body.value=night;
      for(const v of sky)v.lerp(ink,k);
      if(sun){sun.color.lerp(warm,k);sun.intensity=T.MathUtils.lerp(sun.intensity,intensity,k);}
      if(hemi){hemi.color.lerp(upper,k);hemi.groundColor.lerp(lower,k);hemi.intensity=T.MathUtils.lerp(hemi.intensity,target?1.13:phase==='dusk'?1.34:1.77,k);}
      world.fog.color.lerp(fog,k);alpha=T.MathUtils.lerp(alpha,glow,k);group.visible=alpha>0;mat.opacity=alpha;
    }
    if(group.visible)group.children.forEach((m,j)=>{
      // The first socket is the quest lamp; night alone must not light it.
      m.visible=i!==0||j!==0||vitality>0;
      m.scale.setScalar(.68+(still?0:.046*Math.sin(t*1.4+j*1.9)));
    });
    water.visible=vitality>0;for(let j=0;water.visible&&j<3;j++){
      const u=((still?.5:t*.24)+j/3)%1;rings[j].scale.set(.29+u,.17+.56*u,1);
      rings[j].material.opacity=(.11+.12*vitality)*Math.sin(Math.PI*u);}
    return night;
  };
}
