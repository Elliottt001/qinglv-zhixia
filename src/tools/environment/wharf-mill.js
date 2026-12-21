import {sheet,mix,tone as c} from './wharf-forms.js';

export function millWheel(g){
  const a=sheet(),polar=(r,t,z)=>[r*Math.cos(t),r*Math.sin(t),z];
  const n=12,step=2*Math.PI/n;
  for(const side of [-1,1]){
    const z=side*.32;
    for(let i=0;i<n;i++){
      const t=i*step,t2=t+step;
      const rim=(r,d)=>[polar(r,t,z+d),polar(r,t2,z+d)];
      const [p,q]=rim(1.28,.052),[r,s]=rim(1.15,.052);
      for(const d of [-.052,.052])a.face([...rim(1.28,d),...rim(1.15,d).reverse()],i%3?c.beam:'#916c4c');
      a.face([p,q,...rim(1.28,-.052).reverse()],c.dark);
      a.face([r,s,...rim(1.15,-.052).reverse()],c.dark);
      if(i%2===0){
        a.face([polar(.17,t-.34,z),polar(1.2,t-.043,z),polar(1.2,t+.047,z),polar(.17,t+.34,z)],c.end);
        a.rod(polar(1.21,t,z-.068),polar(1.21,t,z+.068),.042,c.dark);
      }
    }
  }
  for(let i=0;i<n;i++){
    const t=i*step;
    for(const [r,s,d,e,color] of [[1.16,1.44,-.14,.01,c.end],[1.44,1.46,.01,.16,'#946c49']]){
      a.face([polar(r,t+d,-.38),polar(s,t+e,-.38),polar(s,t+e,.38),polar(r,t+d,.38)],color);
    }
  }
  a.rod([0,0,-.42],[0,0,.44],.235,c.beam,.235,10);
  a.rod([0,0,.44],[0,0,.50],.127,c.end,.12,8);
  a.finish('mill-wheel-felloes-and-scoops',g);
}

export function millYard(mx,mz,ground){
  const a=sheet();
  // Only the outboard faces of the mill and landing: no new walk surface.
  for(const [x,z,n,ang] of [[mx-2.45,mz+.3,5,.25],[-8.54,-12.9,4,.05],[-5.07,-10,3,1.45]]){
    for(let j=0;j<n;j++){
      const px=x+Math.sin(ang)*j*.77,pz=z+Math.cos(ang)*j*.77;
      const bed=Math.max(-.45,ground(px,pz));
      a.block(px,bed+.11,pz,.44+.08*Math.cos(j),.38,.84,j%3?c.stone:'#858977');
      if(j<n-1)a.block(px,bed+.34,pz+.19,.40,.18,.69,'#b1aa90');
    }
  }
  a.block(mx,4.37,mz+1.44,3.65,.24,.18,c.beam);
  a.block(mx-1.67,3.17,mz,.13,2.38,2.85,c.wall);
  // Half-height grain bay, open towards the wheel; two sliding lattice lights.
  for(const x of [mx-1.36,mx-.49]){
    a.block(x,3.45,mz-1.40,.89,1.05,.065,c.dark);
    a.block(x,3.45,mz-1.35,.75,.89,.05,'#acaa92');
    a.block(x,3.42,mz-1.30,.78,.06,.055,c.beam);
    for(const dx of [-.15,.16])a.block(x+dx,3.45,mz-1.30,.045,.90,.055,c.beam);
  }
  a.rod([mx-1.45,1.7,mz+1.56],[mx-.77,2.61,mz+1.56],.079,c.end);
  a.block(mx-.65,5.57,mz-.25,.35,.73,.42,'#aaa08b');
  a.block(mx-.65,5.96,mz-.25,.43,.10,.49,c.lip);
  a.block(-9.45,1.55,-7.30,.45,.34,.20,c.beam);
  for(const s of [-1,1])a.rod([-9.45+s*.53,-.4,-7.30],[-9.45+s*.08,1.55,-7.30],.10,c.beam);
  a.finish('mill-tailrace-grain-bay');
}

export function inkTrade(x,y,z){
  const a=sheet();
  a.block(x+.87,y+1.52,z,.10,1.94,1.84,c.wall);
  a.block(x,y+.94,z+.99,1.98,.47,.085,c.beam);
  for(const dz of [-.82,.82])a.block(x,y+2.27,z+dz,2.25,.13,.17,c.beam);
  // Three ink cakes, a lidded hamper and a tied length of bamboo stock.
  for(const [dx,dz,spin] of [[-.48,.04,0],[-.41,.36,1],[-.04,.33,2]]){
    a.block(x+dx,y+.69,z+dz,.29,.15,.17,'#504c43');
    a.block(x+dx+.035*spin,y+.768,z+dz,.072,.012,.16,c.hemp);
  }
  const bx=x+.28,bz=z+.52;
  a.rod([bx,y+.61,bz],[bx,y+1.04,bz],.29,'#9f8057',.33,12);
  a.rod([bx,y+1.04,bz],[bx,y+1.11,bz],.35,c.hemp,.25,12);
  for(const dz of [-.12,0,.12])a.rod([x-.72,y+.72,z-.46+dz],[x+.72,y+.72,z-.46+dz],.064,'#b09668');
  for(const dx of [-.43,.46])a.path([[x+dx,y+.64,z-.63],[x+dx,y+.79,z-.59],[x+dx,y+.79,z-.34],[x+dx,y+.65,z-.29]],.025,c.dark);
  const arm=[x-1.15,y+2.32,z-.37];a.rod([x-.77,y+2.32,z-.37],arm,.044,c.beam);
  a.rod(arm,[arm[0],y+2.12,arm[2]],.021,c.hemp);
  return a.finish('ink-stall-stock-and-ties');
}

export function pavilionFrame(y){
  const a=sheet();
  for(const x of [-1.55,1.55])for(const z of [-1.65,1.65]){
    a.block(x,y-1.46,z,.26,2.86,.26,c.beam);
    a.block(x,y-2.79,z,.36,.23,.36,c.stone);
    // A bearing block, crossed bracket arms and exposed tenon ends.
    a.block(x,y-.49,z,.37,.19,.37,c.dark);
    a.block(x,y-.34,z,.74,.17,.24,c.end);
    a.block(x,y-.23,z,.30,.18,.79,c.beam);
    for(const s of [-1,1]){
      a.rod([x,y-.76,z],[x+s*.35,y-.31,z],.084,c.beam,.095,4);
      a.block(x+s*.31,y-.24,z,.15,.12,.24,c.dark);
    }
  }
  for(const x of [-1.55,1.55])a.block(x,y-.12,0,.21,.21,4.03,c.beam);
  for(const z of [-1.65,1.65])a.block(0,y-.07,z,3.94,.22,.27,c.beam);
  // Raised central lantern above the crossed ridge, not another full roof
  // laid through the first. Shuttered sides catch light above the eaves.
  a.block(0,y+1.01,0,1.71,.98,1.65,c.beam);
  for(const side of [-1,1]){
    a.block(0,y+1.32,side*.836,1.46,.27,.05,'#a69474');
    a.block(side*.867,y+1.32,0,.05,.27,1.39,'#9b896c');
    for(const k of [-.52,0,.52]){
      a.block(k,y+1.32,side*.87,.066,.31,.055,c.dark);
      a.block(side*.90,y+1.32,k,.05,.31,.07,c.dark);
    }
  }
  a.finish('cross-pavilion-bracket-frame');
}

export function bridgeBents(deck){
  const a=sheet();
  for(const z of [-9.2,-4.35,0,4.35,9.2]){
    const h=deck(0,z);
    a.block(0,h-.42,z,3.94,.26,.35,c.beam);
    for(const s of [-1,1]){
      const x=s*1.51,foot=[x,.08,z];
      a.block(x,.12,z,.66,.58,.83,c.stone);
      a.block(x,(h-.59)/2+.13,z,.29,h-.59,.31,c.dark);
      for(const sign of [-1,1]){
        const tip=[x,deck(x,z+sign*1.7)-.28,z+sign*1.7];
        a.rod([x,h-1.57,z],tip,.134,c.beam,.114,4);
      }
      a.rod(mix(foot,[x,h-.33,z],.31),[-x,h-.55,z],.083,c.end,.083,4);
      a.block(s*1.99,h-.41,z,.13,.16,.20,c.end);
    }
  }
  a.finish('long-bridge-pile-bents');
}
