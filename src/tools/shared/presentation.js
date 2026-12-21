const media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
export const isReduced=()=>typeof document!=='undefined'&&document.documentElement.dataset.motion==='still'||
  (typeof document==='undefined'||document.documentElement.dataset.motion!=='full')&&!!media?.matches;
export function motionSetting(mode){
  document.documentElement.dataset.motion=mode==='still'?'still':mode==='full'?'full':'system';
  document.body.classList.toggle('quiet-motion',isReduced());
}
media?.addEventListener('change',()=>motionSetting(document.documentElement.dataset.motion));
export const mixes=['master','music','air','effects'];
export function tier(book,i){const s=book.s,r=[s,s.spring,s.bridge,s.bay,s.peak,s.finale][i];
  return r.seal?2:[s.lit,s.spring.delivered,s.bridge.repaired,s.bay.delivered,s.peak.taught,s.finale.pulls===3][i]?1:0;}
