// Scene order follows the scan from right to left. Play begins in its third slot.
export const places=[
  {id:'SEC-01',name:'烟村水榭',note:'封丝未断，门上却写着人已归。',sites:[
    ['smoke','隔岸寻烟根',4.28,17.4,'painting-detail.webp'],['rope','依桩分渡绳',-7.30,-4.24,'pavilion.webp']]},
  {id:'SEC-02',name:'叠瀑山庄',note:'水落潭心，布动崖头。',sites:[
    ['falls','循白痕，上下看',4.28,-22.15,'spring.webp']]},
  {id:'SEC-03',name:'虹桥水磨',note:'担落埠头，碗底不闻沙。',sites:[
    ['porter','下桥辨足迹',0,3,'bridge.webp'],['mill','临窗辨米痕',-7,-12.4,'mill.webp']]},
  {id:'SEC-04',name:'泊舟清湾',note:'船痕浅，朱记深。',sites:[
    ['grain','沿舷验水痕',9.82,6.75,'fleet.webp']]},
  {id:'SEC-05',name:'主峰古刹',note:'字有先后，印有同缺。',sites:[
    ['stone','借斜光辨石刻',-3.13,-.05,'temple.webp'],['bell','看旗影，辨钟声',.72,-16.45,'peak.webp']]},
  {id:'SEC-06',name:'渔罾孤屿',note:'网眼合，旧名存。',sites:[
    ['net','临水认网结',-2.36,2.96,'lift-net.webp']]}
];
export const journey=[places[2],places[1],places[0],...places.slice(3)];
