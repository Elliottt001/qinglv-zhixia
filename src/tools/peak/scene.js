import {T} from '../first-scroll/palette.js';
import {traveller} from '../first-scroll/traveller.js';
import {dialogue,transitions,helpAvailable} from '../shared/challenge.js';
import {sound} from '../shared/sound.js';
import {peakWorld,peakRoad,spots,anchors} from './world.js';
import {ascent,laneName} from './ascent.js';
import {peakArt} from './art.js';
const $=s=>document.querySelector(s);
const beatLabels={gather:['一 · 蓄势','◇','禅灯微亮，先选落点'],open:['二 · 石现','◎','雾散，可踏步'],closed:['三 · 云合','≋','云合，等下一轮']};
const goals={lamp:'拾取避雾禅灯',monk:'把禅灯交给净尘',start:'到石阶口踏雾登极',summit:'返回钟楼山径',gate:'过急流拱桥，查看驿馆水门'};
export function peak(host){
  const s=host.book.s.peak,road=peakRoad(s),sc=peakWorld(),animate=traveller(road.floor,road.advance);
  const placeName=(kind,p)=>kind==='bridge'?'急流拱桥':kind==='summit'?'古刹钟楼':kind==='descent'?'下山石级':kind==='path'?(p.z>9?'泽畔柳径':'山腰石阶'):'古刹外廊';
  return {...road,time:sc.time,scenery:sc,animate,placeName,chapter(api){
    const book=host.book,settings=book.s.settings,p=api.p,cards=dialogue(api),flow=transitions(award),ding=sound(),project=new T.Vector3();
    let phase='walk',run=null,t=0,notice=0,lastCued='',stageText='',returning=false;
    const save=()=>book.save(),tone=(f,k='flute')=>ding(settings.mute,f,k);
    const climbing=()=>phase==='climb'||phase==='retry',dist=k=>Math.hypot(p.x-spots[k][0],p.z-spots[k][1]);
    const goal=()=>!s.lamp?'lamp':!s.taught?'monk':!s.rung?'start':returning?'summit':'gate';
    const optional=()=>dist('temple')<1.75&&!s.looks.includes('CL-10')?'CL-10':dist('peak')<1.75&&!s.looks.includes('CL-09')?'CL-09':'';
    function toast(msg,sec=3){$('#feedback').textContent=msg;notice=sec;}
    function mode(m){phase=m;$('#mistTrial').hidden=!climbing();document.body.classList.toggle('working',climbing()||m==='awakening');}
    function land(k){
      api.close();flow.cancel();run=null;mode('walk');returning=s.rung&&k==='court';api.teleport(...anchors[k]);animate.reset();animate(p,0,0,.016,t);sc.update(s,null,t);hud();
    }
    function hud(){
      const id=goal(),pt=id==='summit'?'start':id,look=optional(),d=dist(pt),near=d<1.68;
      $('#tier').textContent=s.rung?'气脉贯通　／　石青点峰':s.taught?'山岚锁寺　／　三拍踏雾':'泽畔柳径　／　入山寻灯';
      $('#objective').textContent=goals[id];$('#direction').textContent=id==='gate'&&p.z< -14&&p.x<10.5?'沿下山石级向东，再过拱桥':goals[id]+' · '+Math.round(d)+' 米';
      $('#satchel').textContent=(s.taught?'禅灯已交':s.lamp?'避雾禅灯':'尚未得灯')+'　细观 '+s.looks.length+'/2'+(s.stone?'　石灯已亮':'');
      $('#interact').hidden=!near&&!look;$('#interact').textContent='E　'+(near?goals[id]:look?peakArt[look][0]:'');
      $('#inspect').hidden=!look||!near;if(look)$('#inspect').textContent='F　'+peakArt[look][0];
      const [x,z]=spots[pt],tag=$('#beacon');project.set(x,road.floor(x,z).y+1.6,z).project(api.camera);
      tag.hidden=project.z>1||project.z< -1||Math.abs(project.x)>.9||Math.abs(project.y)>.8;tag.textContent=goals[id];tag.style.left=(50+50*project.x)+'%';tag.style.top=(50-50*project.y)+'%';
    }
    function sense(){const id=optional();toast(id?'细观印记 · '+peakArt[id][0]:goals[goal()]);}
    function look(){const id=optional();if(!id)return;const [name,img,copy]=peakArt[id];s.looks.push(id);save();
      cards.card('名 画 细 观　／　'+id,name,copy,[['收入手札 · 返回',api.close]],{image:img});}
    function use(){
      const k=goal();if(dist(k==='summit'?'start':k)>=1.68)return look();
      if(k==='lamp'){s.lamp=true;s.checkpoint='lamp';save();tone(440);toast('避雾禅灯入手 · 带给山腰石阶旁的行脚僧。');}
      if(k==='monk')cards.card('山 腰 古 道　／　行 脚 僧','净尘','雾深莫急。待三息岚散、青阶显影，举步落定，便可闻钟破云。',[['交灯 · 随净尘上山',()=>{s.taught=true;s.checkpoint='court';save();api.close();toast('山门已启 · 古刹外廊与高瀑观景台可细观，再从石阶口登峰。',5);}]]);
      if(k==='start')brief();
      if(k==='summit'){s.checkpoint='summit';save();land('summit');}
      if(k==='gate'&&s.rung&&s.seal){s.entry=true;s.checkpoint='gate';save();cards.card('行 旅　／　卷 六 之 界','渔罾孤屿入口','钟声沿江远去，驿馆水门外，过半山书院便能搭上去孤屿的船。',
        [['出水门入末卷',()=>host.next('SEC-06',api)],['留在驿馆',api.close],['回古刹补看细观',()=>{s.checkpoint='court';save();land('court');}]]);}
    }
    const startLabel=()=>s.stone?'从第三台石灯继续':'执灯 · 踏雾登极';
    function brief(){const options=[[startLabel(),()=>launch('normal')]];
      if(helpAvailable(settings.assist,s.fails))options.push(['丹青相助',assist]);options.push(['留在外廊',api.close]);
      cards.card('行 脚 僧　／　雾 隙 三 拍','先辨石，再落脚','一 · 蓄势：看菱纹和文字，A/D 选左、中、右落点。\n二 · 石现：双环亮起，按空格或点击「踏步」。三 · 云合：等下一拍；等待不扣心定。\n踏空只退回当前石台。第三台点灯存盘，第六台须另按一次击钟。',options);}
    function launch(style){if(!s.taught||s.rung)return;api.close();api.clear();flow.cancel();mode('climb');run=ascent(s.stone,style);
      if(style!=='normal')s.usedAssist=true;s.checkpoint=s.stone?'stone':'court';save();lastCued='';stageText='';
      const a=run.pose();api.teleport(a.x,a.z,0);frame(0);toast(s.stone?'第三台石灯长明，从此处续登。':'净尘：「看灯辨石，不必抢拍。」',2.4);}
    function assist(){cards.card('丹 青 相 助','山路另有走法','润笔宽容将显影窗口放宽到 1.65 秒；笔灵代画会示范余下石台。两种走法都需在第六台亲手击钟。',
      [['润笔宽容 · 续登',()=>launch('gentle')],['笔灵代画 · 示范',()=>launch('paint')],['暂不用',()=>climbing()?api.close():brief()]],{leave:()=>climbing()?api.close():brief()});}
    const laneButtons=[...document.querySelectorAll('#mistLanes button')];
    function panel(){
      const r=run.r,row=run.row(),beat=run.beat(),bell=r.status==='bell',retry=phase==='retry';
      const state=retry?'retry':bell?'bell':r.motion?'motion':beat;
      $('#mistTrial').dataset.beat=state;$('#mistCount').textContent='石台 '+r.level+' / 6　心定 '+r.hp+' / 4';
      const label=retry?'心定耗尽':bell?'六台已登 · 尚未击钟':r.motion?(r.motion.hit?'云步 · 落定':'踏空 · 云气托回'):beatLabels[beat][0];
      if(stageText!==label){stageText=label;$('#mistBeat').textContent=label;}
      $('#mistGlyph').textContent=bell?'鐘':retry?'静':r.motion?'◇':beatLabels[beat][1];
      $('#mistCaption').textContent=retry?(s.stone?'石灯将引你回到第三台':'即将从石阶口续登，无需再交灯'):bell?'[清钟待鸣] 按空格或点「击钟」破雾':r.motion?r.message:
        '['+(beat==='gather'?'灯芯微响':beat==='open'?'山钟轻鸣':'山风渐起')+'] '+beatLabels[beat][2]+(beat==='closed'?'':' · '+laneName(row.solid)+(beat==='open'?'台可踏':'台，先选勿踏'));
      $('#mistMemory').textContent=r.message||'未出步不扣心定';$('#mistAction').textContent=bell?'击钟 · 空格':'踏步 · 空格';
      $('#mistAction').disabled=retry||!!r.motion||r.style==='paint'&&!bell;
      for(const el of laneButtons){const lane=Number(el.dataset.lane),valid=!!row?.lanes.includes(lane);
        el.hidden=!valid;el.disabled=!valid||retry||!!r.motion||r.style==='paint';el.setAttribute('aria-pressed',String(lane===r.selected));
        el.textContent=laneName(lane)+(lane===r.selected?' · 已选':'')+(valid&&beat!=='closed'&&lane===row.solid?(beat==='open'?' ◎':' ◇'):'');}
      const cue=r.level+':'+state;if(cue!==lastCued){lastCued=cue;if(state==='open')tone(392);if(state==='gather')tone(220);}
    }
    function frame(dt){
      const a=run.pose(isReduced()),r=run.r;Object.assign(p,a);
      const progress=r.motion?Math.min(1,r.motion.elapsed/.57):null;
      animate.cloudStep(p,progress===null?0:Math.sin(Math.PI*progress),t,progress,dt);
      const cam=api.camera,desired=new T.Vector3(a.x*.36+2.65,a.y+3.30,a.z+5.95);
      if(dt===0)cam.position.copy(desired);else cam.position.lerp(desired,1-Math.exp(-6*dt));
      cam.lookAt(a.x*.27,a.y+1.05,a.z-1.6);cam.updateMatrixWorld();sc.update(s,run,t);panel();
    }
    function act(){
      if(phase!=='climb'||!run)return;
      if(run.r.status==='bell'){
        if(!run.ring()||s.rung)return;s.rung=s.seal=true;s.checkpoint='summit';s.fails=0;save();
        land('summit');mode('awakening');flow.awakening();tone(146.83,'bell');toast('[山寺清钟长鸣，浓雾尽散]　急流拱桥与驿馆水门已通。',4.5);return;
      }
      if(run.r.style!=='paint'){run.step();frame(0);}
    }
    function award(){mode('walk');$('#wake').hidden=true;cards.card('第 五 卷 灵 印　／　极 峰 点 青','石青印','清钟震开山岚，石青在峰顶重现。净尘与你并肩望向江面：下山过急流拱桥，便是临江驿馆水门。',[['沿石级下山',api.close]]);}
    function tick(dt){
      t+=dt;if(notice>0&&(notice-=dt)<=0)$('#feedback').textContent='';
      if(phase==='walk'){sc.update(s,null,t);hud();return;}
      if(phase!=='climb'){if(phase==='awakening')sc.update(s,null,t);flow.tick(dt);return;}
      const event=run.tick(dt),r=run.r;
      if(event==='land'&&r.level===3&&!s.stone){s.stone=3;s.checkpoint='stone';save();toast('第三台 · 石灯已亮，失败或刷新从这里继续。',3);}
      if(r.status==='failed'){mode('retry');s.fails++;save();const style=r.style;flow.retry(()=>{launch(style);if(s.fails>=3)assist();});}
      frame(dt);
    }
    function syncDialog(id){if(id==='#rest'){$('#muted').checked=settings.mute;$('#assisted').checked=settings.assist;$('#retreat').hidden=!climbing();
      $('#helpNow').hidden=!climbing()||!helpAvailable(settings.assist,s.fails);}}
    function key(e,id){
      if(phase==='awakening'){if(!e.repeat&&['Space','Escape','KeyE'].includes(e.code))flow.skip();return true;}
      if(cards.key(e,id))return true;if(id)return false;
      if(climbing()){if(['Enter','NumpadEnter'].includes(e.code))return e.repeat;
        if(['Escape','Tab'].includes(e.code))return false;if(!e.repeat&&phase==='climb'){
        if(e.code==='Space')act();else if(run.r.style!=='paint'){if(['KeyA','ArrowLeft'].includes(e.code))run.steer(-1);if(['KeyD','ArrowRight'].includes(e.code))run.steer(1);panel();}}return true;}
      if(!['KeyE','KeyF'].includes(e.code))return false;if(!e.repeat)({KeyE:use,KeyF:look}[e.code])();return true;
    }
    $('#interact').onclick=use;$('#inspect').onclick=look;
    for(const el of laneButtons)el.onclick=()=>{if(phase==='climb'){run.select(Number(el.dataset.lane));panel();}};
    $('#mistAction').onclick=act;$('#mistPause').onclick=()=>api.open('#rest');$('#helpNow').onclick=assist;
    $('#retreat').onclick=()=>{s.checkpoint='court';save();land('court');toast(s.stone?'回到外廊；再登时仍从第三台起步。':'已回外廊，禅灯与细观保留。');};
    $('#muted').onchange=e=>{settings.mute=e.target.checked;save();};$('#assisted').onchange=e=>{settings.assist=e.target.checked;save();syncDialog('#rest');};
    return {resume:()=>s.checkpoint==='stone'?launch('normal'):land(s.checkpoint),tick,key,escape:cards.escape,syncDialog,inChallenge:climbing,
      held:()=>climbing()||phase==='awakening',challengeClick:act,challengeLook:()=>{},sense,active:()=>phase==='walk',canOpen:id=>phase==='walk'||climbing()&&id==='#rest'};
  }};
}
import {isReduced} from '../shared/presentation.js';
