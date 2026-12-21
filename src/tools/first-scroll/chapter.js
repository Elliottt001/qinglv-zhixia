import {T} from './palette.js';
import {floor} from './ground.js';
import {anchors,points} from './chapter-world.js';
import {voyage,shoals} from './crossing.js';
import {ONE,TWO,TEMPORARY_SESSION_WARNING} from '../campaign/book.js';
import {dialogue,transitions,helpAvailable} from '../shared/challenge.js';
import {activateSound,referenceCue,sound} from '../shared/sound.js';
import {boatHelp,retryVoyage} from '../shared/boat-flow.js';
const $=s=>document.querySelector(s),lanes=['外道','中道','内道'];
const art={
 'CL-01':['乾隆御题诗','inscription.webp','卷首天际的行书和朱印，是后世观画者留下的痕迹。清代题诗与北宋青绿相隔数百年，共存于一卷。'],
 'CL-02':['水榭凭栏','pavilion.webp','看水中的木脚，再看敞开的檐下。凭栏处没有墙，岸上居所与江上烟波便接在了一起。']};
const titles={tinder:'到烟村找火折子',axun:'过低木桥，拜访阿浔',lamp:'点亮水榭渡灯',boat:'从水榭乘舟过浅湾',gate:'走到孤屿茅亭'};
const names={tinder:'烟村 · 茅舍檐下',axun:'阿浔 · 老渔翁',lamp:'渡口岸灯',boat:'水榭舟埠',gate:'叠瀑山庄入口'};
const verbs={tinder:'拾取火折子',axun:'与阿浔交谈',lamp:'点亮岸灯',boat:'登舟',gate:'查看下一段入口'};

export function updateCover(book){
  const {warning}=book;
  $('#saveHint').textContent=warning===TEMPORARY_SESSION_WARNING?'':warning||(book.s.started?'':'本地自动记程 · 无需联网');
}

export function chapter(api,scenery,animate,host){
  const book=host.book,p=api.p,project=new T.Vector3(),ding=sound(),state=()=>book.s;
  let phase='title',onIsle=false,b=null,boatMouse=0,t=0,notice=0,sensed=-10,tinderFound=false,action='',optional='',lastLane='';
  const {card,key:cardKey,escape}=dialogue(api),flow=transitions(award);
  const marks=Object.fromEntries(Object.keys(points).map(key=>{let el=document.createElement('i');el.hidden=true;$('#sight').append(el);return [key,el];}));
  const wet=()=>phase==='boat'||phase==='retry',tone=(f,k)=>ding(state().settings.mute,f,k);
  const distance=([x,z])=>Math.hypot(x-p.x,z-p.z);
  const objective=()=>!state().tinder?'tinder':!state().met?'axun':!state().lit?'lamp':onIsle?'gate':'boat';
  const bankMode=()=>{document.body.classList.toggle('afloat',wet());$('#river').hidden=!wet();};
  function toast(text,secs=2.7){$('#feedback').textContent=text;notice=secs;}
  function save(){book.save();if(book.warning.includes('不允许写入'))toast(book.warning,6);}

  function relocate(anchor){
    const [x,z,yaw]=anchors[anchor]||anchors.start;onIsle=anchor==='island';api.teleport(x,z,yaw);animate.reset();animate(p,0,0,.016,t);
  }
  function play(anchor){api.close();phase='walk';b=null;bankMode();relocate(anchor);updateHUD();}
  function cover(){
    phase='title';b=null;bankMode();$('#feedback').textContent='';
    updateCover(book);
    api.open('#cover');
  }
  function begin(fresh){
    if(fresh)book.restart();tinderFound=false;sensed=-10;const s=state();s.started=true;save();activateSound();if(s.currentSectionId!==ONE)return host.resume(api);play(s.checkpoint);
    toast(s.checkpoint==='start'?'青小墨苏醒了。沿坡下行，看看茅舍檐下。':'已回到安全点，手札与灵印仍在。',4.2);referenceCue('paper');
  }
  const entry=window.scrollInvitation;
  function restart(alreadyRolled){
    const startFresh=()=>begin(true);
    if(!state().started){
      if(alreadyRolled)startFresh();
      else entry.confirm(startFresh);
      return;
    }
    entry.askRestart(()=>{
      if(alreadyRolled)startFresh();
      else entry.confirm(startFresh);
    });
  }
  entry.setActions(()=>begin(!state().started),restart);
  function look(id,fromMap=false){
    const [name,img,body]=art[id],s=state();if(!s.looks.includes(id)){s.looks.push(id);save();tone(523);}
    const back=()=>{api.close();if(fromMap)api.open('#atlas');};
    card('名 画 细 观　／　'+id,name,body,[['收入手札 · 返回',back]],{image:img,leave:back});
  }
  function nextWaypoint(id){
    if(id==='axun'||(id==='boat'||id==='lamp')&&!onIsle){
      const surface=floor(p.x,p.z).kind;
      if(p.z>7.75&&(Math.abs(p.x)>1||p.z>9))return [[0,8.35],'先到桥头'];
      if(p.z> -11.7&&surface!=='pavilion'&&surface!=='ramp'&&p.x> -3)return [[0,-12.95],'过桥直行至岸路'];
      if(surface==='bank'&&(Math.abs(p.x+6.8)>1.10||p.z< -13.7))return [[-6.8,-13.26],'沿岸走到水榭背面的木坡道'];
    }
    return [points[id],names[id]];
  }
  function nearby(){
    const s=state(),id=objective();action=distance(points[id])<(id==='tinder'?1.85:id==='gate'?1.6:1.72)?id:'';
    if(action==='tinder'&&!tinderFound)action='seek';
    optional=(!s.looks.includes('CL-01')&&distance(points.poem)<2.65)?'CL-01':
      (s.lit&&!s.looks.includes('CL-02')&&distance(points.gallery)<2.75)?'CL-02':'';
    if(!action&&!onIsle&&id==='tinder'&&distance(points.axun)<2.05)action='missing';
    if(!action&&s.seal&&onIsle&&distance([-31,0])<1.65)action='return';
  }
  function updateHUD(){
    nearby();const s=state(),id=objective(),[point,label]=nextWaypoint(id),d=distance(point);
    $('#tier').textContent=s.seal?'气脉贯通　／　墨线印':s.lit?'微澜初醒　／　渡灯已亮':'沉寂素卷　／　烟村水榭';
    $('#objective').textContent=titles[id];$('#direction').textContent=(id==='tinder'?'靠近茅舍，用 Q 寻物，E 拾取。':label+'。')+'  '+Math.round(d)+' 米';
    $('#satchel').textContent='手札 · '+(s.tinder?'火折子':'尚无线索')+'　细观 '+s.looks.length+'/2'+(s.seal?'　墨线印 ●':'');
    const e=$('#interact'),f=$('#inspect');e.hidden=!(action||optional);
    e.textContent='E　'+(verbs[action]||(action==='seek'?'查看茅舍':action==='missing'?'问路':action==='return'?'返回水榭':optional?'细观 · '+art[optional][0]:''));
    f.hidden=!optional||!action;if(optional)f.textContent='F　'+art[optional][0];
    const tag=$('#beacon');project.set(point[0],floor(...point).y+1.65,point[1]).project(api.camera);
    const visible=project.z<1&&project.z>-1&&Math.abs(project.x)<.94&&Math.abs(project.y)<.83;
    tag.hidden=!visible;tag.style.left=(50+50*project.x)+'%';tag.style.top=(50-50*project.y)+'%';
    tag.textContent=(t-sensed<4?'◇ ':'· ')+label;
    if(!visible&&!action){
      const dx=point[0]-p.x,dz=point[1]-p.z,side=dx*Math.cos(api.yaw())-dz*Math.sin(api.yaw()),forward=-dx*Math.sin(api.yaw())-dz*Math.cos(api.yaw());
      $('#direction').textContent=label+' · '+(forward<0&&Math.abs(side)<d*.4?'回身':side<0?'向左环视':'向右环视')+'　'+Math.round(d)+' 米';
    }
    for(const [k,el] of Object.entries(marks)){
      const loc=points[k],info=k==='poem'&&!s.looks.includes('CL-01')?'□ 乾隆御题诗':k==='gallery'&&s.lit&&!s.looks.includes('CL-02')?'□ 水榭凭栏':
        k===id?'◇ '+names[k]:'';
      el.hidden=true;if(t-sensed>=4||!info||distance(loc)>8)continue;
      project.set(loc[0],floor(...loc).y+.85,loc[1]).project(api.camera);
      if(project.z<=-1||project.z>=1||Math.abs(project.x)>.94||Math.abs(project.y)>.87)continue;
      el.hidden=false;el.textContent=info;el.style.left=(50+50*project.x)+'%';el.style.top=(50-50*project.y)+'%';
    }
  }
  function sense(){
    if(t-sensed<1.5)return;sensed=t;tone(392);
    if(!state().tinder&&distance(points.tinder)<5)tinderFound=true;nearby();
    toast(distance(points.tinder)<5&&!state().tinder?'茅舍檐下 · 竹筒里藏着火折子':optional?'细观印记浮现：'+art[optional][0]:'点墨灵视 · '+nextWaypoint(objective())[1]);
  }
  function use(){
    nearby();const s=state();
    if(action==='missing')return toast('阿浔：渡灯缺火。回过桥，到烟村茅舍的檐下找找。');
    if(action==='seek')return toast('檐下的旧竹筒与木色融在一起。',4);
    if(action==='return'){s.checkpoint='dock';save();play('dock');return toast('已回到水榭，可补看原画细观。');}
    if(action==='tinder'){s.tinder=true;s.checkpoint='village';save();referenceCue('pickup');return toast('已得火折子 · 过桥把火种带给水榭的阿浔。',4);}
    if(action==='axun'){
      return card('水 榭 渡 口　／　老 渔 翁','阿浔','哟，哪来的小青笠？这烟村今早静得连水波都不肯走哩。',[['听他说下去',()=>card('水 榭 渡 口　／　老 渔 翁','阿浔','帮老汉点亮水榭渡灯，借你一竿竹篙，撑过浅湾试试？',[['应下托付',()=>{
        s.met=true;s.checkpoint='dock';save();api.close();toast('阿浔指向临水的一盏岸灯。');} ]])]]);
    }
    if(action==='lamp'){s.lit=true;s.checkpoint='dock';save();tone(494);return toast('岸灯已亮 · 浅湾微澜初醒，可登舟，也可凭栏细观。',4);}
    if(action==='boat'){if(s.seal){s.checkpoint='island';save();play('island');return toast('航路已通 · 到达孤屿。');}return briefing();}
    if(action==='gate'){s.entry=true;s.checkpoint='island';save();return card('卷 一 已 成　／　行 旅 留 步','叠瀑山庄入口',
      '墨线印已落定，孤屿航道已通。穿过茅亭，前往第二段叠瀑山庄。\n首关细观：'+s.looks.length+' / 2。',
      [['进入叠瀑山庄',()=>host.next(TWO,api)],['留在孤屿',()=>api.close()],['回水榭补看细观',()=>{s.checkpoint='dock';save();play('dock');}],['返回标题',cover]]);}
    if(optional)return look(optional);sense();
  }
  function briefing(){
    const options=[['解缆 · 启航',()=>launch('normal')]];
    if(helpAvailable(state().settings.assist,state().fails))options.push(['丹青相助',assist]);
    options.push(['再逛水榭',()=>api.close()]);
    card('阿 浔 借 篙　／　浅 湾 撑 篙','让过暗沙，稳稳靠岸',
      '小舟顺流自进。W 向外道，S 向内道；也可上下移动鼠标换道。空格或单击撑篙，金色水纹可续力。\n四处暗沙各损一点舟稳。避开「▲」所在航道，舟稳尚存即可靠岸。三盏湖灯仅指路，不计时限。',options);
  }
  function launch(style){api.close();api.clear();phase='boat';referenceCue('rope');b=voyage(style);boatMouse=0;bankMode();$('#feedback').textContent='';
    toast(style==='paint'?'笔灵代画 · 且看四息渡湾':style==='gentle'?'润笔宽容 · 五点舟稳':'离岸 · 看清前方暗沙的航道');}
  const assist=boatHelp(card,launch,()=>{if(wet())api.close();else briefing();},'墨线印');
  function finish(){
    const s=state();s.seal=true;s.flawless=b.style==='normal'&&b.hits===0;s.usedAssist=b.style!=='normal';s.fails=0;s.checkpoint='island';save();
    play('island');phase='awakening';flow.awakening();scenery.update(t,s,false,p,0);tone(587);toast('烟村起炊烟，渡水生金波。',2.5);
  }
  function award(){
    const s=state();phase='walk';$('#wake').hidden=true;
    card('首 关 灵 印　／　勾 勒 定 骨','墨线印','阿浔：「好身手！墨线一活，整片烟波都醒了。顺流往左去吧！」\n浅湾航路永久连通，已记下孤屿安全点。'+(s.flawless?'\n妙笔无瑕 · 本航次没有碰沙。':''),[['踏上孤屿',()=>api.close()]]);
  }
  function riverHUD(){
    $('#stability').textContent='舟稳 '+b.hp+' / '+b.max;$('#voyage').value=b.u;
    const h=shoals[b.passed],current=Math.round(b.lane),key=current+':'+b.passed;
    if(key!==lastLane){lastLane=key;$('#lanes').replaceChildren(...lanes.map((name,i)=>{const el=document.createElement('span');
      el.className=i===current?'current-lane':'';el.textContent=(i===current?'舟 ':'')+name+(h?.lane===i?' ▲':'');return el;}));}
    $('#forecast').textContent=h?'前方暗沙 ▲ '+lanes[h.lane]+' · '+Math.max(0,Math.ceil((h.at-b.u)*38))+' 息航程':'前方无暗沙 · 靠岸即可得印';
    $('#waterHint').textContent=b.last+'　｜　湖灯 '+b.lamps+'/3（引航）';
  }
  function onWater(dt){
    if(phase==='retry'){flow.tick(dt);return;}
    b.tick(dt);if(b.outcome==='fail'){state().fails++;state().checkpoint='dock';save();tone(185);phase='retry';retryVoyage(flow,b.style,launch,state().fails,assist);
      toast('舟稳已尽 · 原地重开浅湾，火折与岸灯保留。',2);riverHUD();return;}
    const {point,roll,stroke}=scenery.sail(b,t);animate.aboard(point,t,stroke,roll,{dt,push:b.boost>0});
    api.camera.position.set(point.x+3.7,point.y+4.3,point.z+7.7);api.camera.lookAt(point.x-1.65,.61,point.z-.30);api.camera.updateMatrixWorld();
    riverHUD();if(b.outcome==='win')finish();
  }
  function retreat(){play('dock');state().checkpoint='dock';save();toast('已系舟水榭，岸灯仍亮着。');}
  function syncDialog(id){
    const s=state();if(id==='#atlas'){
      $('#mapStatus').textContent='细观 '+s.looks.length+'/2　｜　'+(s.seal?'墨线印 · 已得':'墨线印 · 待落')+(s.flawless?'　妙笔无瑕':'');
      $('#album').replaceChildren(...s.looks.map(code=>{let a=document.createElement('button');a.textContent=art[code][0];a.onclick=()=>look(code,true);return a;}));
    }else if(id==='#rest'){$('#muted').checked=s.settings.mute;$('#assisted').checked=s.settings.assist;
      $('#retreat').hidden=!wet();$('#helpNow').hidden=!wet()||!(s.settings.assist||s.fails>=3);}
  }
  $('#interact').onclick=use;$('#inspect').onclick=()=>{nearby();if(optional)look(optional);};
  $('#outward').onclick=()=>b?.steer(-1);$('#inward').onclick=()=>b?.steer(1);
  const pole=()=>{if(phase==='boat'&&b.pole())tone(245);};$('#push').onclick=pole;$('#riverPause').onclick=()=>api.open('#rest');
  $('#muted').onchange=e=>{state().settings.mute=e.target.checked;save();};$('#assisted').onchange=e=>{state().settings.assist=e.target.checked;save();syncDialog('#rest');};
  $('#retreat').onclick=retreat;$('#helpNow').onclick=assist;$('#toTitle').onclick=cover;
  const slider=$('#sensitivity');slider.value=state().settings.sensitivity;slider.dispatchEvent(new Event('input'));
  slider.onchange=()=>{state().settings.sensitivity=Number(slider.value);save();};
  
  function key(e,id){
    if(phase==='awakening'){if(!e.repeat&&['Escape','Space','KeyE'].includes(e.code))flow.skip();return true;}
    if(id==='cover')return false;
    if(cardKey(e,id))return true;
    if(id)return false;
    if(wet()){
      if(e.code==='Escape')return false;
      if(!e.repeat){if(['KeyW','ArrowUp'].includes(e.code))b.steer(-1);if(['KeyS','ArrowDown'].includes(e.code))b.steer(1);if(e.code==='Space')pole();}
      return true;
    }
    if(phase!=='walk')return false;
    if(['KeyE','KeyF'].includes(e.code)){if(!e.repeat){if(e.code==='KeyE')use();else{nearby();if(optional)look(optional);}}return true;}
    return false;
  }
  function tick(dt){
    t+=dt;notice-=dt;if(notice<=0)$('#feedback').textContent='';
    scenery.update(t,state(),wet(),p,Math.max(0,1-(t-sensed)/.8),tinderFound);$('#river').hidden=!wet();
    if(phase==='walk')updateHUD();
    else if(wet())onWater(dt);else if(phase==='awakening')flow.tick(dt);
  }
  Object.defineProperty(window,'chapterView',{configurable:true,get:()=>({phase,objective:objective(),action,optional,checkpoint:state().checkpoint,looks:[...state().looks],
    failStreak:state().fails,lit:state().lit,seal:state().seal,entry:state().entry,boat:b?{u:b.u,hp:b.hp,lane:b.lane,passed:b.passed,lamps:b.lamps,style:b.style}:null})});
  return {cover,resume:cover,revisit:()=>play(state().checkpoint),tick,key,escape,syncDialog,inChallenge:wet,held:()=>wet()||phase==='awakening',challengeClick:pole,sense,
    challengeLook:(_,dy)=>{boatMouse+=dy;if(Math.abs(boatMouse)>31){b?.steer(Math.sign(boatMouse));boatMouse=0;}},active:()=>phase==='walk',
    canOpen:id=>phase!=='title'&&phase!=='awakening'&&(!wet()||id==='#rest')};
}
