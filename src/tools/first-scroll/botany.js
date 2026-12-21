import {T,texture} from './palette.js';
// Each card is a single sunlit twig, not an opaque tree silhouette. The volume
// and its cast shadow come from the differently oriented branch clusters.
function brush(seed){
  return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296;};
}
export function sprays(pine){
  const r=brush(pine?5160:1113),map=texture(256,208,(g,w,h)=>{
    function shoot(x,y,theta,len,order){
      const a=theta+r(-.15,.15),ex=x+Math.sin(a)*len,ey=y-Math.cos(a)*len;
      g.lineCap='round';g.lineWidth=.55+order*.64;g.strokeStyle=order>1?'#a29472':'#b7b596';
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.sin(a+.19)*len*.58,y-Math.cos(a+.19)*len*.58,ex,ey);g.stroke();
      if(order){
        shoot(ex,ey,a+r(-.42,.42),len*r(.59,.77),order-1);
        shoot(x+(ex-x)*.66,y+(ey-y)*.66,a+(r()<.5?1:-1)*r(.65,1.15),len*.64,order-1);return;
      }
      if(pine){for(let i=0;i<24;i++){
        const ang=r(-1.44,1.44)+a*.24,l=r(7,17);g.strokeStyle=i%3?'#cfdbad':'#f2ebbe';g.lineWidth=r(.8,1.8);
        g.beginPath();g.moveTo(ex,ey);g.lineTo(ex+Math.sin(ang)*l,ey-Math.cos(ang)*l);g.stroke();
      }}else for(let i=0;i<12;i++){
        let x0=ex+r(-9,9),y0=ey+r(-7,5),rad=r(3.0,6.3);g.fillStyle=['#849b72','#a6b689','#ced29e','#e4e3ab'][i%4];
        g.save();g.translate(x0,y0);g.rotate(r(-1.2,1.2));g.beginPath();g.moveTo(-rad,0);
        g.quadraticCurveTo(rad*.16,-rad*.85,rad,0);g.quadraticCurveTo(rad*.17,rad*.47,-rad,0);g.fill();g.restore();
      }
    }
    for(let i=0;i<(pine?9:7);i++)shoot(w*.5+r(-4,4),h*.91,(-1+i/(pine?8:6)*2)*1.12,r(43,57),3);
  });
  return new T.MeshLambertMaterial({map,alphaTest:.29,side:T.DoubleSide,emissive:'#283a30',emissiveIntensity:.28});
}
export const splitTrunk=new T.CylinderGeometry(.73,1,1,10);
// The original upper bole remains available to protectWalk, not to the renderer.
export const trunkContact=new T.MeshBasicMaterial({visible:false});
trunkContact.userData.noCast=true;
export const barkMat=new T.MeshLambertMaterial({map:texture(96,192,(g,w,h)=>{
  const r=brush(39);g.fillStyle='#ebd9be';g.fillRect(0,0,w,h);g.lineCap='round';
  for(let i=0;i<170;i++){let x=r(0,w),y=r(-20,h);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-2,y+6,x+4,y+17,x+r(-3,4),y+r(19,50));
    g.strokeStyle=i%4?'#7b736370':'#fff4d966';g.lineWidth=r(.4,2.6);g.stroke();}
})});
