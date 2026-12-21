import {T,world} from '../first-scroll/palette.js';

export function createArtistAtDesk(api){
  const wang=world.getObjectByName('npc-wang');
  const geo=new T.PlaneGeometry(.33,.29,12,12);
  const paper=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#e3cf9a',side:T.DoubleSide}));
  paper.name='希孟手下松开的绢角';
  paper.rotation.x=-Math.PI/2;
  paper.position.set(-.695,wang.position.y+.895,-26.13);
  world.add(paper);
  const canvas=document.createElement('canvas');
  canvas.className='tf-artist';canvas.width=820;canvas.height=435;
  canvas.setAttribute('role','img');
  const context=canvas.getContext('2d');
  let frame=0,last=0,foldAmount=-1;

  function pose(t,amount){
    wang.userData.poseAtDesk(t,amount);
    if(amount===foldAmount)return;
    foldAmount=amount;
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=(pos.getX(i)/.33+.5),v=(pos.getY(i)/.29+.5);
      const fold=(1-amount)*.077*Math.pow(Math.max(0,u+v-1),2);
      pos.setZ(i,.004+fold+.006*Math.sin(u*7)*Math.sin(amount*Math.PI));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  }
  function draw(t,amount){
    pose(t,amount);
    const camera=api.camera,p=camera.position.clone(),q=camera.quaternion.clone();
    camera.position.set(.31,wang.position.y+1.68,-24.92);
    camera.lookAt(-.61,wang.position.y+1.09,-26.16);
    camera.updateMatrixWorld();
    try{
      api.capture(true,source=>{
        const ratio=canvas.width/canvas.height,w=Math.min(source.width,source.height*ratio),h=w/ratio;
        context.drawImage(source,(source.width-w)/2,(source.height-h)/2,w,h,0,0,canvas.width,canvas.height);
      },false);
    }finally{camera.position.copy(p);camera.quaternion.copy(q);camera.updateMatrixWorld();}
  }
  function show(parent,mode,still=false){
    stop();parent.prepend(canvas);
    canvas.setAttribute('aria-label',mode==='held'?'希孟一手压住折绢，笔尖停在纸上方':
      mode==='release'?'希孟抬手，绢角舒展，画师退开':'希孟松开绢角，把画案让出');
    if(mode==='free'){draw(0,1);return;}
    draw(0,0);
    if(still)return;
    let elapsed=0,previous=performance.now();
    function update(now){
      if(!canvas.isConnected)return;
      if(document.hidden){previous=now;frame=requestAnimationFrame(update);return;}
      if(now-last>=45){
        elapsed+=Math.min(.12,(now-previous)/1000);previous=now;last=now;
        const amount=mode==='held'?0:T.MathUtils.clamp((elapsed-.18)/1.3,0,1);
        draw(elapsed,amount);
        if(amount===1)return;
      }
      frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
  }
  function stop(){cancelAnimationFrame(frame);frame=0;}
  return {show,stop,pose};
}
