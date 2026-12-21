import {buildGrain} from './late-grain.js';
import {buildStone,buildBell,bellMoments,bellCycle} from './late-temple.js';
import {buildNet} from './late-net.js';
export {places,wrapLateRoad} from './late-roads.js';

export const puzzles=[
  {id:'grain',section:'SEC-04',title:'沿舷验水痕',
    a:[12,7.9],
    b:[11.6,5.55],
    c:[10.75,6.75],
    settle:6,work:[9.82,6.75],steps:[
      {prompt:'舷旁两笔倒影，先续满载的那一程。',choices:['接下道青痕','接上道白痕'],correct:1,wrong:'满袋沉在舱里，那道青痕已经没入水下。'},
      {prompt:'末袋落岸，给空船接上归埠的一截水线。',choices:['顺下道青痕收笔','照签收图再添满袋'],correct:0,wrong:'袋子卸了，船舷却又低下去。'}],
    success:'末袋落岸，粮船浮起。船痕浅，朱记深。',evidence:['waterline','receipt'],build:buildGrain},
  {id:'stone',section:'SEC-05',title:'借斜光辨石刻',
    a:[-2.35,1.15],
    b:[-4.25,-.75],

    settle:4.55,work:[-3.13,-.05],steps:[
      {prompt:'引斜光照见第一层断笔。',choices:['揭薄拓的上角','剜去石底的深刻'],correct:0,wrong:'深刻还在石里，贴在上面的颂词横画仍挡着人。'},
      {prompt:'让碑后的山径走出这一横。',choices:['把断笔接到松径上','沿刀口把笔锋收回碑边'],correct:1,wrong:'挑夫刚走出半步，又碰到了碑字伸出的栅栏。'}],
    success:'挑夫走出碑宽。字有先后，记灾的刻痕在底。',evidence:['rubbing'],build:buildStone},
  {id:'bell',section:'SEC-05',title:'看旗影，辨钟声',
    a:[0,-16.1],
    b:[5.5,-16.5],


    settle:bellCycle,note:[3.85,-16.5],work:[5.20,-16.50],steps:[
      {prompt:'钟绳上拖着一角朱影，把它还给传令之处。',choices:['沿钟绳上送','沿廊下旗影送回'],correct:1,wrong:'第二扇门又被印影合上，令旗却还空着。'},
      {prompt:'替门枢接回第一声。',choices:['随锤落依次开门','循回声再关一次'],correct:0,wrong:'锤已停住，村门又随第二道波纹合上。'}],
    success:'钟响过村，三户门依次开启。旗上的印，与清湾的缺在同一角。',evidence:['edictSeal'],build:buildBell},
  {id:'net',section:'SEC-06',title:'临水认网结',
    a:[-2.8,3.8],
    b:[-1.9,15.1],

    settle:5.2,work:[-2.36,2.96],steps:[
      {prompt:'把从钟楼拓下的缺角，贴到同形的结上。',choices:['贴在活扣的松圈','对正朱色死结'],correct:1,wrong:'松圈从拓边滑开，右上方的缺口依旧错了一线。'},
      {prompt:'封纸粘在网边，择一面轻翻。',choices:['压平户册正面','从缺角翻出封背'],correct:1,wrong:'“归户足粮”只在纸的正面，背封还压在结下。'},
      {prompt:'看清印封背面的字，再还绳、还册。',choices:['绳穿活结，册留背面','把册页缝进网底'],correct:0,wrong:'那一户又从网角漏了下去。'}],
    success:'阿浔一气起罾。银鱼留在网兜，旧名留在册里。',evidence:['decree'],build:buildNet}
];
