import {T} from '../first-scroll/palette.js';
import {traveller} from '../first-scroll/traveller.js';
import {voyage} from '../first-scroll/crossing.js';
import {boatHelp,retryVoyage} from '../shared/boat-flow.js';
import {dialogue,transitions,helpAvailable} from '../shared/challenge.js';
import {sound} from '../shared/sound.js';
import {bayWorld,floor,advance,anchors,spots} from './world.js';
import {lanes,route} from './route.js';

const $=q=>document.querySelector(q);
const looks={'CL-07':['bridge','柳堤拱桥','willow.webp','单孔桥下留了一道水门，两岸柳影映入桥洞。顺着桥背的弧线，村路便接上沙洲渡口。'],
  'CL-08':['fleet','清湾泊舟群','fleet.webp','沙嘴挡住来风。篷船尾首相接，交错的桅杆把这一湾静水画出了疏密。']};
const names={bridge:'过柳堤拱桥',flag:'到船头缆柱取测风柳旗',boy:'把柳旗交给撑篙少年小舟',boat:'与小舟解缆出湾',gate:'走到主峰东岸柳径',pass:'搭舟去岬角'};
export function bay(host){
  const sc=bayWorld(),animate=traveller();
  return {time:sc.time,animate,scenery:sc,ground:(x,z)=>floor(x,z).y,floor,advance,volumes:[],placeName:(kind,p)=>p.x<0?'岬角渡口':kind==='bridge'?'柳堤拱桥':p.z>12?'泄水柳堤':'绿洲泊舟滩',
    chapter(api){
      const book=host.book,s=book.s.bay,settings=book.s.settings,cards=dialogue(api),flow=transitions(award),ding=sound(),p=api.p,v=new T.Vector3();
      let phase='walk',b=null,t=0,mouse=0,pressed=false,warning=-1,notice=0,arrival=null;
      const wet=()=>phase==='boat'||phase==='retry',save=()=>book.save(),tone=f=>ding(settings.mute,f,'flute');
      const dist=k=>Math.hypot(p.x-spots[k][0],p.z-spots[k][1]);
      const look=()=>Object.keys(looks).find(k=>dist(looks[k][0])<1.8&&!s.looks.includes(k));
      const goal=()=>p.x<0?'gate':s.seal?'pass':!s.flag?(p.z>13?'bridge':'flag'):!s.delivered?'boy':'boat';
      const point=k=>k==='boat'||k==='pass'?'boy':k;
      function toast(txt){$('#feedback').textContent=txt;notice=3.2;}
      function mode(k){phase=k;pressed=false;document.body.classList.toggle('afloat',wet());$('#river').hidden=!wet();}
      function land(k){api.close();flow.cancel();b=null;mode('walk');api.teleport(...anchors[k]);animate.reset();animate(p,0,0,.016,t);sc.update(s,null,t);hud();}
      function hud(){
        const k=goal(),pt=point(k),d=dist(pt),id=look(),name=names[k],near=d<1.85&&k!=='bridge';
        $('#tier').textContent=s.seal?'气脉贯通　／　石绿印':s.delivered?'柳旗听风　／　可解缆':'沙洲系帆　／　泊舟清湾';
        $('#objective').textContent=name;$('#direction').textContent=(k==='bridge'?'沿堤向前':name)+' · '+Math.round(d)+' 米';
        $('#satchel').textContent=(s.delivered?'柳旗已交':s.flag?'已取柳旗':'手札')+'　细观 '+s.looks.length+'/2'+(s.seal?'　石绿印 ●':'');
        $('#interact').hidden=!near&&!id;$('#interact').textContent='E　'+(near?name:id?looks[id][1]:'');
        $('#inspect').hidden=!id||!near;if(id)$('#inspect').textContent='F　细观 · '+looks[id][1];
        const tag=$('#beacon'),[x,z]=spots[pt];v.set(x,floor(x,z).y+1.55,z).project(api.camera);
        tag.hidden=v.z>1||v.z< -1||Math.abs(v.x)>.94||Math.abs(v.y)>.88;tag.textContent=name;tag.style.left=(50+50*v.x)+'%';tag.style.top=(50-50*v.y)+'%';
      }
      function inspect(){const id=look();if(!id)return;const [,title,img,copy]=looks[id];s.looks.push(id);save();tone(523);
        cards.card('名 画 细 观　／　'+id,title,copy,[['收入手札 · 返回',api.close]],{image:img});}
      function use(){
        const k=goal();if(dist(point(k))>=1.85||k==='bridge')return inspect();
        if(k==='flag'){s.flag=true;s.checkpoint='dock';save();return toast('已取测风柳旗 · 小舟在船埠等你。');}
        if(k==='boy')return cards.card('绿 洲 船 埠　／　撑 篙 少 年','小舟','瞧那柳梢，横风又转了！把旗给我。你看水纹，我来掌帆，一起冲出湾去。',[['交付测风柳旗',()=>{s.delivered=true;save();api.close();toast('小舟系好了柳旗，可以出湾。');}]]);
        if(k==='boat')return briefing();
        if(k==='pass'){s.checkpoint='cape';save();return land('cape');}
        if(k==='gate'&&s.seal){s.entry=true;s.checkpoint='gate';save();return cards.card('行 旅　／　卷 五 之 界','主峰古刹入口','岬角的旋流已平，循柳径上行，山腰隐约有一盏禅灯。',[['进入主峰古刹',()=>host.next('SEC-05',api)],['留在柳径',api.close],['回泊舟滩补看细观',()=>{s.checkpoint='dock';save();land('dock');}]]);}
      }
      function sense(){const id=look();toast(id?'细观印记 · '+looks[id][1]:names[goal()]);}
      const help=boatHelp(cards.card,launch,()=>{if(wet())api.close();else briefing();},'石绿印');
      function briefing(){
        const options=[['解缆 · 逆流出湾',()=>launch('normal')]];
        if(helpAvailable(settings.assist,s.fails))options.push(['丹青相助',help]);options.push(['留在船埠',api.close]);
        cards.card('清 湾 逆 流　／　撑 篙 少 年','辨风过岬','W/S 或鼠标上下换道；空格或单击撑篙。在白纹柳叶带按住空格张帆，借风提速、不受横风推移。\n双环标出漩涡，桅影标出货船；看航道预告提前绕开。三盏碧洲灯笼只指路，漏灯仍可得印。',options);
      }
      function launch(style){if(!s.delivered||s.seal)return;api.close();api.clear();mode('boat');mouse=0;warning=-1;b=voyage(style,route);toast(style==='paint'?'笔灵代画 · 四息出湾':'离岸 · 看前方双环与桅影');}
      function riverHUD(){
        const h=route.hazards[b.passed],current=Math.round(b.lane),seconds=h?Math.max(0,Math.ceil((h.at-b.u)*route.duration/(b.sailing?1.58:1))):0;
        $('#stability').textContent='舟稳 '+b.hp+' / '+b.max;$('#voyage').value=b.u;
        const spans=$('#lanes').children;
        for(let i=0;i<3;i++){spans[i].className=current===i?'current-lane':'';spans[i].textContent=(current===i?'舟 ':'')+lanes[i]+(h?.lane===i?(h.name==='货船'?' ⚑':' ◎'):' · 可行');}
        $('#forecast').textContent=h?(h.name==='货船'?'桅影 · ':'◎ 双环 · ')+h.name+'在'+lanes[h.lane]+'，约 '+seconds+' 息　｜　可走'+lanes[(h.lane+1)%3]:'岬角就在前方 · 舟稳尚存即可出湾';
        $('#waterHint').textContent=(b.sailing?'白纹张帆 · 已稳住横风':b.band>=0?'白纹在'+lanes[b.band]+' · 按住空格张帆':'横风'+(b.wind>0?'向内':'向外'))+'　｜　灯 '+b.lamps+'/3（引导） · '+b.last;
        if(h&&seconds<=3&&warning!==b.passed){warning=b.passed;tone(h.name==='货船'?196:110);toast(h.name==='货船'?'[船桨拍水]　货船占道':'[低沉水声]　◎ 漩涡在'+lanes[h.lane]);}
      }
      function award(){mode('walk');$('#wake').hidden=true;cards.card('第 四 卷 灵 印　／　碧 洲 染 绿','石绿印','小舟：「过了岬角了！那座最高的青山，你也看见了吧？」\n石绿入水，清湾帆路已通。岬角东岸已记为安全点。',[['踏上岬角',api.close]]);}
      function tick(dt){
        t+=dt;if(notice>0&&(notice-=dt)<=0)$('#feedback').textContent='';
        if(phase==='walk'){sc.update(s,null,t);hud();return;}
        if(phase!=='boat'){flow.tick(dt);return;}
        b.tick(dt,pressed||api.down('Space'));const {point:g,roll}=sc.update(s,b,t);animate.aboard(g,t,b.boost>0?1:.15,roll,{dt,push:b.boost>0});
        api.camera.position.set(g.x+6.2,5.3,g.z+3.7);api.camera.lookAt(g.x-2.55,.28,g.z-.4);api.camera.updateMatrixWorld();riverHUD();
        if(b.outcome==='fail'){s.fails++;s.checkpoint='dock';save();mode('retry');tone(150);toast('舟稳归零 · 本段即将重开，柳旗与细观保留。');retryVoyage(flow,b.style,launch,s.fails,help);}
        else if(b.outcome==='win'&&b.hp>0&&b.u>=1){arrival={hp:b.hp,u:b.u,lamps:b.lamps,passed:b.passed,style:b.style};s.usedAssist=b.style!=='normal';s.seal=true;s.fails=0;s.checkpoint='cape';save();land('cape');mode('awakening');flow.awakening();tone(587);}
      }
      const pole=()=>{if(phase==='boat'&&b.pole())tone(245);};
      function syncDialog(id){if(id==='#rest'){pressed=false;$('#muted').checked=settings.mute;$('#assisted').checked=settings.assist;
        $('#retreat').hidden=!wet();$('#helpNow').hidden=!wet()||!helpAvailable(settings.assist,s.fails);}}
      function key(e,id){
        if(phase==='awakening'){if(!e.repeat&&['Space','Escape','KeyE'].includes(e.code))flow.skip();return true;}
        if(cards.key(e,id))return true;if(id)return false;
        if(wet()){if(e.code==='Escape')return false;if(!e.repeat&&phase==='boat'){if(['KeyW','ArrowUp'].includes(e.code))b.steer(-1);
          if(['KeyS','ArrowDown'].includes(e.code))b.steer(1);if(e.code==='Space')pole();}return true;}
        if(!['KeyE','KeyF'].includes(e.code))return false;if(!e.repeat)({KeyE:use,KeyF:inspect}[e.code])();return true;
      }
      $('#lanes').replaceChildren(...lanes.map(()=>document.createElement('span')));
      $('#interact').onclick=use;$('#inspect').onclick=inspect;
      $('#outward').onclick=()=>b?.steer(-1);$('#inward').onclick=()=>b?.steer(1);$('#push').onclick=pole;
      $('#push').onpointerdown=e=>{pressed=true;e.currentTarget.setPointerCapture(e.pointerId);};
      $('#push').onlostpointercapture=()=>{pressed=false;};$('#riverPause').onclick=()=>api.open('#rest');
      $('#muted').onchange=e=>{settings.mute=e.target.checked;save();};$('#assisted').onchange=e=>{settings.assist=e.target.checked;save();syncDialog('#rest');};
      $('#retreat').onclick=()=>{s.checkpoint='dock';save();land('dock');};$('#helpNow').onclick=help;
      Object.defineProperty(window,'bayView',{configurable:true,get:()=>({phase,goal:goal(),...s,looks:[...s.looks],arrival:arrival&&{...arrival},boat:b?{u:b.u,hp:b.hp,target:b.target,lane:b.lane,passed:b.passed,lamps:b.lamps,style:b.style,sailing:b.sailing}:null})});
      return {resume:()=>land(s.checkpoint),tick,key,escape:cards.escape,syncDialog,inChallenge:wet,held:()=>wet()||phase==='awakening',challengeClick:pole,
        challengeLook:(_,dy)=>{if(phase==='boat'&&Math.abs(mouse+=dy)>31){b.steer(Math.sign(mouse));mouse=0;}},active:()=>phase==='walk',sense,canOpen:id=>phase==='walk'||wet()&&id==='#rest'};
    }};
}
