import {plantCrown,treeBark} from './ink-trees.js';
import {T,pigments} from '../first-scroll/palette.js';
import {sheet,mix,tone as c} from './wharf-forms.js';

export function willowCrown(x,z,s,seed){
  const pt=(dx,h,dz)=>[x+s*dx,1.06+s*h,z+s*dz];
  const lean=Math.cos(seed)*.46,root=pt(0,-.06,0),joint=pt(lean-.20,1.30,.1),fork=pt(lean+.19,2.38,-.12);
  const trunk=sheet();
  trunk.rod(root,joint,.19*s,treeBark.willow[0],.137*s);trunk.rod(joint,fork,.15*s,treeBark.willow[1],.112*s);
  trunk.finish('willow-trunk');
  plantCrown('willow',...fork,s,s,Math.atan2(-(z-(x<0?-1:z>12?20:6.3)),x-(x<0?-32:16)));
}

export function archStones(arch){
  const a=sheet(),stone=['#adae9e','#a0a596','#bab9a7','#969e93'];
  for(const x of [14.63,17.37]){
    const side=Math.sign(x-16),point=(t,o,dx)=>[x+side*dx,-.34+(1.82+o)*Math.sin(t),12+(3.05+o)*Math.cos(t)];
    for(let i=0;i<21;i++){
      const lo=i*Math.PI/21+.005,hi=(i+1)*Math.PI/21-.005,h=i===10?.31:.245;
      a.face([point(lo,0,.02),point(hi,0,.02),point(hi,h,.02),point(lo,h,.02)],stone[(i*7)%4]);
      a.face([point(lo,0,.02),point(hi,0,.02),point(hi,0,-.15),point(lo,0,-.15)],'#7f8982');
    }
    const zs=[8,9.32,10.64,12,13.36,14.68,16],cx=x-side*.12;
    for(let j=0;j<zs.length;j++){
      const z=zs[j],y=arch(z);
      a.block(cx,y+.28,z,.22,.61,.23,stone[j%4]);a.block(cx,y+.62,z,.26,.09,.27,'#c3c0a9');
      if(j===zs.length-1)break;
      for(let i=0;i<4;i++){
        const l=z+(zs[j+1]-z)*i/4,r=z+(zs[j+1]-z)*(i+1)/4;
        a.face([[cx,arch(l)+.10,l],[cx,arch(r)+.10,r],[cx,arch(r)+.35,r],[cx,arch(l)+.35,l]],stone[(j+1)%4]);
        a.rod([cx,arch(l)+.41,l],[cx,arch(r)+.41,r],.082,'#b9b6a1',.082,6);
      }
    }
  }
  a.finish('willow-bridge-voussoirs-and-parapet');
}

export function bankWorks(){
  const a=sheet(),dust=sheet();
  // The tide cuts below the existing land datum; both bridge approaches
  // keep the same unobstructed axis. Path edges meander, not the walk mesh.
  for(const points of [
    [[16.50,22.9,.82],[16.24,21.1,.71],[15.72,19.4,.86],[15.89,17.7,.92],[16,16,1.05]],
    [[16,8,1.04],[16.25,7.25,.88],[15.75,6.44,.86],[15.39,5.49,.72],[15.55,4.13,.68]],
    [[-28.58,-.94,.67],[-30,-.77,.75],[-31.4,-1.34,.66],[-33.22,-.99,.71],[-34.45,-.71,.52]]
  ]){
    for(let j=1;j<points.length;j++){
      const [x,z,w]=points[j-1],[u,v,r]=points[j];
      // Continuous sections share the same lateral axis on each island.
      const alongZ=Math.abs(points[0][0]-points.at(-1)[0])<2;
      const end=(x,z,w,k)=>alongZ?[x+k*w,1.095,z]:[x,1.095,z+k*w];
      const edges=[-1,-.81,-.48,.51,.86,1];
      for(let i=1;i<edges.length;i++){
        const lo=edges[i-1],hi=edges[i],color=['#adae88','#b6b291','#c5b895','#bab692','#aeae87'][i-1];
        dust.face([end(x,z,w,lo),end(x,z,w,hi),end(u,v,r,hi),end(u,v,r,lo)],color);
      }
    }
  }
  const track=dust.finish('trodden-bank-tracks');track.material=pigments();track.material.side=T.DoubleSide;track.castShadow=false;
  // Brushwood crib below the cargo quay; rope-bound piles at the waterline.
  for(const [x,z,k] of [[11.08,6.16,1],[11.40,7.64,1],[12.48,8.89,1],[-28.46,1.08,.78]]){
    a.rod([x,-.28,z],[x,1.27*k,z],.105,c.beam,.088);
    for(const y of [.78,.85])a.rod([x,y*k,z],[x,(y+.05)*k,z],.111,c.hemp);
  }
  for(const [u,v] of [[[11.08,6.16],[11.40,7.64]],[[11.40,7.64],[12.48,8.89]]]){
    for(const h of [.29,.51,.72])a.rod([u[0],h,u[1]],[v[0],h,v[1]],.114,'#82775a',.096);
  }
  // Stone toes under the landing, kept underneath the original deck.
  for(const x of [15.06,17.11])a.block(x,.45,2.67,.34,1.0,.47,c.stone);
  for(const x of [15.05,17.04])a.block(x,.86,3.54,.19,.19,2.13,c.beam);
  // A low drying frame on the cape, clear of the return path.
  for(const x of [-33.9,-31.95])a.rod([x,1.06,1.29],[x,2.05,1.29],.074,c.beam);
  a.rod([-34.06,1.95,1.29],[-31.79,1.95,1.29],.064,c.end);
  a.finish('quay-crib-paths-and-drying-frame');
  const net=sheet();
  for(let j=0;j<7;j++){
    const x=-33.77+j*.16,h=.16*Math.sin(j/6*Math.PI);
    net.path([[x,1.93,1.29],[x+.23,1.66-h,1.34],[x+.46,1.41-h,1.38]],.014,'#8c846c',4);
    net.path([[x+.46,1.93,1.29],[x+.23,1.66-h,1.34],[x,1.41-h,1.38]],.014,'#978d72',4);
  }
  net.finish('drying-net');
}
