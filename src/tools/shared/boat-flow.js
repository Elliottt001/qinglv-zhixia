import {helpAvailable} from './challenge.js';

export function boatHelp(card,launch,back,seal){
  return ()=>card('丹 青 相 助','这段水路，换一种走法',
    '润笔宽容：五点舟稳，借力范围放宽，擦碰减速缩短。\n笔灵代画：随青小墨看四息渡湾，抵达后同样获得'+seal+'。',
    [['润笔宽容 · 启航',()=>launch('gentle')],['笔灵代画 · 观渡',()=>launch('paint')],['暂不用',back]],{leave:back});
}
export function retryVoyage(flow,style,launch,streak,help){
  flow.retry(()=>{launch(style);if(helpAvailable(false,streak))help();});
}
