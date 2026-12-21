import {createSeal} from '../wenyu/seal.js';
import {outlines, unitsPerEm} from '../wenyu/glyphs/outlines.js';

const W = 800, H = 336;
const spot = {x: 496, y: 246};
const clamp = x => Math.max(0, Math.min(1, x));
function ease(t, from, to) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function line(ctx, d, colour, width) {
  ctx.strokeStyle = colour; ctx.lineWidth = width;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(d));
}
function fill(ctx, d, colour) {
  ctx.fillStyle = colour; ctx.fill(new Path2D(d));
}
function ellipse(ctx, x, y, rx, ry, colour, width, angle = 0) {
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  if (width) {ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();}
  else {ctx.fillStyle = colour; ctx.fill();}
}

// Take the exact cap contours (including the thumb hole and river key) and
// mineral maps from the game meshes. The small panel consumes no WebGL context.
function jadePieces() {
  const {group} = createSeal();
  const geometries = new Set(), materials = new Set();
  const parts = group.children.map(piece => piece.children.map(mesh => {
    const face = new Path2D();
    for (const shape of [mesh.geometry.parameters.shapes].flat()) {
      for (const contour of [shape, ...shape.holes]) {
        const pts = contour.getPoints(12);
        face.moveTo(pts[0].x, -pts[0].y);
        for (let i = 1; i < pts.length; i++) face.lineTo(pts[i].x, -pts[i].y);
        face.closePath();
      }
    }
    const mat = mesh.material;
    geometries.add(mesh.geometry); materials.add(mat);
    let stone;
    if (mat.map) {
      const {width,height,data} = mat.map.image;
      stone = makeCanvas(width,height);
      stone.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),width,height),0,0);
    }
    return {face, colour:'#' + mat.color.getHexString(), stone};
  }));
  for (const g of geometries) g.dispose();
  for (const m of materials) {m.map?.dispose(); m.dispose();}
  return parts;
}
function drawPiece(ctx, layers) {
  ctx.save();
  ctx.translate(-3,10);
  ctx.fillStyle='#243d38'; ctx.fill(layers[0].face,'evenodd');
  ctx.restore();
  for (const layer of layers) {
    ctx.fillStyle = layer.colour; ctx.fill(layer.face,'evenodd');
    if (!layer.stone) continue;
    ctx.save();
    ctx.clip(layer.face,'evenodd');
    ctx.drawImage(layer.stone,-208,-125,317,250);
    const sheen = ctx.createLinearGradient(-90,-110,80,90);
    sheen.addColorStop(0,'#e8edc944'); sheen.addColorStop(.48,'#dae1c000'); sheen.addColorStop(1,'#071d153d');
    ctx.fillStyle=sheen; ctx.fillRect(-210,-110,320,230);
    ctx.restore();
    ctx.strokeStyle='#c9d2ab';ctx.lineWidth=1.4;ctx.stroke(layer.face);
  }
}
function glyphPaths() {
  return Object.values(outlines).map(groups => {
    const path = new Path2D();
    for (const glyph of groups) for (const contour of glyph) {
      for (const [op,...v] of contour) {
        if (op === 'M') path.moveTo(...v);
        else if (op === 'L') path.lineTo(...v);
        else path.bezierCurveTo(...v);
      }
      path.closePath();
    }
    return path;
  });
}

// The thumb reaches in from the cuff and passes behind the jade. Only its
// nail and fingertip project through the hole, above the dark inner lip.
function paintHand(ctx, pieces) {
  const skin=ctx.createLinearGradient(-205,215,-65,-65);
  skin.addColorStop(0,'#966749');skin.addColorStop(.48,'#c99c76');skin.addColorStop(.74,'#e3bb91');skin.addColorStop(1,'#e9c99e');
  const hand='M-334 201 Q-280 144 -255 99 Q-234 61 -207 55 Q-178 41 -156 14 Q-135 -17 -116 -36 Q-100 -51 -77 -37 Q-58 -24 -65 -5 Q-71 21 -90 45 Q-41 20 -20 28 Q1 33 -3 53 Q12 57 8 75 Q10 89 -4 99 Q-39 124 -76 138 Q-103 177 -144 198 L-196 247 L-245 297 Z';
  fill(ctx,hand,skin);line(ctx,hand,'#684c3e',2.6);
  for (const crease of [
    'M-3 53 Q-41 72 -78 77','M6 76 Q-25 92 -58 96',
    'M-86 45 Q-119 70 -134 99','M-170 104 Q-154 121 -153 138',
    'M-212 132 Q-214 150 -231 167'
  ]) line(ctx,crease,'#966e52',2);
  const sleeve='M-525 249 Q-381 176 -271 120 Q-226 166 -178 218 Q-194 244 -224 272 L-345 410 L-543 401Z';
  const cloth=ctx.createLinearGradient(-378,331,-238,156);
  cloth.addColorStop(0,'#354f58');cloth.addColorStop(.50,'#587d7a');cloth.addColorStop(1,'#83a199');
  fill(ctx,sleeve,cloth);line(ctx,sleeve,'#344d4b',3.5);
  fill(ctx,'M-292 132 L-269 121 Q-222 171 -177 219 L-195 239 Q-249 176 -292 132Z','#c8b48d');
  line(ctx,'M-294 141 Q-250 185 -203 246','#485c56',3);
  for(const d of ['M-470 238 Q-368 233 -287 165','M-497 340 Q-367 323 -257 205','M-394 356 Q-344 272 -279 219'])
    line(ctx,d,'#476866',3);
  // Three bent fingers support the far side of the fitting. Stagger the
  // knuckles and keep the gaps visible beyond the outer rim at phone size.
  for (const [x,y,s] of [[-34,122,.75],[-3,101,.89],[26,71,1]]) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.33);ctx.scale(s,s);
    const finger='M-92 19 Q-58 -10 -22 -25 Q5 -37 43 -30 Q70 -25 80 -12 Q88 1 78 11 Q71 18 59 13 L38 5 Q27 3 15 10 L-40 45 Q-73 58 -92 42Z';
    fill(ctx,finger,skin);line(ctx,finger,'#845f47',2.3);
    line(ctx,'M39 -19 Q32 -12 33 -4','#ae8060',1.8);
    line(ctx,'M52 -15 Q52 -3 64 3','#b88969',1.6);
    ctx.restore();
  }
  drawPiece(ctx,pieces[1]);
  // The nail is inset into the protruding thumb, leaving the rim exposed.
  ellipse(ctx,-105,0,37,48,'#cfa884',0,-.3);
  ellipse(ctx,-101,-16,22,26,'#a57d63',0,-.3);
  ellipse(ctx,-101,-18,20,24,'#e4c6a8',0,-.3);
  line(ctx,'M-116 -29 Q-103 -42 -91 -32','#f5dec1',2.5);
  drawPiece(ctx,pieces[0]);
}
function drawGlyphs(ctx, paths, t, x, y) {
  const gather = ease(t,.08,1.6);
  const settle = ease(t,1.85,2.22);
  ctx.save();
  ctx.globalAlpha = 1 - settle;
  for(let i=0;i<paths.length;i++) {
    const f=(i+.5)/paths.length;
    const a=2.1 + 4.7*f + .45*gather;
    const rx=(185+(1-f)*60)*(1-gather)+55*gather, ry=75*(1-gather)+24*gather;
    const px=x+rx*Math.cos(a), py=y-15+ry*Math.sin(a);
    const size=29-9*gather+3*Math.sin(i);
    ctx.save();ctx.translate(px,py);ctx.rotate(.16*Math.sin(a));ctx.scale(size/unitsPerEm,-size/unitsPerEm);
    ctx.translate(-480,-375);ctx.strokeStyle='#e8d6a5';ctx.lineWidth=38;
    ctx.stroke(paths[i]);ctx.fillStyle=['#263f39','#3a564d','#794b32'][i%3];ctx.fill(paths[i],'evenodd');ctx.restore();
  }
  ctx.restore();
}
function transfer(ctx, pieces, t) {
  const flatten = ease(t,1.84,2.05);
  ctx.save();ctx.translate(spot.x,spot.y);ctx.rotate(-.30);ctx.scale(.32,.18);
  ctx.strokeStyle = '#eed7a1';ctx.lineWidth=5;
  ctx.stroke(pieces[0][0].face);
  if (t >= 2.05) {
    ctx.fillStyle = '#5b4934';ctx.fill(pieces[0][0].face);
    for (const layer of pieces[0].slice(1)) {
      ctx.fillStyle=layer.colour==='#a62d21'?'#823e2a':'#d3b987';ctx.fill(layer.face);
    }
  }
  ctx.restore();
  const down=ease(t,.35,2.05), up=ease(t,2.30,2.93);
  if (up>=1) return;
  const x=spot.x-95*(1-down)-280*up, y=spot.y-84*(1-down)+174*up;
  ctx.save();
  ctx.globalAlpha=.24*(1-up); ellipse(ctx,spot.x-34,spot.y+6,65-14*down,10,'#273428');ctx.restore();
  ctx.save();ctx.translate(x,y);ctx.rotate(-.30-.08*(1-down));
  const scale=.47-.10*down;
  ctx.scale(scale,scale*(.74-.16*flatten));
  paintHand(ctx,pieces);ctx.restore();
}
function wake(ctx,x,y,t) {
  if(t<0) return;
  for(let i=0;i<3;i++){
    const f=clamp((t-.12*i)/1.25);
    if(f<=0||f>=1)continue;
    ctx.save();ctx.globalAlpha=(1-f)*.9;
    const rx=6+105*f,ry=2.5+23*f;
    ctx.strokeStyle='#f4dfae';ctx.lineWidth=2.8-f;
    for(const [start,end] of [[.10,Math.PI*.95],[Math.PI*1.06,Math.PI*1.91]]){
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,-.035,start,end);ctx.stroke();
    }
    ctx.restore();
  }
}
function paddle(ctx,t) {
  const swing=ease(t,2.15,2.78);
  const grip={x:501,y:213}, tip={x:513-32*swing,y:236+17*Math.sin(swing*Math.PI)};
  ctx.save();
  ctx.translate(grip.x,grip.y);
  ctx.rotate(Math.atan2(tip.y-grip.y,tip.x-grip.x)-Math.PI/2);
  const len=Math.hypot(tip.x-grip.x,tip.y-grip.y);
  line(ctx,'M0 -4 L0 '+len,'#343b2f',2.9);
  fill(ctx,`M0 ${len-9} Q5 ${len-6} 3 ${len+4} L0 ${len+9} Q-4 ${len+6} -4 ${len}Z`,'#705335');
  line(ctx,`M1 ${len-7} L1 ${len+4}`,'#caa575',1.4);
  ctx.restore();wake(ctx,spot.x,spot.y+4,t-2.35);
}
function waterwheel(ctx,t) {
  const progress=ease(t,3.2,5.38);
  const angle=.21+progress*Math.PI*2.12;
  ctx.save();ctx.translate(492,224);
  // The axle reaches under the mill's timber floor. A vermilion lashing on
  // one bucket makes the full turn countable from either side of the screen.
  line(ctx,'M-45 -20 L12 4 L22 35','#474535',6);
  ctx.transform(.78,-.09,.04,1,0,0);
  ellipse(ctx,5,4,48,48,'#423d2e',5);
  ctx.save();ctx.rotate(angle);
  for(let k=0;k<10;k++){
    ctx.save();ctx.rotate(k*Math.PI/5);
    line(ctx,'M0 0 L0 -48','#473c2c',4.7);
    line(ctx,'M1 -4 L1 -40','#c5a370',1.35);
    fill(ctx,'M-10 -48 L8 -50 L10 -44 L-8 -42Z',k===0?'#934a35':'#7f6642');
    line(ctx,'M-10 -48 L8 -50','#d3b980',1.8);
    if(k===0)line(ctx,'M-4 -48 L-2 -43','#f5d596',2.4);
    ctx.restore();
  }
  ctx.restore();
  ellipse(ctx,0,0,44,44,'#63543a',3.1);ellipse(ctx,0,0,41,41,'#c2a570',1.3);
  ellipse(ctx,0,0,7,7,'#463b2d');ellipse(ctx,-1,-1,4.5,4.5,'#b89b69');
  ctx.restore();
  if(t>3.2)wake(ctx,493,274,(t-3.2)%.96);
}
function drawArt(ctx,img,rect) {
  if(!img.complete||!img.naturalWidth) return;
  const [x,y,w,h]=rect;
  ctx.drawImage(img,x*img.width,y*img.height,w*img.width,h*img.height,0,0,W,H);
}

// The owner controls the enclosing dialogue and sound. This panel has its own
// visible-time clock, so hiding the tab never advances from contact to the mill.
export function createDotVision({still=false}={}) {
  const element=makeCanvas(W,H);
  element.className='tf-dot-vision';
  element.style.cssText='display:block;width:100%;height:auto;border:1px solid #a08e6b;box-sizing:border-box;background:#d3c299;';
  element.setAttribute('role','img');
  const ctx=element.getContext('2d'), pieces=jadePieces(), glyphs=glyphPaths();
  const bridge=new Image(), mill=new Image();
  let elapsed=0, started=null, frame=0, dead=false, lastStage='';
  const stillFrames=[0,1.48,2.12,2.78,3.28,3.9,4.65,5.38];
  const milestones=[0,1.2,2.05,2.35,3.2,3.85,4.55,5.28];
  let lastStill=-1;
  function render(t, force=false) {
    const stage=t<2.05?'gather':t<2.35?'contact':t<3.2?'paddle':'mill';
    if(stage!==lastStage){
      element.dataset.cue=stage;
      element.setAttribute('aria-label',{
        gather:'青小墨抬起戴墨玉扳指的手，游字聚向额玺。',
        contact:'半玺贴住桥下水纹的留白，留下河湾印痕。',
        paddle:'桥下桨叶拍进水里，涟漪一圈圈荡开。',
        mill:'水磨开始转动，系着赭绳的轮斗随水落下又升起。'
      }[stage]); lastStage=stage;
    }
    if(still) {
      let index=0;
      while(index+1<milestones.length && milestones[index+1]<=t) index++;
      if(index===lastStill && !force)return;
      lastStill=index;t=stillFrames[index];
    }
    ctx.fillStyle='#c8b88e';ctx.fillRect(0,0,W,H);
    drawArt(ctx,bridge,[0,.058,1,.895]);
    ctx.fillStyle='#ddcda025';ctx.fillRect(0,0,W,H);
    paddle(ctx,t);
    transfer(ctx,pieces,t);
    if(t<2.22){
      const down=ease(t,.35,2.05);
      drawGlyphs(ctx,glyphs,t,spot.x-95*(1-down)-22,spot.y-84*(1-down)-12);
    }
    if(t>=3.16){
      ctx.save();ctx.globalAlpha=still?1:ease(t,3.16,3.42);
      ctx.fillStyle='#c8b88e';ctx.fillRect(0,0,W,H);
      drawArt(ctx,mill,[.245,.515,.51,.36]);waterwheel(ctx,t);ctx.restore();
    }
  }
  function visibleSeconds(now){
    return elapsed+(started===null?0:Math.max(0,now-started)/1000);
  }
  function tick(now) {
    if(dead||document.hidden)return;
    const t=visibleSeconds(now);
    render(t);
    if(t<5.52)frame=requestAnimationFrame(tick);
  }
  function visibility(){
    cancelAnimationFrame(frame);
    const now=performance.now();elapsed=visibleSeconds(now);
    started=document.hidden?null:now;
    if(started!==null)frame=requestAnimationFrame(tick);
  }
  bridge.onload=mill.onload=()=>{if(!dead)render(visibleSeconds(performance.now()),true);};
  bridge.src='assets/bridge.webp';mill.src='assets/mill.webp';
  render(0);document.addEventListener('visibilitychange',visibility);visibility();
  return {element, dispose(){
    dead=true;cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',visibility);
    bridge.onload=mill.onload=null;
  }};
}
