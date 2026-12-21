import {T} from '../first-scroll/palette.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {riverModel} from './river-model.js';
import {organzaVertex,organzaFragment} from './river-organza.js';

// Original river shader colours are linear RGB, not sRGB hex swatches.
const deep=new T.Color(.045,.23,.27),shallow=new T.Color(.13,.42,.44),pale=new T.Color(.66,.74,.68);
// Adapted from the standalone mirror in references/rujuan-qianli/game.js.
// The mirror is flat; only its projected reflection ripples. It is not a silk layer.
const mirrorFragment=`uniform sampler2D tDiffuse; uniform float time; uniform vec2 current;uniform vec4 trail;uniform float wakeStrength;uniform vec3 silkLight;
        varying float shore;varying vec4 vUv; varying vec3 vW;
        void main() {
          vec2 rip = vec2(sin(vW.x * .55 + time * 1.2) + sin(vW.z * 1.6 - time * .9), cos(vW.z * .8 + time * 1.05)) * .0045 * vUv.w;
          vec3 r = texture2DProj(tDiffuse, vUv + vec4(rip, 0., 0.)).rgb;
          vec3 v = normalize(cameraPosition - vW);
          float fres = .3 + .6 * pow(1. - clamp(v.y, 0., 1.), 3.);
          // Water body: deeper teal mid-channel, lighter shallows by the banks, slow drifting sheen.
          float shallow = shore;
          vec3 body = mix(vec3(.045,.23,.27), vec3(.13,.42,.44), shallow);
          float sheen = smoothstep(.9, 1., sin(vW.x * .11 + sin(vW.z * .5 + time * .25) * 2.2 + time * .35)) * (1. - shallow * .6);
          vec3 col = mix(r, body*silkLight, .28) + vec3(.66,.74,.68) * sheen * .12 * silkLight;
          // Fade out toward the sheet's far ends, so no straight edge shows where it stops.
          float ends = 1. - smoothstep(115., 159., max(abs(vW.x),abs(vW.z)));
          vec2 delta=vW.xz-trail.xy;
          float aft=-dot(delta,trail.zw),side=abs(dot(delta,vec2(-trail.w,trail.z)));
          float width=.21+.32*max(0.,aft);
          vec2 lines=vec2((side-width)/.053,(side-width*.7)/.041);
          float wake=dot(exp(-lines*lines),vec2(1.,.38))*smoothstep(.4,1.1,aft)*(1.-smoothstep(1.8,5.,aft))*wakeStrength;
          col+=vec3(.28,.40,.34)*silkLight*wake;
          gl_FragColor = vec4(col, (fres * .72 + sheen * .08) * ends);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`;
export function silkRiver(shallows,velocity){
  const grid=riverModel(shallows);
  const surface=new Reflector(grid,{textureWidth:512,textureHeight:256,multisample:0,clipBias:.003,shader:{
    uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()},time:{value:0},
      current:{value:new T.Vector2(...velocity)},trail:{value:new T.Vector4()},wakeStrength:{value:0},silkLight:{value:new T.Vector3(1,1,1)}},
    vertexShader:`uniform mat4 textureMatrix;attribute float shallow;varying float shore;varying vec4 vUv;varying vec3 vW;
      void main(){shore=shallow;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vUv=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:mirrorFragment
  }});
  surface.name='Silk river mirror';surface.rotation.x=-Math.PI/2;surface.renderOrder=-2;
  surface.material.transparent=true;surface.material.depthWrite=false;
  // Slow-changing overlooks were submitting the mirror's second scene on
  // every display frame. Reuse that render target briefly when the viewing
  // ray barely changes; the foreground current always runs at display rate.
  // Keep the immediate reflection at water level and on larger camera moves.
  const drawReflection=surface.onBeforeRender,previousPosition=new T.Vector3(),previousRotation=new T.Quaternion();
  let lastReflection=-Infinity,lastTarget;
  surface.onBeforeRender=function(renderer,scene,camera,...rest){
    const now=performance.now(),target=renderer.getRenderTarget();
    if(target===lastTarget&&camera.position.y>1.25&&now-lastReflection<30&&
       previousPosition.distanceToSquared(camera.position)<.0049&&
       previousRotation.angleTo(camera.quaternion)<.012)return;
    lastReflection=now;lastTarget=target;
    previousPosition.copy(camera.position);previousRotation.copy(camera.quaternion);
    drawReflection.call(this,renderer,scene,camera,...rest);
  };
  const u=surface.material.uniforms;
  const bed=new T.Mesh(new T.PlaneGeometry(640,640),new T.MeshLambertMaterial({color:deep.clone().multiplyScalar(.30)}));
  bed.name='River bed';bed.position.z=-1.15;surface.add(bed);
  const openSea=new T.PlaneGeometry(640,640,160,160);
  const add=(name,geo,z,order,id,color,opacity,amp,freq,angle,phase)=>{
    const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),uTime:u.time,current:u.current,waterTint:u.silkLight,
      uLayer:{value:id},uColor:{value:new T.Color(color)},uOpacity:{value:opacity},uAmp:{value:amp},uFreq:{value:freq},
      uFiberAngle:{value:angle},uPhase:{value:phase},uLen:{value:id===9?640:440},uWid:{value:id===9?640:43},
      uEdgeFade:{value:id===9?.03:.12},uSheen:{value:1},uGlitter:{value:.75},
      uLightDir:{value:new T.Vector3(-.486,.531,-.694).normalize()},
      uSheenCol:{value:pale.clone()},uSpecCol:{value:new T.Color(.51,.81,.80)}};
    const mat=new T.ShaderMaterial({uniforms,vertexShader:organzaVertex,fragmentShader:organzaFragment,
      fog:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.position.z=z;mesh.renderOrder=order;surface.add(mesh);
  };
  add('Open water gauze',openSea,-.45,-6,9,deep.clone().lerp(shallow,.5),.70,.04,.4,.1,.7);
  add('Deep river silk',grid,-.31,-5,0,deep,.55,.06,.5,0,0);
  add('Crosswoven current',grid,-.17,-4,1,shallow,.35,.08,.7,.18,1.7);
  add('Upper river gauze',grid,-.03,-3,2,shallow.clone().lerp(pale,.30),.22,.05,.9,-.12,3.4);
  return surface;
}
