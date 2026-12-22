// Deterministic synthetic fixtures. No customer source, personal details or network access.
export const DEMO_STORAGE = "cj-ai-ready:fake-demo:v4";
export const DEPARTMENTS = ["WM사업부","연금업무팀","출납업무팀","채권영업팀","글로벌사업팀","IB사업부","리스크관리부","준법감시부","IT전략부","고객지원부","상품기획부","디지털사업부","업무지원부","감사부","경영지원부"];
export const CHANNELS = ["WM게시판","Mi-Square","그룹웨어 게시판","문서공유시스템","플로우","KMS","Confluence","Jira"];
export const SECURITY = ["공개","사내","기밀","대외비"];
export const GRADES = ["A","B","C","D"] as const;
export const GRADE_LABEL = {A:"바로 사용",B:"정비 후 사용",C:"변환 필요",D:"대상 제외"};
export const MANUAL_STATUS = ["완료","검토","작성","미착수"];
// Generic securities-industry taxonomy, with invented tasks (no production bulletin records).
const DOMAIN_SPECS = [
 ["퇴직연금",1,"계좌이전","DC 부담금 접수","운용지시","급여 신청"],
 ["ISA",0,"가입 조건 확인","계좌이전","유형 변경","만기 처리"],
 ["고객/계좌",0,"계좌개설","고객정보 변경","실명확인","계좌해지"],
 ["제사고변경 및 매체",12,"사고 등록","매체 재발급","상속 서류 확인","거래 제한 해제"],
 ["출납",2,"입출금 접수","외화 이체","환전 요청","잔액 확인"],
 ["국내권리",3,"유상청약","배당 처리","매수청구","권리 일정 확인"],
 ["해외권리",4,"해외 배당","권리 신청","결제 안내","권리 변경"],
 ["매매(주식/선물/옵션)",4,"주문 접수","정정·취소","결제 확인","거래 예외"],
 ["펀드",10,"가입 신청","환매 접수","판매회사 변경","상품 기준 확인"],
 ["개인연금",1,"계좌 개설","중도인출","연금 지급","계좌 해지"],
 ["파생결합상품",10,"ELS 청약","DLS 청약","상환 확인","위험 안내"],
 ["원화채권",3,"매수 신청","중도 환매","이자 확인","상품 확인"],
 ["외화채권",3,"외화채권 매수","결제 확인","외화RP","상환 요청"],
 ["발행어음",10,"청약 접수","만기 확인","중도해지","약정 변경"],
 ["Wrap",0,"약정 등록","상품전환","계약 변경","해지 요청"],
 ["신탁",10,"신탁 계약","수익자 변경","신탁 해지","보관 신청"],
 ["IMA",10,"계좌 신청","매매 접수","운용내역 확인","만기 신청"],
 ["개인선물환",4,"신규 신청","계약 확인","만기 관리","위험 안내"],
 ["영업점 업무종합",12,"제반서류 확인","업무 권한 확인","고객 안내","예외 접수"],
 ["ETF·ETN",10,"신규상품 안내","상품 설명","상장 정보","상품 변경"],
 ["방카슈랑스",10,"가입서류 확인","판매자료 검토","계약 변경","고객 안내"],
 ["IPO",5,"공모 일정 확인","청약 접수","배정 확인","환불 확인"],
 ["리서치·시장정보",5,"기업분석 자료","산업분석 자료","시장동향","투자전략 자료"],
 ["마케팅·WM지원",0,"영업지원 자료","세미나 안내","고객교육 자료","우수사례 검토"],
 ["준법·리스크",7,"규정 검토","자기매매 점검","승인 이력","위험 점검"],
 ["디지털·운영",8,"시스템 변경","권한 관리","장애 대응","업무 지식 등록"]
] as const;
export const DOMAINS=DOMAIN_SPECS.map(d=>d[0]);
export const DOCUMENTS_PER_TASK=96;
const id=(prefix:string,i:number)=>`${prefix}-${String(i+1).padStart(5,"0")}`;
export const TASKS=DOMAIN_SPECS.flatMap(([domain,dept,...specific],di)=>
 [...specific,"서류 점검","예외 처리","결과 안내","이력 관리"].map((action,ai)=>({id:id("TASK",di*8+ai),domain,task:`${domain} ${action}`,dept:DEPARTMENTS[dept],action})));
export const TARGET_DOMAINS=["퇴직연금","ISA","고객/계좌","출납","국내권리","매매(주식/선물/옵션)","펀드","개인연금","원화채권","신탁"];
export const CHANNEL_PROFILES=[
 ["WM게시판","게시물 메타 + 첨부 표본","첨부문서","게시물·첨부 선별"],
 ["Mi-Square","게시판 통계 모형","혼합","본문·첨부 선별"],
 ["그룹웨어 게시판","본문·이미지 표본 모형","본문/OCR","결재문서 제외"],
 ["문서공유시스템","파일별 용량 모형","첨부문서","최근 자료·선별 이관"],
 ["플로우","워크스페이스 통계 모형","혼합","업무 프로젝트 선별"],
 ["KMS","페이지·첨부 통계 모형","혼합","지식문서 우선"],
 ["Confluence","위키 페이지 통계 모형","본문","구조화 지식 우선"],
 ["Jira","이슈·첨부 통계 모형","혼합","해결 노하우 선별"]
] as const;
export type DocumentRecord = {id:string;title:string;taskId:string;department:string;channel:string;format:string;version:string;date:string;owner:string;security:string;grade:typeof GRADES[number];score:number;status:string;category:string;issue:string;excerpt:string;domain:string;board:string;subtype:string;knowledgeType:string;audience:string;sourceLayout:string;sizeKB:number;migration:string;postId:string};
const kinds=["제도 지침","처리 절차","FAQ","용어집","업무양식","상품 공지","교육자료","시장정보","고객 안내","업무 참고자료","승인 기록","홍보자료"];
const subtypes=["업무내용","업무내용","자주하는질문","업무내용","업무양식","상품공지","교육자료","리서치자료","고객안내","참고자료","공지사항","홍보자료"];
// Keep original record IDs stable; -1 marks a retired channel slot rather than redistributing its records.
const channelDistribution=[0,0,0,0,1,1,2,2,3,3,3,4,5,5,6,7,-1];
const removedDocumentIds=new Set<string>();
export const DOCUMENTS:DocumentRecord[]=Array.from({length:TASKS.length*DOCUMENTS_PER_TASK},(_,i):DocumentRecord|null=>{
  const ti=Math.floor(i/DOCUMENTS_PER_TASK),task=TASKS[ti],n=i%DOCUMENTS_PER_TASK;
  const k=n%kinds.length,category=kinds[k],knowledgeType=k<4?["제도","프로세스","FAQ","용어집"][k]:"참고자료";
  const channelIndex=channelDistribution[(i*7+ti*3)%channelDistribution.length];
  if(channelIndex===-1){removedDocumentIds.add(id("DOC",i));return null;}
  const channel=CHANNELS[channelIndex];
  const sourceLayout=channelIndex===2?(n%3===0?"본문 이미지":"본문+첨부"):channelIndex===0?(n%5===0?"링크":"본문+첨부"):[3].includes(channelIndex)?"첨부파일":channelIndex===6?"텍스트 본문":n%2?"본문+첨부":"텍스트 본문";
  const format=sourceLayout==="본문 이미지"?"PNG":sourceLayout==="링크"?"URL":sourceLayout==="텍스트 본문"?"HTML":["PDF","DOCX","XLSX","PPTX","ZIP","PDF"][n%6];
  const date=`2026-${String((n%11)+1).padStart(2,"0")}-${String((n%27)+1).padStart(2,"0")}`;
  const department=n%10===9?DEPARTMENTS[(ti+Math.floor(n/10))%15]:task.dept;
  const deptIndex=DEPARTMENTS.indexOf(department),bucket=(i*73+ti*37+deptIndex*13)%100;
  const a=[60,52,40,44,35,47,32,38,27,45,50,38,34,26,37][deptIndex],b=a+35,c=Math.min(98,b+12);
  const grade:DocumentRecord["grade"]=sourceLayout==="본문 이미지"?"C":sourceLayout==="링크"?"D":bucket<a?"A":bucket<b?"B":bucket<c?"C":"D";
  const issue=grade==="A"?"이상 없음":grade==="B"?["최신성 확인","메타데이터 누락","중복 후보","상충 후보"][i%4]:grade==="C"?"텍스트 변환 필요":"활용 제외";
  const status=grade==="D"?"제외":grade==="C"&&i%3===0?"대기":"완료";
  const ownerIndex=deptIndex+15*(Math.floor(i/15)%Math.floor((319-deptIndex)/15+1));
  const board=k===5||k===8?"상품공지/정보":k===7?"리서치/시장정보":k===6||k===11?"마케팅자료":k===10?"공지사항":"업무매뉴얼";
  const sizeKB=format==="URL"?2:format==="HTML"?10+n%40:format==="PNG"?180+n*13:100+(i*97)%7200;
  const audience=k===8||k===11?"고객용":k===7?"참고용":"직원용";
  const deadline=2+(ti%5);
  const sample=[`[시연용 제도] ${task.task}의 내부 검토 목표는 ${deadline}영업일 이내이다. 필수 서류가 미확인인 경우 검토를 보류한다.`,`[시연용 프로세스] ${task.task}: 요청 등록 → 서류 확인 → 담당자 검토 → 결과 기록. 예외는 팀장 승인 후 확인한다.`,`[시연용 FAQ] ${task.task}의 확인 항목이 누락되면 어떻게 하나요? 보완 요청을 기록하고 재검토한다.`,`[시연용 용어집] ${task.task}: 요청일(접수일), 처리완료일(종결일), 지식 오너(문서 담당자).`][k]||`[시연용 자료] ${task.task}의 ${category} 예시. 담당자는 문서 버전과 근거, 확인 상태를 기록한다.`;
  return {id:id("DOC",i),title:`${task.task} · ${category} ${String(n+1).padStart(3,"0")}.${format.toLowerCase()}`,taskId:task.id,department,channel,format,version:`v${1+n%3}.${n%5}`,date,owner:`담당자 ${String(ownerIndex+1).padStart(3,"0")}`,security:SECURITY[(i*7+Math.floor(i/9))%4],grade,score:grade==="A"?94+i%5:grade==="B"?78+i%9:grade==="C"?52+i%11:25+i%10,status,category,issue,excerpt:sample+" 실제 업무 규정이 아님.",domain:task.domain,board,subtype:subtypes[k],knowledgeType,audience,sourceLayout,sizeKB,migration:grade==="D"?"제외":grade==="C"?"변환 후 이관":grade==="B"?"정비 후 이관":"이관 후보",postId:id("POST",i)};
}).filter((doc):doc is DocumentRecord=>doc!==null);
Object.assign(DOCUMENTS[0],{title:"연금업무지침_v3.2.pdf",format:"PDF",version:"v3.2",date:"2026-10-01",category:"업무지침",knowledgeType:"제도",sourceLayout:"본문+첨부",migration:"정비 후 이관",security:"사내",grade:"B",score:83,status:"완료",issue:"상충 후보",excerpt:"[업무지침 p.17] 퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 3영업일 이내 처리한다. 예외사항 발생 시 팀장 승인을 받아 처리한다."});
Object.assign(DOCUMENTS[1],{title:"연금업무매뉴얼_v2.1.docx",format:"DOCX",version:"v2.1",date:"2026-06-01",category:"기존 매뉴얼",knowledgeType:"프로세스",sourceLayout:"본문+첨부",migration:"정비 후 이관",security:"사내",grade:"B",score:80,status:"완료",issue:"상충 후보",excerpt:"[기존 업무매뉴얼 p.8] 계좌이전 접수 후 관련 확인 절차를 거쳐 5영업일 이내 처리한다."});
export type ManualRecord={id:string;taskId:string;title:string;department:string;sourceId:string;status:string;score:number;note:string;target:boolean};
export const MANUALS:ManualRecord[]=Array.from({length:TASKS.length*2},(_,i)=>{
  const task=TASKS[Math.floor(i/2)];
  const phase=i%20;
  const originalSourceId=id("DOC",Math.floor(i/2)*DOCUMENTS_PER_TASK+i%2);
  const otherSourceId=id("DOC",Math.floor(i/2)*DOCUMENTS_PER_TASK+(1-i%2));
  const source=DOCUMENTS.find(d=>d.id===originalSourceId)||DOCUMENTS.find(d=>d.taskId===task.id&&d.id!==otherSourceId)!;
  // Repeatable synthetic status distribution.
  const status=phase<12?"완료":phase<17?"검토":phase<19?"작성":"미착수";
  return {id:id("MAN",i),taskId:task.id,title:`${task.task} ${i%2?"상세 절차":"표준 매뉴얼"}`,department:task.dept,sourceId:source.id,status,score:status==="완료"?96+i%5:status==="검토"?82+i%8:status==="작성"?68+i%8:0,note:"후보 · 실제 규정 및 승인 결과 아님",target:i%16===0&&TARGET_DOMAINS.includes(task.domain)};
});
export const PEOPLE=Array.from({length:320},(_,i)=>({id:id("PERSON",i),name:`담당자 ${String(i+1).padStart(3,"0")}`,department:DEPARTMENTS[i%15],survey:i<272?"완료":i<300?"진행":"미응답"}));
export const INTERVIEWS=Array.from({length:60},(_,i)=>({id:id("INT",i),person:PEOPLE[(i*17)%320].name,department:PEOPLE[(i*17)%320].department,date:`2026-12-${String(1+i%22).padStart(2,"0")}`,topic:["문서 최신성","분류체계","업무 예외","검색 편의","승인 프로세스"][i%5],status:i<48?"완료":i<56?"예정":"후속 확인",note:"일정"}));
const FEEDBACK_TOPICS=["문서 최신성 확인","용어 표준화","중복 자료 정리","검색 편의 개선","예외 기준 명확화","보안등급 재확인","근거 문서 연결","담당자 지정"];
export const FEEDBACK=Array.from({length:37},(_,i)=>({id:id("FB",i),topic:FEEDBACK_TOPICS[i%8]+` (${i+1})`,department:DEPARTMENTS[i%15],source:i%2?"설문":"인터뷰",status:i<28?"반영 완료":i<32?"검토 중":"후속 확인",note:"현업 의견"}));
export const REQUIREMENTS=[
  ["통합 문서 수집","파일·게시판·위키 연계","필수"],["원문 근거 추적","문서·페이지·문장 단위 근거","필수"],["메타데이터 관리","Owner·시행일·버전·보안등급","필수"],["온톨로지·그래프 확장","후속 구축 구조","선택"],["LLM 연계","승인 모델 교체","필수"],["MCP 연계","업무 도구 연계 검증","선택"],["권한 및 감사","접근·변경 이력","필수"],["문서 파싱","첨부문서·인라인 이미지 OCR·링크 분리","필수"],["검색","근거 기반 검색","필수"],["변경 영향 관리","관련 문서 재검토","선택"],["표준 매뉴얼 관리","승인 전 배포 차단","필수"],["운영 모니터링","실패 및 품질 확인","선택"],["이관 계획","채널별 용량·형식·선별 기준","필수"],["조건 판단","표준 슬롯·분기표·유효기간 관리","필수"],["검증 질의 세트","정답·근거와 미확인 슬롯 검증","필수"]
].map(([title,detail,priority],i)=>({id:id("PLAN",i),title,detail,priority,status:i<8?"정의 완료":"검토 중",owner:"설계 담당"}));
export const PROJECTS=[
  ["진단 계획서","착수·설계",100],["업무 정의서","착수·설계",75],["문서 인벤토리","진단·초안",90],["진단 방법론 정의서","진단·초안",65],["진단 결과서","진단·초안",50],["관리 방법론 정의서","표준화·확정",40],["표준화 방법론 정의서","표준화·확정",35],["표준 업무매뉴얼 10개","표준화·확정",20],["품질 검증 결과서","표준화·확정",20],["전사 적용 방안","확산·구축설계",10],["구축 요건서","확산·구축설계",10],["PoC 결과서","확산·구축설계",5]
].map(([title,phase,progress],i)=>({id:id("OUT",i),title:String(title),phase:String(phase),progress:Number(progress),owner:"PM",note:"시연용 산출물"}));
// Candidate-specific IDs prevent old saved scores from being applied to a different vendor.
export const POC=[
  {id:"POC-MOBIGEN",name:"모비젠"},
  {id:"POC-QUANTUM-AI",name:"퀀텀에이아이"},
  {id:"POC-CANDIDATE-A",name:"후보A"},
  {id:"POC-CANDIDATE-B",name:"후보B"},
  {id:"POC-CANDIDATE-C",name:"후보C"}
].map(candidate=>({...candidate,scores:[20,16,20,16,8],status:"대기",note:"시연 초기값 · 실제 성능 측정 결과가 아님"}));
export const AGENTS=[
  ["Diagnosis Assistant","문서 등급·정비 대상 분석"],["Manual Draft Assistant","표준 매뉴얼 초안 작성"],["Quality Validator","근거 및 상태 점검"],["Review Assistant","현업 의견 정리"],["Ontology Builder","업무 관계 후보 생성"],["Graph RAG","원문 검색"]
].map(([name,description],i)=>({id:id("AGENT",i),name,description}));
export function percent(n:number,total:number){return total?(100*n/total).toFixed(1):"0.0";}
export function average(values:number[]){return values.length?values.reduce((a,b)=>a+b,0)/values.length:0;}
export function downloadFile(filename:string,content:string,mime="text/plain;charset=utf-8"){const a=document.createElement("a");const url=URL.createObjectURL(new Blob([content],{type:mime}));a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function downloadCsv(filename:string,rows:unknown[][]){downloadFile(filename,"\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n"),"text/csv;charset=utf-8");}

// Illustrative slot decision fixture. These are invented routing rules, not ISA eligibility law.
export const ISA_DEMO_TASK=TASKS.find(t=>t.domain==="ISA"&&t.action==="가입 조건 확인")!;
const isaSource=DOCUMENTS.find(d=>d.taskId===ISA_DEMO_TASK.id&&d.knowledgeType==="제도")!;
export const ISA_SLOTS=[
 {key:"age_group",label:"연령 범주",format:"성인 / 미성년",aliases:"연령, 나이, 만 나이",options:["성인","미성년"]},
 {key:"income_confirmed",label:"직전 연도 근로소득",format:"확인됨 / 미확인",aliases:"급여소득, 아르바이트 소득",options:["확인됨","미확인"]},
 {key:"tax_review",label:"금융소득종합과세 대상 여부",format:"확인 완료 / 검토 필요",aliases:"금융소득 과세 확인, 종합과세 검토",options:["확인 완료","검토 필요"]}
] as const;
export const ISA_BRANCHES=ISA_SLOTS[0].options.flatMap(age=>ISA_SLOTS[1].options.flatMap(income=>ISA_SLOTS[2].options.map(tax=>({age,income,tax,result:tax==="검토 필요"?"추가 확인":age==="미성년"&&income==="미확인"?"서류 보완":"담당자 검토",source:isaSource.id}))));
export const ISA_VALUES=[
 {item:"신청 검토 목표",value:"4영업일",source:isaSource.id,valid:"2026-10-01 ~ 시연 종료"},
 {item:"제출서류 점검 목표",value:"2영업일",source:isaSource.id,valid:"2026-10-01 ~ 시연 종료"}
];
Object.assign(isaSource,{title:"ISA 신청 검토 기준 예시.pdf",format:"PDF",date:"2026-10-01",excerpt:"[시연용 제도] 실제 ISA 가입 자격이나 법령을 나타내지 않는다. 신청 검토 목표 4영업일, 제출서류 점검 목표 2영업일. 금융소득종합과세 확인이 검토 필요이면 추가 확인으로 분기한다. 확인 완료인 경우 미성년이고 근로소득 미확인이면 서류 보완, 나머지는 담당자 검토로 분기한다. 모든 분기는 실제 가입 가능 여부가 아니라 시연용 업무 상태이다."});
export function resolveDemoIsa(age:string,income:string,tax:string){
 const slots=[age,income,tax];
 const missing=ISA_SLOTS.filter((s,i)=>!s.options.some(v=>v===slots[i])).map(s=>s.label);
 if(missing.length)return {result:"추가 슬롯 확인 필요",missing,source:null};
 const match=ISA_BRANCHES.find(b=>b.age===age&&b.income===income&&b.tax===tax);
 return {result:match?.result||"현업 확인 필요",missing,source:match?.source||null};
}
export const ISA_QA=[
 {question:"미성년·근로소득 확인됨, 과세 여부 미확인 시?",age:"미성년",income:"확인됨",tax:"",expected:"추가 슬롯 확인 필요"},
 {question:"성인·소득 확인됨·과세 확인 완료 시?",age:"성인",income:"확인됨",tax:"확인 완료",expected:"담당자 검토"},
 {question:"미성년·소득 미확인·과세 확인 완료 시?",age:"미성년",income:"미확인",tax:"확인 완료",expected:"서류 보완"},
 {question:"성인·소득 미확인·과세 검토 필요 시?",age:"성인",income:"미확인",tax:"검토 필요",expected:"추가 확인"}
];

// Preserve unrelated saved edits; remove references to the retired channel from browser state.
export function containsRemovedDemoSource(value:unknown):boolean{
 if(typeof value==="string")return /mattermost/i.test(value)||(value.match(/\bDOC-\d{5}\b/g)||[]).some(key=>removedDocumentIds.has(key));
 if(Array.isArray(value))return value.some(containsRemovedDemoSource);
 if(value&&typeof value==="object")return Object.entries(value).some(([key,v])=>containsRemovedDemoSource(key)||containsRemovedDemoSource(v));
 return false;
}
export function readDemoStorage(raw:string,workspace=false){
 const parsed=JSON.parse(raw,(_key,value)=>typeof value==="string"?value.replace(/\[\uAC00\uC0C1\]\s*/g,"").replace(/\uAC00\uC0C1(?:\uC758)?\s*/g,""):value);
 if(workspace&&parsed&&typeof parsed==="object"){
  const added:DocumentRecord[]=Array.isArray(parsed.added)?parsed.added:[];
  const kept=added.filter(doc=>doc&&CHANNELS.includes(doc.channel)&&!containsRemovedDemoSource(doc));
  const rejected=new Set(added.filter(doc=>!kept.includes(doc)).map(doc=>doc?.id));
  parsed.added=kept;
  if(parsed.patches&&typeof parsed.patches==="object")parsed.patches=Object.fromEntries(Object.entries(parsed.patches).filter(([key,value])=>!rejected.has(key)&&!containsRemovedDemoSource(key)&&!containsRemovedDemoSource(value)));
  if(Array.isArray(parsed.runs))parsed.runs=parsed.runs.filter((run:unknown)=>!containsRemovedDemoSource(run)&&![...rejected].some(key=>typeof key==="string"&&JSON.stringify(run).includes(key)));
  return parsed;
 }
 if(containsRemovedDemoSource(parsed))throw new Error("Retired demo source");
 return parsed;
}
