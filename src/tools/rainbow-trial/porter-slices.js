import * as T from 'three';

// Demo 1's two opposed translations, narrowed to three cuts on a figure.
// Values are in apparent metres at the figure's depth, not viewport pixels.
const poses=[
  [[1.40,1.16,.91],[.061,.055,.045],[.16,-.20,.12]],
  [[1.32,1.04,.74],[.047,.080,.056],[-.135,.22,-.14]],
  [[1.43,1.12,.82],[.064,.067,.043],[.20,-.24,.15]],
];
const gaps=[3.4,2.3,4.6,3.1],duration=.90,period=gaps.reduce((n,x)=>n+x+duration,0);
export function sliceBeat(t){
  t%=period;
  for(const gap of gaps){
    if(t<gap)return -1;
    if(t<gap+duration){const u=t-gap;return u<.14?0:u<.36?1:u<.47?-1:u<.60?0:2;}
    t-=gap+duration;
  }
  return -1;
}
export function carrierSlices({root,torso,coat,bone}){
  const shared={foot:{value:new T.Vector3()},mid:{value:new T.Vector3()},half:{value:new T.Vector3()}};
  function cut(source,channel){
    const mat=source.clone(),delta={value:0};
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{uPorterFoot:shared.foot,uPorterMid:shared.mid,uPorterHalf:shared.half,uPorterShift:delta});
      shader.vertexShader='uniform vec3 uPorterFoot; uniform float uPorterShift; varying float vPorterY;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec4 footClip = projectionMatrix * viewMatrix * vec4(uPorterFoot,1.);
        vPorterY = (gl_Position.y / gl_Position.w - footClip.y / footClip.w) * footClip.w / projectionMatrix[1][1];
        gl_Position.x += projectionMatrix[0][0] * uPorterShift;`);
      const mask=channel<0?'if(any(lessThan(abs(vec3(vPorterY)-uPorterMid),uPorterHalf))) discard;':
        'if(abs(vPorterY-uPorterMid['+channel+'])>=uPorterHalf['+channel+']) discard;';
      shader.fragmentShader='uniform vec3 uPorterMid,uPorterHalf; varying float vPorterY;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+mask);
    };
    mat.customProgramCacheKey=()=>'porter-crosscut-'+channel;
    return {mat,delta};
  }
  coat.traverse(o=>{if(o.isMesh){const original=o.material;o.material=cut(original,-1).mat;original.dispose();}});
  const pieces=[0,1,2].map(i=>{
    const part=bone.clone(true),changes=[];part.name='Broken register '+(i+1);part.visible=false;torso.add(part);
    part.traverse(o=>{if(o.isMesh){const {mat,delta}=cut(o.material,i);o.material=mat;o.castShadow=false;changes.push(delta);}});
    return {part,changes};
  });
  return (beat,full,both)=>{
    const cutting=beat>=0;
    shared.foot.value.copy(root.position);
    coat.visible=!full||both;bone.visible=full||both;bone.position.x=both?.32:0;
    if(cutting){shared.mid.value.fromArray(poses[beat][0]);shared.half.value.fromArray(poses[beat][1]);}
    else shared.half.value.setScalar(0);
    pieces.forEach(({part,changes},i)=>{part.visible=cutting;if(cutting)changes.forEach(u=>u.value=poses[beat][2][i]);});
  };
}
