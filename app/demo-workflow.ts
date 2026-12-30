// English identifiers remain stable; Korean labels are presentation only.
export const PAGE_LABELS = {
 "Dashboard":"종합 대시보드",
 "My Work":"나의 업무",
 "Project Control":"프로젝트 관리",
 "Data Assessment":"문서 수집·진단",
 "Knowledge Management":"지식관리 체계",
 "Manual Studio":"업무매뉴얼 표준화",
 "Field Collaboration":"현업 협업·검토",
 "Quality Gate":"품질검증·승인",
 "Platform Design":"플랫폼 구축요건",
 "PoC Lab":"PoC 비교평가",
 "Ontology Design":"온톨로지 설계",
 "Knowledge Graph":"지식 그래프",
 "Agent Center":"AI 에이전트",
 "Excel Center":"데이터·산출물 관리",
 "Account Management":"사용자 관리",
 "Settings":"환경 설정",
} as const;
export function pageLabel(id:string,isAdmin=true):string{
 if(id==="Account Management"&&!isAdmin)return "내 계정";
 return PAGE_LABELS[id as keyof typeof PAGE_LABELS]??id;
}
const ACTIVITY_LABELS:Record<string,string>={
 "Diagnosis Assistant":"문서 진단 에이전트",
 "Manual Draft Assistant":"매뉴얼 작성 에이전트",
 "Quality Validator":"품질검증 에이전트",
 "Review Assistant":"현업 검토 에이전트",
 "Ontology Builder":"온톨로지 생성 에이전트",
 "Graph RAG":"그래프 기반 지식검색",
 "Excel Import":"Excel 가져오기",
 "Knowledge Operations":"지식 운영관리",
 "Asset Library":"방법론 에셋 관리",
};
export function activityLabel(id:string):string{return ACTIVITY_LABELS[id]??pageLabel(id);}

// Single source of truth for sidebar, dashboard and sequential work guidance.
export const NAV_GROUPS = [
 {label:"홈",items:[["Dashboard","종합 현황"],["My Work","나의 검토 업무"]]},
 {label:"01. 프로젝트 착수",items:[["Project Control","착수 준비 · 사업관리"]]},
 {label:"02. 진단 및 관리체계",items:[["Data Assessment","자료 수집 · 진단"],["Knowledge Management","분류 · 메타데이터"]]},
 {label:"03. 업무매뉴얼 표준화",items:[["Manual Studio","초안 · 프롬프트 설계"],["Field Collaboration","현업 검토 및 협업"],["Quality Gate","품질 검증 · 승인"]]},
 {label:"04. 플랫폼 설계 및 실증",items:[["Platform Design","구축요건 정의"],["PoC Lab","후보 솔루션 검증"]]},
 {label:"05. AI 지식 활용",items:[["Ontology Design","업무 관계 생성"],["Knowledge Graph","관계 시각화"],["Agent Center","실행 · 근거 검색"]]},
 {label:"06. 데이터 및 산출물",items:[["Excel Center","일괄 업데이트 · 내보내기"]]},
 {label:"시스템 관리",items:[["Account Management","계정 관리"],["Settings","워크스페이스 설정"]]},
] as const;

export const WORK_STAGES = [
 {id:"prepare",title:"프로젝트 착수",pages:["Project Control"],guide:"착수 체크리스트·업무 정의·담당자 및 일정을 확인합니다.",done:"착수 준비 체크리스트 확인 및 담당자·일정 합의"},
 {id:"diagnose",title:"자료 수집 및 진단",pages:["Data Assessment"],guide:"원천 문서 인벤토리를 점검하고 진단·정비 대상을 구분합니다.",done:"문서별 진단 또는 제외 판단 기록"},
 {id:"manage",title:"지식관리 기준 수립",pages:["Knowledge Management"],guide:"분류체계, 표준 메타데이터, 보안등급, 원천 추적성을 정리합니다.",done:"관리 방법론 정의 및 현업 기준 합의"},
 {id:"manual",title:"업무매뉴얼 표준화",pages:["Manual Studio"],guide:"원문을 선택하고 프롬프트를 설계해 초안을 작성합니다.",done:"대상 매뉴얼 초안·원문 근거·상충 목록 확보"},
 {id:"review",title:"현업 검토 및 품질검증",pages:["Field Collaboration","Quality Gate"],guide:"현업 검토 의견을 반영하고 원문 대사·정량평가·단계별 검수를 진행합니다.",done:"현업 합의 및 고객 검토·확정 이력 기록"},
 {id:"poc",title:"플랫폼 설계 및 PoC",pages:["Platform Design","PoC Lab"],guide:"관리 기준을 구축요건으로 전환하고 공통 평가 조건을 적용합니다.",done:"구축요건과 후보 비교·평가 근거 확보"},
 {id:"ai",title:"AI 지식 활용 검증",pages:["Ontology Design","Knowledge Graph","Agent Center"],guide:"원문 기반 관계 후보를 구성하고 그래프와 지식 검색을 검토합니다.",done:"온톨로지·그래프 결과 및 검토 이력 확보"},
 {id:"handover",title:"최종 산출물 확정 및 이관",pages:["Excel Center"],guide:"입력 양식을 활용해 자료를 갱신하고 결과 Excel을 출력합니다. 전사 확산 및 이관 계획은 프로젝트 관리에서 함께 확인합니다.",done:"승인된 산출물·운영 이관 계획 확인 및 결과 출력"},
] as const;

export const WORK_PAGES = WORK_STAGES.flatMap(s=>[...s.pages]);
export function workNavigation(page:string){
 const index=WORK_PAGES.findIndex(p=>p===page);
 if(index<0)return null;
 const stageIndex=WORK_STAGES.findIndex(s=>(s.pages as readonly string[]).includes(page));
 return {stage:WORK_STAGES[stageIndex],stageIndex,previous:index>0?WORK_PAGES[index-1]:null,next:index<WORK_PAGES.length-1?WORK_PAGES[index+1]:null};
}
type StatusRow={status:string};
type Snapshot={docs:StatusRow[];manuals:(StatusRow&{id:string;target:boolean})[];feedback:StatusRow[];requirements:StatusRow[];poc:StatusRow[];projects:{id:string;progress:number}[];patches:Record<string,Record<string,unknown>>};
export type WorkMetric={value:number|null;label:string;detail?:string};
function ratio(n:number,total:number,label:string,detail?:string):WorkMetric{return {value:total?Math.floor(100*n/total):null,label:label+" "+n+"/"+total,detail};}
function projectMetric(s:Snapshot,id:string,label:string):WorkMetric{
 const value=s.projects.find(p=>p.id===id)?.progress;
 return {value:typeof value==="number"&&Number.isFinite(value)?Math.max(0,Math.min(100,value)):null,label};
}
export function workflowMetrics(s:Snapshot):Record<string,WorkMetric>{
 const checked=s.patches["ADV-PROJECT"]?.checked;
 const n=Array.isArray(checked)?new Set(checked.filter(i=>Number.isInteger(i)&&i>=0&&i<8)).size:0;
 const targets=s.manuals.filter(m=>m.target);
 const approved=targets.filter(m=>{
  const steps=s.patches["DEL-APPROVAL-"+m.id]?.steps;
  return Array.isArray(steps)&&steps.length===6&&steps.every(step=>step?.status==="완료");
 }).length;
 const reviewed=s.feedback.filter(f=>f.status==="반영 완료").length;
 const requirements=s.requirements.filter(r=>r.status==="정의 완료").length;
 const history=s.patches["STUDIO-ONTOLOGY"]?.history;
 const ontology=Array.isArray(history)&&history.length>0;
 const graph=!!s.patches["STUDIO-GRAPH"]?.result;
 return {
  prepare:ratio(n,8,"착수 체크리스트"),
  diagnose:ratio(s.docs.filter(d=>d.status==="완료"||d.status==="제외").length,s.docs.length,"진단·제외 판정"),
  manage:projectMetric(s,"OUT-00006","관리 방법론 산출물 진척"),
  manual:ratio(targets.filter(m=>m.status==="검토"||m.status==="완료").length,targets.length,"검토·완료 상태 매뉴얼"),
  review:ratio(approved,targets.length,"전체 검수 단계 완료","의견 반영 "+reviewed+"/"+s.feedback.length),
  poc:ratio(s.poc.filter(p=>p.status==="완료").length,s.poc.length,"PoC 평가 완료","구축요건 정의 "+requirements+"/"+s.requirements.length),
  ai:{value:null,label:ontology&&graph?"온톨로지·그래프 기록 있음":ontology||graph?"일부 결과 기록":"생성 이력 없음",detail:"결과 기록 상태 · 성능평가 아님"},
  handover:projectMetric(s,"OUT-00010","전사 적용 방안 산출물 진척"),
 };
}
