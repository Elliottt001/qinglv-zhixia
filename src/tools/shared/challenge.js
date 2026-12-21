// Both challenges pause their timers with the scene, not with wall-clock time.
export function transitions(award){
  let remaining=0,after=null;
  function wait(seconds,fn){remaining=seconds;after=fn;}
  function finish(){const fn=after;after=null;fn?.();}
  return {retry:fn=>wait(.75,fn),awakening:()=>{document.querySelector('#wake').hidden=false;wait(2.5,award);},
    tick:dt=>{if(after&&(remaining-=dt)<=0)finish();},skip:finish,
    cancel:()=>{after=null;document.querySelector('#wake').hidden=true;}};
}
export const helpAvailable=(enabled,streak)=>enabled||streak>=3;
export function dialogue(api){
  const $=s=>document.querySelector(s);let enter,leave;
  function card(kicker,title,copy,buttons,opts={}){
    $('#kicker').textContent=kicker;$('#pageTitle').textContent=title;$('#copy').textContent=copy;
    const img=$('#piece');img.classList.remove('magnified');img.hidden=!opts.image;if(opts.image){img.src='assets/'+opts.image;img.alt=title+'原画细部';}
    $('#choices').replaceChildren(...buttons.map(([label,fn])=>{const el=document.createElement('button');el.textContent=label;el.onclick=fn;return el;}));
    enter=buttons[0][1];leave=opts.leave||api.close;api.open('#page');$('#choices button').focus({preventScroll:true});
  }
  return {card,escape:id=>{if(id==='cover')return true;if(id==='page'){leave();return true;}return false;},
    key:(e,id)=>{if(id!=='page'||!['KeyE','Space'].includes(e.code))return false;
      if(!e.repeat){if(e.code==='Space'&&document.activeElement?.closest('#choices'))document.activeElement.click();else enter();}return true;}};
}
