/** Work-based N:M knowledge packages. Extracted text is evidence, not validated policy. */
export const PACKAGE_PREFIX="MAN-PACKAGE-";
export const OUTPUT_TYPES=["종합 업무매뉴얼","세부 업무매뉴얼","판단 기준·규칙표","FAQ·상담 가이드","서식·체크리스트","AI 구조화 지식"] as const;
export type SourceDoc={id:string;title:string;version:string;date:string;security:string;excerpt:string;taskId:string};
export type PackageSource={id:string;title:string;version:string;date:string;security:string;location:string;role:string;text:string};
export type Knowledge={id:string;text:string;refs:{sourceId:string;location:string;version:string}[]};
export type Output={id:string;title:string;type:string;audience:string;owner:string;knowledgeIds:string[];version:number;body:string;history?:{version:number;body:string;status:string;reviewer:string;note:string}[];status:"미작성"|"검토 필요"|"검토 완료";reviewer:string;note:string};
export type ManualPackage={sources:PackageSource[];outputs:Output[];decisions:Record<string,string>;approved:string};
export const emptyPackage=():ManualPackage=>({sources:[],outputs:[],decisions:{},approved:""});
export const sourceFrom=(doc:SourceDoc):PackageSource=>({id:doc.id,title:doc.title,version:doc.version,date:doc.date,security:doc.security,location:"본문 발췌 (실제 위치 확인 필요)",role:"참조",text:doc.excerpt});
export const packageKey=(taskId:string)=>PACKAGE_PREFIX+taskId;
export const archiveOutput=(o:Output)=>o.body.trim()?[{version:o.version,body:o.body,status:o.status,reviewer:o.reviewer,note:o.note},...(o.history??[])].slice(0,8):o.history??[];
export const resetOutput=(o:Output):Output=>({...o,history:archiveOutput(o),status:"미작성",body:"",reviewer:"",note:""});
export function changeSources(p:ManualPackage,sources:PackageSource[]):ManualPackage{
 const keys=new Set(analyzePackage(sources).knowledge.map(k=>k.id));
 return {...p,sources,decisions:{},approved:"",outputs:p.outputs.map(o=>({...resetOutput(o),knowledgeIds:o.knowledgeIds.filter(id=>keys.has(id))}))};
}
const normalize=(s:string)=>s.trim().replace(/\s+/g," ");
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36);}
export function analyzePackage(sources:PackageSource[]){
 const groups=new Map<string,Knowledge>(),used=new Set<string>();let total=0;
 for(const s of sources){
  const lines=s.text.split(/\n+|(?<=[.!?。])\s+/).map(normalize).filter(Boolean);
  for(const line of lines){total++;let k=groups.get(line);if(!k){let id="K-"+hash(line),n=1;while(used.has(id))id="K-"+hash(line)+"-"+n++;used.add(id);k={id,text:line,refs:[]};groups.set(line,k);}
   if(!k.refs.some(r=>r.sourceId===s.id))k.refs.push({sourceId:s.id,location:s.location,version:s.version});
  }
 }
 const knowledge=[...groups.values()];
 const checks=[{id:"deadline",title:"기한 표현 차이",regex:/\d+\s*(?:영업일|일)(?:\s*이내)?/g},{id:"approval",title:"승인권자 표현 차이",regex:/(?:팀장|부서장|본부장)\s*승인/g}];
 const conflicts=checks.flatMap(c=>{const matches=knowledge.flatMap(k=>(k.text.match(c.regex)||[]).map(v=>({value:v.replace(/\s+/g,"").replace(/이내$/,""),id:k.id})));const values=[...new Set(matches.map(m=>m.value))];return values.length>1?[{id:c.id,title:c.title,values,knowledgeIds:[...new Set(matches.map(m=>m.id))]}]:[];});
 return {knowledge,duplicates:total-knowledge.length,conflicts};
}
export const securityRank=["공개","사내","기밀","대외비"];
export function packageSecurity(ids:string[],sources:PackageSource[]){
 const levels=ids.map(id=>securityRank.indexOf(sources.find(s=>s.id===id)?.security??""));
 return !levels.length||levels.some(n=>n<0)?"미확인":securityRank[Math.max(...levels)];
}
export function sourceStale(p:ManualPackage,docs:SourceDoc[]){
 return p.sources.filter(s=>{const d=docs.find(d=>d.id===s.id);return !d||d.version!==s.version||d.date!==s.date||d.security!==s.security;}).map(s=>s.id);
}
export function sourceIdsFor(o:Output,knowledge:Knowledge[]){
 return [...new Set(knowledge.filter(k=>o.knowledgeIds.includes(k.id)).flatMap(k=>k.refs.map(r=>r.sourceId)))];
}
export function newOutput(id:string,title:string,type:string):Output{
 return {id,title,type,audience:"직원용",owner:"",knowledgeIds:[],version:0,body:"",status:"미작성",reviewer:"",note:""};
}
export function draftOutput(o:Output,knowledge:Knowledge[]):Output{
 const rows=knowledge.filter(k=>o.knowledgeIds.includes(k.id));
 if(!rows.length)throw Error("지식 항목을 지정하세요.");
 const refs=(k:Knowledge)=>k.refs.map(r=>r.sourceId+" / "+r.version+" / "+r.location).join("; ");
 const body=o.type==="AI 구조화 지식"?JSON.stringify({title:o.title,knowledge:rows},null,2):
  [o.title,"["+o.type+" · 근거 기반 검토 초안]",...rows.map((k,i)=>String(i+1)+". "+k.text+"\n   근거: "+k.id+" · "+refs(k))].join("\n\n");
 return {...o,history:archiveOutput(o),version:o.version+1,body,status:"검토 필요",reviewer:"",note:""};
}
export function packageGate(p:ManualPackage,docs:SourceDoc[]){
 const a=analyzePackage(p.sources),assigned=new Set(p.outputs.flatMap(o=>o.knowledgeIds));
 const uncovered=a.knowledge.filter(k=>!assigned.has(k.id));
 const unassignedSources=p.sources.filter(s=>!a.knowledge.some(k=>assigned.has(k.id)&&k.refs.some(r=>r.sourceId===s.id)));
 const unresolved=a.conflicts.filter(c=>!p.decisions[c.id]?.trim());
 const stale=sourceStale(p,docs);
 const unreviewed=p.outputs.filter(o=>o.status!=="검토 완료"||!o.title.trim()||!o.body.trim()||!o.owner.trim()||!o.reviewer.trim()||!o.note.trim()||!o.knowledgeIds.length||o.knowledgeIds.some(id=>!a.knowledge.some(k=>k.id===id)));
 const blockedAudience=p.outputs.filter(o=>["고객용","공통"].includes(o.audience)&&packageSecurity(sourceIdsFor(o,a.knowledge),p.sources)!=="공개");
 const ready=!!(p.sources.length&&p.outputs.length&&a.knowledge.length&&!uncovered.length&&!unassignedSources.length&&!unresolved.length&&!stale.length&&!unreviewed.length&&!blockedAudience.length&&p.sources.every(s=>s.text.trim()&&s.location.trim()&&securityRank.includes(s.security)));
 return {ready,uncovered,unassignedSources,unresolved,stale,unreviewed,blockedAudience,knowledge:a.knowledge};
}
export function packageSheets(taskId:string,p:ManualPackage){
 const a=analyzePackage(p.sources);
 return [
 {name:"패키지 원천 자료",headers:["업무 ID","문서 ID","문서명","역할","버전","시행일","보안등급","원문 위치","발췌"],rows:p.sources.map(s=>[taskId,s.id,s.title,s.role,s.version,s.date,s.security,s.location,s.text])},
 {name:"패키지 지식 매핑",headers:["업무 ID","지식 ID","원문 지식","원천 ID","위치","버전","산출물 ID"],rows:a.knowledge.flatMap(k=>k.refs.map(r=>[taskId,k.id,k.text,r.sourceId,r.location,r.version,p.outputs.filter(o=>o.knowledgeIds.includes(k.id)).map(o=>o.id).join(", ")]))},
 {name:"패키지 산출물",headers:["업무 ID","산출물 ID","제목","유형","이용 대상","담당자","지식 ID","버전","보안등급","상태","검토자","검토 의견","본문","패키지 검토","이전 버전 기록"],rows:p.outputs.map(o=>[taskId,o.id,o.title,o.type,o.audience,o.owner,o.knowledgeIds.join(", "),String(o.version),packageSecurity(sourceIdsFor(o,a.knowledge),p.sources),o.status,o.reviewer,o.note,o.body,p.approved,JSON.stringify(o.history??[])])},
 {name:"패키지 상충 검토",headers:["업무 ID","후보","표현","검토 결과"],rows:a.conflicts.map(c=>[taskId,c.title,c.values.join(" / "),p.decisions[c.id]??""])}
 ];
}
