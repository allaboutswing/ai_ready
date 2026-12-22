// Deterministic synthetic fixtures. No customer source, personal details or network access.
export const DEMO_STORAGE = "cj-ai-ready:fake-demo:v3";
export const DEPARTMENTS = ["WM사업부","연금업무팀","출납업무팀","채권영업팀","글로벌사업팀","IB사업부","리스크관리부","준법감시부","IT전략부","고객지원부","상품기획부","디지털사업부","업무지원부","감사부","경영지원부"];
export const CHANNELS = ["WM게시판","Mi-Square","그룹웨어","KMS","Confluence","Jira","파일서버","플로우"];
export const SECURITY = ["공개","사내","기밀","대외비"];
export const GRADES = ["A","B","C","D"] as const;
export const GRADE_LABEL = {A:"바로 사용",B:"정비 후 사용",C:"변환 필요",D:"대상 제외"};
export const MANUAL_STATUS = ["완료","검토","작성","미착수"];
export const DOMAINS = ["퇴직연금","ISA","펀드","고객/계좌","해외주식","채권","출납","연금지급","상품공통","고객안내","기업금융","리스크관리","준법감시","IT운영","경영지원"];
const ACTIONS = ["계좌이전","신청 접수","요건 확인","업무 변경","예외 처리","승인 관리","결과 안내","이력 관리"];
const DOMAIN_DEPT=[1,0,10,0,4,3,2,1,10,9,5,6,7,8,14];
const id=(prefix:string,i:number)=>`${prefix}-${String(i+1).padStart(5,"0")}`;
export const TASKS = Array.from({length:120},(_,i)=>{
  const domain=DOMAINS[Math.floor(i/8)];
  const action=i===0?"계좌이전":(i%8===0?"업무 신청":ACTIONS[i%8]);
  return {id:id("TASK",i),domain,task:`${domain} ${action}`,dept:DEPARTMENTS[DOMAIN_DEPT[Math.floor(i/8)]],action};
});
export type DocumentRecord = {id:string;title:string;taskId:string;department:string;channel:string;format:string;version:string;date:string;owner:string;security:string;grade:typeof GRADES[number];score:number;status:string;category:string;issue:string;excerpt:string};
const formTypes=["PDF","DOCX","PPTX","XLSX","이메일","게시글"];
const kinds=["업무지침","기존 매뉴얼","FAQ","업무 공문","절차 안내","점검표","교육자료","업무 참고자료"];
export const DOCUMENTS:DocumentRecord[] = Array.from({length:12480},(_,i)=>{
  const task=TASKS[Math.floor(i/104)];
  const n=i%104;
  const category=kinds[n%kinds.length];
  const date=`2026-${String((n%11)+1).padStart(2,"0")}-${String((n%27)+1).padStart(2,"0")}`;
  const format=formTypes[n%formTypes.length];
  const department=n%10===9?DEPARTMENTS[(Math.floor(i/104)+Math.floor(n/10))%15]:task.dept;
  const deptIndex=DEPARTMENTS.indexOf(department);
  const bucket=(i*73+Math.floor(i/104)*37+deptIndex*13)%100;
  const a=[60,52,40,44,35,47,32,38,27,45,50,38,34,26,37][deptIndex];
  const b=[92,88,82,87,78,84,76,80,70,85,87,79,75,66,83][deptIndex];
  const c=[99,98,95,96,94,97,92,95,89,96,98,94,93,88,96][deptIndex];
  const grade:DocumentRecord["grade"]=bucket<a?"A":bucket<b?"B":bucket<c?"C":"D";
  const status=grade==="D"?"제외":grade==="C"&&i%3===0?"대기":"완료";
  const ownerIndex=deptIndex+15*(Math.floor(i/15)%Math.floor((319-deptIndex)/15+1));
  return {id:id("DOC",i),title:`[가상] ${task.task} ${category} ${String(n+1).padStart(3,"0")}.${format.toLowerCase()}`,taskId:task.id,department,channel:CHANNELS[i%8],format,version:`v${1+n%3}.${n%5}`,date,owner:`가상 담당자 ${String(ownerIndex+1).padStart(3,"0")}`,security:SECURITY[(i*7+Math.floor(i/9))%4],grade,score:grade==="A"?94+i%5:grade==="B"?78+i%9:grade==="C"?52+i%11:25+i%10,status,category,issue:grade==="A"?"이상 없음":grade==="B"?["최신성 확인","메타데이터 누락","중복 후보","상충 후보"][i%4]:grade==="C"?"텍스트 변환 필요":"활용 제외",excerpt:`[시연용 가상 문서] ${task.task}: 신청 내용을 접수하고 필수 항목을 확인한 후 담당자가 처리 결과를 기록한다. 예외는 승인권자 확인 후 처리한다. 실제 업무 규정이 아님.`};
});
Object.assign(DOCUMENTS[0],{title:"[가상] 연금업무지침_v3.2.pdf",format:"PDF",version:"v3.2",date:"2026-10-01",category:"업무지침",security:"사내",grade:"B",score:83,status:"완료",issue:"상충 후보",excerpt:"[가상 업무지침 p.17] 퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 3영업일 이내 처리한다. 예외사항 발생 시 팀장 승인을 받아 처리한다."});
Object.assign(DOCUMENTS[1],{title:"[가상] 연금업무매뉴얼_v2.1.docx",format:"DOCX",version:"v2.1",date:"2026-06-01",category:"기존 매뉴얼",security:"사내",grade:"B",score:80,status:"완료",issue:"상충 후보",excerpt:"[가상 기존 업무매뉴얼 p.8] 계좌이전 접수 후 관련 확인 절차를 거쳐 5영업일 이내 처리한다."});
export type ManualRecord={id:string;taskId:string;title:string;department:string;sourceId:string;status:string;score:number;note:string;target:boolean};
export const MANUALS:ManualRecord[]=Array.from({length:240},(_,i)=>{
  const task=TASKS[Math.floor(i/2)];
  const phase=i%20;
  // 144 complete, 60 in review, 24 drafting, 12 not started.
  const status=phase<12?"완료":phase<17?"검토":phase<19?"작성":"미착수";
  return {id:id("MAN",i),taskId:task.id,title:`[가상] ${task.task} ${i%2?"상세 절차":"표준 매뉴얼"}`,department:task.dept,sourceId:DOCUMENTS[Math.floor(i/2)*104+i%2].id,status,score:status==="완료"?96+i%5:status==="검토"?82+i%8:status==="작성"?68+i%8:0,note:"가상 후보 · 실제 규정 및 승인 결과 아님",target:i%16===0&&i<160};
});
export const PEOPLE=Array.from({length:320},(_,i)=>({id:id("PERSON",i),name:`가상 담당자 ${String(i+1).padStart(3,"0")}`,department:DEPARTMENTS[i%15],survey:i<272?"완료":i<300?"진행":"미응답"}));
export const INTERVIEWS=Array.from({length:60},(_,i)=>({id:id("INT",i),person:PEOPLE[(i*17)%320].name,department:PEOPLE[(i*17)%320].department,date:`2026-12-${String(1+i%22).padStart(2,"0")}`,topic:["문서 최신성","분류체계","업무 예외","검색 편의","승인 프로세스"][i%5],status:i<48?"완료":i<56?"예정":"후속 확인",note:"가상 일정"}));
const FEEDBACK_TOPICS=["문서 최신성 확인","용어 표준화","중복 자료 정리","검색 편의 개선","예외 기준 명확화","보안등급 재확인","근거 문서 연결","담당자 지정"];
export const FEEDBACK=Array.from({length:37},(_,i)=>({id:id("FB",i),topic:FEEDBACK_TOPICS[i%8]+` (${i+1})`,department:DEPARTMENTS[i%15],source:i%2?"설문":"인터뷰",status:i<28?"반영 완료":i<32?"검토 중":"후속 확인",note:"가상 현업 의견"}));
export const REQUIREMENTS=[
  ["통합 문서 수집","파일·게시판·위키 연계","필수"],["원문 근거 추적","문서·페이지·문장 단위 근거","필수"],["메타데이터 관리","Owner·시행일·버전·보안등급","필수"],["온톨로지·그래프 확장","후속 구축 구조","선택"],["LLM 연계","승인 모델 교체","필수"],["MCP 연계","업무 도구 연계 검증","선택"],["권한 및 감사","접근·변경 이력","필수"],["문서 파싱","파일유형별 추출","필수"],["검색","근거 기반 검색","필수"],["변경 영향 관리","관련 문서 재검토","선택"],["표준 매뉴얼 관리","승인 전 배포 차단","필수"],["운영 모니터링","실패 및 품질 확인","선택"]
].map(([title,detail,priority],i)=>({id:id("PLAN",i),title,detail,priority,status:i<8?"정의 완료":"검토 중",owner:"가상 설계 담당"}));
export const PROJECTS=[
  ["진단 계획서","착수·설계",100],["업무 정의서","착수·설계",75],["문서 인벤토리","진단·초안",90],["진단 방법론 정의서","진단·초안",65],["진단 결과서","진단·초안",50],["관리 방법론 정의서","표준화·확정",40],["표준화 방법론 정의서","표준화·확정",35],["표준 업무매뉴얼 10개","표준화·확정",20],["품질 검증 결과서","표준화·확정",20],["전사 적용 방안","확산·구축설계",10],["구축 요건서","확산·구축설계",10],["PoC 결과서","확산·구축설계",5]
].map(([title,phase,progress],i)=>({id:id("OUT",i),title:String(title),phase:String(phase),progress:Number(progress),owner:"가상 PM",note:"시연용 산출물"}));
// Candidate-specific IDs prevent old saved scores from being applied to a different vendor.
export const POC=[
  {id:"POC-MOBIGEN",name:"모비젠"},
  {id:"POC-QUANTUM-AI",name:"퀀텀에이아이"},
  {id:"POC-CANDIDATE-A",name:"후보A"},
  {id:"POC-CANDIDATE-B",name:"후보B"},
  {id:"POC-CANDIDATE-C",name:"후보C"}
].map(candidate=>({...candidate,scores:[20,16,20,16,8],status:"대기",note:"시연 초기값 · 실제 성능 측정 결과가 아님"}));
export const AGENTS=[
  ["Diagnosis Assistant","문서 등급·정비 대상 분석"],["Manual Draft Assistant","표준 매뉴얼 초안 작성"],["Quality Validator","근거 및 상태 점검"],["Review Assistant","현업 의견 정리"],["Ontology Builder","업무 관계 후보 생성"],["Graph RAG","가상 원문 검색"]
].map(([name,description],i)=>({id:id("AGENT",i),name,description}));
export function percent(n:number,total:number){return total?(100*n/total).toFixed(1):"0.0";}
export function average(values:number[]){return values.length?values.reduce((a,b)=>a+b,0)/values.length:0;}
export function downloadFile(filename:string,content:string,mime="text/plain;charset=utf-8"){const a=document.createElement("a");const url=URL.createObjectURL(new Blob([content],{type:mime}));a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function downloadCsv(filename:string,rows:unknown[][]){downloadFile(filename,"\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n"),"text/csv;charset=utf-8");}
