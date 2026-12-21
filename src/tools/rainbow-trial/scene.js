import {fieldDirection} from '../shared/field-direction.js';
import {T,world} from '../first-scroll/palette.js';
import {installRidgeSign} from './ridge-sign.js';
import {installStallSign} from './stall-sign.js';
import {landscape} from '../first-scroll/landscape.js';
import {ground,volumes} from '../first-scroll/ground.js';
import {traveller} from '../first-scroll/traveller.js';
import {dialogue,transitions,helpAvailable} from '../shared/challenge.js';
import {sound} from '../shared/sound.js';
import {makeWorld} from './buildings.js';
import {road,sites,deck} from './road.js';
import {journey,joinery} from './rules.js';
import {investigation} from './porter.js';
import {bridgeClear} from '../campaign/bridge-progress.js';
import {TWO} from '../campaign/book.js';
import {nearLookout,lookoutStart,trailStones} from './near-lookout.js';
const $=s=>document.querySelector(s);
const labels={line:'货摊 · 松烟墨线',luan:'老桥匠 · 鲁安',repair:'断榫 · 桥东工位',west:'桥西石阶',wedge:'硬木闸楔',alan:'水磨女 · 阿岚',sluice:'溪口 · 石闸',done:'溪口水磨坊'};
const tasks={line:'到桥东货摊取松烟墨线',luan:'与桥匠鲁安说话',repair:'到拦木前修五处主榫',west:'穿过十字亭，走到桥西',wedge:'在桥西石阶拾闸楔',alan:'把硬木闸楔交给阿岚',sluice:'到水磨坊提起石闸',done:'桥通磨转 · 试游已成'};
const coords={...sites,west:[0,-14.2],done:sites.mill};
const art={pavilion:['十字亭长桥','bridge.webp','细看亭下：长桥以亭为节，横梁与立柱把水上的行路连成一线。'],mill:['溪口水磨坊','mill.webp','屋脚贴着溪口，水轮借了流水之势，岸上的稻谷便能磨作细粉。']};

export function rainbow(host=null){
  const shore=host?.book.s.porter!==undefined?nearLookout():null;
  const trip=journey(host?.book.s.bridge),s=trip.s,passable=()=>shore?host.book.s.porter==='repaired':s.repaired,{floor,advance}=road(s,passable,shore);
  const clearRoad=(x,z)=>x> -14.6&&x<2.6&&z< -7&&z> -18.5||Math.abs(x)<2.8&&Math.abs(z)<20||x>1&&x<5&&z>14&&z<19;
  const time=landscape(clearRoad,shore),scenery=makeWorld(!!shore),animate=traveller(floor,advance);
  if(shore)trailStones(shore);
  function chapter(api){
    const inquiry=scenery.porter?investigation(host.book,scenery.porter,api):null;
    const mill=scenery.mill?.(host.book,api),west=()=>p.z<-12&&p.x<-2;
    const atExit=()=>west()&&bridgeClear(host.book.s)&&Math.hypot(p.x+6.45,p.z+15.25)<1.10;
    const spur=inquiry&&world.children.find(o=>o.userData.bridgeSpur);
    const ridge=spur?installRidgeSign(spur):null;
    const house=inquiry?installStallSign(scenery.house):null;
    const p=api.p,proj=new T.Vector3(),ding=sound(),cards=dialogue(api),flow=transitions(award);
    let phase='title',r=null,t=0,notice=0,arrow=0,pulling=false,mute=host?.book.s.settings.mute||false,help=host?.book.s.settings.assist||false,finishAt=0;
    const save=anchor=>{if(host){if(anchor)s.checkpoint=anchor;host.book.save();}};
    const tone=n=>ding(mute,n),inChallenge=()=>['repair','retry','winch'].includes(phase);
    const goal=()=>!s.line?'line':!s.met?'luan':!s.repaired?'repair':!s.crossed?'west':!s.wedge?'wedge':!s.alan?'alan':!s.seal?'sluice':'done';
    const near=(site,max=1.8)=>Math.hypot(p.x-coords[site][0],p.z-coords[site][1])<max;
    function toast(msg,d=3.5){$('#feedback').textContent=msg;notice=d;}
    function mode(next){phase=next;api.clear();arrow=0;pulling=false;
      document.body.classList.toggle('working',inChallenge()||phase==='awakening');$('#bench').hidden=!['repair','retry'].includes(phase);$('#winch').hidden=phase!=='winch';}
    function cover(){mode('title');api.open('#cover');}
    function play(firstArrival=false){api.close();mode('walk');const cp=inquiry&&host.book.s.millBank?'mill':s.checkpoint;
      const at={east:[0,18.7],work:[0,6.5],west:[0,-14.9],mill:[-6.6,-13.45],gate:[-7,-17.85]}[cp]||[0,18.7];
      const spawn=firstArrival===true&&shore?lookoutStart:[...at,0];
      api.teleport(...spawn);animate.reset(Math.PI+spawn[2]);if(inquiry){$('#feedback').textContent='';inquiry.hud();}
      else toast(host?'虹桥水磨 · '+(s.seal?'溪口航路已通。':tasks[goal()]):'桥东的木槌停了。去货摊看看，或问问桥匠。');}
    function normal(){api.close();mode('walk');}
    function optional(){return Object.keys(art).find(k=>!s.looks.includes(k)&&near(k,2.7)&&(k==='mill'?s.crossed:s.repaired));}
    function action(){
      if(host&&s.seal&&Math.hypot(p.x+7,p.z+17.85)<1.85)return 'exit';
      if(!s.repaired&&near('luan')&&(!s.met||!near('line')))return 'luan';
      return ['line','wedge','alan','repair','sluice'].includes(goal())&&near(goal(),goal()==='repair'?2.1:1.8)?goal():'';
    }
    function look(k,fromMap=false){if(!k)return;if(!s.looks.includes(k)){s.looks.push(k);save();tone(494);}
      const back=()=>{api.close();if(fromMap)api.open('#atlas');};cards.card('名 画 细 观　／　'+(k==='pavilion'?'CL-05':'CL-06'),art[k][0],art[k][2],[['收入手札 · 返回',back]],{image:art[k][1],leave:back});}
    function hud(){
      const id=goal(),a=action(),o=optional(),dest=host&&s.seal?[-7,-17.85]:coords[id];
      $('#objective').textContent=tasks[id];$('#tier').textContent=s.seal?'气 脉 贯 通':s.repaired?'微 澜 初 醒　／　长 桥 已 通':'沉 寂 素 卷　／　虹 桥 水 磨';
      $('#satchel').textContent='手札 · '+(s.wedge?'硬木闸楔':s.line?'松烟墨线':'尚无线索')+'　细观 '+s.looks.length+'/2'+(s.seal?'　赭石印 ●':'');
      const dx=dest[0]-p.x,dz=dest[1]-p.z,d=Math.hypot(dx,dz),tag=$('#beacon');
      proj.set(dest[0],floor(...dest).y+1.64,dest[1]).project(api.camera);
      tag.hidden=s.seal||proj.z>=1||proj.z<=-1||Math.abs(proj.x)>.93||Math.abs(proj.y)>.82;
      tag.textContent='◇ '+labels[id];tag.style.left=(50+50*proj.x)+'%';tag.style.top=(50-50*proj.y)+'%';
      const side=dx*Math.cos(api.yaw())-dz*Math.sin(api.yaw()),front=-dx*Math.sin(api.yaw())-dz*Math.cos(api.yaw());
      $('#direction').textContent=s.seal?'本段止于溪口，可沿原路补看两处细观。':labels[id]+' · '+(tag.hidden?(front<0&&Math.abs(side)<d*.42?'回身':side<0?'向左环视':'向右环视')+'　':'')+Math.round(d)+' 米';
      $('#interact').hidden=!a&&!o;$('#interact').textContent='E　'+(a?labels[a]:o?art[o][0]:'');
      $('#inspect').hidden=!o||!a;$('#inspect').textContent=o?'F　'+art[o][0]:'';
      if(host&&s.seal){$('#objective').textContent='沿桥西村路前往泊舟清湾入口';$('#direction').textContent='溪口西行 · '+Math.round(d)+' 米';tag.hidden=proj.z>=1||proj.z<=-1||Math.abs(proj.x)>.93||Math.abs(proj.y)>.82;tag.textContent='◇ 泊舟清湾入口';if(a==='exit')$('#interact').textContent='E　查看泊舟清湾入口';}
    }
    const witness=()=>Math.hypot(p.x+1.43,p.z-15.35)<1.30?['鲁安','他走了许多趟，桥那头还没添一双脚印。']:Math.hypot(p.x+5.49,p.z+13.4)<1.24?['阿岚','舂出的米摸着滑，碗底那点白却磨手。']:null;
    const byMill=()=>inquiry&&p.z< -8&&p.x< -2;
    function briefing(){
      const opts=[['执墨斗 · 开工',()=>launch('normal')]];if(helpAvailable(help,s.misses))opts.push(['丹青相助',assist]);
      opts.push(['再看一眼长桥',normal]);cards.card('鲁 安 传 艺　／　虹 桥 榫 卯','五榫归梁',
        '按 A / D 或左右轻移鼠标，将墨斗垂珠稳在石绿窗内。右侧光环缩至钉心、出现「可落槌」时，按空格或单击落槌。\n四次失手才会重开；一次弹回只重试当前这根。',opts);
    }
    function launch(style){if(!trip.canMend())return;flow.cancel();api.close();mode('repair');r=joinery(style);save('work');bench();}
    function assist(){cards.card('丹 青 相 助','换一种合榫法','润笔宽容：绿窗放宽到四成四，多两次容错。笔灵代画：用四息示范五处合榫。两种方法都只修桥，不会代为开闸。',
      [['润笔宽容 · 开工',()=>launch('gentle')],['笔灵代画 · 观榫',()=>launch('paint')],['暂不用',()=>inChallenge()?api.close():briefing()]],{leave:()=>inChallenge()?api.close():briefing()});}
    function bench(){
      $('#joint').textContent='主榫 '+Math.min(5,r.joints+1)+' / 5';$('#spare').textContent='余量 '+r.spare;
      $('#green').style.width=(r.width*100)+'%';$('#bob').style.left=(50+r.x*50)+'%';
      $('#ring').style.transform='scale('+Math.max(.48,1+(.78-r.beat)*1.85)+')';
      $('#bench').classList.toggle('aligned',r.ready());$('#strikeHint').textContent=phase==='retry'?'余量用尽 · 原工位重新放线':r.mode==='paint'?'笔灵代画 · 五榫依次归梁':r.last+'　｜　'+(r.ready()?'可落槌':Math.abs(r.x)>r.width?'垂珠偏'+(r.x<0?'左，向右扶':'右，向左扶'):'等待光环合拢');
    }
    function strike(){if(phase!=='repair')return;const prev=r.joints;r.strike();tone(prev<r.joints?440:228);bench();}
    function use(){if(phase!=='walk')return;if(inquiry){
      const w=witness();if(w&&$('#interact').textContent==='E　交谈'){cards.card('在场见闻',w[0],w[1],[['告辞',api.close]]);return;}
      if(atExit())return cards.card('行旅　／　虹桥水磨','叠瀑山庄入口','担已安，米入槽。沿村路去往下一段山水。',
        [['进入叠瀑山庄',()=>host.next(TWO,api)],['再看一眼',api.close]]);
      return (byMill()?mill:inquiry).use();
    }const id=action();
      if(id==='exit'){s.entry=true;save('gate');return cards.card('行 旅　／　卷 四 之 界','泊舟清湾入口','水磨放了水，沿泄水的柳堤走，便是沙洲船埠。',[['进入泊舟清湾',()=>host.next('SEC-04',api)],['留在村口',normal]]);}
      if(id==='line'){trip.takeLine();save();tone(415);return toast('已得松烟墨线。'+(s.met?'去桥面拦木前开工。':'去找桥匠鲁安。'));}
      if(id==='luan')return cards.card('十 字 亭 长 桥　／　老 桥 匠','鲁安','别急着过桥！江风掀松了五处主榫，小友可愿替我稳住墨斗垂线？',[['应下托付',()=>{trip.meet();save();api.close();toast(s.line?'带上墨线，到桥面拦木前开工。':'桥东货摊有一卷松烟墨线。');}]]);
      if(id==='repair')return briefing();
      if(id==='wedge'){trip.takeWedge();save('west');tone(440);return toast('已拾硬木闸楔 · 沿岸下到溪口，把它交给阿岚。');}
      if(id==='alan')return cards.card('溪 口 水 磨　／　水 磨 女','阿岚','桥一通、水就活啦！快把木楔卡进石闸，听听这水磨转起来多脆生！',[['递上闸楔',()=>{trip.deliver();save('mill');api.close();toast('木楔已入槽，走到闸边提闸。');}]]);
      if(id==='sluice')return cards.card('实 景 机 关　／　水 磨 开 闸','木楔入槽','按住空格或屏幕上的拉闸钮，约十秒提起石闸。可松手歇力，木楔会卡住闸板。',[['扶住闸杆',()=>{api.close();mode('winch');save('mill');}],['暂歇',normal]]);
      if(optional())look(optional());
    }
    function award(){mode('walk');$('#wake').hidden=true;
      cards.card((host?'第 三 卷':'试 游')+' 灵 印　／　暖 坡 木 构','赭石印','阿岚：「听！水轮响了。今年的新谷，磨得成了。」\n'+(host?'赭石印已入手札，沿桥西村路可到泊舟清湾入口。':'桥通磨转。此印仅作本次试游纪念，不进入正式手札，也不解锁后续章节。'),[['留在溪口',normal]]);}
    function update(dt){
      t+=dt;if((notice-=dt)<=0)$('#feedback').textContent='';
      if(phase==='walk'&&inquiry){inquiry.tick(dt);mill.tick(dt);
        if(byMill()&&!host.book.s.millBank){host.book.s.millBank=true;host.book.save();}
        (byMill()?mill:inquiry).hud();const w=witness();
        if(host.book.s.porter!=='repaired'){
          const leg=p.z>16?[0,15,'虹桥桥头']:[0,9.7,'虹桥桥柱'];
          $('#direction').textContent=inquiry.view().atPrints?'':fieldDirection(p,api.yaw(),[leg]);
        }
        if(host.book.s.porter==='repaired'){
          const done=bridgeClear(host.book.s);
          const waypoint=p.z>13.9&&Math.abs(p.x)>1.2?[0,15,'虹桥桥头']:
            p.z> -14&&p.x> -2?[0,-15,'桥西石阶']:
            p.x> -5.7?[-6.52,-15,'磨坊栈道']:done?[-6.45,-15.25,'叠瀑入口']:[-6.5,-11.48,'磨坊侧窗'];
          $('#direction').textContent=atExit()||!done&&mill.view().front?'':fieldDirection(p,api.yaw(),[waypoint]);
        }
        if(w&&$('#interact').hidden){$('#interact').hidden=false;$('#interact').textContent='E　交谈';}
        if(atExit()){$('#interact').hidden=false;$('#interact').textContent='E　查看叠瀑山庄入口';}
        const clock=scenery.porter.view().t;
        if(ridge)ridge.tick(dt,p,api.camera,host.book,clock);
        house?.tick(dt,clock,ridge?.view(),host.book);}
      else if(phase==='walk'){const crossed=s.crossed;trip.cross(p.z);if(!crossed&&s.crossed)save('west');hud();}
      else if(phase==='repair'){
        r.tick(dt,arrow||Number(api.down('KeyD')||api.down('ArrowRight'))-Number(api.down('KeyA')||api.down('ArrowLeft')));
        api.camera.position.set(4.1,6.05,10.7);api.camera.lookAt(0,2.97,2.7);api.camera.updateMatrixWorld();bench();
        if(r.status==='complete'){trip.repair(r);s.misses=0;if(host)s.usedAssist=r.mode!=='normal';save('work');normal();tone(494);cards.card('长 桥 已 通','五榫归梁','拦木已撤。鲁安：「过中亭，到桥西石阶找枚硬木楔，溪口阿岚还等着开磨呢。」\n合榫只通桥，赭石印要等开闸后才落。',[['走过长桥',normal]]);}
        if(r.status==='failed'){mode('retry');s.misses++;save();bench();flow.retry(()=>{launch(r.mode);if(s.misses>=3)assist();});}
      }else if(phase==='retry'||phase==='awakening')flow.tick(dt);
      else if(phase==='winch'){
        api.camera.position.set(-3.3,4.75,-5.2);api.camera.lookAt(-8.05,1.97,-11.35);api.camera.updateMatrixWorld();
        const previous=s.gate;
        if((pulling||api.down('Space'))&&trip.lift(dt)){
          finishAt=t;save('mill');mode('awakening');flow.awakening();tone(587);toast('石闸已开 · 水轮咔哒转起。',2.4);}
        else if(Math.floor(previous)!==Math.floor(s.gate))save();
        $('#height').value=s.gate;
      }
      scenery.update({...s,finishAt},t,r,passable());
    }
    function key(e,id){
      if(cards.key(e,id))return true;if(id)return false;
      if(phase==='awakening'){if(!e.repeat&&['Escape','Space','KeyE'].includes(e.code))flow.skip();return true;}
      if(inChallenge()){if(e.code==='Escape')return false;if(e.code==='Space'&&!e.repeat)strike();return true;}
      if(phase!=='walk')return false;
      if(['KeyE','KeyF'].includes(e.code)){if(!e.repeat){if(e.code==='KeyE')use();else inspect();}return true;}return false;
    }
    function syncDialog(id){arrow=0;pulling=false;
      if(id==='#rest'){$('#muted').checked=mute;$('#assisted').checked=help;$('#helpNow').hidden=!['repair','retry'].includes(phase)||!helpAvailable(help,s.misses);$('#retreat').hidden=!['repair','retry'].includes(phase);}
      if(id==='#atlas'){$('#mapStatus').textContent='试游手札 · 细观 '+s.looks.length+'/2　'+(s.seal?'赭石印 · 已得':'待开闸');$('#album').replaceChildren(...s.looks.map(k=>{const b=document.createElement('button');b.textContent=art[k][0];b.onclick=()=>look(k,true);return b;}));}}
    function inspect(){if(phase==='walk'){if(inquiry)(byMill()?mill:inquiry).alternate();else look(optional());}}
    if(!host)$('#begin').onclick=play;$('#interact').onclick=use;$('#inspect').onclick=inspect;$('#strike').onclick=strike;
    function hold(id,fn){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);fn(true);};b.onlostpointercapture=()=>fn(false);}
    hold('#left',on=>arrow=on?-1:0);hold('#right',on=>arrow=on?1:0);hold('#pull',on=>pulling=on);
    $('#benchPause').onclick=$('#winchPause').onclick=()=>api.open('#rest');$('#helpNow').onclick=assist;
    $('#retreat').onclick=()=>{flow.cancel();r=null;normal();api.teleport(0,14.6,0);save('east');animate.reset();toast('退回桥东，松烟墨线仍在手札。');};
    $('#muted').onchange=e=>{mute=e.target.checked;if(host){host.book.s.settings.mute=mute;save();}};$('#assisted').onchange=e=>{help=e.target.checked;if(host){host.book.s.settings.assist=help;save();}syncDialog('#rest');};
    if(!host)$('#restart').onclick=()=>cards.card('重 展 试 卷','重新试游？','只清除此页的临时旅程，不影响正式存档。',[['保留试游',()=>api.open('#rest')],['从桥东再来',()=>location.reload()]],{leave:()=>api.open('#rest')});
    Object.defineProperty(window,'trialView',{configurable:true,get:()=>({phase,goal:inquiry?host.book.s.porter:goal(),action:inquiry?null:action(),...s,porter:inquiry?.view(),mill:mill?.view(),ridge:ridge?.view(),house:house?.view(),looks:[...s.looks],run:r?{joints:r.joints,spare:r.spare,x:r.x,beat:r.beat,ready:r.ready(),mode:r.mode}:null})});
    return {cover,resume:play,key,tick:update,escape:cards.escape,inChallenge,held:()=>inChallenge()||phase==='awakening',challengeClick:strike,
      challengeLook:dx=>{if(phase==='repair')r.move(dx*.004);},active:()=>phase==='walk',syncDialog,canOpen:id=>phase==='walk'||inChallenge()&&id==='#rest'};
  }
  return {time,animate,scenery,chapter,ground:shore?.ground??ground,floor,advance,volumes,placeName:(k,p)=>k==='bridge'?(Math.abs(p.z)<2?'十字亭中':'虹桥桥面'):k==='wharf'?'溪口水磨':shore&&p.x< -2.8&&shore.walkable(p.x,p.z)?'桥左山径':p.z>0?'桥东货摊':'桥西石阶'};
}
