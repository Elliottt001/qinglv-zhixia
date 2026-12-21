// The two music tracks and wind/water synthesis are from rujuan-qianli.
// Local MP3s use native playback so file:// works without fetch or Web Audio CORS.
let ctx,bus,noise,wakeBuffer,settings,nextBird=0;
let soundtrack='travel',playing,playRequest,playBlocked=false;
const tracks={};
const musicLevel=.34;
const targets=new WeakMap();

function gain(to,n=1){
  const node=ctx.createGain();node.gain.value=n;node.connect(to);return node;
}
function volume(param,n,tau=.05){
  if(targets.get(param)===n)return;
  targets.set(param,n);
  param.cancelScheduledValues(ctx.currentTime);
  if(n===0)param.setValueAtTime(0,ctx.currentTime);
  else param.setTargetAtTime(n,ctx.currentTime,tau);
}
function mix(){
  const s=settings?.()??{},silent=s.mute||document.hidden||!!document.querySelector('#rest[open],#cover[open]');
  const duck=!!document.querySelector('#page[open],#plate[open],#tf-ending[open],#feedback:not(:empty)')||document.body.matches('.afloat,.working');
  if(bus)for(const k of ['master','air','effects'])volume(bus[k].gain,(s[k]??100)/100*(k==='master'?(silent?0:.72):1));
  if(playing)playing.volume=silent?0:musicLevel*(s.master??100)/100*(s.music??100)/100*(duck?.63:1);
  return !silent;
}

function makeNoise(){
  const length=Math.round(ctx.sampleRate*6),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
  let seed=0x5160cafe;
  for(let i=0;i<length;i++){
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
    data[i]=((seed>>>0)/0xffffffff)*2-1;
  }
  const join=Math.min(2048,Math.floor(length/20));
  for(let i=0;i<join;i++){
    const t=i/(join-1);
    data[length-join+i]=data[length-join+i]*(1-t)+data[0]*t;
  }
  return buffer;
}

function ambience(){
  const source=ctx.createBufferSource();
  source.buffer=noise;source.loop=true;
  for(const [type,hz,level,rate,depth] of [['lowpass',430,.035,.11,.008],['bandpass',820,.03,.16,.0045]]){
    const filter=ctx.createBiquadFilter(),bed=gain(bus.air,level);
    filter.type=type;filter.frequency.value=hz;
    if(type==='bandpass')filter.Q.value=.65;
    source.connect(filter).connect(bed);
    const pulse=ctx.createOscillator();
    pulse.type='sine';pulse.frequency.value=rate;
    pulse.connect(gain(bed.gain,depth));pulse.start();
  }
  source.start();
  nextBird=ctx.currentTime+5+Math.random()*9;
}

export function activateSound(){
  if(settings?.().mute)return;
  try{
    if(!ctx){
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext)return;
      ctx=new AudioContext();
      const limiter=ctx.createDynamicsCompressor();limiter.connect(ctx.destination);
      const master=gain(limiter,0);
      bus={master,air:gain(master),effects:gain(master)};
      if(settings){noise=makeNoise();ambience();}
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{/* Optional audio has visual alternatives. */}
}

function selectMusic(name){
  if(soundtrack===name)return;
  if(playing){
    playing.pause();
    if(!playing.loop)playing.currentTime=0;
  }
  playing=null;playBlocked=false;soundtrack=name;
}
export function playEndingMusic(){selectMusic('rujuan');}
export function playTravelMusic(){selectMusic('travel');}

function syncMusic(audible){
  if(!audible){playing?.pause();return;}
  if(!ctx||ctx.state!=='running')return;
  if(!playing){
    if(!tracks[soundtrack]){
      const track=new Audio('assets/music/'+soundtrack+'.mp3');
      track.loop=soundtrack==='travel';
      track.addEventListener('ended',()=>{if(playing===track)playTravelMusic();});
      tracks[soundtrack]=track;
    }
    playing=tracks[soundtrack];
    mix();
  }
  if(playing.paused&&playRequest!==playing&&!playBlocked){
    const track=playing;playRequest=track;
    track.play().catch(error=>{
      if(playing===track&&error.name!=='AbortError')playBlocked=true;
    }).finally(()=>{if(playRequest===track)playRequest=null;});
  }
}

function bell(out,at,hz,peak,length){
  const oscillator=ctx.createOscillator(),envelope=gain(out,0);
  oscillator.type='sine';oscillator.frequency.setValueAtTime(hz,at);
  envelope.gain.setValueAtTime(.0001,at);
  envelope.gain.linearRampToValueAtTime(peak,at+.012);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
  oscillator.connect(envelope);oscillator.start(at);oscillator.stop(at+length+.02);
  oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
}
function rustle(at,length,peak,hz){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),envelope=gain(bus.effects,0);
  source.buffer=noise;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.48;
  envelope.gain.setValueAtTime(.0001,at);
  envelope.gain.linearRampToValueAtTime(peak,at+length*.24);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
  source.connect(filter).connect(envelope);source.start(at,Math.random()*4.5,length);
  source.onended=()=>{source.disconnect();filter.disconnect();envelope.disconnect();};
}

function wake(at){
  if(!wakeBuffer){
    const rate=ctx.sampleRate;
    wakeBuffer=ctx.createBuffer(1,Math.ceil(rate*2.25),rate);
    const samples=wakeBuffer.getChannelData(0),grain=noise.getChannelData(0);
    let filtered=0;
    // The dot scene starts this cue 2.15 s in. Its paddle and mill pictures
    // begin at 2.35 s and 3.20 s, respectively.
    for(let i=0;i<samples.length;i++){
      const t=i/rate,stroke=Math.max(0,t-.20),grind=Math.max(0,t-1.05);
      filtered=.89*filtered+.11*grain[i];
      const paddle=Math.exp(-3.5*stroke)*Math.min(1,18*stroke);
      const wheel=grind<1.12?Math.sin(Math.PI*grind/1.12)**2*(.3+.7*Math.sin(19*grind)**2):0;
      samples[i]=.7*(filtered*(paddle+.86*wheel)+wheel*.035*Math.sin(2*Math.PI*113*t));
    }
  }
  const src=ctx.createBufferSource();
  src.buffer=wakeBuffer;src.connect(bus.effects);src.onended=()=>src.disconnect();src.start(at);
}

export function referenceCue(name){
  if(ctx?.state!=='running'||!mix())return;
  const at=ctx.currentTime+.01,out=bus.effects;
  if(name==='wake'){
    wake(at);
  }else if(name==='shoulder-down'){
    rustle(at,.30,.047,510);bell(out,at+.05,112,.15,.14);bell(out,at+.13,174,.077,.095);
  }else if(name==='departing-steps'){
    for(let i=0;i<3;i++)bell(out,at+i*.32,98+i*5,.065-i*.014,.105);
  }else if(name==='jade'){
    bell(out,at,1174.66,.023,.24);
  }else if(name==='fish'){
    rustle(at,.30,.032,620);bell(out,at+.16,196,.045,.28);
  }else if(name==='paper'){
    rustle(at,.72,.065,1180);rustle(at+.28,.58,.037,1910);
  }else if(name==='pickup'){
    rustle(at,.25,.04,1600);bell(out,at+.05,659.25,.07,.4);bell(out,at+.16,987.77,.05,.55);
  }else if(name==='rope'){
    rustle(at,.34,.05,620);bell(out,at+.16,196,.09,.28);
  }
}

function birds(){
  const now=ctx.currentTime;
  if(now<nextBird)return;
  nextBird=now+5+Math.random()*9;
  const count=2+Math.floor(Math.random()*3),base=2400+Math.random()*1500;
  for(let i=0;i<count;i++){
    const oscillator=ctx.createOscillator(),envelope=gain(bus.air,0),at=now+.02+i*(.09+Math.random()*.05);
    oscillator.type='sine';oscillator.frequency.setValueAtTime(base,at);
    oscillator.frequency.exponentialRampToValueAtTime(base*(1.25+Math.random()*.3),at+.06);
    envelope.gain.setValueAtTime(.0001,at);envelope.gain.linearRampToValueAtTime(.04,at+.012);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+.08);
    oscillator.connect(envelope);oscillator.start(at);oscillator.stop(at+.1);
    oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
  }
}

function pulse(){
  const audible=mix();
  syncMusic(audible);
  if(audible&&ctx?.state==='running')birds();
}
export function installSound(read){
  settings=read;
  const awaken=e=>{if(e.isTrusted){playBlocked=false;activateSound();pulse();}};
  document.addEventListener('pointerdown',awaken,true);
  document.addEventListener('keydown',awaken,true);
  document.addEventListener('change',e=>{
    if(e.isTrusted&&e.target.id==='muted'&&!e.target.checked){playBlocked=false;activateSound();}
    pulse();
  });
  document.addEventListener('visibilitychange',pulse);
  addEventListener('pagehide',()=>playing?.pause());
  setInterval(pulse,120);
}

// Keep the game's distinct pitches for timing, hazards and mechanism feedback.
export function sound(){return (mute,hz=330,kind='string')=>{
  if(mute)return;
  activateSound();
  if(!ctx||!mix())return;
  const at=ctx.currentTime;
  if(kind==='bell'||kind==='echo'){
    const echo=kind==='echo';
    for(const [ratio,level] of [[1,.065],[2.37,.022],[3.77,.012]])bell(bus.effects,at,hz*ratio,level*(echo?.43:1),echo?1.8:4.5);
  }else{
    const oscillator=ctx.createOscillator(),envelope=gain(bus.effects,0);
    oscillator.type=kind==='string'?'triangle':'sine';oscillator.frequency.value=hz;
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(.065,at+.014);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+.67);
    oscillator.connect(envelope);oscillator.start(at);oscillator.stop(at+.69);
    oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
  }
};}
