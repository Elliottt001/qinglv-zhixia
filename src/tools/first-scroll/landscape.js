import {T,world,rand,resetSeed,pick,geometry,pigments,noiseGL,texture,stamp,beam,walkingSurfaces,omitStamps} from './palette.js';
import {paintedRanges,seeded} from '../environment/ranges.js';
import {riverSheen} from '../environment/river-sheen.js';
import {n,step,half,heights,ground,pathDist,smooth,clamp,obstacles,volumes} from './ground.js';
import {silkRiver} from '../environment/river-silk.js';
import {splitTrunk,barkMat,trunkContact} from './botany.js';
import {plantCrown,treeBark} from '../environment/ink-trees.js';
const col=s=>new T.Color(s),waterLevel=0;
function terrain(shore){
  const h=shore?.heights??heights;
  const pos=[],idx=[],cols=[],mat=pigments(),moss=col('#78885f'),soil=col('#adac7a'),path=col('#c6ac85'),silt=col('#877d61');
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let x=i*step-half,z=j*step-half,k=i+j*n,y=h[k];pos.push(x,y,z);
    let m=.5+.22*Math.sin(x*.79+z*.24)+.25*Math.sin(z*.94+x*.23);
    const c=soil.clone().lerp(moss,m).lerp(silt,1-smooth(-.1,.95,y)).lerp(path,1-smooth(.66,1.65,pathDist(x,z)+.14*Math.sin(z*3+x*2)));
    if(shore&&y>heights[k]+.02)shore.paint(c,x,z,y);
    c.multiplyScalar(rand(.97,1.035));cols.push(c.r,c.g,c.b);
    if(i<n-1&&j<n-1&&Math.max(y,h[k+n],h[k+1],h[k+n+1])>-.18)idx.push(k,k+n,k+1,k+1,k+n,k+n+1);
  }
  const m=new T.Mesh(geometry(pos,idx,cols),mat);m.receiveShadow=true;world.add(m);walkingSurfaces.push(m);
}
function sky(){
  world.fog=new T.FogExp2(0xdadcc4,.0123);
  const sky=new T.Mesh(new T.SphereGeometry(290,40,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{silkLight:{value:new T.Vector3(1,1,1)},moonlit:{value:0},sunPigment:{value:col('#f4ce8d')},moonPigment:{value:col('#dce4cf')}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:noiseGL+`varying vec3 d;uniform vec3 silkLight,sunPigment,moonPigment;uniform float moonlit;void main(){
      vec3 v=normalize(d);float h=max(v.y,0.);
      vec3 c=mix(vec3(.78,.77,.62),vec3(.29,.48,.50),smoothstep(-.04,.78,h));
      vec2 uv=v.xz/(.17+h);float cloud=washNoise(uv*vec2(2.3,7.))+ .35*washNoise(uv*vec2(5.,18.));
      float silk=washNoise(uv*vec2(.84,12.)+cloud);
      c=mix(c,vec3(.96,.86,.67),(.30*smoothstep(.53,1.09,cloud)+.16*silk)*(1.-smoothstep(.45,1.,h)));
      vec2 r=vec2(length(v-normalize(vec3(-.28,.42,-1.))),length(v-normalize(vec3(.26,.49,-1.))));
      vec2 fade=vec2(1.-smoothstep(0.,.65,moonlit),smoothstep(.35,1.,moonlit));
      vec2 halo=exp(-r*r*125.)*vec2(.29,.13)*fade;
      c=mix(mix(c*silkLight,sunPigment,halo.x),moonPigment,halo.y);
      vec2 disc=(1.-smoothstep(vec2(.033,.037),vec2(.037,.041),r))*fade*(.97-.08*silk);
      float grain=.97+.05*washNoise(v.xz*180.);
      c=mix(mix(c,sunPigment*grain,disc.x),moonPigment*grain,disc.y);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`}));
  sky.name='silk-sky';sky.renderOrder=-5;world.add(sky);
  world.add(new T.HemisphereLight(0xe6f1ec,0xc4bb91,1.77));
  const sun=new T.DirectionalLight(0xffe9c2,2.13);sun.position.set(-18,25,12);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24,near:1,far:72});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.022;sun.shadow.bias=-.00025;
  world.add(sun);
}
// Fixed ground-frame currents (XZ, metres/second), not a multiplier on the boat.
// SEC-01: 30% of 22.95 m / 38 s downstream; SEC-04: 30% of 42 m / 60 s upstream.
// The last ferry crosses a broad reach (9 m / 30 s); the current runs across its track.
const currents=[[-.18,.035],[-.18,.025],[-.19,.02],[.21,.01],[-.20,.04],[.09,0]];
function water(shallows=(x,z)=>Math.max(1-smooth(.05,1.46,-ground(x,z)),
  1-smooth(1,2.1,Math.hypot((x+34.6)/3.45,z/2.95)))){
  const surface=silkRiver(shallows,currents[world.userData.rangeStudy??0]);
  surface.position.y=waterLevel;world.add(surface);
  return riverSheen(surface);
}
function woods(reserved,shore){
  // Preserve the seeded planting/obstacle layout when replacing old twig sprays.
  const skip=(n)=>{for(let i=0;i<n;i++)rand();};
  function tree(x,z,s,lean){
    let y=ground(x,z);if(y<.52||reserved(x,z))return;
    const clear=shore?.clear(x,z);
    if(shore)y=shore.ground(x,z);
    // Consume the same seeded draws even where the new trail clears a trunk.
    if(clear)omitStamps(true);
    const village=z>14&&z<32&&Math.abs(x-1)<6.6;
    const lift=village?1.42*s:0, spread=village?.68:1;
    if(village)lean+=Math.sign(x-1)*.53;
    const a=[x,y-.09,z],b=[x+.12*s,y+1.6*s+lift*.45,z-.1*s],c=[x+lean*s,y+3.18*s+lift,z+.10*s];
    const pine=Math.sin(x*.72+z*.51)>.22,crook=[x-.19*s,y+.82*s,z+.11*s];
    const bark=pine?treeBark.pine:treeBark.village;
    beam(a,crook,.165*s,pick(bark),.165*s,splitTrunk,barkMat);
    beam(crook,b,.135*s,bark[2],.135*s,splitTrunk,barkMat);beam(b,c,.103*s,pick(bark),.103*s,splitTrunk,trunkContact);
    plantCrown(pine?'pine':'village',b[0],b[1],b[2],s*spread,s,lean<0?Math.PI+.24:.21,z<22);
    for(let q=0;q<4;q++){let theta=q*1.7+x;beam([x+.35*s*Math.cos(theta),y-.065,z+.35*s*Math.sin(theta)],[x,y+.24*s,z],.063*s,bark[0],.063*s,splitTrunk,barkMat);}
    for(let k=0;k<9;k++){
      let f=k/10,angle=k*2.4+rand(-.35,.35),l=s*(1.55-.62*f)*rand(.75,1.3);
      const base=[x+(.12+f*(lean-.12))*s,y+(1.23+2.13*f)*s+lift*(.70+.30*f),z];
      const end=[base[0]+Math.cos(angle)*l*spread+(village?Math.sign(x-1)*.42*s:0),base[1]+s*(.5+rand(0,.28)),base[2]+Math.sin(angle)*l*spread];
      if(!clear)volumes.push([end[0]-.78*s,end[0]+.78*s,end[2]-.78*s,end[2]+.78*s,end[1]-.22*s,end[1]+.8*s]);
      skip(2+3*10); // Two bough pigments; ten position/pigment/pose samples per old twig.
    }
    if(!clear){obstacles.push([x,z,.17*s]);volumes.push([x-.17*s,x+.17*s,z-.17*s,z+.17*s,y,y+3.6*s]);}
    if(clear)omitStamps(false);
  }
  for(const [x,z,s,l] of [[4,-11,1.38,.5],[-11,-11,1.27,-.53],[-9,-15,1.06,.3],[11.5,10,1.34,-.4],[-7.3,11,1.17,-.43],[10,5,1.2,.2],[-3.8,19,.9,.3],[10,-14,1.3,.3]])tree(x,z,s,l);
  for(let i=0;i<68;i++){
    const x=rand(-18,18),z=pick([-1,1])*rand(15,31);
    if(Math.abs(x)<3&&Math.abs(z)<23||z>0&&Math.hypot(x-1,z-10)<10||
      z< -13&&z> -23&&Math.abs(x+6.8)<3.3)continue;
    tree(x,z,rand(.56,1.52),rand(-.8,.8));
  }
  // Slender willows frame water without closing the long sightline across the bridge.
  for(const [x,z,s] of [[-4.8,10.0,.88],[7.4,-9.7,1.08],[-11,-14.3,.84]]){
    let y=ground(x,z);if(y<.5||reserved(x,z))continue;
    if(shore)y=shore.ground(x,z);
    let joint=[x+.25*s,y+2.7*s,z-.15*s];
    beam([x,y-.05,z],joint,.112*s,treeBark.willow[0]);obstacles.push([x,z,.14*s]);
    plantCrown('willow',...joint,s,s,Math.sign(z)*Math.PI/2);
    skip(13*(2+6*(5+7)));
  }
  const grassGeo=new T.BufferGeometry(),gp=[];
  for(let j=0;j<9;j++){
    let x=rand(-.2,.2),z=rand(-.2,.2),a=rand(0,7),h=rand(.13,.43),w=rand(.012,.028);
    gp.push(x-w,0,z,x+w,0,z,x+.15*Math.cos(a),h,z+.15*Math.sin(a));
  }
  grassGeo.setAttribute('position',new T.Float32BufferAttribute(gp,3));grassGeo.computeVertexNormals();
  const grassMat=new T.MeshLambertMaterial({side:T.DoubleSide});grassMat.userData.noCast=true;
  for(let k=0;k<11500;k++){
    let x=rand(-21,21),z=rand(-31,31),y=ground(x,z);
    if(y<-.2||reserved(x,z)||pathDist(x,z)<1.12||Math.abs(x+6.8)<3&&z> -13.2&&z< -5.5)continue;
    let s=y<.58?rand(.99,2.35):rand(.32,.84);
    const color=pick(['#869261','#8d9260','#a5a976','#778660']),angle=rand(0,6);
    if(!shore?.onPath(x,z,.9))stamp(grassGeo,x,(shore?shore.ground(x,z):y)-.032,z,s,s,s,color,0,angle,0,grassMat);
  }
}
function stones(reserved,shore){
  // Uneven ring courses create clefts and broken mineral-coloured caps.
  const geos=[];
  for(let k=0;k<9;k++){
    let pos=[],idx=[],cols=[],N=11,fac=Array.from({length:N},()=>rand(.79,1.19));
    for(let j=0;j<5;j++)for(let i=0;i<N;i++){
      const a=i/N*Math.PI*2+k*.4,r=[.63,1,.92,.68,.12][j]*fac[i]*rand(.88,1.13);
      const shelf=.13*Math.sin(3*a+k),cleft=.16*Math.max(0,Math.cos(4*a+k))**4;
      pos.push(Math.cos(a)*(r-cleft)+.105*j,[-.25,.06,.43,.79,1][j]+rand(-.1,.1)+shelf,Math.sin(a)*(r+.08*Math.sin(j*3+a)));
      const c=col(['#807457','#a39476','#8c9476','#728c75','#709487'][j]).multiplyScalar(rand(.76,1.09)*(1+.16*Math.sin(a*3+k)));cols.push(c.r,c.g,c.b);
      if(j<4){let b=i+j*N,d=(i+1)%N+j*N;idx.push(b,b+N,d,d,b+N,d+N);}
    }
    // Trim isolated high vertices on the tiny cap; leave every side course untouched.
    const cap=4*N,ys=Array.from({length:N},(_,i)=>pos[3*(cap+i)+1]);
    for(let i=0;i<N;i++){
      const shoulder=(ys[(i+N-1)%N]+ys[(i+1)%N])*.5;
      if(ys[i]>shoulder+.09)pos[3*(cap+i)+1]=shoulder+.05;
    }
    for(let i=1;i<N-1;i++)idx.push(4*N,4*N+i+1,4*N+i);
    geos.push(geometry(pos,idx,cols));
  }
  let m=pigments(true);
  for(let k=0;k<650;k++){
    let x=rand(-25,25),z=rand(-31,31),y=ground(x,z);
    if(y<-.9||reserved(x,z)||Math.abs(x)<2.3&&Math.abs(z)<13||pathDist(x,z)<2.0||Math.abs(x+6.8)<3.65&&z>-14&&z< -4.5)continue;
    if(x>1.3&&x<5.1&&z>2&&z<11.5)continue;
    let s=rand(.14,.68)*(y<1.1?1.5:1);
    if(Math.abs(x)>9&&k%9===0)s*=2.6;
    const geo=pick(geos),sy=s*rand(.66,1.35),sz=s*rand(.68,1.13),angle=rand(0,7);
    if(shore?.clear(x,z,s))continue;
    if(shore)y=shore.ground(x,z);
    stamp(geo,x,y-s*.16,z,s,sy,sz,'#fff9ea',0,angle,0,m);
    if(s>.34){obstacles.push([x,z,s*.94]);volumes.push([x-s,x+s,z-s,z+s,y-.2,y+s]);}
  }
  // Outcrops are partly buried in the banks; staggered ribs break their silhouettes.
  for(const [cx,cz,h] of [[-13,-18,5.8],[7,-21,6.1],[14,-16,4.9],[9,22,5.4],[-13,20,4.3],[-16,-8.5,2.9]]){
    for(let j=0;j<15;j++){
      let x=cx+rand(-3,3),z=cz+rand(-2.5,2.5),s=h*rand(.29,.77),y=ground(x,z);
      if(reserved(x,z))continue;
      const geo=pick(geos),sy=s*rand(.94,1.48),angle=rand(0,7),tilt=rand(-.19,.19);
      if(shore?.clear(x,z,s))continue;
      const sample=shore?.ground??ground;y=sample(x,z);
      const base=Math.min(y,sample(x+s*.6,z),sample(x-s*.6,z),sample(x,z+s*.6),sample(x,z-s*.6));
      stamp(geo,x,base-.32*s,z,s*.84,sy,s*.88,'#e3f0ea',0,angle,tilt,m);
      obstacles.push([x,z,s*.94]);volumes.push([x-s,x+s,z-s,z+s,y-.52,y+s*1.4]);
    }
  }
}
function bankMarks(reserved){
  const r=seeded(343),pos=[],idx=[],rgb=[];
  // Wet cutbanks and interrupted lapping lines follow the sampled waterline.
  // They are paint on the surface, never additional walking/collision faces.
  for(const sign of [-1,1])for(let run=0;run<30;run++){
    const start=-18.6+run*1.23+r(0,.46),cx=start+.5;
    if(Math.abs(cx)<1.6||reserved(cx,sign*8))continue;
    const width=r(.27,.94),length=r(.58,1.16),base=pos.length/3;
    for(let i=0;i<=6;i++){
      const x=start+length*i/6;let lo=0,hi=15;
      for(let j=0;j<9;j++){const mid=(lo+hi)*.5;if(ground(x,sign*mid)<0)lo=mid;else hi=mid;}
      const z=sign*(lo-width*.47),fade=Math.sin(Math.PI*i/6);
      const c=col(run%3?'#b1b796':'#d6cca5');
      pos.push(x,.017,z,x,.017,z-sign*(.018+.055*width)*fade);rgb.push(c.r,c.g,c.b,c.r,c.g,c.b);
      if(i){const k=base+2*i;idx.push(k-2,k,k-1,k-1,k,k+1);}
    }
  }
  const shore=new T.Mesh(geometry(pos,idx,rgb),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  shore.receiveShadow=true;world.add(shore);
  if(world.userData.rangeStudy===0){
    pos.length=idx.length=rgb.length=0;
    for(let i=0;i<27;i++){
      const z=8.38+i*.51,x=1.5*(z-8)/14+r(-.32,.32);
      if(i%6===4||reserved(x,z))continue;
      const base=pos.length/3,angle=r(-.45,.45),sx=r(.29,.70),sz=r(.13,.27),c=col(i%4?'#aa987a':'#b8b099');
      const edges=Math.floor(r(5,9)),height=r(.04,.09);
      pos.push(x-sx*.19,ground(x,z)+height,z+sz*.1);rgb.push(c.r*1.07,c.g*1.07,c.b*1.07);
      for(let j=0;j<edges;j++){
        const a=(j+r(-.14,.14))*Math.PI*2/edges,d=r(.73,1.15),u=sx*d*Math.cos(a),v=sz*d*Math.sin(a);
        const xx=x+Math.cos(angle)*u-Math.sin(angle)*v,zz=z+Math.sin(angle)*u+Math.cos(angle)*v;
        const shade=r(.79,.99),y=ground(xx,zz),k=base+1+2*j,l=base+1+2*((j+1)%edges);
        pos.push(x+.93*(xx-x),y+height*r(.44,.81),z+.93*(zz-z),xx,y-.016,zz);
        rgb.push(c.r*shade,c.g*shade,c.b*shade,c.r*.58,c.g*.57,c.b*.55);
        idx.push(base,l,k,k,l,l+1,k,l+1,k+1);
      }
    }
    const slabs=new T.Mesh(geometry(pos,idx,rgb),pigments(true));slabs.receiveShadow=true;world.add(slabs);
  }
}
function haze(valleys){
  const map=texture(192,64,(g,w,h)=>{
    for(let k=0;k<100;k++){
      const x=rand(23,w-23),y=h*.51+Math.sin(x*.04)*3+rand(-7,7),r=rand(8,21),grad=g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,'rgba(250,241,208,.15)');grad.addColorStop(1,'rgba(250,241,208,0)');
      g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
    }
  }),bands=[];
  const density={shore:.17,middle:.29,far:.42};
  for(const [x,z,crest,layer] of valleys){
    const a=rand(0,6.28),mat=new T.SpriteMaterial({map,opacity:rand(.44,.58)*density[layer],depthWrite:false});
    // Use the chapter's current atmosphere, including dusk/night. Never veil a
    // player who approaches a valley, even when the billboards face the camera.
    mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
      #ifdef USE_FOG
        gl_FragColor.rgb=fogColor;
        gl_FragColor.a*=smoothstep(20.,42.,vFogDepth);
      #endif`);};
    const s=new T.Sprite(mat);s.name='Valley mist';
    s.position.set(x,Math.min(6,Math.max(2,crest*.21))+rand(-.4,.4),z);
    s.scale.set(rand(27,43)*(layer==='far'?1.22:1),rand(3.6,5.6)*(layer==='shore'?.55:1),1);
    world.add(s);bands.push([s,x,a]);
  }
  return t=>{for(const [s,x,a] of bands)s.position.x=x+Math.sin(t*.064+a)*1.45;};
}
export function landscape(reserved=()=>false,shore=null){
  sky();terrain(shore);const valleys=paintedRanges(world.userData.rangeStudy??0);
  // The old landscape's PRNG also placed solid obstacles. Resume its stream
  // at the recorded boundary so replacing a distant ridge cannot move a tree.
  resetSeed(327487221);stones(reserved,shore);woods(reserved,shore);bankMarks(reserved);
  const vapor=haze(valleys),waves=water();return t=>{vapor(t);waves(t);};
}
export function bayBackdrop(shallows){
  sky();const valleys=paintedRanges(world.userData.rangeStudy??3);resetSeed(2178279366);
  const vapor=haze(valleys),waves=water(shallows);return t=>{vapor(t);waves(t);};
}
