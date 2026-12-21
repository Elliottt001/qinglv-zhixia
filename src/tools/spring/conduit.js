// Directions N,E,S,W. A neighbouring trough only carries water if both ends meet.
export const nodes=[
  {xy:[0,1],ends:[3,1],name:'进水直槽'},{xy:[1,1],ends:[3,0,1],name:'三通分水'},
  {xy:[1,0],ends:[2,1],name:'上折槽'},{xy:[2,0],ends:[3,1],name:'茶池直槽'},
  {xy:[2,1],ends:[3,2],name:'下折槽'},{xy:[2,2],ends:[0,1],name:'出涧弯槽'}
];
export const startTurns=[1,2,1,1,2,1],dirs=[[0,-1],[1,0],[0,1],[-1,0]];
export function trace(turns,pressure){
  const ends=nodes.map((n,i)=>n.ends.map(d=>(d+turns[i])%4)),wet=new Set(),queue=ends[0].includes(3)?[0]:[];
  while(queue.length){const i=queue.shift();if(wet.has(i))continue;wet.add(i);
    const [x,y]=nodes[i].xy;
    for(const d of ends[i]){const [dx,dy]=dirs[d],k=nodes.findIndex(n=>n.xy[0]===x+dx&&n.xy[1]===y+dy);
      if(k>=0&&ends[k].includes((d+2)%4)&&!wet.has(k))queue.push(k);}
  }
  const tea=wet.has(3)&&ends[3].includes(1),brook=wet.has(5)&&ends[5].includes(1);
  return {ends,wet,tea,brook,balanced:pressure===1,ready:tea&&brook&&pressure===1};
}
export function hint(turns,pressure){
  const i=nodes.findIndex((n,j)=>!n.ends.every(d=>n.ends.includes((d+turns[j])%4)));
  return i<0?(pressure===1?'双池已通，静候水面注满。':'两路都通了，将分水闸调到「均分」。'):'留意第 '+(i+1)+' 节「'+nodes[i].name+'」的接口。';
}
