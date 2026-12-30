export const QUALITY_CRITERIA = [
 ["필수 정보 반영률",95,"반영된 필수 항목 / 전체 필수 항목"],
 ["원문 일치율",95,"일치한 항목 / 비교한 항목"],
 ["표준 양식 준수율",100,"준수한 항목 / 전체 양식 항목"],
 ["필수 메타데이터 충족률",100,"충족한 필드 / 필수 필드"],
 ["핵심 업무 기준 근거 기재율",100,"근거 기재 기준 / 전체 핵심 기준"],
 ["반복 생성 일관성",95,"일치한 반복 검증 항목 / 전체 반복 검증 항목"]
] as const;
export type Count={pass:number;total:number};
export const validCount=(c:Count)=>Number.isInteger(c.pass)&&Number.isInteger(c.total)&&c.total>0&&c.pass>=0&&c.pass<=c.total;
export const rate=(c:Count)=>validCount(c)?100*c.pass/c.total:null;
export function qualityGate(counts:Count[],errors:number,source:boolean,targets?:number[]){
 const rows=QUALITY_CRITERIA.map(([label,defaultTarget,formula],i)=>{const target=targets?.[i]??defaultTarget;const value=counts[i]?rate(counts[i]):null;return {label,target,formula,value,passed:Number.isFinite(target)&&target>=0&&target<=100&&value!==null&&value>=target};});
 return {rows,passed:rows.every(r=>r.passed)&&Number.isInteger(errors)&&errors===0&&source};
}
export type Stage={covered:boolean;ranked:string[];correct:Count;faithful:Count;complete:Count};
export type BenchCase={question:string;expected:string[];before:Stage;after:Stage};
const unique=(a:string[])=>[...new Set(a.filter(Boolean))];
export function evaluateBenchmark(cases:BenchCase[],k:number){
 if(!Number.isInteger(k)||k<1||k>50||!cases.length||cases.some(c=>!c.question.trim()||!unique(c.expected).length||[c.before,c.after].some(s=>![s.correct,s.faithful,s.complete].every(validCount))))return null;
 const calc=(stage:"before"|"after")=>{
  const n=cases.length;let coverage=0,hit=0,recall=0,mrr=0,c=0,f=0,a=0;
  for(const q of cases){const s=q[stage],expected=unique(q.expected),ranked=unique(s.ranked).slice(0,k);const found=ranked.filter(id=>expected.includes(id));const rank=ranked.findIndex(id=>expected.includes(id));coverage+=Number(s.covered);hit+=Number(found.length>0);recall+=found.length/expected.length;mrr+=rank<0?0:1/(rank+1);c+=rate(s.correct)!;f+=rate(s.faithful)!;a+=rate(s.complete)!;}
  return [coverage*100/n,hit*100/n,recall*100/n,mrr/n,c/n,f/n,a/n];
 };
 return {before:calc("before"),after:calc("after")};
}
export function classificationReview(matches:string[],confidence:number){return matches.length!==1||!Number.isFinite(confidence)||confidence<85||confidence>100;}
export function routeForLayout(layout:string,format:string){return /스캔|이미지|OCR/i.test(layout+" "+format)?"OCR·이미지":/표|복합|다단/.test(layout)?"레이아웃·표":/PDF/i.test(format)?"PDF 텍스트":/HTML|링크/i.test(format)?"HTML·링크":"문서 구조";}
