import {blank,readRecord,SAVE} from '../first-scroll/chronicle.js';
import {millStages} from './bridge-progress.js';
export const ONE='SEC-01',TWO='SEC-02',THREE='SEC-03',FOUR='SEC-04',FIVE='SEC-05',SIX='SEC-06';
export const TEMPORARY_SESSION_WARNING='当前为临时会话，刷新不会保留进度。';
const sections=[ONE,TWO,THREE,FOUR,FIVE,SIX];
export const springBlank=()=>({checkpoint:'isle',landed:false,pin:false,met:false,delivered:false,seal:false,entry:false,looks:[],turns:[1,2,1,1,2,1],pressure:0});
export const bridgeBlank=()=>({checkpoint:'east',line:false,met:false,repaired:false,crossed:false,wedge:false,alan:false,gate:0,seal:false,entry:false,misses:0,usedAssist:false,looks:[]});
export const bayBlank=()=>({checkpoint:'willow',flag:false,delivered:false,seal:false,entry:false,looks:[],fails:0,usedAssist:false});
export const peakBlank=()=>({checkpoint:'path',lamp:false,taught:false,stone:0,rung:false,seal:false,entry:false,looks:[],fails:0,usedAssist:false});
const finaleBlank=()=>({checkpoint:'gate',met:false,pulls:0,crossed:false,delivered:false,colors:0,seal:false,looks:[]});
const initial=()=>({...blank(),schemaVersion:2,spring:springBlank(),bridge:bridgeBlank(),bay:bayBlank(),peak:peakBlank(),finale:finaleBlank(),endingCompleted:false});
const requireThat=(ok)=>{if(!ok)throw new Error('invalid campaign record');};
const same=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.prototype.hasOwnProperty.call(b,k)&&same(a[k],b[k]));
function flags(s,keys){for(const k of keys.split(' '))requireThat(typeof s[k]==='boolean');}
function collection(list,allowed){requireThat(Array.isArray(list)&&new Set(list).size===list.length&&list.every(x=>allowed.includes(x)));}
function settingsFrom(input,base){
  requireThat(input&&Object.keys(base).every(k=>input[k]===base[k]));
  const settings={...base};
  if(Object.prototype.hasOwnProperty.call(input,'walkPace')){
    const n=input.walkPace;requireThat(Number.isFinite(n)&&n>=.5&&n<=3&&Number.isInteger(n*10));settings.walkPace=n;
  }
  for(const [key,values] of Object.entries({sky:['dawn','noon','dusk','night'],motion:['system','still','full'],captions:[true,false]}))
    if(Object.prototype.hasOwnProperty.call(input,key)){requireThat(values.includes(input[key]));settings[key]=input[key];}
  for(const key of ['master','music','air','effects'])if(Object.prototype.hasOwnProperty.call(input,key)){
    const n=input[key];requireThat(Number.isInteger(n)&&n>=0&&n<=100);settings[key]=n;}
  return settings;
}
export function decode(raw){
  const v=JSON.parse(raw);requireThat(v&&[1,2].includes(v.schemaVersion));
  const first=readRecord(JSON.stringify({...v,schemaVersion:1}));
  // Never migrate a record by silently normalising away a player's progress.
  for(const k of Object.keys(blank()).filter(k=>!['schemaVersion','currentSectionId','looks','settings'].includes(k)))requireThat(same(v[k],first[k]));
  collection(v.looks,first.looks);
  const s={...initial(),...first,schemaVersion:2,looks:[...v.looks],settings:settingsFrom(v.settings,first.settings)};
  if(v.schemaVersion===1){requireThat(v.currentSectionId===ONE);return s;}
  const a=v.spring,b=v.bridge,c=Object.prototype.hasOwnProperty.call(v,'bay')?v.bay:bayBlank(),d=Object.prototype.hasOwnProperty.call(v,'peak')?v.peak:peakBlank();
  const e=Object.prototype.hasOwnProperty.call(v,'finale')?v.finale:finaleBlank(),ended=Object.prototype.hasOwnProperty.call(v,'endingCompleted')?v.endingCompleted:false;
  requireThat(a&&b&&c&&d&&e&&typeof ended==='boolean'&&sections.includes(v.currentSectionId));
  // Once the epilogue is complete the current section is a visit, not the story frontier.
  const frontier=ended?SIX:v.currentSectionId;
  flags(a,'landed pin met delivered seal entry');flags(b,'line met repaired crossed wedge alan seal entry usedAssist');
  requireThat((!a.pin||a.landed)&&(!a.met||a.landed)&&(!a.delivered||a.pin&&a.met)&&(!a.seal||a.delivered)&&(!a.entry||a.seal));
  requireThat(Array.isArray(a.turns)&&a.turns.length===6&&a.turns.every(n=>Number.isInteger(n)&&n>=0&&n<4)&&[0,1,2].includes(a.pressure));
  collection(a.looks,['CL-03',...(a.landed?['CL-04']:[])]);
  requireThat(['isle',...(a.landed?['dock']:[]),...(a.met?['court']:[]),...(a.delivered?['falls']:[]),...(a.seal?['west']:[])].includes(a.checkpoint));
  requireThat((!b.repaired||b.line&&b.met)&&(!b.crossed||b.repaired)&&(!b.wedge||b.crossed)&&(!b.alan||b.wedge)&&(!b.usedAssist||b.repaired));
  requireThat(Number.isFinite(b.gate)&&b.gate>=0&&b.gate<=10&&(!b.gate||b.alan)&&b.seal===(b.gate===10)&&(!b.entry||b.seal));
  requireThat(Number.isSafeInteger(b.misses)&&b.misses>=0);
  collection(b.looks,[...(b.repaired?['pavilion']:[]),...(b.crossed?['mill']:[])]);
  requireThat(['east',...(b.line&&b.met?['work']:[]),...(b.crossed?['west']:[]),...(b.alan?['mill']:[]),...(b.entry?['gate']:[])].includes(b.checkpoint));
  requireThat(frontier===ONE?same(a,springBlank())&&same(b,bridgeBlank()):s.entry&&s.seal);
  requireThat([THREE,FOUR,FIVE,SIX].includes(frontier)?a.seal&&a.entry:!a.entry&&same(b,bridgeBlank()));
  flags(c,'flag delivered seal entry usedAssist');collection(c.looks,['CL-07','CL-08']);
  requireThat(Number.isSafeInteger(c.fails)&&c.fails>=0&&(!c.fails||c.delivered));
  requireThat((!c.delivered||c.flag)&&(!c.seal||c.delivered)&&(!c.entry||c.seal)&&(!c.usedAssist||c.seal));
  requireThat(['willow',...(c.flag?['dock']:[]),...(c.seal?['cape']:[]),...(c.entry?['gate']:[])].includes(c.checkpoint));
  requireThat([FOUR,FIVE,SIX].includes(frontier)?b.entry&&b.seal:same(c,bayBlank()));
  flags(d,'lamp taught rung seal entry usedAssist');collection(d.looks,['CL-09','CL-10']);
  requireThat([0,3].includes(d.stone)&&Number.isSafeInteger(d.fails)&&d.fails>=0);
  requireThat((!d.taught||d.lamp)&&(!d.stone||d.taught)&&(!d.fails||d.taught)&&(!d.rung||d.stone===3)&&d.rung===d.seal&&(!d.entry||d.rung)&&(!d.usedAssist||d.taught));
  requireThat(['path',...(d.lamp?['lamp']:[]),...(d.taught?['court']:[]),...(d.stone===3&&!d.rung?['stone']:[]),...(d.rung?['summit']:[]),...(d.entry?['gate']:[])].includes(d.checkpoint));
  requireThat([FIVE,SIX].includes(frontier)?c.entry&&c.seal:same(d,peakBlank()));
  flags(e,'met crossed delivered seal');collection(e.looks,['CL-11','CL-12']);
  requireThat(Number.isInteger(e.pulls)&&e.pulls>=0&&e.pulls<=3&&(!e.pulls||e.met));
  requireThat((!e.crossed||e.pulls===3)&&(!e.delivered||e.crossed)&&Number.isInteger(e.colors)&&e.colors>=0&&e.colors<=6&&(!e.colors||e.delivered));
  requireThat(e.seal===(e.colors===6)&&e.looks.includes('CL-12')===e.seal&&(!ended||e.seal));
  requireThat(['gate','beach',...(e.crossed?['pine']:[]),...(e.delivered?['desk']:[])].includes(e.checkpoint));
  requireThat(frontier===SIX?d.entry&&d.seal:same(e,finaleBlank()));
  return {...s,currentSectionId:v.currentSectionId,spring:a,bridge:b,bay:c,peak:d,finale:e,endingCompleted:ended};
}
export function campaignBook({readOnly=false}={}){
  let s=initial(),store,warning='',protect=false;
  function persist(){
    if(readOnly||!store||protect)return;
    const raw=JSON.stringify({...s,updatedAt:new Date().toISOString()});decode(raw);
    try{store.setItem(SAVE,raw);}catch{store=null;warning=TEMPORARY_SESSION_WARNING;}
  }
  try{store=window.localStorage;const raw=store.getItem(SAVE);
    if(raw){try{s=decode(raw);if(JSON.parse(raw).schemaVersion===1)persist();}
      catch{protect=true;warning='旧记录未通过校验，已保留原件。本次仅临时游玩。';}}
    else if(!readOnly){const k=SAVE+'_probe';store.setItem(k,'1');store.removeItem(k);}
  }catch{store=null;warning=TEMPORARY_SESSION_WARNING;}
  return {get s(){return s;},get warning(){return warning;},save:persist,
    restart(){const settings=s.settings;s={...initial(),started:true,settings};persist();},
    visit(id){
      if(!s.endingCompleted||!sections.includes(id))return false;
      const i=sections.indexOf(id);
      [s,s.spring,s.bridge,s.bay,s.peak,s.finale][i].checkpoint=['start','isle','work','willow','court','beach'][i];
      s.currentSectionId=id;persist();return true;
    },
    advance(id){
      if(id===TWO&&s.currentSectionId===ONE&&s.seal&&s.entry){s.currentSectionId=TWO;}
      else if(id===THREE&&s.currentSectionId===TWO&&s.spring.seal){s.spring.entry=true;s.currentSectionId=THREE;}
      else if(id===FOUR&&s.currentSectionId===THREE&&s.bridge.seal&&s.bridge.entry){s.currentSectionId=FOUR;}
      else if(id===FIVE&&s.currentSectionId===FOUR&&s.bay.seal&&s.bay.entry){s.currentSectionId=FIVE;}
      else if(id===SIX&&s.currentSectionId===FIVE&&s.peak.seal&&s.peak.entry){s.currentSectionId=SIX;}
      else return false;persist();return true;
    }};
}

// Panorama and the atlas need empty records for all six geographical slots.
// These are in-memory scene inputs, not an old campaign or earned progress.
export const ACCESS_SAVE='one_letter_two_sides_v5';
const itinerary=[THREE,TWO,ONE,FOUR,FIVE,SIX];
const sectionRepairs={
  [THREE]:['porter','mill'],[TWO]:['falls'],[ONE]:['smoke','rope'],
  [FOUR]:['grain'],[FIVE]:['stone','bell'],[SIX]:['net']
};
const evidenceByRepair={
  smoke:['household'],rope:['custody'],grain:['waterline','receipt'],
  stone:['rubbing'],bell:['edictSeal'],net:['decree']
};
const storyBlank=()=>({
  frontier:THREE,repairs:{},evidence:[],puzzles:{},returnTo:'',
  hint:false,eye:false,rescued:false,colors:0,proof:0,dotted:false,waiting:false,touched:false,complete:false
});
function evidenceFrom(repairs){
  return Object.entries(evidenceByRepair).filter(([key])=>repairs[key]).flatMap(([,items])=>items);
}
function synchroniseAwards(s){
  for(const key of sectionRepairs[THREE]){
    if(s[key]==='repaired')s.story.repairs[key]=true;
    else delete s.story.repairs[key];
  }
  s.story.evidence=evidenceFrom(s.story.repairs);
}
function validateAccess(s){
  const {story,porter,mill,millBank,currentSectionId}=s;
  requireThat(['unseen','front','knot','compared','drawing','wrong','finishing','repaired'].includes(porter));
  requireThat(millStages.includes(mill)&&typeof millBank==='boolean'&&(!millBank||porter==='repaired'));
  const current=itinerary.indexOf(currentSectionId),front=itinerary.indexOf(story.frontier);
  requireThat(current>=0&&front>=current);
  const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  requireThat(record(story.puzzles)&&record(story.repairs)&&Object.values(story.puzzles).every(record));
  const earned=story.repairs,allowed=itinerary.slice(0,front+1).flatMap(id=>sectionRepairs[id]);
  requireThat(Object.entries(earned).every(([id,value])=>allowed.includes(id)&&value===true));
  requireThat(itinerary.slice(0,front).every(id=>sectionRepairs[id].every(key=>earned[key])));
  requireThat((earned.porter===true)===(porter==='repaired')&&(earned.mill===true)===(mill==='repaired'));
  requireThat(Array.isArray(story.evidence)&&same(story.evidence,evidenceFrom(earned)));
  flags(story,'hint eye rescued dotted waiting touched complete');
  requireThat((!story.hint||earned.bell)&&(!story.eye||earned.bell));
  requireThat(Number.isInteger(story.proof)&&story.proof>=0&&story.proof<=3);
  requireThat((!story.proof||story.frontier===SIX)&&(!story.rescued||earned.net&&story.proof===3));
  requireThat(Number.isInteger(story.colors)&&story.colors>=0&&story.colors<=6&&(!story.colors||story.rescued));
  requireThat((!story.dotted||story.rescued&&story.eye&&story.colors===6)&&(!story.waiting||story.dotted&&!story.touched));
  requireThat((!story.touched||story.dotted)&&(!story.complete||story.touched));
  requireThat(!story.dotted||story.complete||currentSectionId===SIX);
  requireThat(story.returnTo===''||currentSectionId===ONE&&story.hint&&[FIVE,SIX].includes(story.returnTo)&&itinerary.indexOf(story.returnTo)<=front);
}
function readAccess(raw){
  const v=JSON.parse(raw);
  requireThat(v&&[1,2,3,4,5].includes(v.version)&&v.started===true);
  const base=readRecord(JSON.stringify({...blank(),settings:v.settings})).settings;
  const hasMill=v.version>=3;
  const s={started:true,settings:settingsFrom(v.settings,base),porter:v.version===1?'unseen':v.porter,
    mill:hasMill?v.mill:'unseen',millBank:hasMill?v.millBank:false,currentSectionId:hasMill?v.section:THREE,
    story:v.version>=4?v.story:storyBlank()};
  if(v.version<4){
    requireThat(s.currentSectionId===THREE||s.currentSectionId===TWO);
    s.story.frontier=s.currentSectionId;
    synchroniseAwards(s);
  }
  validateAccess(s);
  // Legacy viewpoints remain valid spawn anchors, not prerequisites to work.
  if(['front','knot','compared'].includes(s.porter))s.porter='unseen';
  if(['mouth','rim','compared','side'].includes(s.mill))s.mill='unseen';
  for(const work of Object.values(s.story.puzzles))delete work.observed;
  if(s.story.returnTo){s.currentSectionId=s.story.returnTo;s.story.returnTo='';validateAccess(s);}
  return s;
}
export function bridgeAccessBook(){
  const empty=()=>({...initial(),currentSectionId:THREE,porter:'unseen',mill:'unseen',millBank:false,story:storyBlank()});
  const s=empty();
  let store,warning='';const slot=ACCESS_SAVE;
  try{
    store=window.localStorage;
    const raw=store.getItem(slot)??store.getItem('wenyu_four_passages_v5')??store.getItem('six_scroll_03_v1')??store.getItem('qljs_two_faces_bridge_access_v1');
    if(raw!==null){
      try{const v=JSON.parse(raw);if(v?.cleared===true&&raw===store.getItem(slot)){
        const base=readRecord(JSON.stringify({...blank(),settings:v.settings})).settings;s.settings=settingsFrom(v.settings,base);
      }else Object.assign(s,readAccess(raw));}
      catch{store=null;warning='接入验收记录无法读取，已保留原件。本次仅临时游玩。';}
    }
  }catch{store=null;warning=TEMPORARY_SESSION_WARNING;}
  function save(){
    synchroniseAwards(s);
    if(!s.started)return;
    validateAccess(s);
    if(!store)return;
    try{store.setItem(slot,JSON.stringify({version:5,started:true,settings:s.settings,
      porter:s.porter,mill:s.mill,section:s.currentSectionId,millBank:s.millBank,story:s.story}));}
    catch{store=null;warning=TEMPORARY_SESSION_WARNING;}
  }
  function storyCount(id){
    const keys=id===undefined?itinerary.flatMap(key=>sectionRepairs[key]):sectionRepairs[id]||[];
    return keys.filter(key=>sectionRepairs[THREE].includes(key)?s[key]==='repaired':s.story.repairs[key]).length;
  }
  return {s,volumeLabels:'三二一四五六',get warning(){return warning;},save,storyCount,
    clearVisit(){s.bridge=bridgeBlank();},
    eraseProgress(){if(!store)return false;const settings=s.settings;
      try{store.setItem(slot,JSON.stringify({cleared:true,settings}));}
      catch{return false;}Object.assign(s,empty(),{settings,started:false});return true;},
    restart(){Object.assign(s,empty(),{settings:s.settings,started:true});save();},
    advance(id){
      const current=s.currentSectionId,index=itinerary.indexOf(current);
      if(!s.started||id!==itinerary[index+1]||!sectionRepairs[id]||storyCount(current)!==sectionRepairs[current].length)return false;
      if(itinerary.indexOf(id)>itinerary.indexOf(s.story.frontier))s.story.frontier=id;
      s.story.returnTo='';s.currentSectionId=id;save();return true;
    },
    visit(id){
      const index=itinerary.indexOf(id),current=s.currentSectionId,story=s.story;
      if(!s.started||id===current||index<0||index>itinerary.indexOf(story.frontier)||story.dotted&&!story.complete)return false;
      story.returnTo='';
      s.currentSectionId=id;save();return true;
    }};
}
