export const banks=[[16,20,6.8,4.9],[16,6.3,5.1,3.9],[-32,-1,5.7,3.45]];
export const berths=[[6.35,5.05,1.04,-.23,'covered'],[6.05,7.63,1.17,.20,'reed'],[5.1,9.72,.82,-.37,'lighter'],
  [25.5,2.38,.90,.34,'lighter'],[25.7,4.86,1.10,.01,'covered'],[19.6,-6.8,1,.31,'reed'],[23.4,-8.4,.83,-.22,'covered']];
export function fleetX(i,sealed,t){
  const x=berths[i][0];
  return x+(sealed?Math.sign(x-16)*(1-Math.cos(t*.05))*(.45+i*.3):0);
}
