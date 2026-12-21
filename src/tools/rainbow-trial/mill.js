import {shape,hue} from '../two-faces/late-ink.js';
import {T} from '../first-scroll/palette.js';
import {bridgeRepairs,remember} from '../campaign/bridge-progress.js';
import {isReduced} from '../shared/presentation.js';

const V=(x,y,z)=>new T.Vector3(x,y,z),turn=Math.PI*2;
const spouts=[V(-8.96,3.17,-10.43),V(-9.86,3.15,-10.23)];
const beds=[V(-8.87,2.08,-10.43),V(-9.88,2.08,-10.23)];
const unworked=new Set(['unseen','mouth','compared','rim','side']);
const quiet=s=>s==='finishing'||s==='repaired';
function makeRig(parent){
  const rig=new T.Group();rig.name='Mill working bay';rig.position.set(.82,.08,-2.19);parent.add(rig);
  const mat=c=>new T.MeshLambertMaterial({color:c});
  const dark=mat('#70513d'),oak=mat('#a68156'),worn=mat('#ceb990'),stone=mat('#8b897a'),porcelain=mat('#a9a690');
  function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);rig.add(o);o.castShadow=o.receiveShadow=true;return o;}
  function board(x,y,z,w,h,d,m){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z);}
  board(-9.64,1.70,-10.23,2.38,.16,1.16,oak);
  for(const x of [-10.55,-8.72])board(x,1.29,-10.23,.14,.76,.15,dark);
  // One bench in the existing grain bay. From the front its two drops
  // line up in depth; on the landing they separate by almost one metre.
  for(const [x,z] of [[-10.26,-10.62],[-9.53,-10.62],[-10.26,-9.87],[-9.53,-9.87]])
    board(x,2.39,z,.10,1.34,.10,dark);
  board(-10.37,2.98,-10.24,.94,.13,.96,oak);
  const lathe=(rings,n)=>new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),n);
  mesh(lathe([[.04,-.13],[.53,-.13],[.568,-.080],[.57,.014],[.51,.049],[.09,.051]],32),stone,-10.36,3.10,-10.22);
  const runner=mesh(lathe([[.071,.016],[.53,.016],[.579,.05],[.54,.164],[.19,.208],[.085,.17]],36),stone,-10.36,3.196,-10.22);
  shape(runner,'Radial stone chisel grooves',0,0,0,a=>{for(let i=0;i<18;i++){const ang=i*Math.PI/9;
    a.rod([.18*Math.sin(ang),.205,.18*Math.cos(ang)],[.50*Math.sin(ang+.12),.171,.50*Math.cos(ang+.12)],.009,'#67726b');}});
  shape(rig,'Open split-log chute with gouged belly',-9.43,3.26,-10.43,a=>{
    for(let j=0;j<12;j++){const p=k=>[(k-6)*.08,-(k-6)*.009,0],q=p(j),r=p(j+1);
      for(const k of [-1,1])a.face([[q[0],q[1],0],[r[0],r[1],0],[r[0],r[1]+.081,k*.124],[q[0],q[1]+.081,k*.124]],j%3?hue.end:hue.timber);}
    for(const x of [-.28,.28])a.block(x,-.018,0,.08,.074,.29,hue.beam);});
  shape(rig,'Stone seam and powder gutter',-9.86,3.15,-10.23,a=>{
    a.block(-.09,.01,0,.27,.063,.18,'#5b635a');for(const k of [-1,1])a.rod([-.23,.07,k*.07],[.034,.03,k*.056],.017,'#a6a596');});
  mesh(lathe([[.02,0],[.108,.01],[.17,.065],[.286,.196],[.30,.22],[.272,.225],[.23,.158],[.11,.047],[.022,.04]],32),porcelain,-9.88,1.87,-10.23);
  shape(rig,'Rice trough, pegged end cheeks',-8.87,2.04,-10.43,a=>{
    a.block(0,0,0,.45,.067,1.03,hue.end);for(const k of [-1,1]){a.block(k*.216,.084,0,.058,.18,1.07,hue.timber,0,0,-k*.20);a.block(0,.075,k*.514,.49,.17,.055,hue.beam);}
  });
  const flour=mat('#c1b8a5'),rice=mat('#eee2c6');
  const traces=[mesh(new T.SphereGeometry(1,16,7),rice,-8.88,2.072,-10.43),mesh(new T.SphereGeometry(1,16,7),flour,-9.88,1.977,-10.26)];
  traces[0].scale.set(.126,.035,.41);traces[1].scale.set(.168,.025,.155);
  const spill=mesh(new T.SphereGeometry(1,14,7),flour,-8.88,2.102,-10.65);spill.scale.set(.196,.065,.20);
  function stream(count,g,m){const o=new T.InstancedMesh(g,m,count);o.frustumCulled=false;rig.add(o);return o;}
  const lines=[stream(54,lathe([[.01,-1],[.49,-.64],[.62,.075],[.42,.71],[.035,1.06]],7),rice),stream(85,new T.TetrahedronGeometry(.96,0),flour)];
  const dummy=new T.Object3D(),guides=spouts.map((p,i)=>{
    const g=new T.Group();g.position.set(p.x,p.y-.12,p.z);rig.add(g);
    const length=Math.hypot(Math.abs(beds[1-i].x-p.x),.55);
    const small=new T.Mesh(new T.BoxGeometry(length,.044,i?.095:.17),i?porcelain:oak);
    small.position.x=(i?1:-1)*length*.5;g.add(small);return g;
  });
  function draw(s,t,orient,angle){
    const stable=quiet(s),wrong=s==='wrong'||s==='wrongPowder';
    const correctRice=stable||['caught','powder','wrongPowder'].includes(s)||s==='tuning'&&orient;
    const correctDust=stable||s==='powder'&&orient||s==='caught'||s==='tuning'&&orient;
    const actual=[correctRice?0:1,correctDust?1:0];
    const stamp=isReduced()?0:t;
    runner.rotation.y=angle;
    for(const [i,o] of lines.entries()){
      const src=spouts[i],dest=beds[actual[i]],drift=!!i;
      for(let j=0;j<o.count;j++){
        const f=(j/o.count+stamp*(drift?.60:.91))%1,drop=f*f;
        const side=T.MathUtils.clamp(((src.y-dest.y)*drop-.12)/.55,0,1),noise=Math.sin(j*81.7);
        const dust=drift?.045+.113*drop:.04;
        dummy.position.set(src.x+(dest.x-src.x)*side+dust*noise,
          src.y+(dest.y-src.y)*drop,src.z+(dest.z-src.z)*side+Math.cos(j*3.73)*dust);
        const radius=drift?.023+.014*Math.abs(noise):.039;
        dummy.scale.set(radius,drift?radius*.64:.057,radius*.78);dummy.rotation.set(j*.3,0,f*3+j);
        dummy.updateMatrix();o.setMatrixAt(j,dummy.matrix);
      }o.instanceMatrix.needsUpdate=true;
    }
    spill.visible=!correctDust||wrong;
    traces[0].visible=stable||correctRice||s==='compared'||s==='rim'||s==='side';traces[1].visible=true;
    for(let i=0;i<2;i++){
      const dx=beds[actual[i]].x-spouts[i].x;
      guides[i].rotation.z=i?Math.atan2(-.55,dx):Math.atan2(.55,-dx);
      // The telescoping wooden tongue spans to the lip; the last drop is vertical.
      guides[i].scale.x=Math.hypot(dx,.55)/Math.hypot(beds[1-i].x-spouts[i].x,.55);
    }
    // The repaired stone seam retains its own powder residue, not a second
    // permanent fall into the player's green landscape.
    if(stable)lines[1].visible=true;
  }
  return draw;
}
export function millWork(parent,wheel){
  const draw=makeRig(parent);
  return function bind(book,api){
    const p=api.p,state=()=>book.s.mill,set=s=>remember(book,'mill',s);
    const near=(x,z,r)=>Math.hypot(p.x-x,p.z-z)<r;
    const front=()=>near(-6.5,-11.48,1.01),side=()=>near(-6.45,-14.82,1.06);
    let orient=false,roll=0,last,elapsed=0;
    function use(){
      if(!front())return;
      if(unworked.has(state())){orient=false;set('tuning');return;}
      switch(state()){
        case 'tuning':set(orient?'caught':'wrong');break;
        case 'caught':orient=false;set('powder');break;
        case 'powder':set(orient?'finishing':'wrongPowder');break;
      }
    }
    function alternate(){
      if(!front())return;
      if(state()==='wrong'){orient=false;set('tuning');}
      else if(state()==='wrongPowder'){orient=false;set('powder');}
      else if(['powder','tuning'].includes(state()))orient=!orient;
    }
    function tick(dt){
      elapsed+=dt;let s=state();
      if(s==='finishing'){
        if(last!=='finishing')roll=0;
        const d=Math.min(turn-roll,dt*turn/6);roll+=d;wheel.rotation.z-=d;
        if(roll>=turn-1e-5){set('repaired');s=state();}
      }else wheel.rotation.z-=dt*(s==='repaired'?.81:.34);
      draw(s,elapsed,orient,wheel.rotation.z);last=s;
    }
    function hud(){
      const s=state(),active=front();
      const $=n=>document.getElementById(n);
      $('beacon').hidden=true;$('tier').textContent='溪口水磨　／　一线白';$('objective').textContent='溪口水磨';
      $('satchel').textContent='虹桥水磨：已修 '+bridgeRepairs(book.s)+'/2';
      $('direction').textContent='';
      const e=unworked.has(s)?'扶住米槽舌':{tuning:'落定米流',caught:'扶住粉斗',powder:'落定粉流'}[s];
      const f={tuning:'转米槽舌',powder:'转承粉片',wrong:'撤回米槽舌',wrongPowder:'撤回承粉片'}[s];
      $('interact').hidden=!(active&&e);$('inspect').hidden=!(active&&f);
      if(e)$('interact').textContent='E　'+e;if(f)$('inspect').textContent='F　'+f;
    }
    return {tick,use,alternate,hud,view:()=>({state:state(),orient,roll,front:front(),side:side(),wheel:wheel.rotation.z})};
  };
}
