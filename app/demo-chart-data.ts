export const CHART_COLORS=["#103B68","#195894","#2676B6","#4A93CE","#70ABDE","#96C3EA","#B6D6F1","#D0E4F7","#E5EFFA"];
export const GRADE_COLORS=["#164C83","#397EBD","#83B6E6","#D2E4F6"];
export const STATUS_COLORS=["#164C83","#397EBD","#83B6E6","#D2E4F6"];
export const clampPercent=(v:number)=>Number.isFinite(v)?Math.min(100,Math.max(0,v)):0;
export const share=(value:number,total:number)=>total>0?100*value/total:0;
export type ChartItem={label:string;value:number;color?:string;detail?:string};
export function donutSegments(items:ChartItem[]){
 const total=items.reduce((sum,item)=>sum+Math.max(0,item.value),0);
 let from=0;
 return items.map((item,i)=>{const start=from;from+=share(Math.max(0,item.value),total);return {...item,color:item.color??CHART_COLORS[i%CHART_COLORS.length],start,end:from};});
}
export function partitionTiles(items:ChartItem[]){
 const sorted=[...items].filter(x=>x.value>0).sort((a,b)=>b.value-a.value);
 if(!sorted.length)return [];
 const total=sorted.reduce((n,r)=>n+r.value,0);
 let split=1,sum=sorted[0].value;
 while(split<sorted.length-1&&sum+sorted[split].value<=total*.55){sum+=sorted[split].value;split++;}
 return [sorted.slice(0,split),sorted.slice(split)].filter(row=>row.length).map(row=>({items:row,value:row.reduce((n,d)=>n+d.value,0)}));
}

// Keep labels legible on both light and dark blue fills.
export function chartTextColor(hex:string){
 const rgb=hex.replace(/^#/,"").match(/.{2}/g)?.map(v=>parseInt(v,16)/255);
 if(!rgb||rgb.length!==3||rgb.some(v=>!Number.isFinite(v)))return "#081D33";
 const [r,g,b]=rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 const lum=.2126*r+.7152*g+.0722*b;
 const whiteContrast=1.05/(lum+.05),darkContrast=(lum+.05)/(.05+.011);
 return whiteContrast>=darkContrast?"#FFFFFF":"#081D33";
}


// Allocate 100 visual cells with the largest-remainder method; keep exact counts in the legend.
export function waffleSegments(items:ChartItem[]){
 const total=items.reduce((sum,item)=>sum+Math.max(0,item.value),0);
 const segments=items.map((item,i)=>{const quota=share(Math.max(0,item.value),total);return {...item,color:item.color??CHART_COLORS[i%CHART_COLORS.length],cells:Math.floor(quota),remainder:quota-Math.floor(quota)};});
 if(total>0){
  const remaining=100-segments.reduce((sum,item)=>sum+item.cells,0);
  const ranked=[...segments].sort((a,b)=>b.remainder-a.remainder);
  ranked.slice(0,remaining).forEach(item=>item.cells++);
 }
 return segments;
}
