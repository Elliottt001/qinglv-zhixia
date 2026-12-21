import {T} from '../first-scroll/palette.js';
import {splitTrunk} from '../first-scroll/botany.js';
import {field,guard} from './contact.mjs';

// Opt in rigid assemblies, not every mesh: foliage, people, cloth, lifted
// gates, repair boards and moving ships must never become stale static walls.
const rigid=new Set([
  'smoke-house','upper-village-house','landing-bank-and-bents','lashed-lamp-arm',
  'tea-court-gallery','dock-house','hall','study','ferry-timber','trestles','spring-ledges-and-basins',
  'cross-pavilion-bracket-frame','mill-tailrace-grain-bay','ink-stall-stock-and-ties',
  'bank-store-framing','willow-bridge-voussoirs-and-parapet','quay-crib-paths-and-drying-frame','willow-trunk',
  'Cliff plinth and temple cloister','Stone sill at waterfall outlook','Summit belfry',
  'Inn gate tower','Riverside inn trestle','Waterside postal lodge','Main hall above west cliff',
  'Torrent bridge arch ring and coping','Pine bridge: keyed stringers','Lift-net shore trestle','Mortised painting table',
]);
function selected(o){
  for(let p=o;p;p=p.parent)if(rigid.has(p.name)||/^(Island |Ferry stair: |Bank footing: )/.test(p.name))return true;
  return false;
}
export function protectWalk(world,advance){
  const grid=field(),matrix=new T.Matrix4(),instance=new T.Matrix4(),v=new T.Vector3();
  world.updateMatrixWorld(true);
  world.traverse(o=>{
    if(!o.isMesh||!(selected(o)||o.geometry===splitTrunk))return;
    const pos=o.geometry.attributes.position,idx=o.geometry.index;
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
      matrix.copy(o.matrixWorld);
      if(o.isInstancedMesh){
        o.getMatrixAt(k,instance);matrix.multiply(instance);
        // Ignore twig-sized branches. The renderer instances the tapered trunk
        // with local X/Z equal to its base radius.
        if(v.setFromMatrixColumn(matrix,0).length()<.094)continue;
      }
      const pts=Array.from({length:pos.count},(_,i)=>v.fromBufferAttribute(pos,i).applyMatrix4(matrix).toArray());
      for(let i=0;i<(idx?.count??pos.count);i+=3){
        const a=pts[idx?idx.getX(i):i],b=pts[idx?idx.getX(i+1):i+1],c=pts[idx?idx.getX(i+2):i+2];
        grid.add(a,b,c);
      }
    }
  });
  return guard(advance,grid);
}
