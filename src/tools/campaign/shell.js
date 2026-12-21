import {famineCuts} from '../two-faces/late-temple.js';
import {sealOutline,sealMarks} from '../two-faces/late-ink.js';
import {ONE,TWO,THREE,FOUR,FIVE,SIX} from './book.js';
import {bridgeRepairs} from './bridge-progress.js';
import {places,journey} from './atlas-sites.js';
import {finalArt} from '../finale/art.js';
import {peakArt} from '../peak/art.js';
import {dialogue} from '../shared/challenge.js';
const $=s=>document.querySelector(s);
const meta={
 [ONE]:['第一卷 · 初入青绿','烟村水榭','墨线印','勾勒定骨 · 浅湾水路已通','painting-detail.webp'],
 [TWO]:['第二卷 · 山泉煮茶','叠瀑山庄','蛤粉印','水汽铺润 · 西岸木栈已露','spring.webp'],
 [THREE]:['第三卷 · 十里烟火','虹桥水磨','赭石印','暖坡木构 · 桥通磨转','section.webp'],
 [FOUR]:['第四卷 · 扬帆破浪','泊舟清湾','石绿印','碧洲染绿 · 岬角帆路已通','bay.webp'],
 [FIVE]:['第五卷 · 云开峰现','主峰古刹','石青印','极峰点青 · 驿馆水门已开','peak.webp'],
 [SIX]:['第六卷 · 六色合卷','渔罾孤屿','藤黄印','夕辉落绢 · 六色合卷','finale.webp']
};
const looks={
 ...peakArt,...finalArt,
 'CL-01':['乾隆御题诗','inscription.webp','卷首行书与朱印，是后世观画人留在北宋长卷上的痕迹。'],
 'CL-02':['水榭凭栏','pavilion.webp','水中木脚托起敞轩，把岸上居所与江上烟波接在一起。'],
 'CL-03':['孤屿茅亭','isle.webp','疏林下的茅亭四面留空，隔水便成了一处可望可居的山居。'],
 'CL-04':['山庄院落','court.webp','台地之上，白墙黛瓦围成院落，层层屋檐应着山坳。'],
 'CL-05':['十字亭长桥','bridge.webp','亭柱承起十字顶，木梁与桥墩把水上的路连成一线。'],
 'CL-06':['溪口水磨坊','mill.webp','流水穿过屋脚，借木轮将稻谷磨作细粉。'],
 'CL-07':['柳堤拱桥','willow.webp','垂柳夹岸间的单孔拱桥，将山坡村道与沙洲渡口衔在一起。'],
 'CL-08':['清湾泊舟群','fleet.webp','避风沙嘴旁，篷船桅影交错、舟尾相衔。']
};
const original=$('#atlas svg').outerHTML;
function map(id){
  if(id===ONE)return original;
  if(id===SIX)return '<svg viewBox="-15 -29 34 55" aria-label="水门到收卷画案"><rect x="-15" y="-29" width="34" height="55" fill="#c2d2bd"/><path d="M-5 24V15H4V24ZM-5 7V-5H5V7ZM-4 -13V-27H4V-13Z" fill="#d5c79e"/><path d="M0 22V-25" stroke="#947453" fill="none" stroke-dasharray=".9 .7" stroke-width=".45"/><g font-size="2" fill="#394d42"><text x="1" y="21">半山书院</text><text x="1" y="3">东滩方罾</text><text x="1" y="-3">半岛西村</text><text x="1" y="-18">松桥</text><text x="1" y="-25">收卷画案</text></g><circle id="pin" r=".75" fill="#a34936"/></svg>';
  if(id===FIVE)return '<svg viewBox="-10 -22 30 46" aria-label="主峰古刹舆图"><rect x="-10" y="-22" width="30" height="46" fill="#ded4b6"/><path d="M-9 0L-5 -9 -2 -14 1 -9 6 -19 12 -12 19 -18V3Z" fill="#92ac99"/><path d="M0 18V-16.5H11.5V-3.6" fill="none" stroke="#796f57" stroke-width=".5" stroke-dasharray=".8 .35"/><g font-size="1.55" fill="#394d42"><text x="1" y="18">泽畔柳径</text><text x="1" y="5">净尘</text><text x="-9" y=".5">古刹外廊</text><text x="2" y="-9">石灯</text><text x="-2" y="-18">钟楼</text><text x="11" y="-2">水门</text></g><circle id="pin" r=".66" fill="#a34936"/></svg>';
  const points=id===FOUR?[[16,18,'柳堤'],[16,12,'拱桥'],[16,5,'泊舟滩'],[-26,-1,'岬角'],[-34,-1,'柳径']]:id===TWO?[[-29,0,'孤屿'],[-6,-11,'湖西栈道'],[0,-19,'山庄'],[6,-21.6,'叠瀑'],[12,-19,'西栈']]:[[0,16,'桥东'],[0,0,'十字亭'],[0,-15,'桥西'],[-7,-12,'水磨'],[-7,-18.6,'村口']];
  const bounds=id===FOUR?'-40 -9 65 35':id===TWO?'-34 -25 56 31':'-18 -24 36 48',scale=id===TWO?1.6:1.75;
  return '<svg viewBox="'+bounds+'" aria-label="当前关卡舆图；朱点为青小墨"><rect x="-40" y="-30" width="80" height="68" fill="#e4d8b9"/><path d="M-42 -6 Q-22 -14 -8 -8T23 -6V8Q5 9 -8 6T-42 8Z" fill="#a6beb2"/><polyline points="'+points.map(([x,z])=>x+','+z).join(' ')+'" stroke="#947453" stroke-dasharray=".8 .5" stroke-width=".42" fill="none"/>'+points.map(([x,z,label])=>'<circle cx="'+x+'" cy="'+z+'" r=".42" fill="#586e5a"/><text x="'+(x+.55)+'" y="'+(z-.65)+'" fill="#3e5548" font-size="'+scale+'">'+label+'</text>').join('')+'<circle id="pin" r=".67" fill="#a64934" stroke="#efe2c4" stroke-width=".19"/></svg>';
}
export function dress(id,sub=meta[id][0]){
  const [,name,seal,desc,img]=meta[id];
  $('.mast small').textContent=sub;$('.mast h1').textContent=name;$('#stage').setAttribute('aria-label',name+'第三人称游赏');
  $('#wake b').textContent=seal;$('#wake span').textContent=desc;$('#atlas small').textContent=sub+' ／ '+name;$('#atlas svg').outerHTML=map(id);
  $('#paper img').src='assets/'+img;$('#paper img').alt='王希孟《千里江山图》· '+name+'原画局部';$('#paper').classList.remove('large');$('#zoom').textContent='按原大细看';
  $('#sight').replaceChildren();$('#feedback').textContent='';$('#retreat').textContent=id===ONE?'退回水榭':id===TWO?'退回泉边':'退回桥头';
  $('#push').onpointerdown=$('#push').onlostpointercapture=null;
  $('.river-head small').textContent=id===FOUR?'水 路　／　清 湾 逆 流':'水 路　／　浅 湾 撑 篙';
  $('.river-head h2').textContent=id===FOUR?'借风出岬':'渡向孤屿';$('#push').textContent=id===FOUR?'撑篙 / 按住张帆':'撑篙 · 空格';
  $('#lanes').setAttribute('aria-label','航道与下一处障碍');if(id===FOUR)$('#retreat').textContent='退回泊舟滩';
  if(id===FIVE)$('#retreat').textContent='退回古刹外廊';
  for(const k of ['river','wake','bench','winch','springwork','mistTrial','finalWork','visits','beacon','inspect','interact'])$('#'+k).hidden=true;
  document.body.classList.remove('afloat','working');
}
const evidenceNotes={
  household:['门上的覆纸','纸上新写“已归户”，门闩上旧封丝却完好未断。'],
  custody:['囚画封签 · 前半','收画一轴，付狱吏守之。'],
  waterline:['船舷水痕','最后一袋落岸，船身浮起。舷上两道旧水印，深浅原有先后。'],
  receipt:['渡口签收朱记','签上写“赈米交足”，印角却缺去一小块。'],
  rubbing:['石碑叠拓','颂词横画之下，还压着更早一层记灾的刀痕。'],
  edictSeal:['旗令下的囚画封签 · 后半','奉御旨，缄封。毋得擅展。'],
  decree:['网底的诏封','封背的改录字样，与户册上涂过的那一笔相合。']
};
function evidenceImage(kind){
  const sheet=document.createElement('canvas');sheet.width=740;sheet.height=kind==='ship'?300:274;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='#ded2b1';ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.strokeStyle='#9d8b6a';ctx.lineWidth=2;ctx.strokeRect(9,9,sheet.width-18,sheet.height-18);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='25px "Songti SC", serif';
  const text=(copy,x,y,color='#564a39')=>{ctx.fillStyle=color;ctx.fillText(copy,x,y);};
  function line(points,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  function die(x,y,k){
    const at=(a,b)=>[x+k*a,y-k*b];
    line(sealOutline.map(p=>at(...p)),'#994a3d',k*.019);
    for(const [a,b,dx,dy] of sealMarks)line([at(a,b),at(a+dx,b+dy)],'#994a3d',k*.013);
  }
  line([[370,28],[370,sheet.height-26]],'#ab9a76',1);
  if(kind==='ship'){
    text('现场 · 船舷旧水痕',186,43);
    ctx.fillStyle='#9e805d';ctx.fillRect(49,97,274,100);
    line([[55,121],[114,123],[222,120],[314,123]],'#f1dfb2',7);
    line([[55,173],[171,175],[248,171],[314,173]],'#789e91',7);
    line([[119,99],[115,142],[116,192]],'#5d4b3c',4);
    for(let i=0;i<3;i++)line([[206+i*20,101],[200+i*20,135]],'#635043',5);
    text('袋绳压痕犹在 · 卸后水线较低',186,249);
    text('纸面 · 渡口签收',553,43);
    text('赈米交足',553,98);
    die(553,194,226);
  }else if(kind==='seals'){
    text('清湾 · 渡口签收朱记',183,40);text('古刹 · 旗令缺印',556,40);
    die(183,155,302);die(556,155,302);
  }else if(kind==='rubbing'){
    text('下层 · 石面凹刻',186,43);text('上层 · 覆纸拓痕',553,43);
    ctx.fillStyle='#a8a99b';ctx.fillRect(64,84,246,140);
    ctx.fillStyle='#cdb589';ctx.fillRect(426,100,252,96);
    for(const cut of famineCuts){
      const at=cut.map(([x,y])=>[70+x*119,219-y*127]);
      line(at.map(([x,y])=>[x+2,y+2]),'#ded8ba',5);
      line(at,'#52584e',4);
    }
    ctx.font='39px "Songti SC", serif';text('丰岁　安民',553,151);
  }else{
    text('渡舟过湾所见',186,52);text('钟影分开所见',553,52);
    text('收画一轴，付狱吏守之。',186,136);text('奉御旨，缄封。毋得擅展。',553,136);
    die(622,215,94);
  }
  const image=$('#piece');image.src=sheet.toDataURL();image.alt={ship:'左为亲眼见的船舷水痕，右为纸上足粮记载',seals:'两份拓印上缘右角的缺口轮廓相同',custody:'两半囚画封签并读',rubbing:'左侧石面有岁饥凹刻，右侧覆纸写丰岁安民'}[kind];image.hidden=false;
}
function storyAtlas(book,host,api,read){
  const s=book.s,story=s.story,current=places.find(place=>place.id===s.currentSectionId);
  const count=book.storyCount(),done=book.storyCount(current.id),reached=journey.slice(0,journey.indexOf(places.find(p=>p.id===story.frontier))+1);
  $('#atlas small').textContent='卷'+book.volumeLabels[places.indexOf(current)]+' ／ '+current.name;
  $('#mapStatus').classList.toggle('full-hand',count===9);
  $('#mapStatus').textContent='本卷已稳 '+done+'/'+current.sites.length+'　·　全卷已稳 '+count+'/9　｜　画眼'+(story.dotted?'已点睛':story.eye?'已得':story.hint?'可循迹':'未现')+'　｜　'+(story.complete?'一卷圆满':'无款书 · 寄者未明');
  const svg=$('#atlas svg');
  svg.querySelector('[data-repair-sites]')?.remove();
  const group=document.createElementNS(svg.namespaceURI,'g');
  group.setAttribute('data-repair-sites','');
  for(const [key,title,x,z] of current.sites){
    const ring=document.createElementNS(svg.namespaceURI,'circle'),label=document.createElementNS(svg.namespaceURI,'title');
    ring.setAttribute('cx',x);ring.setAttribute('cy',z);ring.setAttribute('r',.85);
    ring.setAttribute('fill',story.repairs[key]?'#38756c':'none');ring.setAttribute('stroke','#655035');ring.setAttribute('stroke-width','.22');
    label.textContent=title+' · '+(story.repairs[key]?'已稳':'未稳');ring.append(label);group.append(ring);
  }
  svg.insertBefore(group,$('#pin'));
  const album=$('#album'),visits=$('#visits');album.replaceChildren();visits.replaceChildren();
  const add=(parent,label,action)=>{const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);};
  add(album,'无款书 · 重读原信',()=>read('案头无款书','展卷人：\n都说卷里是盛世。我认得的几户人家，却渐渐从画上淡去了。\n请入卷来寻我，帮我留住他们。\n莫只记得画中景，不记得画中人。'));
  for(const key of story.evidence){const note=evidenceNotes[key];if(note)add(album,note[0],()=>read(...note));}
  for(const [needed,title,kind,copy] of [
    [['waterline','receipt'],'对看船痕与签收','ship','船上的水与绳痕是现场拓记；纸上所记为足粮签收。'],
    [['receipt','edictSeal'],'比勘两处缺印','seals','两份拓痕放在同一方向，印的右上沿缺在同一处。'],
    [['rubbing'],'对看碑刻与覆拓','rubbing','沿碑边揭起的覆纸，下面是早一层的刀口。'],
    [['custody','edictSeal'],'合读囚画封签','custody','两片封签合起来只记了收画、守画与禁展。'],
  ]){
    if(needed.every(key=>story.evidence.includes(key)))add(album,title,()=>{read(title,copy);evidenceImage(kind);});
  }
  for(const place of reached){
    if(book.storyCount(place.id)!==place.sites.length)continue;
    add(album,place.name+' · 修后手札',()=>read(place.name,place.note,meta[place.id][4]));
  }
  for(const place of reached){
    if(place===current||story.dotted&&!story.complete)continue;
    const name='回访 · '+place.name;
    add(visits,name,()=>host.visit(place.id,api));
  }
  visits.hidden=!visits.childElementCount;
}
export function outfit(game,api,host){
  const {book}=host;
  const cards=dialogue(api);let albumCard=false;
  const sync=game.syncDialog,key=game.key,escape=game.escape;
  game.syncDialog=id=>{
    if(book.s.story&&id==='#atlas'){
      const back=()=>{albumCard=false;api.close();api.open('#atlas');};
      const read=(title,copy,image,more=[])=>{
        albumCard=true;cards.card('行 旅 手 札',title,copy,[...more,['返回舆图',back]],{image,leave:back});
      };
      storyAtlas(book,host,api,read);
      return;
    }
    sync(id);if(id!=='#atlas')return;const s=book.s;
    const ids=[...s.looks,...s.spring.looks,...s.bridge.looks.map(k=>k==='pavilion'?'CL-05':'CL-06'),...s.bay.looks,...s.peak.looks,...s.finale.looks].sort();
    const seals=[s,s.spring,s.bridge,s.bay,s.peak,s.finale].flatMap((record,i)=>record.seal?[Object.values(meta)[i][2]]:[]);
    $('#mapStatus').classList.toggle('full-hand',ids.length===12);
    $('#mapStatus').textContent=(s.endingCompleted?'已通关 · 自由游卷':'行旅手札')+' · 细观 '+ids.length+'/12　｜　'+(seals.join(' · ')||'尚未得印')+(ids.length===12?'　全卷细观印章 · 青绿长存':'')+(s.flawless?'　妙笔无瑕':'');
    if(s.porter!==undefined)$('#mapStatus').textContent+='　｜　虹桥水磨：已修 '+bridgeRepairs(s)+'/2 · '+(s.mill==='repaired'?'水磨已稳':'水磨未修');
    const visits=$('#visits');visits.hidden=!s.endingCompleted;visits.replaceChildren();
    if(s.endingCompleted)for(const [i,[id,entry]] of Object.entries(meta).entries()){const b=document.createElement('button');b.textContent='卷'+'一二三四五六'[i]+' · '+entry[1];b.onclick=()=>host.visit(id,api);visits.append(b);}
    $('#album').replaceChildren(...ids.map(k=>{const [title,image,copy]=looks[k],el=document.createElement('button');el.textContent=title;
      el.onclick=()=>{albumCard=true;const back=()=>{albumCard=false;api.close();api.open('#atlas');};
        const options=[['返回舆图',back]];if(k==='CL-12')options.push(['放大／还原题跋',()=>$('#piece').classList.toggle('magnified')]);
        cards.card('行 旅 手 札　／　'+k,title,copy,options,{image,leave:back});};return el;}));
    if(ids.length===12){const b=document.createElement('button');b.textContent='短跋 · 青绿长存';b.onclick=()=>{albumCard=true;const back=()=>{albumCard=false;api.close();api.open('#atlas');};
      cards.card('全 卷 细 观 印 章　／　游 戏 短 跋','青绿长存','王希孟搁笔望山：「十二处微光，你一处也未错过。江山在绢上，人间在眼中。」',[['返回舆图',back]],{leave:back});};visits.append(b);}
  };
  game.key=(e,id)=>albumCard?cards.key(e,id):key(e,id);
  game.escape=id=>albumCard?cards.escape(id):escape(id);
  return game;
}
