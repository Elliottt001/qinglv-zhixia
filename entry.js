(()=>{
 const $=s=>document.querySelector(s),cover=$('#cover'),confirm=$('#entry-restart'),go=$('#begin'),erase=$('#fresh');
 let play,remove,loaded=false,depart=false;
 const enable=()=>{go.disabled=!(depart&&loaded&&play);erase.disabled=go.disabled||erase.hidden;};
 window.scrollInvitation={
   register(){},syncMotion(){},ready(){loaded=true;enable();},
   fail(message){$('#entry-error').hidden=false;$('#entry-error').textContent=message||'画境未能载入，请检查本地文件。';},
   setActions(start,del,started){play=start;remove=del;erase.hidden=!started;enable();},
   operations(){depart=true;cover.dataset.cover='departure';$('#opening-paper').hidden=true;$('#departure').hidden=false;enable();go.focus({preventScroll:true});}
 };
 go.onclick=()=>{if(!go.disabled&&!confirm.open)play();};
 erase.onclick=()=>{if(erase.disabled||confirm.open)return;confirm.returnValue='keep';confirm.showModal();confirm.querySelector('[value=keep]').focus();};
 confirm.addEventListener('close',()=>{if(confirm.returnValue==='erase'){remove();go.focus();}else erase.focus();});
 confirm.addEventListener('cancel',e=>{e.preventDefault();confirm.close('keep');});
 confirm.addEventListener('keydown',e=>{e.stopPropagation();if(e.repeat)e.preventDefault();});
 cover.addEventListener('cancel',e=>e.preventDefault());cover.showModal();
 const script=document.createElement('script');script.src='vendor/islet.js';script.onerror=()=>window.scrollInvitation.fail();document.head.append(script);
})();
