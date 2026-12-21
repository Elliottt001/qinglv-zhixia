import {T} from '../first-scroll/palette.js';
import {places} from '../campaign/atlas-sites.js';
import {toWorld} from './panorama-math.js';

// Reconstruct each surface point from scene depth in the original scan's
// coordinates. Panning, orbiting and travel to another scene use the same mask.
export function panoramaVeil(){
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:0});
  const size=new T.Vector2(),scene=new T.Scene(),quadCamera=new T.Camera();
  const anchors=places.flatMap(({id,sites},slot)=>sites.map(([key,,x,z])=>{
    const p=toWorld(slot,[x,0,z]);
    return {key,id,total:sites.length,point:new T.Vector4(p[0],p[2],slot,0)};
  }));
  const u={land:{value:target.texture},depth:{value:target.depthTexture},inv:{value:new T.Matrix4()},
    eye:{value:new T.Matrix4()},sites:{value:anchors.map(a=>a.point)},clock:{value:0}};
  const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 st;uniform sampler2D land,depth;uniform mat4 inv,eye;uniform vec4 sites[9];uniform float clock;
    void main(){
      vec3 col=texture2D(land,st).rgb;float z=texture2D(depth,st).r;
      vec4 pos=inv*vec4(st*2.-1.,z*2.-1.,1.);pos=eye*(pos/pos.w);
      float slot=clamp(floor((480.-pos.x)/160.),0.,5.);
      float nearest=1.e7,healed=0.;
      for(int i=0;i<9;i++){
        vec4 s=sites[i];float d=distance(pos.xz,s.xy);
        if(s.z==slot && d<nearest){
          nearest=d;
          healed=s.w>1.5?1.:s.w*(1.-smoothstep(16.,34.,d));
        }
      }
      float lum=dot(col,vec3(.24,.62,.14));
      float band=fract(pos.y*.065+pos.z*.032+slot*.31);
      float beat=step(.79,fract(clock*.21+slot*.237));
      float shift=step(.84,band)*beat;
      // Each bank retains fragments of the front landscape beside insistent
      // traces. Only a few narrow contours change on each staggered beat.
      float trace=sin(pos.x*.055+sin(pos.z*.072))+cos(pos.z*.091+slot);
      float vein=smoothstep(-.78,.54,trace+shift*.42);
      float stain=max(1.-smoothstep(5.,17.,nearest),.30+.70*vein);
      vec3 old=mix(vec3(.13,.125,.108),vec3(.50,.448,.343),lum)+shift*.036;
      gl_FragColor=vec4(mix(col,old,(1.-healed)*stain*.89*(1.-step(.999999,z))),1.);
      #include <colorspace_fragment>
    }`});
  const geo=new T.PlaneGeometry(2,2);scene.add(new T.Mesh(geo,mat));
  // Navigation pauses the walking scene. When the camera is parked only the
  // ink overlay is animated, so reuse its colour/depth base until the next
  // camera or viewport change. Periodic refresh admits late texture uploads.
  const lastProjection=new T.Matrix4(),lastCamera=new T.Matrix4();
  let baseScene=null,baseAt=-Infinity;
  return {draw(renderer,camera,model,book,clock){
    renderer.getDrawingBufferSize(size);
    const resized=target.width!==size.x||target.height!==size.y;
    if(resized)target.setSize(size.x,size.y);
    u.inv.value.copy(camera.projectionMatrixInverse);
    u.eye.value.copy(model.frame.matrix).invert().multiply(camera.matrixWorld);
    for(const {key,id,total,point} of anchors)
      point.w=book.storyCount(id)===total?2:Number(!!book.s.story.repairs[key]);
    u.clock.value=clock;
    const now=performance.now();
    if(resized||model.scene!==baseScene||!lastProjection.equals(camera.projectionMatrix)||
       !lastCamera.equals(camera.matrixWorld)||now-baseAt>750){
      const was=renderer.getRenderTarget();
      try{renderer.setRenderTarget(target);renderer.render(model.scene,camera);}
      finally{renderer.setRenderTarget(was);}
      baseScene=model.scene;baseAt=now;
      lastProjection.copy(camera.projectionMatrix);lastCamera.copy(camera.matrixWorld);
    }
    renderer.render(scene,quadCamera);
  },dispose(){geo.dispose();mat.dispose();target.dispose();}};
}
