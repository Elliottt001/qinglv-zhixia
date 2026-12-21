import {T} from '../first-scroll/palette.js';
import {traveller} from '../first-scroll/traveller.js';
import {dialogue} from '../shared/challenge.js';
import {playEndingMusic,playTravelMusic,sound} from '../shared/sound.js';
import {floor,advance,at,sites,finaleWorld} from './world.js';
import {finalArt,colors,pigments} from './art.js';
const $=s=>document.querySelector(s),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const goals={first:'到书院下的渡口乘舟',net:'东滩方罾 · 重逢阿浔',west:'穿西村，渡澄江',desk:'过松桥，拜访画案前的王希孟'};
const nums='一二三四五六',targets=[.76,.36,.83,.45,.69,.53];
const ridge=(i,u)=>28+i*13-8*Math.sin(u*Math.PI)-5*Math.sin(u*(3+i%3)*Math.PI+i)-3*Math.sin(u*19+i);
export function finale(host){
  const sc=finaleWorld(),animate=traveller(floor,advance);
  return {floor,advance,ground:(x,z)=>floor(x,z).y,volumes:[],time:sc.time,animate,scenery:sc,placeName:(k,p)=>p.z>10?'半山书院':p.z>0?'半岛东滩':p.z> -10?'半岛西村':k==='bridge'?'收卷松桥':p.z> -20?'宽江泊岸':'收卷高峰',chapter(api){
    const book=host.book,s=book.s.finale,settings=book.s.settings,cards=dialogue(api),ding=sound(),p=api.p,proj=new T.Vector3();
    let phase='walk',t=0,elapsed=0,hold=0,buttonDown=false,needRelease=false,lastPull=-1,pen=0,hint='',notice=0,ride=null;
    const save=cp=>{if(cp)s.checkpoint=cp;book.save();},tone=f=>ding(settings.mute,f);
    const near=k=>Math.hypot(p.x-sites[k][0],p.z-sites[k][1])<1.72;
    const goal=()=>p.z>10?'first':p.z< -10?'desk':s.pulls<3?'net':'west';
    const optional=()=>near('net')&&!s.looks.includes('CL-11');
    const say=msg=>{$('#feedback').textContent=msg;notice=4;};
    function mode(m){
      phase=m;api.clear();buttonDown=false;$('#finalWork').hidden=!['net','ink'].includes(m);
      document.body.classList.toggle('working',m!=='walk');$('#rope').hidden=m!=='net';$('#ridges').hidden=m!=='ink';
    }
    function land(cp){api.close();mode('walk');api.teleport(...at[cp]);animate.reset();animate(p,0,0,.016,t);hud();}
    function hud(){
      const k=goal(),[x,z]=sites[k],label=book.s.endingCompleted&&k==='desk'?'重读卷尾题跋':goals[k];
      $('#tier').textContent=book.s.endingCompleted?'卷成 · 自由游卷':'终卷　／　渔罾孤屿与收卷高峰';$('#objective').textContent=label;
      $('#satchel').textContent=(s.seal?'藤黄印':s.delivered?'六色入笔 '+s.colors+'/6':s.pulls===3?'夕辉藤黄微光':'尚未得微光')+'　细观 '+s.looks.length+'/2';
      $('#direction').textContent=book.s.endingCompleted?'M 自由游卷 · 可回各段补收细观':label+' · '+Math.round(Math.hypot(p.x-x,p.z-z))+' 米';
      $('#interact').hidden=!near(k);$('#interact').textContent='E　'+label;$('#inspect').hidden=!optional();$('#inspect').textContent='F　细观 · 滩头方罾';
      proj.set(x,floor(x,z).y+1.72,z).project(api.camera);const tag=$('#beacon');tag.hidden=Math.abs(proj.x)>.9||Math.abs(proj.y)>.8||Math.abs(proj.z)>1;
      tag.textContent=label;tag.style.left=(50+50*proj.x)+'%';tag.style.top=(50-50*proj.y)+'%';
    }
    function look(){if(!optional())return;s.looks.push('CL-11');save();const [title,image,copy]=finalArt['CL-11'];
      cards.card('名 画 细 观　／　CL-11',title,copy,[['收入手札 · 返回',api.close]],{image});}
    function sail(long){api.close();mode('boat');elapsed=0;ride=long?[-4.65,-13.65,30]:[14.65,6.65,7];say(long?'西村渐远，江面渐宽。随舟过泊岸大舟，前方是松桥。':'舟出书院，掠过江心孤帆。');}
    function ending(){
      playEndingMusic();
      cards.card('卷 尾　／　王 希 孟','落笔成卷','王希孟收住笔锋。松桥、万顷江波和来时点过的那盏岸灯，一一落回绢上。\n「政和三年闰四月，长卷终成。九百年后展卷之人，仍是画中行客。」',
        [['展读卷尾题跋',inscription]],{leave:inscription});
    }
    function inscription(){
      const [title,image,copy]=finalArt['CL-12'];const finish=()=>{playTravelMusic();book.s.endingCompleted=true;save();land('desk');say('全卷已成 · 按 M 打开自由游卷，回到六段山水补收细观。');};
      cards.card('名 画 细 观　／　CL-12 · 已收入手札',title,copy,[['山河回望 · 观全卷',()=>{finish();api.panorama();}],['御风展卷 · 观尾声',()=>{finish();api.open('#tour');$('#tour').dispatchEvent(new Event('unroll'));}],['自由游卷',finish],['放大／还原题跋',()=>$('#piece').classList.toggle('magnified')]],{image,leave:finish});
    }
    function use(){
      if(phase!=='walk')return;const k=goal();if(!near(k))return look();
      if(k==='first')return cards.card('驿 馆 水 门　／　半 山 书 院','孤帆候渡','过书院，前方已是孤屿。舟子朝东滩一指：有人在那架大网旁等你。',[['乘舟过孤帆',()=>sail(false)],['留在书院',api.close]]);
      if(k==='west')return cards.card('半 岛 西 村　／　澄 江','一舟载夕辉','西村埠头的船已经解缆。穿过宽江，在泊岸大舟旁登岸，沿松桥上山。',[['泛舟渡宽江',()=>sail(true)],['再看看东滩',api.close]]);
      if(k==='net'){s.met=true;save('beach');return cards.card('东 滩　／　渔 翁 阿 浔','重逢阿浔','「哈哈，又碰见你了！一路走来炊烟满岸、百舟齐动，来搭把手拉起这方罾！」\n看字候拍。「收绳」时按住空格或拉网钮，绳紧后松开。共三拍，错过可等下一拍。',[['与阿浔合拉方罾',()=>{api.close();mode('net');elapsed=hold=0;lastPull=-1;needRelease=false;panelNet(0);}],['留在东滩',api.close]]);}
      if(s.seal)return book.s.endingCompleted?inscription():ending();
      cards.card('收 卷 高 峰　／　少 年 画 师','王希孟','「原来是你，替我把这万里江山里的每一盏灯、每一座桥都走了一遍。」\n「墨线为骨、青绿为魂，人间烟火为气脉。请与我同落这最后一笔吧。」\n沿亮起的山脊，用 A/D 或鼠标把笔灵引向空心圈。两点相合时按空格或点击点墨。未对准可以再试。',
        [[s.delivered?'续接六色':'交付微光 · 六色合卷',()=>{s.delivered=true;save('desk');api.close();mode('ink');startColor();}],['留在松桥',api.close]]);
    }
    function panelNet(dt){
      elapsed+=dt;const cycle=Math.floor(elapsed/7.3),beat=elapsed%7.3,open=cycle!==lastPull&&beat>=2.6&&beat<6.3,pressed=api.down('Space')||buttonDown;
      if(!pressed)needRelease=false;
      if(open&&pressed&&!needRelease)hold+=dt;else if(!needRelease)hold=0;
      if(hold>=1.3){s.pulls++;save('beach');tone(290+s.pulls*65);needRelease=true;hold=0;lastPull=cycle;
        if(s.pulls===3){land('beach');return cards.card('东 滩　／　三 拍 合 力','夕辉藤黄微光','方网破水，一点夕辉停在湿漉漉的网眼里。阿浔将它递给你：「沿西村渡江，把这最后一色带给执笔的人。」此时所得是微光，尚未成印。',[['带微光去西村',api.close]]);}}
      $('#finalSeries').textContent='东 滩 渔 歌　／　方 罾';$('#finalCount').textContent='起网 '+s.pulls+' / 3';$('#finalName').textContent=needRelease?'绳紧 · 松手换气':open?'收绳 · 按住':'候拍 · 先松手';
      $('#rope').value=hold/1.3;$('#finalCue').textContent=needRelease?'这一拍已系牢，松开再接下一拍。':open?'[阿浔抬臂] 按住不动，直到绳紧。':'[水纹渐拢] 等「收绳」，错过不退拍。';
      $('#finalAction').textContent='按住拉网';const cam=api.camera;cam.position.set(1.7,4.1,7.85);cam.lookAt(-3.6,1.55,2.1);
    }
    function startColor(){
      pen=s.colors%2?.96:.04;hint='';const svg=$('#ridges');
      svg.innerHTML=colors.map((c,i)=>{const path=Array.from({length:65},(_,j)=>(j?'L':'M')+(12+j*276/64).toFixed(1)+' '+ridge(i,j/64).toFixed(1)).join(' ');
        return '<path d="'+path+'" fill="none" stroke="'+(i<=s.colors?pigments[i]:'#aaab94')+'" stroke-width="'+(i===s.colors?4:2)+'"/>';}).join('')+
        '<circle cx="'+(12+276*targets[s.colors])+'" cy="'+ridge(s.colors,targets[s.colors])+'" r="6" fill="none" stroke="#8a452e" stroke-width="2"/><circle id="inkTip" r="3.8" fill="#422e24" stroke="#fff2c8"/>';
      $('#finalSeries').textContent='收 卷 画 案　／　山 脉 合 色';$('#finalCount').textContent='入卷 '+s.colors+' / 6';$('#finalName').textContent=nums[s.colors]+' · '+colors[s.colors]+'入脉';inkFrame(0);
    }
    const ready=()=>Math.abs(pen-targets[s.colors])<.058;
    function inkFrame(dt){
      const side=+(api.down('KeyD')||api.down('ArrowRight'))-+(api.down('KeyA')||api.down('ArrowLeft'));
      pen=clamp(pen+(side?side*.52:(targets[s.colors]-pen)*.22)*dt,0,1);const tip=$('#inkTip');tip.setAttribute('cx',12+pen*276);tip.setAttribute('cy',ridge(s.colors,pen));
      $('#finalCue').textContent=ready()?'双点相合 · 可点墨':(hint||'')+(pen<targets[s.colors]?'向右引笔 D':'向左引笔 A')+'，使笔尖与空心圈相合。';$('#finalAction').textContent='点墨 · 空格';
      api.camera.position.set(1.45,5.15,-22.91);api.camera.lookAt(-.13,3.85,-25.8);
    }
    function ink(){
      if(phase!=='ink')return;if(!ready()){pen+=(targets[s.colors]-pen)*.18;hint='笔锋回正 · ';inkFrame(0);return;}
      tone([262,294,330,392,440,523][s.colors]);
      if(!isReduced())$('#stage').animate([{boxShadow:'inset 0 0 12vmin '+pigments[s.colors]+'99'},{boxShadow:'inset 0 0 0 transparent'}],{duration:780,pseudoElement:'::after'});
      s.colors++;
      if(s.colors<6){save('desk');return startColor();}
      s.seal=true;s.looks.push('CL-12');save('desk');land('desk');
      cards.card('第 六 卷 灵 印　／　六 色 合 卷','藤黄印','最后一点夕辉沿山脊渗入绢中。六色归位，青小墨将笔锋轻轻交还给案前的少年。',[['看王希孟落笔',ending]],{leave:ending});
    }
    function tick(dt){
      t+=dt;if((notice-=dt)<=0)$('#feedback').textContent='';
      if(phase==='walk')hud();else if(phase==='net')panelNet(dt);else if(phase==='ink')inkFrame(dt);
      else if(phase==='boat'){elapsed+=dt;const u=Math.min(1,elapsed/ride[2]),pt=sc.boat(u,t,ride[2]===30);animate.aboard(pt,t,0,0,{dt,yaw:sc.boatYaw()+Math.PI/2});
        api.camera.position.set(pt.x+4.7,3.35,pt.z+5.3);api.camera.lookAt(pt.x-.45,1.2,pt.z-1.25);
        if(u===1){const long=ride[2]===30;if(long)s.crossed=true;save(long?'pine':'beach');land(s.checkpoint);say(long?'已泊松桥 · 上山赴画案。':'已到东滩 · 网架旁是熟悉的蓑衣。');}}
      sc.render(isReduced()?0:t,(s.pulls+(phase==='net'?hold/1.3:0))/3,s.colors);
    }
    const action=$('#finalAction');action.onpointerdown=e=>{if(phase==='net'){e.preventDefault();action.setPointerCapture(e.pointerId);buttonDown=true;}};
    action.onlostpointercapture=()=>buttonDown=false;action.onclick=ink;$('#finalPause').onclick=()=>api.open('#rest');
    const svg=$('#ridges');function point(e){if(phase==='ink'){const rect=svg.getBoundingClientRect();const matrix=svg.getScreenCTM();if(matrix&&rect.width)pen=clamp(((e.clientX-matrix.e)/matrix.a-12)/276,0,1);inkFrame(0);}}
    svg.onpointermove=point;svg.onclick=e=>{point(e);ink();};
    function rest(id){if(id!=='#rest')return;buttonDown=false;$('#retreat').hidden=phase==='walk';$('#retreat').textContent='返回本段安全点';$('#helpNow').hidden=true;$('#muted').checked=settings.mute;$('#assisted').checked=settings.assist;}
    const resume=()=>{land(s.checkpoint);if(s.seal&&!book.s.endingCompleted)ending();};
    $('#retreat').onclick=resume;$('#muted').onchange=e=>{settings.mute=e.target.checked;save();};$('#assisted').onchange=e=>{settings.assist=e.target.checked;save();};
    $('#inspect').onclick=look;$('#interact').onclick=use;const sense=()=>say(optional()?'网架近旁可细观 · F':goals[goal()]);
    function key(e,id){if(cards.key(e,id))return true;if(id)return false;if(phase!=='walk'){
      if(['Escape','Enter','Tab'].includes(e.code))return false;if(!e.repeat&&e.code==='Space'&&phase==='ink')ink();return true;}
      if(!['KeyE','KeyF'].includes(e.code))return false;if(!e.repeat)({KeyE:use,KeyF:look}[e.code])();return true;}
    return {resume,tick,key,escape:cards.escape,syncDialog:rest,held:()=>phase!=='walk',active:()=>phase==='walk',inChallenge:()=>['ink','net'].includes(phase),
      challengeClick:ink,challengeLook:dx=>{if(phase==='ink')pen=clamp(pen+dx*.002,0,1);},sense,canOpen:id=>phase==='walk'||id==='#rest'};
  }};
}
import {isReduced} from '../shared/presentation.js';
