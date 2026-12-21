import {T} from '../first-scroll/palette.js';
import {landscape} from '../first-scroll/landscape.js';
import {ground,volumes} from '../first-scroll/ground.js';
import {traveller} from '../first-scroll/traveller.js';
import {dialogue,transitions} from '../shared/challenge.js';
import {sound} from '../shared/sound.js';
import {THREE} from '../campaign/book.js';
import {nodes,dirs,trace,startTurns,hint} from './conduit.js';
import {springRoad,springWorld,spots,anchors} from './world.js';
const $=s=>document.querySelector(s);
const names={ferry:'孤屿东埠 · 渡向湖西',pin:'渔村栈道 · 修渠竹榫',shen:'半山院落 · 沈青崖',puzzle:'叠瀑溪口 · 六节竹渠',exit:'西岸木栈 · 虹桥东首'};
const art={hut:['CL-03','孤屿茅亭','isle.webp','隔水看茅亭。四面留空，疏林之下一方草顶，便成了行旅歇脚之处。'],yard:['CL-04','山庄院落','court.webp','沿台地望入白墙黛瓦的院落，屋檐与山坳相合。北宋画中的山水，不只可望，也是人家。']};
const fountainSVG='<path d="M18 75H51 M222 26h26 M222 124h26" stroke="#879985" stroke-width="6"/><g fill="#675945" font-size="11"><text x="2" y="62">泉眼</text><text x="240" y="18">茶池</text><text x="240" y="115">西涧</text></g>';
export function spring(host){
  const s=host.book.s.spring,{floor,advance}=springRoad(s);
  const time=landscape((x,z)=>z< -7&&z> -30&&x> -12&&x<16),scenery=springWorld(),animate=traveller(floor,advance);
  function chapter(api){
    const cards=dialogue(api),p=api.p,proj=new T.Vector3(),ding=sound(),settings=host.book.s.settings,flow=transitions(award);
    let phase='walk',t=0,notice=0,ferry=0,selected=0,held=0,idle=0,shown='',rideFrom=0,rideTo=1;
    const tone=f=>ding(settings.mute,f),save=cp=>{if(cp)s.checkpoint=cp;host.book.save();};
    const goal=()=>!s.landed?'ferry':!s.pin?'pin':!s.delivered?'shen':!s.seal?'puzzle':'exit';
    const near=(k,r=1.82)=>Math.hypot(p.x-spots[k][0],p.z-spots[k][1])<r;
    const onIsland=()=>floor(p.x,p.z).kind==='isle';
    function objective(){return onIsland()?'ferry':goal();}
    function optional(){return Object.keys(art).find(k=>!s.looks.includes(art[k][0])&&near(k,2.4));}
    function say(msg,d=3.7){$('#feedback').textContent=msg;notice=d;}
    function mode(x){phase=x;scenery.setPassenger(x==='ferry');api.clear();$('#springwork').hidden=x!=='channel';document.body.classList.toggle('working',x!=='walk');}
    function place(cp){const at=anchors[cp];api.teleport(...at);animate.reset();animate(p,0,0,.016,t);}
    function resume(){api.close();mode('walk');place(s.checkpoint);scenery.update(s,t);scenery.boatAt(onIsland()?0:1,t);hud();say('山泉煮茶 · '+names[objective()]);}
    function collect(k){if(!k)return;const [id,title,image,copy]=art[k];if(!s.looks.includes(id)){s.looks.push(id);save();tone(494);}
      cards.card('名 画 细 观　／　'+id,title,copy,[['收入手札 · 返回',api.close]],{image});}
    function action(){const g=objective();if(near(g))return g;if(!onIsland()&&near('shen')&&!s.met)return 'shen';if(s.landed&&!onIsland()&&Math.hypot(p.x+6.35,p.z+10.1)<1.15)return 'homeFerry';return '';}
    function hud(){const g=objective(),a=action(),o=optional(),xy=spots[g];
      $('#tier').textContent=s.seal?'气 脉 贯 通　／　水 汽 铺 润':s.delivered?'微 澜 初 醒　／　竹 榫 入 渠':'沉 寂 素 卷　／　山 泉 煮 茶';
      $('#objective').textContent=names[g];$('#satchel').textContent='手札 · '+(s.pin?'修渠竹榫':'湖上行旅')+'　细观 '+s.looks.length+'/2'+(s.seal?'　蛤粉印 ●':'');
      const dx=xy[0]-p.x,dz=xy[1]-p.z,d=Math.hypot(dx,dz);
      // Guide around the elbow of the approach instead of pointing across undrivable slopes.
      const bend=!onIsland()&&g!=='pin'&&p.z> -17.95&&p.x< -3.85,wp=bend?[-6.3,-19.2]:xy;
      proj.set(wp[0],floor(...wp).y+1.58,wp[1]).project(api.camera);
      const tag=$('#beacon');tag.hidden=proj.z<=-1||proj.z>=1||Math.abs(proj.x)>.94||Math.abs(proj.y)>.83;
      tag.style.left=(50+50*proj.x)+'%';tag.style.top=(50-50*proj.y)+'%';tag.textContent='◇ '+(bend?'先沿石阶上山':names[g]);
      const side=(wp[0]-p.x)*Math.cos(api.yaw())-(wp[1]-p.z)*Math.sin(api.yaw());
      $('#direction').textContent=(bend?'沿栈道上石阶，再向院落转弯。':tag.hidden?(side<0?'向左环视':'向右环视'):'沿地标靠近，E 互动。')+'　'+Math.round(d)+' 米';
      $('#interact').hidden=!a&&!o;$('#interact').textContent='E　'+(a==='homeFerry'?'乘舟回孤屿':names[a]||(o?art[o][1]:''));
      $('#inspect').hidden=!o;$('#inspect').textContent=o?'F　细观 · '+art[o][1]:'';
    }
    function depart(from){rideFrom=from;rideTo=1-from;ferry=0;api.close();mode('ferry');say('孤帆过湖 · 即将靠岸',4);}
    function use(){if(phase!=='walk')return;const a=action();
      if(a==='ferry')return cards.card('孤 屿 渡 口','一舟渡湖','湖西的渔村栈道接着山径。顺水过湖，就能到半山茶院。',[['乘舟去湖西',()=>depart(0)],['留在茅亭',api.close]]);
      if(a==='homeFerry')return cards.card('湖 西 渔 村','返渡孤屿','可回茅亭补看原画细观，山庄进度保留。',[['回孤屿',()=>depart(1)],['留在湖西',api.close]]);
      if(a==='pin'){s.pin=true;save('dock');tone(415);return say('已拾修渠竹榫 · 沿栈道石阶上山，问茶师泉水何处来。');}
      if(a==='shen'){s.met=true;save('court');return cards.card('半 山 茶 院　／　山 庄 茶 师','沈青崖','远客来得巧，只是山瀑竹槽偏了寸许，连煮茶的清泉也断了流。'+(s.pin?'这支竹榫正好，来，把它压进分水闸。':'湖西栈道还留着修渠竹榫，烦请寻来。'),
        s.pin?[['交付修渠竹榫',()=>{s.delivered=true;save('court');api.close();say('分水闸已装牢。沿院墙前往叠瀑溪口。');}]]:[['去寻竹榫',api.close]]);}
      if(a==='puzzle')return cards.card('叠 瀑 引 泉　／　六 节 竹 渠','一泉分两涧','用 A / D 选节，空格顺时针转九十度，也可直接点击竹槽。白沫是已通的水路。按 G 调分水闸，使茶池和西涧同时蓄满。无倒计时，R 可复位。',[['到泉边理渠',()=>{save('falls');api.close();mode('channel');held=idle=0;shown='';board();}],['再逛山庄',api.close]]);
      if(a==='exit')return cards.card('山 庄 西 岸　／　虹 桥 东 首','长桥在望','西岸木栈已露。过栈便到长桥东首，带上蛤粉印继续西行。',[['踏上虹桥东岸',()=>host.next(THREE,api)],['留在山庄',api.close]]);
      if(optional())return collect(optional());sense();
    }
    function sense(){say('点墨灵视 · '+(optional()?'近处细观：'+art[optional()][1]:names[objective()]));tone(392);}
    function rotate(i){if(phase!=='channel')return;selected=i;s.turns[i]=(s.turns[i]+1)%4;idle=held=0;tone(375+i*23);save();board();}
    function pressure(){if(phase!=='channel')return;s.pressure=(s.pressure+1)%3;idle=held=0;save();board();}
    function reset(){s.turns=[...startTurns];s.pressure=0;held=idle=0;save();board();}
    function board(){
      const f=trace(s.turns,s.pressure),sig=s.turns.join('')+':'+s.pressure+':'+selected;
      if(shown!==sig){shown=sig;const grid=$('#channels');grid.innerHTML=fountainSVG+nodes.map((n,i)=>{
        const cx=61+n.xy[0]*73,cy=26+n.xy[1]*49;
        return '<g role="button" tabindex="0" aria-label="旋转第'+(i+1)+'节 '+n.name+'" data-node="'+i+'" transform="translate('+cx+' '+cy+')"><rect x="-36" y="-23.5" width="72" height="47" rx="5" fill="'+(i===selected?'#ddd3b2':'#ece1c6')+'" stroke="'+(i===selected?'#93583a':'#bcad8c')+'"/>'+f.ends[i].map(d=>{const [x,y]=dirs[d];return '<path d="M0 0L'+x*36+' '+y*24+'" stroke="#a58e62" stroke-width="10"/><path d="M0 0L'+x*36+' '+y*24+'" stroke="'+(f.wet.has(i)?'#eaffeb':'#6d765f')+'" stroke-width="4"/>';}).join('')+'<circle r="8" fill="'+(f.wet.has(i)?'#537967':'#86734d')+'"/><text text-anchor="middle" y="4" fill="white" font-size="11">'+(i+1)+'</text></g>';
      }).join('');$('#pressure').textContent='G　分水闸 · '+['偏茶池','均分','偏西涧'][s.pressure];}
      $('#basins').textContent='茶池 '+(f.tea?'有水':'未通')+'　／　西涧 '+(f.brook?'有水':'未通')+'　／　'+(f.balanced?'闸压均衡':'流量偏斜');
      $('#springprogress').value=held;$('#channelhint').textContent=(settings.assist||idle>25)?hint(s.turns,s.pressure):'第 '+(selected+1)+' 节 · '+nodes[selected].name+'　｜　A/D 选节，空格落转';
      return f.ready;
    }
    $('#channels').onclick=e=>{const g=e.target.closest('[data-node]');if(g)rotate(Number(g.dataset.node));};
    $('#channels').onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.node){e.preventDefault();rotate(Number(e.target.dataset.node));}};
    $('#pressure').onclick=pressure;$('#resetflow').onclick=reset;$('#springpause').onclick=()=>api.open('#rest');
    function award(){mode('walk');$('#wake').hidden=true;cards.card('第 二 卷 灵 印　／　水 汽 铺 润','蛤粉印','沈青崖：「茶池满了，西涧也清了。山泉新煮，且饮一盏。」\n叠瀑复流，西岸木栈已露。循栈道可到虹桥东首。',[['沿栈道西行',api.close]]);}
    function tick(dt){t+=dt;if((notice-=dt)<=0)$('#feedback').textContent='';
      if(phase==='walk')hud();else if(phase==='ferry'){
        ferry=Math.min(1,ferry+dt/5.6);const u=rideFrom+(rideTo-rideFrom)*ferry,pt=scenery.boatAt(u,t);
        animate.aboard(pt,t,0,0,{dt,yaw:Math.atan2(18.85,-8.82)+(rideTo<rideFrom?Math.PI:0)});
        api.camera.position.set(pt.x-4.4,pt.y+3.8,pt.z+7.3);api.camera.lookAt(pt.x+.9,1.1,pt.z-.42);
        if(ferry===1){s.landed=true;save(rideTo?'dock':'isle');mode('walk');place(s.checkpoint);say('舟已系岸 · '+names[objective()]);}}
      else if(phase==='channel'){idle+=dt;held=board()?held+dt:0;
        api.camera.position.set(2.35,7.63,-15.8);api.camera.lookAt(5.06,5.35,-21.7);api.camera.updateMatrixWorld();
        if(held>=1.5){s.seal=true;save('falls');mode('awakening');flow.awakening();tone(587);say('泉入双涧 · 蛤粉印',2.5);}}
      else if(phase==='awakening')flow.tick(dt);
      scenery.update(s,t);
    }
    function key(e,id){if(cards.key(e,id))return true;if(id)return false;
      if(phase==='awakening'){if(!e.repeat&&['Escape','Space','KeyE'].includes(e.code))flow.skip();return true;}
      if(phase==='channel'){if(e.code==='Escape')return false;if(!e.repeat){
        if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)){selected=(selected+(['KeyA','ArrowLeft'].includes(e.code)?5:1))%6;idle=0;board();}
        else if(e.code==='Space')rotate(selected);else if(e.code==='KeyG')pressure();else if(e.code==='KeyR')reset();}
        return e.code!=='Enter'&&e.code!=='Tab';}
      if(phase==='ferry')return e.code!=='Escape';
      if(['KeyE','KeyF'].includes(e.code)){if(!e.repeat){if(e.code==='KeyE')use();else collect(optional());}return true;}return false;
    }
    function syncDialog(id){if(id==='#rest'){$('#retreat').hidden=phase!=='channel';$('#retreat').textContent='退回泉边';$('#helpNow').hidden=true;$('#muted').checked=settings.mute;$('#assisted').checked=settings.assist;}}
    $('#retreat').onclick=()=>{api.close();mode('walk');place('falls');save('falls');};$('#interact').onclick=use;$('#inspect').onclick=()=>collect(optional());
    $('#muted').onchange=e=>{settings.mute=e.target.checked;save();};$('#assisted').onchange=e=>{settings.assist=e.target.checked;save();};
    Object.defineProperty(window,'springView',{configurable:true,get:()=>({phase,goal:objective(),action:action(),optional:optional()||null,held,checkpoint:s.checkpoint})});
    return {resume,tick,key,escape:cards.escape,syncDialog,sense,held:()=>phase!=='walk',inChallenge:()=>phase==='channel'||phase==='ferry',active:()=>phase==='walk',challengeClick:()=>{},challengeLook:()=>{},canOpen:id=>phase==='walk'||phase!=='awakening'&&id==='#rest'};
  }
  return {time,scenery,animate,chapter,ground,floor,advance,volumes,placeName:k=>({isle:'孤屿茅亭',dock:'湖西栈道',court:'半山茶院',west:'西岸木栈'})[k]||'叠瀑溪口'};
}
