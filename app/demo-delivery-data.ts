// Pure project-delivery helpers. No external customer records or services.
export type ScheduleItem={id:string;name:string;start:number;duration:number;deadline:number;progress:number;owner:string;deps:string[]};
export const SCHEDULE:ScheduleItem[]=[
 {id:"prepare",name:"자료 수집·업무 정의",start:1,duration:2,deadline:2,progress:50,owner:"CJ PM / 현업",deps:[]},
 {id:"diagnose",name:"진단 방법론 적용",start:3,duration:3,deadline:5,progress:0,owner:"KPMG / CJ 기술",deps:["prepare"]},
 {id:"manage",name:"관리체계 설계",start:3,duration:4,deadline:6,progress:0,owner:"KPMG",deps:["prepare"]},
 {id:"manual",name:"표준 매뉴얼 10개 업무",start:6,duration:6,deadline:11,progress:0,owner:"KPMG / 현업",deps:["diagnose","manage"]},
 {id:"verify",name:"PoC·독립 품질 검증",start:9,duration:3,deadline:14,progress:0,owner:"CJ 품질 / 기술",deps:["manual"]},
 {id:"transfer",name:"전사 확산·산출물 이관",start:13,duration:2,deadline:16,progress:0,owner:"CJ PM",deps:["verify"]}
];
export function forecastSchedule(items:ScheduleItem[],week:number){
 const completed=new Map<string,number>(),out:{id:string;start:number;finish:number;delay:number;blocked:boolean}[]=[];
 for(const x of items){
  const done=x.progress>=100,blocked=x.deps.some(d=>(items.find(t=>t.id===d)?.progress??0)<100);
  const start=done?x.start:Math.max(x.start,week,...x.deps.map(d=>(completed.get(d)??week)+1));
  const remaining=Math.max(1,Math.ceil(x.duration*(1-Math.min(100,Math.max(0,x.progress))/100)));
  const finish=done?Math.min(x.deadline,week):start+remaining-1;
  completed.set(x.id,finish);out.push({id:x.id,start,finish,delay:Math.max(0,finish-x.deadline),blocked:!done&&blocked});
 }return out;
}
export function timeSavings(before:number,after:number){return Number.isFinite(before)&&Number.isFinite(after)&&before>0&&after>=0?100*(before-after)/before:null;}
export type POCPlan={sample:string;environment:string;criteria:string;locked:boolean};
export type POCReview={reviewer:string;affiliation:string;participant:boolean;evidence:string;environmentNote:string;conditionsConfirmed:boolean};
export function pocEligible(plan:POCPlan,review:POCReview){
 return plan.locked&&!!plan.sample.trim()&&!!plan.environment.trim()&&!!plan.criteria.trim()&&!!review.reviewer.trim()&&!!review.affiliation.trim()&&!review.participant&&!/(CJ|씨제이|KPMG|삼정|모비젠|퀀텀에이아이|후보\s*[ABC])/i.test(review.affiliation)&&!!review.evidence.trim()&&review.conditionsConfirmed;
}
export const APPROVAL_ROLES=["실무 작성 확인","KPMG 방법론 검토","CJ 기술 검증","CJ 독립 품질 검수","CJ PM 승인","고객 검토·확정"] as const;
export function approvalEligible(index:number,steps:{status:string;note:string;reviewer:string}[],quality:boolean,reconciled:boolean){
 return index>=0&&index<APPROVAL_ROLES.length&&steps.slice(0,index).every(x=>x.status==="완료")&&(index<3||(quality&&reconciled));
}
export function reconcileText(source:string,manual:string){
 const split=(s:string)=>s.split(/\n+|(?<=[.!?。])\s+/).map(v=>v.trim()).filter(v=>v&&!/^\[[^\]]+\]$/.test(v));
 const normalize=(s:string)=>s.replace(/\s+/g,"").replace(/[.!?。]/g,"");
 const target=normalize(manual);
 return [...new Set(split(source))].map((text,i)=>({id:String(i+1),text,match:!!normalize(text)&&target.includes(normalize(text))}));
}
export type Asset={id:string;name:string;category:string;owner:string;version:string;body:string;custom:string;applied:boolean};
export const ASSETS:Asset[]=[
 ["문서 인벤토리","진단","문서 ID | 제목 | 원천 시스템 | 부서 | 업무 | 형식 | 버전 | 시행일 | 보안 | 관리 책임자"],
 ["AI-Ready 진단표","진단","문서 ID | 접근 가능성 | 최신성 | 중복·상충 | 구조 | 근거 | 보안 | 정비 우선순위"],
 ["분류·메타데이터 정의서","관리","업무 | 제도 | 지식 유형 | 필수 필드 | 허용값 | 생성·검토 책임 | 변경 규칙"],
 ["현업 설문지","현업 조사","업무명 | 활용 문서 | 검색 소요 시간 | 어려움 | 최신 기준 확인 방법 | 개선 의견"],
 ["포커스 그룹 인터뷰 질문지","현업 조사","업무 시작·종료 범위는? 판단 기준은? 필수 원문은? 예외는? 승인 담당은? 미합의 사항은?"],
 ["업무 단위 정의서","업무 분석","업무 ID | 목적 | 시작 조건 | 입력 | 처리 절차 | 종료 조건 | 담당 | 예외 | 근거 | 합의 상태"],
 ["표준 매뉴얼 양식","표준화","업무 정의 / 처리 절차 / 핵심 기준값 / 조건·예외 / 담당·승인 / 용어 / 근거 / 상충·미확인 사항"],
 ["초안 작성 프롬프트","표준화","1. 원문에서 업무 목적·절차·판단 기준·담당·기한·예외를 추출한다. 2. 기준을 원문별로 비교하고 문서 ID·근거를 기재한다. 3. 표준 양식으로 작성한다. 4. 누락·중복·상충은 현업 검토 대상으로 분리한다. 5. 근거 없는 내용은 확정하지 않는다."],
 ["원문 대사표","품질","원천 문서·위치 | 원문 기준 | 매뉴얼 기준 | 일치·누락·상충·중복 후보 | 수정 | 검토자 | 승인"],
 ["품질 체크리스트","품질","필수 정보 반영률 | 원문 일치율 | 양식 준수율 | 메타데이터 충족률 | 근거 기재율 | 반복 일관성 | 중대한 오류"],
 ["PoC 평가계획서","PoC","공통 표본 | 환경 | 평가 항목·배점 | 평가자 이해관계 | 원시 근거 | 차이 조건 | 고객 결정"],
 ["업무 합의서·교육 계획","변화관리","업무 ID | 합의 기준 | 참여자 | 미해결 사항 | 교육 대상 | 일정 | 담당 | 인수인계"]
].map(([name,category,body],i)=>({id:"asset-"+i,name,category,body,owner:"방법론 담당",version:"v1.0",custom:"",applied:false}));
