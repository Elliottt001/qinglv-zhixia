// SEC-03 keeps its painting slot even though it opens the new itinerary.
export const bridgeRepairs=s=>Number(s.porter==='repaired')+Number(s.mill==='repaired');
export const bridgeClear=s=>bridgeRepairs(s)===2;
export function remember(book,key,stage){
  if(book.s[key]!==stage){book.s[key]=stage;book.save();}
}
export const millStages=['unseen','mouth','compared','rim','side','tuning','wrong','caught','powder','wrongPowder','finishing','repaired'];
