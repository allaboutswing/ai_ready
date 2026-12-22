export const CHART_COLORS=["#245AA5","#6B9BD2","#D9A041","#A5B1C2","#197F76","#8D79BE","#597694","#CF8157","#7A9AAB"];
export const GRADE_COLORS=["#249574","#3F75BE","#D9A041","#A4AFBE"];
export const STATUS_COLORS=["#249574","#3F75BE","#D9A041","#A4AFBE"];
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
