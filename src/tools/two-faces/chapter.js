import {witnesses} from './witnesses.js';
import {fieldDirection} from '../shared/field-direction.js';
import {T,world} from '../first-scroll/palette.js';
import {dialogue} from '../shared/challenge.js';
import {isReduced} from '../shared/presentation.js';
import {createFishLine} from './fish-line.js';
import {createEnding} from './ending.js';
import {puzzles as early,places as earlyPlaces,villageMat} from './spring-village.js';
import {puzzles as late,places as latePlaces} from './late-puzzles.js';

export const places={...earlyPlaces,...latePlaces};
export const order=['SEC-03','SEC-02','SEC-01','SEC-04','SEC-05','SEC-06'];
export const names=['虹桥水磨','叠瀑山庄','烟村水榭','泊舟清湾','主峰古刹','渔罾孤屿'];
const $=id=>document.getElementById(id);
const buttons={E:'interact',F:'inspect'};
const workPlaces={falls:'潭边侧坡',smoke:'封屋侧岸',rope:'旧渡口',grain:'卸货岸',stone:'碑侧回廊',bell:'钟楼下廊',net:'东滩网边'};
const exits={'SEC-02':'烟村渡口','SEC-01':'清湾渡口','SEC-04':'古刹渡口','SEC-05':'驿馆水门','SEC-06':'画案'};
const settleTime=2.8;
function pointDistance(p,at){return Math.hypot(p.x-at[0],p.z-at[1]);}

export function storyChapter({id,api,host,scene,arrival}){
  const book=host.book,story=book.s.story,place=places[id],index=order.indexOf(id);
  const puzzles=[...early,...late].filter(p=>p.section===id);
  const parts=puzzles.map(def=>{
    const state=story.puzzles[def.id]??={stage:0,selected:0,wrong:false};
    return {def,state,draw:def.build({world,floor:scene.floor}),elapsed:0};
  });
  const cards=dialogue(api),fish=createFishLine({id,api,host,world,place,floor:scene.floor});
  const end=id==='SEC-06'?createEnding({api,host}):null;
  const mat=id==='SEC-01'?villageMat(world,scene.floor):null;
  let clock=0,ride=null,notice=0,lastTarget=null;
  const witness=witnesses[id];
  const onsite=()=>fish.witness?.()||(id==='SEC-01'&&Math.hypot(api.p.x-1.75,api.p.z-17.42)<1.45?[1.75,17.42,'织户','封泥压上那天，我手里的线还没收完。']:
    id==='SEC-04'&&Math.hypot(api.p.x-10.8,api.p.z-7.12)<1.47?[10.8,7.12,'接袋人','写单的那位，倒比船到得早']:witness);
  const nearbyWitness=()=>{const w=onsite();return w&&Math.hypot(api.p.x-w[0],api.p.z-w[1])<1.47;};
  const s=book.s;
  const dist=at=>pointDistance(api.p,at);
  const finished=()=>book.storyCount(id)===puzzles.length;
  function say(message,seconds=5){$('feedback').textContent=message;notice=seconds;}
  function remember(def,site){story.anchors??={};story.anchors[id]=[def.id,site];book.save();}
  function resume(){
    api.close();let spawn=place.spawn;
    const saved=story.anchors?.[id],p=saved&&puzzles.find(q=>q.id===saved[0]);
    if(p?.[saved[1]])spawn=[...p[saved[1]],0];
    if(arrival==='return'||id==='SEC-06'&&(story.rescued||story.proof>0))spawn=[...place.exit,id==='SEC-05'?Math.PI:0];
    if(fish.resumeBank?.())spawn=[...fish.resumeBank(),0];
    api.teleport(...spawn);scene.animate.reset(spawn[2]+Math.PI);scene.animate(api.p,0,0,.016,0);
    $('feedback').textContent='';hud();end?.restore();
  }
  function target(){
    const remaining=parts.filter(({def})=>!story.repairs[def.id]);
    const part=id==='SEC-01'&&api.p.z<0?
      remaining.find(({def})=>def.id==='rope')||remaining[0]:remaining[0];
    if(!part)return null;
    const {def,state}=part;
    return {part,def,state,atWork:dist(def.work)<1.05};
  }
  function crossing(){
    return place.crossings?.find(c=>dist(c.at)<1.16);
  }
  function showButton(key,text){
    const el=$(buttons[key]);el.hidden=!text;if(text&&el.textContent!==text)el.textContent=text;
  }
  // Point to the accessible bank or stair first when the straight line to
  // the object crosses open water. Positions are in the original scene map.
  function waymark(at,title){
    const {x,z}=api.p;
    if(id==='SEC-06'){
      const bank=v=>v>10?0:v> -10?1:2;
      const from=bank(z),to=bank(at[1]);
      if(from!==to){
        const dock=place.crossings[from===0?0:from===2?3:to===0?1:2];
        if(dock)return [dock.at,dock.label];
      }
    }
    if(id==='SEC-05'&&at[1]<-12&&z> -4&&Math.abs(x)>.85)return [[0,-3.55],'钟楼石阶'];
    if(id==='SEC-05'&&at[1]<-12&&z> -16.08&&Math.abs(x)<1.2)return [[0,-16.5],'钟楼平台'];
    if(id==='SEC-05'&&at[0]>10&&x<10.4&&z< -12)return [[11.45,-16.5],'沿东侧石级下至驿馆'];
    if(id==='SEC-04'){
      if(z>8.65&&x>13)return [[16,6.75],'柳桥码头'];
      if(at[0]<13.5&&x>11.6&&Math.abs(z-6.75)>.24)return [[Math.max(11.65,Math.min(16,x)),6.75],'卸货栈道'];
      if(at[0]>13.5&&x<11.6)return [[12,6.75],'卸货栈道'];
    }
    if(id==='SEC-02'&&at[0]>-3.9&&z> -17.8)return [[-6.3,-19.25],'沿湖西石阶登院'];
    if(id==='SEC-01'&&at[1]<0){
      if(z>8.8)return [[0,8.35],'循岸至低木桥'];
      if(z> -12.55&&Math.abs(x)<3.5)return [[0,-13.15],'过低木桥至对岸'];
      if(z< -12.1&&x> -6.4)return [[-6.8,-13.26],'沿岸走到水榭后坡'];
    }
    if(id==='SEC-01'&&at[1]>0&&z<8.2){
      if(x< -3.5&&z> -12.55)return [[-6.8,-13.26],'水榭后坡'];
      if(x< -1.0)return [[0,-13.15],'低木桥桥头'];
      return [[0,8.35],'村口岸坡'];
    }
    return [at,title];
  }
  function hud(){
    const q=target(),cross=crossing(),fishHud=fish.hud();
    const counts=book.storyCount(id)+'/'+puzzles.length;
    $('tier').textContent='第'+'一二三四五六'[index]+'卷 · '+names[index];
    $('satchel').textContent=names[index]+' · 已稳 '+counts+'　｜　全卷 '+book.storyCount()+'/9';
    let objective=names[index],dir='';$('beacon').hidden=true;
    let e='',f='';
    if(q){
      const {state,def}=q;
      if(q.atWork&&!state.completing){
        const step=def.steps[state.stage];
        if(step){
          e=state.wrong?'':'E　'+step.choices[state.selected];f=state.wrong?'F　撤回错笔':'F　换一笔';
        }
      }
    }else if(dist(place.exit)<1.48)e='E　'+place.exitName;
    if(cross&&!e)e='E　'+cross.label;
    if(fishHud){
      const seek=fish.isSeeking();
      if(seek){objective=fishHud.objective;dir='';$('beacon').hidden=true;}
      if(seek){e=fishHud.interact;f=fishHud.inspect;}
      else {e=e||fishHud.interact;f=f||fishHud.inspect;}
    }
    if(ride){objective=ride.cross.label;dir='舟随水行';e=f='';$('beacon').hidden=true;}
    if(nearbyWitness()&&!e&&!fish.isSeeking())e='E　交谈';
    if(!ride&&!fish.isSeeking()){
      const [at,name]=waymark(q?q.def.work:place.exit,q?workPlaces[q.def.id]:exits[id]);
      dir=cross||q?.atWork||!q&&dist(place.exit)<1.48?'':fieldDirection(api.p,api.yaw(),[[...at,name]]);
    }
    $('objective').textContent=objective;$('direction').textContent=dir;
    showButton('E',e);showButton('F',f);
    lastTarget=q;
  }
  function leave(){
    if(id==='SEC-06'){end.desk();return;}
    const next=order[index+1],nextName=names[index+1];
    const choices=[];
    choices.push(['进入'+nextName,()=>host.next(next,api)],['留在此卷',api.close]);
    cards.card('卷间渡口',place.exitName,'身后景物已稳。沿此路可入'+nextName+'。',choices);
  }
  function act(key){
    if(ride)return;
    if(key==='E'&&nearbyWitness()&&$('interact').textContent==='E　交谈'){const w=onsite();cards.card('在场见闻',w[2],w[3],[['告辞',api.close]]);return;}
    const q=target(),fh=fish.hud();
    if(fish.isSeeking()&&fh){fish.action(key);return;}
    if(q){
      const {def,state,part}=q;
      if(q.atWork&&!state.completing&&['F','E'].includes(key)){
        const step=def.steps[state.stage];if(!step)return;
        if(key==='F'){
          if(state.wrong){state.wrong=false;}
          else state.selected=1-state.selected;
        }else if(!state.wrong){
          if(state.selected!==step.correct){state.wrong=true;}
          else {state.stage++;state.selected=0;
            if(state.stage===def.steps.length){state.completing=true;part.elapsed=0;}
            else notice=0;}
        }
        remember(def,'work');return;
      }
    }
    if(key==='E'&&finished()&&dist(place.exit)<1.48){leave();return;}
    if(key==='E'&&crossing()){
      const cross=crossing();ride={cross,elapsed:0};api.clear();return;
    }
    fish.action(key);
  }
  function tick(dt){
    clock+=dt;const still=isReduced(),t=still?0:clock;
    if(notice>0&&(notice-=dt)<=0)$('feedback').textContent='';
    if(id==='SEC-01')scene.scenery.update(t,s,false,api.p,0);
    if(id==='SEC-02')scene.scenery.update(s.spring,t);
    if(id==='SEC-04')scene.scenery.update(s.bay,null,t);
    if(id==='SEC-05')scene.scenery.update(s.peak,null,t,!!story.repairs.bell);
    if(id==='SEC-06'){scene.scenery.render(t,story.repairs.net?1:0,story.colors);end.tick(t,still);}
    const q=target();
    for(const part of parts){
      const {def,state}=part;
      const duration=def.settle??settleTime;
      if(state.completing){part.elapsed+=dt;
        if(part.elapsed>=duration){
          state.completing=false;story.repairs[def.id]=true;remember(def,'work');fish.onRepair(def.id);
          say(def.success,def.id==='rope'?1.15:8);
        }
      }
      // Station proximity changes only the visible physical pose, never permission or saved progress.
      const side=dist(def.b)<dist(def.a);
      const site=q?.part===part&&q.atWork?'work':side?'b':'a';
      const sample=!still?undefined:def.id==='grain'?(api.p.x>11.6?2.65:8.1):
        def.id==='smoke'?(side?4:1):def.id==='bell'?(api.p.x>2.1?5.95:2.1):undefined;
      part.draw(clock,{...state,done:!!story.repairs[def.id],progress:Math.min(1,part.elapsed/duration),still,side,site,sample});
    }
    mat?.(clock,{quiet:still||q?.state.completing,stable:finished()});
    world.userData.observing=false;
    fish.tick(dt,still);
    if(ride){
      ride.elapsed+=dt;const u=Math.min(1,ride.elapsed/3),c=ride.cross;
      const [x,z,y]=c.ride(u);
      api.p.x=x;api.p.z=z;api.p.y=y;scene.animate.aboard(new T.Vector3(x,y,z),clock,0,0,{dt,yaw:c.to[2]+Math.PI});
      api.camera.position.set(x+2.5,y+2.7,z+5);api.camera.lookAt(x,y+1,z);
      if(u===1){api.teleport(...c.to);scene.animate.reset(c.to[2]+Math.PI);ride=null;}
    }
    hud();
  }
  for(const k of Object.keys(buttons))$(buttons[k]).onclick=()=>{act(k);hud();};
  $('muted').onchange=e=>{s.settings.mute=e.target.checked;book.save();};
  $('assisted').onchange=e=>{s.settings.assist=e.target.checked;book.save();};
  if(new URLSearchParams(location.search).has('inspect')){
    Object.defineProperty(window,'twoFacesView',{configurable:true,get:()=>({section:id,activePuzzle:lastTarget?.def.id,
      site:lastTarget?.atWork?'work':null,objectives:puzzles.map(({id,a,b,c,work})=>({id,a,b,c,work})),exit:[...place.exit]})});
  }
  return {resume,tick,dispose:()=>{fish.dispose();end?.dispose();},cover:resume,escape:cards.escape,active:()=>!ride,held:()=>!!ride||fish.locked(),
    inChallenge:()=>false,canOpen:()=>!ride&&!fish.isSeeking(),challengeClick(){},challengeLook(){},
    syncDialog(id){if(id==='#rest'){$('retreat').hidden=$('helpNow').hidden=true;$('muted').checked=s.settings.mute;$('assisted').checked=s.settings.assist;}},
    key(e,dialogId){if(dialogId)return cards.key(e,dialogId);
      if(!['KeyF','KeyE'].includes(e.code))return false;
      if(!e.repeat)act(e.code.slice(-1));return true;}
  };
}
