/** Shared project registers. Business examples are not approved financial or legal rules. */
export type OpsRow=Record<string,unknown>;
export type OpsKind="lineage"|"laws"|"reviews"|"gold"|"terms"|"parsing"|"securityPolicy";
export const OPS_KINDS:OpsKind[]=["lineage","laws","reviews","gold","terms","parsing","securityPolicy"];
export const OPS_PREFIX:Record<OpsKind,string>={lineage:"KN",laws:"LAW",reviews:"REV",gold:"QA",terms:"TERM",parsing:"PAR",securityPolicy:"SEC"};
export const OPS_STORAGE=(kind:string)=>"OPS-"+kind;
export const words=(v:unknown)=>String(v??"").split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
export const securityOrder=["공개","사내","기밀","대외비"];
export function inheritedSecurity(ids:string[],docs:OpsRow[]):string{
 if(!ids.length)return "미확인";
 const levels=ids.map(id=>securityOrder.indexOf(String(docs.find(d=>d.id===id)?.security)));
 return levels.some(x=>x<0)?"미확인":securityOrder[Math.max(...levels)];
}
export function affectedKnowledge(law:OpsRow,lineage:OpsRow[]){
 return lineage.filter(r=>words(r.lawIds).includes(String(law.id))||words(r.sourceIds).includes(String(law.sourceId)));
}
export function nextReview(status:string,action:string,reviewer:string,note:string){
 if(!reviewer.trim()||!note.trim())return null;
 if(status==="검토 요청"&&["승인","수정 요청","보류"].includes(action))return action;
 if(["수정 요청","보류"].includes(status)&&action==="재검토 요청")return "검토 요청";
 return null;
}
export function validOps(kind:OpsKind,r:OpsRow,docs:OpsRow[],manuals:OpsRow[],laws:OpsRow[]):string[]{
 const errs:string[]=[];const required=(...keys:string[])=>keys.forEach(k=>{if(!String(r[k]??"").trim())errs.push(k+" 필수");});
 const hasDocs=(v:unknown)=>words(v).length>0&&words(v).every(id=>docs.some(d=>d.id===id));
 if(!new RegExp("^"+OPS_PREFIX[kind]+"-[A-Za-z0-9_-]{1,60}$").test(String(r.id)))errs.push("ID 형식: "+OPS_PREFIX[kind]+"-고유번호");
 required("label");
 if(kind==="lineage"){
  required("manualId","sourceIds","location","rule","effective","audience");
  if(!manuals.some(m=>m.id===r.manualId))errs.push("등록된 매뉴얼 ID 필요");
  if(!hasDocs(r.sourceIds))errs.push("등록된 원천 문서 ID 필요");
  if(words(r.lawIds).some(id=>!laws.some(l=>l.id===id)))errs.push("등록된 법령 ID 필요");
  if(r.expiry&&String(r.expiry)<String(r.effective))errs.push("유효기간 종료일 확인");
 }
 if(kind==="laws"){required("sourceId","clause","effective","owner","version","change");if(!hasDocs(r.sourceId)||words(r.sourceId).length!==1)errs.push("등록된 원천 문서 ID 1개 필요");if(r.expiry&&String(r.expiry)<String(r.effective))errs.push("유효기간 종료일 확인");}
 if(kind==="reviews"){required("manualId","owner","due","question","sourceIds","before","after");if(!manuals.some(m=>m.id===r.manualId))errs.push("등록된 매뉴얼 ID 필요");if(!hasDocs(r.sourceIds))errs.push("등록된 근거 문서 ID 필요");}
 if(kind==="gold"){
  required("question","answer","expected","group","dataset","difficulty");if(!hasDocs(r.expected))errs.push("정답 근거 문서 ID 확인");
  for(const k of ["beforeRanked","afterRanked"])if(words(r[k]).some(id=>!docs.some(d=>d.id===id)))errs.push(k+" 문서 ID 확인");
  if(!Number.isInteger(r.frequency)||Number(r.frequency)<1)errs.push("빈도는 1 이상 정수");
 }
 if(kind==="terms")required("standard","aliases","definition","owner");
 if(kind==="parsing"){required("sourceId","strategy","original","extracted","owner");if(!hasDocs(r.sourceId)||words(r.sourceId).length!==1)errs.push("등록된 원천 문서 ID 1개 필요");}
 if(kind==="securityPolicy"){required("sourceIds","audience","aiUse","owner","reason");if(!hasDocs(r.sourceIds))errs.push("등록된 원천 문서 ID 필요");}
 return errs;
}
export function goldReport(rows:OpsRow[],k:number){
 const groups=new Map<string,Set<string>>();
 for(const r of rows){for(const key of [String(r.group??"").trim().toLowerCase(),String(r.question??"").replace(/\s+/g,"").toLowerCase()]){if(!key)continue;const set=groups.get(key)||new Set();set.add(String(r.dataset));groups.set(key,set);}}
 const leakage=[...groups.values()].some(s=>s.size>1);
 const validation=rows.filter(r=>r.dataset==="검증용");
 const evaluated=validation.filter(r=>["before","after"].every(p=>["답변 가능","부분 가능","불가능"].includes(String(r[p+"Coverage"]))&&["정답","오답"].includes(String(r[p+"Answer"]))));
 const metrics=(p:string)=>{
  let cover=0,weighted=0,weight=0,hit=0,recall=0,mrr=0,correct=0;
  for(const r of evaluated){const exp=[...new Set(words(r.expected))],rank=[...new Set(words(r[p+"Ranked"]))].slice(0,k),found=rank.filter(id=>exp.includes(id)),rank1=rank.findIndex(id=>exp.includes(id)),c=Number(r[p+"Coverage"]==="답변 가능"),w=Number(r.frequency)||1;
   cover+=c;weighted+=c*w;weight+=w;hit+=Number(found.length>0);recall+=exp.length?found.length/exp.length:0;mrr+=rank1<0?0:1/(rank1+1);correct+=Number(r[p+"Answer"]==="정답");}
  const n=evaluated.length;return n?[cover*100/n,weighted*100/weight,hit*100/n,recall*100/n,mrr/n,correct*100/n]:null;
 };
 return {leakage,validation:validation.length,evaluated:evaluated.length,before:!leakage?metrics("before"):null,after:!leakage?metrics("after"):null,regressions:evaluated.filter(r=>r.beforeAnswer==="정답"&&r.afterAnswer==="오답").map(r=>String(r.id))};
}
export function opsRows(kind:OpsKind,patches:Record<string,OpsRow>,docs:OpsRow[],manuals:OpsRow[]):OpsRow[]{
 const stored=patches[OPS_STORAGE(kind)]?.rows;if(Array.isArray(stored))return stored as OpsRow[];
 const m=manuals[0],d=docs.find(x=>x.id===m?.sourceId)||docs[0],other=docs.find(x=>x.taskId===m?.taskId&&x.id!==d?.id)||d;
 if(!m||!d||!other)return [];
 const owner="연금업무 담당",source=String(d.id),source2=String(other.id),manual=String(m.id);
 switch(kind){
 case "lineage":return [
 {id:"KN-001",label:"신청 접수 기준",manualId:manual,sourceIds:source,lawIds:"LAW-001",location:"본문 1절",rule:"신청 접수 후 필수 확인 항목을 검토한다.",exception:"미확인 항목은 보류",regimes:"DC, IRP",effective:"2026-12-01",expiry:"",audience:"직원용",disposition:"반영",status:"검토 대기"},
 {id:"KN-002",label:"예외 승인 절차",manualId:manual,sourceIds:source2,lawIds:"",location:"본문 2절",rule:"예외 처리는 지정 승인권자 확인 후 기록한다.",exception:"원문 확인 필요",regimes:"DC, IRP",effective:"2026-12-01",expiry:"",audience:"직원용",disposition:"보완",status:"검토 대기"}];
 case "laws":return [{id:"LAW-001",label:"연금 업무 관련 기준 개정 검토",sourceId:source,clause:"업무지침 1절 (시연용)",version:"v1.0",effective:"2026-12-01",expiry:"",owner:"준법·연금 전문부서",change:"신청 접수 기준의 적용 범위 확인",status:"검토 대기"}];
 case "reviews":return [{id:"REV-001",label:"예외 승인 기준 확인",manualId:manual,sourceIds:source2,owner,due:"2027-01-07",question:"상충하는 예외 승인 단계의 확정 기준은 무엇입니까?",before:"원문 A의 승인 기준",after:"원문 B의 승인 기준과 대조 필요",status:"검토 요청",level:"담당자",history:[]}];
 case "gold":return [
 {id:"QA-001",label:"신청 접수",question:"신청 접수 시 어떤 항목을 확인하나요?",answer:"필수 서류와 적용 대상을 확인한다.",expected:source,group:"접수-검증",dataset:"검증용",difficulty:"중",frequency:20,beforeRanked:source2,afterRanked:source,beforeCoverage:"부분 가능",afterCoverage:"답변 가능",beforeAnswer:"오답",afterAnswer:"정답",note:"시연 채점"},
 {id:"QA-002",label:"예외 처리",question:"예외 처리 시 누구에게 확인하나요?",answer:"지정 승인권자 확인 후 기록한다.",expected:source2,group:"예외-작성",dataset:"작성용",difficulty:"중",frequency:8,beforeRanked:"",afterRanked:"",beforeCoverage:"미평가",afterCoverage:"미평가",beforeAnswer:"미평가",afterAnswer:"미평가",note:"초안 작성 참고"}];
 case "terms":return [{id:"TERM-001",label:"퇴직연금 용어",standard:"개인형퇴직연금",aliases:"IRP, 개인형 IRP",definition:"업무 분류용 용어 후보; 전문부서 확인 후 확정",owner,status:"검토 대기"}];
 case "parsing":return [{id:"PAR-001",label:"복합 문서 구조 검토",sourceId:source,strategy:"레이아웃·표",original:"신청 접수 | 필수 서류\n예외 처리 | 담당자 확인",extracted:"신청 접수 필수 서류 예외 처리 담당자 확인",corrected:"신청 접수: 필수 서류 / 예외 처리: 담당자 확인",owner,note:"표 항목 관계 복원 후보",status:"검토 대기"}];
 case "securityPolicy":return [{id:"SEC-001",label:"고객 안내 지식 공개 검토",sourceIds:source,audience:"고객용",aiUse:"별도 승인",owner:"정보보호 담당",reason:"원천 등급 및 고객 안내 범위 확인",status:"미승인"}];
 }
}
