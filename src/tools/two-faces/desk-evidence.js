import {sealOutline,sealMarks} from './late-ink.js';

export function deskEvidence(key,title,detail){
  const packet=document.createElement('figure');
  packet.className='tf-evidence-sheet';
  const art=document.createElement('canvas');
  art.width=580;art.height=208;
  art.setAttribute('role','img');art.setAttribute('aria-label',title+'。'+detail);
  const g=art.getContext('2d');
  g.fillStyle='#edddb0';g.fillRect(0,0,580,208);
  g.strokeStyle='#a38960';g.strokeRect(12,12,556,184);
  g.textBaseline='middle';g.textAlign='center';
  const line=(pts,color,width)=>{
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  const text=(words,x,y,size=30,color='#4d493d')=>{
    g.font=size+'px "Songti SC", SimSun, serif';g.fillStyle=color;g.fillText(words,x,y);
  };
  const stamp=(x,y,k)=>{
    const pt=(a,b)=>[x+k*a,y-k*b];
    line(sealOutline.map(p=>pt(...p)),'#9c5542',k*.023);
    for(const [a,b,dx,dy] of sealMarks)line([pt(a,b),pt(a+dx,b+dy)],'#9c5542',k*.014);
  };
  const note=words=>text(words,290,172,21,'#6d5943');
  if(key==='waterline'){
    g.fillStyle='#907150';g.fillRect(57,51,467,94);
    line([[66,80],[201,81],[319,78],[513,80]],'#eddfbe',6);
    line([[66,121],[279,118],[513,121]],'#92b5a5',6);
    line([[194,52],[189,145]],'#483e30',4);
    for(let x=365;x<432;x+=24)line([[x,53],[x-9,72]],'#513f30',5);
    note('清湾实迹　·　卸粮后水退至青痕');
  }else if(key==='household'){
    g.fillStyle='#987453';g.fillRect(52,44,285,92);
    line([[93,98],[184,123],[284,91]],'#ded0a9',7);
    text('已归户',437,87,45);
    note('原封丝未断　·　后贴覆纸');
  }else if(key==='rubbing'){
    g.fillStyle='#989a8c';g.fillRect(68,45,276,90);
    text('岁饥',180,90,51,'#434b43');
    g.fillStyle='#d0b78d';g.fillRect(248,58,264,63);
    text('丰岁安民',382,89,35);
    note('下层记灾　·　覆拓颂词');
  }else{
    const wording={
      receipt:['赈米交足','地方签收记载'],
      custody:['收画一轴，付狱吏守之。','囚画封签前半'],
      edictSeal:['奉御旨，缄封。毋得擅展。','囚画封签后半'],
      decree:['奉诏改录　荒年作丰年','网结下诏封背面']
    };
    const [words,label]=wording[key];
    text(words,247,90,key==='edictSeal'?27:31);
    stamp(481,93,137);
    note(label);
  }
  packet.append(art);
  return packet;
}
