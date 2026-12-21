export const SAVE='qljs_scroll_save_v1';
const phases=['start','village','dock','island'];
export const blank=()=>({schemaVersion:1,started:false,currentSectionId:'SEC-01',checkpoint:'start',tinder:false,met:false,lit:false,
  seal:false,entry:false,flawless:false,usedAssist:false,looks:[],fails:0,settings:{mute:false,assist:false,sensitivity:300}});
export function readRecord(raw){
  const v=JSON.parse(raw);if(!v||v.schemaVersion!==1||typeof v.started!=='boolean')throw Error('save');
  const s=blank();s.started=v.started;s.tinder=s.started&&v.tinder===true;s.met=s.tinder&&v.met===true;
  s.lit=s.met&&v.lit===true;s.seal=s.lit&&v.seal===true;s.entry=s.seal&&v.entry===true;
  s.usedAssist=s.seal&&v.usedAssist===true;s.flawless=s.seal&&!s.usedAssist&&v.flawless===true;
  s.looks=['CL-01','CL-02'].filter(k=>Array.isArray(v.looks)&&v.looks.includes(k)&&(k!=='CL-02'||s.lit));
  s.fails=s.lit?Math.max(0,Math.min(999,Math.floor(Number(v.fails)||0))):0;
  s.checkpoint=phases.includes(v.checkpoint)?v.checkpoint:'start';
  if(s.checkpoint==='island'&&!s.seal||s.checkpoint==='dock'&&!s.tinder||s.checkpoint==='village'&&!s.tinder)s.checkpoint='start';
  s.settings={mute:v.settings?.mute===true,assist:v.settings?.assist===true,sensitivity:Math.max(50,Math.min(600,Number(v.settings?.sensitivity)||300))};return s;
}
export function journal(){
  let value=blank(),warning='',available=true;
  try{const storage=window.localStorage,k=SAVE+'_probe';storage.setItem(k,'1');storage.removeItem(k);
    const raw=storage.getItem(SAVE);if(raw){try{value=readRecord(raw);}catch{warning='旧记录无法读取，可以重新入卷。';}}
  }catch{available=false;warning='当前为临时会话，刷新不会保留进度。';}
  return {get s(){return value;},get warning(){return warning;},save(){
    if(available)try{localStorage.setItem(SAVE,JSON.stringify({...value,updatedAt:new Date().toISOString()}));}
    catch{available=false;warning='浏览器不允许写入：当前进度仅在本次打开时保留。';}
  },restart(){const settings=value.settings;value=blank();value.settings=settings;value.started=true;this.save();}};
}
