import {createArtistAtDesk} from './artist-at-desk.js';
import {readLetter} from '../letters/sheet.js';
import {deskEvidence} from './desk-evidence.js';
import {createTableau} from './return-table.js';
import {createDotVision} from './dot-vision.js';
import {colors,pigments} from '../finale/art.js';
import {isReduced} from '../shared/presentation.js';
import {playEndingMusic,playTravelMusic,referenceCue} from '../shared/sound.js';

const evidence={
  waterline:['船轻的旧水痕','最后一袋卸下，舷边的旧水线高出了河面。'],
  household:['未断的旧封丝与归户纸','门闩上的丝还连着，覆上去的纸却写着「已归户」。'],
  receipt:['赈米交足的签收章','船埠签收上落了地方朱记，数目写作「赈米交足」。'],
  rubbing:['记灾碑上的颂词叠拓','斜光里，下面的记灾文字先刻，上面的颂词后覆。'],
  custody:['付狱吏守之的封签','收画一轴，付狱吏守之。'],
  edictSeal:['毋得擅展的御旨','奉御旨，缄封。毋得擅展。'],
  decree:['网结下的改录诏封','封背写着「奉诏改录，荒年作丰年」。残印缺处与簿上覆印严丝合缝。']
};
const questions=['你一路所见，当年的生计留下了什么实迹？','旧记怎样叫人覆了过去？','渡口之上，是谁叫他们改了旧记？'];
const choices=[['waterline','household','custody'],['receipt','rubbing','household','edictSeal'],['receipt','edictSeal','decree']];
const answers=[
  {waterline:'那年水浅，船也轻。',household:'门闩上旧封丝未断，那家人还没能回去。'},
  {receipt:'后来簿上，却写作足粮。',rubbing:'山寺先刻下了荒年的事，后来又有人把颂词拓在上面。',household:'人还没有归来，门上却添了一纸「已归户」。'},
  {decree:'你看这印缺。不是你画错，是有人奉诏改了旧记。'}
];
const prison='我把荒年所见画了进呈，官家见了，便要治我的死罪。临刑前，我只求再看一眼旧画。绢才铺开，我已站在桥上了。后来寻我不着，官家便命人将这一卷锁入狱中，不许再展。隔着绢，我听见他们落了锁。';
// The six ridge profiles and meeting points follow the original final brush exercise.
const targets=[76,36,83,45,69,53];
const ridgeY=(i,u)=>28+i*13-8*Math.sin(u*Math.PI)-5*Math.sin(u*(3+i%3)*Math.PI+i)-3*Math.sin(u*19+i);
function svgNode(tag,attributes){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
  return el;
}

function node(tag,cls,copy){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(copy)el.textContent=copy;
  return el;
}
function button(label,action,cls){
  const el=node('button',cls,label);
  el.type='button';el.onclick=action;return el;
}

export function createEnding({api,host}){
  const book=host.book,s=book.s.story,artist=createArtistAtDesk(api);
  let dlg,body,actions,title,note,timer=0,generation=0,dotVision;
  let disposed=false,visibleTimer,putAway;
  artist.pose(0,s.rescued?1:0);
  function stopPresentation(){
    putAway?.();putAway=null;
    artist.stop();dotVision?.dispose?.();dotVision=null;
  }
  function tick(t,still){artist.pose(still?0:t,s.rescued?1:0);}
  const save=()=>book.save();
  function cancelTimer(){
    clearTimeout(timer);generation++;
    if(visibleTimer)document.removeEventListener('visibilitychange',visibleTimer);
    visibleTimer=null;
  }
  function later(fn,ms){
    const run=generation;
    let remaining=ms,started=0;
    function schedule(){
      clearTimeout(timer);
      if(started)remaining=Math.max(0,remaining-(performance.now()-started));
      started=0;
      if(document.hidden)return;
      started=performance.now();
      timer=setTimeout(()=>{
        document.removeEventListener('visibilitychange',schedule);visibleTimer=null;
        if(!disposed&&run===generation&&dlg?.open)fn();
      },remaining);
    }
    visibleTimer=schedule;document.addEventListener('visibilitychange',schedule);schedule();
  }
  function close(){cancelTimer();stopPresentation();api.close();playTravelMusic();}
  function returnToBridge(){close();api.teleport(0,-20.87,Math.PI);}
  function screen(stage,kicker,heading){
    cancelTimer();stopPresentation();
    if(!dlg){
      dlg=node('dialog');dlg.id='tf-ending';dlg.setAttribute('aria-labelledby','tf-ending-title');
      document.body.append(dlg);
      const escape=e=>{
        if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!s.dotted||s.waiting||s.complete)close();}
      };
      dlg.addEventListener('keydown',escape);
      dlg.addEventListener('cancel',e=>{e.preventDefault();if(!s.dotted||s.waiting||s.complete)close();});
    }
    dlg.dataset.stage=stage;dlg.classList.toggle('tf-still',isReduced());
    const small=node('small','tf-kicker',kicker);
    title=node('h2','',heading);title.id='tf-ending-title';title.tabIndex=-1;
    body=node('div','tf-body');note=node('p','tf-note');note.setAttribute('role','status');
    actions=node('div','tf-actions');dlg.replaceChildren(small,title,body,note,actions);
    if(!dlg.open)api.open('#tf-ending');
    title.focus({preventScroll:true});
  }
  const para=(copy)=>body.append(node('p','',copy));
  const act=(label,action)=>actions.append(button(label,action));
  const showArtist=mode=>artist.show(body,mode,isReduced());
  function proof(){
    if(s.proof===3)return release();
    const i=s.proof;
    screen('evidence','松桥尽头　／　王希孟','是我哪一笔，教他们总也走不出去？');
    showArtist('held');para(questions[i]);
    for(const key of choices[i]){
      if(!s.evidence.includes(key))continue;
      act(evidence[key][0],()=>{
        const reply=answers[i][key];
        if(!reply){
          body.querySelector('.tf-evidence-sheet')?.remove();
          body.append(deskEvidence(key,...evidence[key]));
          note.textContent=key==='receipt'?'希孟：「这方是渡口的印。上头的凭据呢？」':
            '希孟：「这道封签只管守画、禁展。改录荒年的那道令，你可见过？」';
          return;
        }
        screen('testimony','松桥尽头　／　青小墨',reply);
        body.append(deskEvidence(key,...evidence[key]));para(evidence[key][1]);
        if(i===2)para('荒年被改记成了丰年。灾民和归户、空船和足粮，才在两面画里错接到了一起。');
        s.proof=i+1;save();
        act(i===2?'听希孟说':'再呈一证',i===2?release:proof);
      });
    }
    act('重阅手札',()=>journal(proof));act('暂别画案',close);
  }
  function journal(back){
    screen('journal','随身手札','沿途拓记');
    for(const key of s.evidence){
      if(!evidence[key])continue;
      const item=node('details'),summary=node('summary','',evidence[key][0]);
      item.append(summary,node('p','',evidence[key][1]));body.append(item);
      item.addEventListener('toggle',()=>{if(item.open&&!item.querySelector('figure'))item.append(deskEvidence(key,...evidence[key]));});
    }
    act('回到画案',back);
  }
  function release(){
    if(s.rescued){atDesk();return;}
    screen('release','松桥尽头　／　王希孟','最后一份凭据');
    showArtist('release');
    const settle=()=>{
      s.rescued=true;save();
      title.textContent='希孟释怀';
      showArtist('free');
      para('「'+prison+'」');act('收起画角',atDesk);
    };
    later(settle,isReduced()?720:1700);
  }
  function atDesk(){
    screen('desk','松桥尽头　／　收卷画案',s.eye?'画眼已得':'画眼尚缺');
    showArtist('free');
    if(!s.eye){
      act('收起画卷',close);
    }else if(s.colors<6){
      para('扳指里游着一行水字。依次沿六道山脊收住笔锋，再以半印点睛。');
      act(s.colors?'续接六色':'六色收笔',color);
    }else{
      para('六色都已收住。扳指中的游字依山脉而来，等你将半印落在卷心。');
      act('点睛',dot);
    }
    act('重阅手札',()=>journal(atDesk));act('暂别画案',close);
  }
  function color(){
    const i=s.colors,target=targets[i];
    screen('colors','收卷画案　／　六色收笔',colors[i]+'入脉');
    para('移动笔尖，与山脊上的空圈相合，再点墨。');
    const ridge=node('div','tf-ridge');
    const drawing=svgNode('svg',{viewBox:'0 0 300 116',preserveAspectRatio:'none','aria-hidden':'true'});
    for(let k=0;k<6;k++){
      const path=Array.from({length:65},(_,j)=>(j?'L':'M')+(12+j*276/64).toFixed(1)+' '+ridgeY(k,j/64).toFixed(1)).join(' ');
      drawing.append(svgNode('path',{d:path,fill:'none',stroke:k<=i?pigments[k]:'#a9ac93','stroke-width':k===i?3.5:1.8}));
    }
    const mark=svgNode('circle',{cx:12+276*target/100,cy:ridgeY(i,target/100),r:5.3,fill:'none',stroke:'#863f31','stroke-width':1.7});
    const tip=svgNode('circle',{r:3.2,fill:'#342e28',stroke:'#f9e7bc','stroke-width':1});
    drawing.append(mark,tip);
    const pen=node('input','tf-pen');pen.type='range';pen.min=0;pen.max=100;pen.value=i%2?95:5;
    pen.setAttribute('aria-label','山脊笔尖');
    const update=()=>{
      const u=Number(pen.value)/100;
      tip.setAttribute('cx',12+276*u);tip.setAttribute('cy',ridgeY(i,u));
      const distance=target-Number(pen.value);
      note.textContent=Math.abs(distance)<=5?'双点相合 · 可点墨':distance>0?'笔尖再向右些':'笔尖再向左些';
      pen.setAttribute('aria-valuetext',note.textContent);
    };
    pen.oninput=update;ridge.append(drawing,pen);body.append(ridge);update();
    act('点墨',()=>{
      if(Math.abs(Number(pen.value)-target)>5){update();return;}
      s.colors=i+1;save();if(s.colors===6)atDesk();else color();
    });
    act('留待稍后',atDesk);pen.focus({preventScroll:true});
  }
  function dot(){
    if(s.dotted||!s.rescued||!s.eye||s.colors!==6||book.storyCount()!==9)return;
    screen('awake','半玺合契　／　卷中','点睛');
    const still=isReduced();
    dotVision=createDotVision({still});
    body.append(dotVision.element);
    later(()=>{
      s.dotted=true;save();referenceCue('wake');
      later(()=>table(true),3650);
    },2150);
  }
  function tableau(){
    const table=createTableau({still:isReduced()});
    body.append(table.root);return table;
  }
  function table(arrive){
    if(s.touched)return unroll();
    screen(arrive?'arrival':'waiting','最初收信的桌前','案头');
    const {scroll}=tableau();
    scroll.onclick=touch;
    scroll.addEventListener('keydown',e=>{
      if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
    });
    const land=()=>{
      if(!s.waiting){s.waiting=true;save();}
      dlg.dataset.stage='waiting';
      scroll.disabled=false;scroll.removeAttribute('aria-hidden');
      note.textContent='';act('暂离画案',returnToBridge);scroll.focus({preventScroll:true});
    };
    if(arrive)later(land,isReduced()?300:2900);
    else land();
  }
  function touch(){
    if(!s.waiting||s.touched||s.complete)return;
    s.waiting=false;s.touched=true;save();referenceCue('paper');unroll();
  }
  function front(){
    const sheet=node('div','tf-full-front');
    sheet.setAttribute('role','img');sheet.setAttribute('aria-label','千里江山图完整正面');
    for(let i=0;i<8;i++){
      const tile=node('img');tile.alt='';tile.src='assets/tour-'+i+'.webp';sheet.append(tile);
    }
    return sheet;
  }
  function back(){
    const sheet=node('div','tf-full-back','测试占位图　／　非《千里饿殍图》　／　等待作者供图');
    sheet.setAttribute('role','img');sheet.setAttribute('aria-label',sheet.textContent);return sheet;
  }
  function unroll(){
    if(!s.touched)return;
    screen('front','伸手触卷　／　正面','千里江山图');
    const face=front();tableau().mountFace(face);
    const run=generation;
    Promise.all([...face.children].map(img=>img.decode())).then(()=>{
      if(disposed||run!==generation||!dlg.open)return;
      const showBack=()=>{
        screen('back','伸手触卷　／　背面','千里饿殍图');tableau().mountFace(back());
        note.textContent='背卷展示位 · 正式画稿待作者提供。';
        later(letter,isReduced()?1500:2600);
      };
      later(()=>{
        if(isReduced())return showBack();
        face.classList.add('tf-turn-over');later(showBack,680);
      },isReduced()?1750:2600);
    }).catch(()=>{
      if(disposed||run!==generation||!dlg.open)return;
      note.textContent='正卷图带未能读全，请确认游戏包已完整解压。';act('重展正卷',unroll);
    });
  }
  function letter(){
    if(!s.touched||!s.dotted)return;
    screen('letter','','无款书');const host=node('div');body.append(host);
    putAway=readLetter(host,{side:'back',land:()=>referenceCue('shoulder-down'),footsteps:()=>referenceCue('departing-steps'),closed(){
      if(!s.complete){s.complete=true;save();playEndingMusic();}gallery(false);
    }});
  }
  function gallery(reverse){
    if(!s.complete)return;
    screen('gallery','卷尾　／　双面赏卷',reverse?'千里饿殍图':'千里江山图');
    if(reverse)body.append(back());
    else{
      const viewport=node('div','tf-gallery-view');viewport.append(front());body.append(viewport);
      const zoom=button('细看正卷',()=>{
        const large=viewport.classList.toggle('tf-enlarged');
        zoom.textContent=large?'纵览全卷':'细看正卷';
        zoom.setAttribute('aria-pressed',String(large));
        if(large){viewport.tabIndex=0;viewport.scrollLeft=viewport.scrollWidth;viewport.focus();}else viewport.removeAttribute('tabindex');
      });
      viewport.setAttribute('aria-label','正卷图带');viewport.setAttribute('role','region');zoom.setAttribute('aria-pressed','false');
      actions.append(zoom);
    }
    act(reverse?'赏正面':'赏背面',()=>gallery(!reverse));act('重读无款书',letter);act('回到松桥',returnToBridge);
  }
  function restore(){
    if(s.complete)gallery(false);
    else if(s.touched)unroll();
    else if(s.dotted)table(!s.waiting);
    else return false;
    return true;
  }
  function desk(){
    if(restore())return true;
    if(book.storyCount()!==9){
      screen('unfinished','松桥尽头　／　收卷画案','尚有一笔未稳');
      para('远处仍有两重墨影。先回到那一处，替画里的行人续完脚下的一程。');act('回到松桥',returnToBridge);
    }else if(s.rescued)atDesk();else proof();
    return true;
  }
  return {desk,restore,tick,dispose(){
    disposed=true;cancelTimer();stopPresentation();if(dlg?.open)api.close();dlg?.remove();
  }};
}
