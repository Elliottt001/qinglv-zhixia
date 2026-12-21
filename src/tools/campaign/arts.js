import {isReduced,motionSetting,tier} from '../shared/presentation.js';
import {installSound} from '../shared/sound.js';
import {lighting} from './light.js';
import {places} from './atlas-sites.js';
const $=s=>document.querySelector(s),hours={dawn:'晓',noon:'午',dusk:'暮',night:'夜'};
let book;
const completed=()=>book.s.story?.complete??book.s.endingCompleted;
export function prepareArts(b){
  book=b;installSound(()=>b.s.settings);motionSetting(b.s.settings.motion);
  $('#pace').oninput=e=>{b.s.settings.walkPace=e.target.valueAsNumber;$('#paceValue').value=b.s.settings.walkPace.toFixed(1)+'×';b.save();};
  for(const el of document.querySelectorAll('[data-mix]'))el.oninput=()=>{b.s.settings[el.dataset.mix]=Number(el.value);el.parentElement.querySelector('output').value=el.value+'%';b.save();};
  $('#motionPref').onchange=e=>{b.s.settings.motion=e.target.value;motionSetting(e.target.value);b.save();};
  $('#airSubs').onchange=e=>{b.s.settings.captions=e.target.checked;b.save();};
  mountFullscreen();mountTour();
}
function mountFullscreen(){
  const button=$('#fullscreenBtn'),label=button.querySelector('span'),note=$('#fullscreenNote');
  let timer;
  const sync=()=>{const active=!!document.fullscreenElement;
    label.textContent=active?'退出全屏':'全屏';button.setAttribute('aria-pressed',String(active));};
  const notify=message=>{clearTimeout(timer);note.textContent=message;timer=setTimeout(()=>{note.textContent='';},3200);};
  document.addEventListener('fullscreenchange',sync);sync();
  button.onclick=async()=>{
    if(!document.fullscreenEnabled){notify('当前浏览器不支持页面全屏');return;}
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{notify('未能切换全屏，可继续游玩');}
  };
}
function syncSettings(){
  $('#pace').value=book.s.settings.walkPace??1;$('#paceValue').value=$('#pace').valueAsNumber.toFixed(1)+'×';
  for(const el of document.querySelectorAll('[data-mix]')){el.value=book.s.settings[el.dataset.mix]??100;el.parentElement.querySelector('output').value=el.value+'%';}
  $('#motionPref').value=book.s.settings.motion||'system';$('#airSubs').checked=!!book.s.settings.captions;
}
function mountTour(){
  const dlg=$('#tour'),roll=$('#silkRoll'),pos=$('#tourPos'),windowEl=$('#silkWindow'),toggle=$('#tourPlay');
  let loaded=null,u=0,auto=false,last=0,raf=0,gen=0,limit=0;
  function layout(){
    const w=Math.max(1,Math.round(windowEl.clientHeight*2496/799));
    for(const img of roll.children)img.style.width=w+'px';
    limit=Math.max(0,8*w-windowEl.clientWidth);roll.style.transform='translateX(-'+Math.round((1-u)*limit)+'px)';
    pos.value=Math.round(u*10000);toggle.textContent=auto?'暂歇':'徐徐展卷';$('#tourLabel').textContent=u>=1?'卷尾 · 题跋':u<=0?'卷首 · 御题':'长卷 · '+Math.round(u*100)+'%';
  }
  function frame(now){raf=0;if(!dlg.open||!auto||document.hidden)return;
    if(last)u=Math.min(1,u+65*Math.min((now-last)/1000,.1)/Math.max(1,limit));last=now;if(u===1)auto=false;layout();if(auto)raf=requestAnimationFrame(frame);}
  function play(v){cancelAnimationFrame(raf);auto=v;last=0;layout();if(v)raf=requestAnimationFrame(frame);}
  function load(){if(!loaded){roll.replaceChildren();const images=Array.from({length:8},(_,i)=>{const img=new Image();img.alt='全卷原画连续第'+(i+1)+'幅';img.src='assets/tour-'+i+'.webp';roll.append(img);return img.decode();});
    loaded=Promise.all(images).catch(e=>{loaded=null;throw e;});}return loaded;}
  dlg.addEventListener('close',()=>{gen++;cancelAnimationFrame(raf);auto=false;});
  dlg.addEventListener('unroll',async()=>{if(!completed())return;const n=++gen;u=0;auto=false;pos.disabled=toggle.disabled=true;$('#tourLabel').textContent='正在展平绢本…';
    try{await load();if(n!==gen||!dlg.open)return;pos.disabled=toggle.disabled=false;play(!isReduced());}
    catch{if(n===gen)$('#tourLabel').textContent='图带不可读，请确认解压了完整资源。';}});
  toggle.onclick=()=>{if(u===1)u=0;play(!auto);};pos.oninput=()=>{u=Number(pos.value)/10000;play(false);};
  addEventListener('resize',()=>{if(dlg.open)layout();});
  document.addEventListener('visibilitychange',()=>{if(dlg.open&&document.hidden)play(false);});
}
async function photo(api,section){
  const b=$('#printPhoto'),label=$('#photoResult'),name=$('.mast h1').textContent,sky=hours[book.s.settings.sky||'noon'];
  b.disabled=true;label.textContent='正在装裱…';try{
    const sheet=document.createElement('canvas'),fancy=!$('#albumFrameLabel').hidden&&$('#albumFrame').checked;
    api.capture($('#noActor').checked,source=>{
      const w=source.width,h=source.height,p=Math.max(14,Math.round(w*.019)),band=Math.max(52,Math.round(w*.059));
      sheet.width=w+2*p;sheet.height=h+p+band;const c=sheet.getContext('2d');c.fillStyle='#eadfc3';c.fillRect(0,0,sheet.width,sheet.height);
      c.drawImage(source,p,p);c.strokeStyle='#88795b';c.strokeRect(p-.5,p-.5,w+1,h+1);
      if(fancy){c.strokeRect(5,5,sheet.width-10,sheet.height-10);c.setLineDash([3,4]);c.strokeRect(9,9,sheet.width-18,sheet.height-18);c.setLineDash([]);}
      const size=Math.max(17,Math.round(band*.37));c.fillStyle='#384c40';c.font=size+'px "Songti SC",serif';c.textBaseline='middle';
      c.fillText('青绿之下　／　'+name+' · '+sky,p,h+p+band*.52,w-band);
      const seal=band*.65,x=sheet.width-p-seal,y=h+p+(band-seal)/2;c.fillStyle='#a14833';c.fillRect(x,y,seal,seal);c.strokeStyle='#efdcb5';c.strokeRect(x+2,y+2,seal-4,seal-4);
      c.fillStyle='#fff0d1';c.textAlign='center';c.font=seal*.42+'px "Songti SC",serif';c.fillText('卷',x+seal/2,y+seal*.30);c.fillText((book.volumeLabels??'一二三四五六')[section],x+seal/2,y+seal*.73);
    });
    const blob=await new Promise((ok,no)=>sheet.toBlob(v=>v?ok(v):no(Error()),'image/png'));
    const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='青绿之下-'+name+'-'+sky+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    label.textContent='已生成本地 PNG · '+sheet.width+' × '+sheet.height;
  }catch{label.textContent='未能生成留影，请检查浏览器是否允许本地下载。';}finally{b.disabled=false;}
}
export function finishArts(game,api,id){
  game.walkPace=()=>book.s.settings.walkPace??1;
  const i=Number(id.slice(-2))-1;const light=lighting(i);let clock=0;
  function sky(){
    const phase=book.s.settings.sky||'noon';
    return !completed()&&(phase==='dawn'||phase==='dusk')?'noon':phase;
  }
  const watch=(settle=false)=>{
    const mix=light(sky(),clock,settle||isReduced(),tier(book,i));
    document.documentElement.classList.toggle('moon-ui',mix>=.5);
  };
  const dayNight=$('#dayNightBtn');
  document.documentElement.classList.remove('sky-transition');
  function syncSky(){
    const phase=sky(),next=phase==='night'?'晴昼':'月夜';
    dayNight.dataset.phase=phase;dayNight.querySelector('span').textContent=next;
    dayNight.title='当前'+({noon:'晴昼',night:'月夜',dawn:'拂晓',dusk:'薄暮'}[phase])+' · 切换至'+next;
    for(const b of document.querySelectorAll('[data-sky]'))b.setAttribute('aria-pressed',String(b.dataset.sky===phase));
    watch();
  }
  function setSky(phase){
    document.documentElement.classList.add('sky-transition');
    book.s.settings.sky=phase;book.save();syncSky();
  }
  dayNight.onclick=()=>{if(game.active())setSky(sky()==='night'?'noon':'night');};
  const tick=game.tick,sync=game.syncDialog;
  function gate(){const active=game.active(),walking=active&&completed();$('#pastime').hidden=!walking;
    $('#travelDock').hidden=!active;
    const subs=$('#airText');subs.hidden=!game.active()||!(book.s.settings.captions||book.s.settings.mute);
    const msg='〔山风轻拂，江水潺潺〕';if(subs.textContent!==msg)subs.textContent=msg;}
  $('#travelDock').hidden=$('#pastime').hidden=$('#airText').hidden=true;
  game.tick=dt=>{tick(dt);clock+=dt;if(dayNight.dataset.phase!==sky())syncSky();else watch();gate();};
  game.syncDialog=dialogId=>{sync(dialogId);
    if(dialogId==='#plate'&&book.s.story){
      const place=places[i],site=place.sites.find(([key])=>!book.s.story.repairs[key]);
      if(site){
        const img=$('#paper img');img.src='assets/'+site[4];img.alt=place.name+' · '+site[1]+'原画局部';
      }else{
        const img=$('#paper img');img.src='assets/'+['painting-detail.webp','spring.webp','section.webp','bay.webp','peak.webp','finale.webp'][i];img.alt=place.name+'原画局部';
      }
    }
    if(dialogId==='#rest'||dialogId==='#mood'){
    const mood=dialogId==='#mood';
    $(mood?'#moodPrefs':'#restPrefs').append($('#travelPrefs'));
    $('#muted').checked=book.s.settings.mute;$('#moodHours').hidden=!completed();
    syncSettings();
  }};
  for(const [button,id] of [['#moodBtn','#mood'],['#guideBtn','#guide']])
    $(button).onclick=()=>{if(game.active())api.open(id);};
  const open=id=>{if(completed()&&game.active())api.open(id);};
  $('#moodHours').onclick=$('#hoursBtn').onclick=()=>open('#hours');
  for(const b of document.querySelectorAll('[data-sky]'))b.onclick=()=>{if(!completed())return;setSky(b.dataset.sky);api.close();};
  $('#photoBtn').onclick=()=>{const s=book.s;$('#albumFrameLabel').hidden=book.s.story?!completed():[s,s.spring,s.bridge,s.bay,s.peak,s.finale].reduce((n,r)=>n+r.looks.length,0)<6;
    $('#photoResult').textContent='';open('#photo');};
  $('#printPhoto').onclick=()=>{if(completed()){watch(true);photo(api,i);}};
  $('#tourStart').onclick=()=>{if(completed()){api.open('#tour');$('#tour').dispatchEvent(new Event('unroll'));}};
  syncSky();return game;
}
