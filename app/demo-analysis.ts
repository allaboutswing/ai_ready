import {DOCUMENTS,TASKS} from "./demo-data";
export type DemoDraft = {
  manual:{title:string;purpose:string;scope:string;procedure:string[];criticalValues:string[];conditions:string[];exceptions:string[];terms:string[]};
  evidence:{item:string;source:string;quote:string}[];
  conflicts:{topic:string;values:string[];sources:string[];reason:string}[];
  reviewItems:{item:string;reason:string;priority:string}[];
};
export function makeDemoDraft(input:string,title:string):DemoDraft{
  // Deterministic sample extractor. Quotes are taken only from the input, not model-generated.
  const blocks=input.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean);
  const evidence=blocks.map((block,i)=>{
    const lines=block.split("\n");const first=lines[0];const isLabel=/^\[[^\]]+\]$/.test(first.trim());
    return {item:"입력 원문 "+(i+1),source:isLabel?first:`가상 입력 문단 ${i+1}`,quote:isLabel?lines.slice(1).join("\n"):block};
  }).filter(e=>e.quote.trim());
  const sentences=evidence.flatMap(e=>e.quote.split(/(?<=[.!?])\s+|\n/).map(s=>s.trim()).filter(Boolean));
  const criticalValues=Array.from(new Set(sentences.flatMap(s=>s.match(/\d+\s*영업일(?:\s*이내)?|\d+\s*일(?:\s*이내)?|\d+(?:\.\d+)?\s*%|(?:팀장|부서장|본부장)\s*승인/g)||[])));
  const deadlines=Array.from(new Set(criticalValues.filter(v=>/일/.test(v)).map(v=>v.replace(/\s*이내/,"").replace(/\s+/g,""))));
  const approval=Array.from(new Set(criticalValues.filter(v=>/승인/.test(v))));
  const conflicts:DemoDraft["conflicts"]=[];
  if(deadlines.length>1)conflicts.push({topic:"처리기한 후보",values:deadlines,sources:evidence.filter(e=>deadlines.some(v=>e.quote.replace(/\s+/g,"").includes(v))).map(e=>e.source),reason:"가상 입력에 서로 다른 일수 표현이 있습니다. 동일 업무 기준인지 현업 확인 필요."});
  if(approval.length>1)conflicts.push({topic:"승인권자 후보",values:approval,sources:evidence.filter(e=>approval.some(v=>e.quote.includes(v))).map(e=>e.source),reason:"서로 다른 승인권자 표현이 있습니다. 적용 조건을 확인해야 합니다."});
  return {manual:{title:"[가상 초안] "+title,purpose:"입력된 가상 원문에서 업무 기준 및 처리 표현을 추출하여 확인용 초안을 작성",scope:"입력 문단 범위 내 · 실제 업무 적용 금지",procedure:sentences.filter(s=>!s.startsWith("[")).slice(0,8).length?sentences.slice(0,8):["현업 확인 필요: 처리 절차 미확인"],criticalValues:criticalValues.length?criticalValues:["현업 확인 필요: 핵심값 미확인"],conditions:sentences.filter(s=>/경우|조건|요건/.test(s)),exceptions:sentences.filter(s=>/예외/.test(s)),terms:[]},evidence,conflicts,reviewItems:[...conflicts.map(c=>({item:c.topic,reason:c.reason,priority:"HIGH"})),{item:"원문 최신성·업무 적용 범위",reason:"가상 규칙 추출 결과로 자동 확정할 수 없습니다. 시행일·승인 이력·문맥 검토 필요.",priority:"MEDIUM"}]};
}
export function demoSource(taskId:string){
  const task=TASKS.find(t=>t.id===taskId)||TASKS[0];
  const docs=DOCUMENTS.filter(d=>d.taskId===task.id).slice(0,2);
  return {task,docs,input:docs.map(d=>`[${d.id} · ${d.title.replace(/^\[가상\]\s*/,"")}]\n${d.excerpt}`).join("\n\n")};
}
