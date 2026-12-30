/** Observed document structure and explainable, non-authoritative readiness recommendation. */
export type StructureUnit={location:string;kind:"본문"|"제목"|"표"|"페이지"|"슬라이드"|"시트";text:string};
export type Structure={format:string;units:StructureUnit[];pages:number|null;sampledPages:number|null;images:number|null;tables:number|null;headings:number|null;paragraphs:number;emptyPages:number;limited:boolean;notes:string[]};
export type Meta={owner:string;version:string;date:string;security:string;taskId:string};
export type Finding={area:string;status:"충족"|"확인"|"보완";evidence:string;action:string;deduction:number};
export type Diagnosis={grade:"A"|"B"|"C"|"D";score:number;routes:string[];findings:Finding[];characters:number;sensitive:number;sensitiveKinds:string[];chunks:number;missingMeta:string[]};
export type DiagnosisRecord={id:string;filename:string;format:string;bytes:number;digest:string;structure:Omit<Structure,"units">;diagnosis:Diagnosis;meta:Meta;at:string;status:"검토 필요"|"진단 검토 완료";reviewer:string;note:string;ai?:{model:string;summary:string;issues:string[];actions:string[]};related?:{id:string;score:number;kind:string}[];conflicts?:{a:string;b:string;topic:string;valuesA:string[];valuesB:string[]}[]};
export const DIAG_PREFIX="ENG-DIAG-";
export const MAX_CHARS=100000;
export const blanks=():Structure=>({format:"",units:[],pages:null,sampledPages:null,images:null,tables:null,headings:null,paragraphs:0,emptyPages:0,limited:false,notes:[]});
export const textOf=(s:Structure)=>s.units.map(u=>u.text).join("\n");
const patterns:[string,RegExp][]=[
 ["이메일",/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi],
 ["전화번호",/(?:\+82[- ]?|0)(?:1[016789]|2|[3-6]\d)[- .]?\d{3,4}[- .]?\d{4}\b/g],
 ["주민등록번호 형태",/\b\d{6}[- ]?[1-8]\d{6}\b/g],
 ["긴 숫자열·계좌번호 후보",/\b\d{3,6}(?:[- ]\d{2,6}){1,3}\b|\b\d{10,16}\b/g]
];
export function maskSensitive(text:string){
 let masked=text,count=0;const kinds:string[]=[];
 for(const [name,r] of patterns){let n=0;masked=masked.replace(r,()=>{n++;return "["+name+" 마스킹]";});if(n){count+=n;kinds.push(name);}}
 return {masked,count,kinds};
}
export function diagnose(s:Structure,m:Meta):Diagnosis{
 const text=textOf(s),chars=text.replace(/\s/g,"").length,pii=maskSensitive(text);
 const missingMeta=(["owner","version","date","security","taskId"] as const).filter(k=>!m[k]?.trim()||m[k]==="미확인");
 const findings:Finding[]=[],routes:string[]=[];let score=100;
 const add=(area:string,status:Finding["status"],evidence:string,action:string,penalty=0)=>{findings.push({area,status,evidence,action,deduction:penalty});score-=penalty;};
 if(!chars){add("텍스트 추출","보완","추출된 문자 없음","OCR 또는 원본 형식 재확인",45);routes.push("OCR·이미지/수동 추출");}
 else {add("텍스트 추출",s.emptyPages||s.limited?"확인":"충족",chars+"자 (공백 제외)",s.emptyPages?"무텍스트 페이지 OCR 대상 지정":"텍스트 단위 분할",s.emptyPages?20:s.limited?10:0);routes.push(s.format==="PDF"?"PDF 텍스트 추출":"문서 구조 파싱");}
 if(s.emptyPages&&chars)routes.push("OCR 후보 페이지");
 if((s.tables??0)>0){add("표 구조","확인",s.tables+"개 표 또는 시트 구조","행·열·병합 셀 의미 검수 후 표 단위 청크",8);routes.push("레이아웃·표 구조");}
 else add("표 구조",s.tables===null?"확인":"충족",s.tables===null?"탐지 범위 제한":"표 없음",s.tables===null?"원본 레이아웃 대사":"본문 중심 처리",s.tables===null?5:0);
 if((s.images??0)>0){add("이미지","보완",s.images+"개 이미지 참조/파일","이미지 OCR·캡션·의미 관계 별도 검수",12);routes.push("OCR·이미지");}
 else add("이미지",s.images===null?"확인":"충족",s.images===null?"이미지 개수 미측정":"이미지 없음",s.images===null?"원본 화면 대사":"추가 작업 없음",s.images===null?5:0);
 add("제목·계층",(s.headings??0)>0?"충족":"확인",(s.headings??0)>0?s.headings+"개 제목 후보":"제목 구조 미확인","제목·절·표 단위로 분할하고 원문 위치 유지",(s.headings??0)>0?0:5);
 add("필수 메타데이터",missingMeta.length?"보완":"충족",missingMeta.length?missingMeta.join(", ")+" 미입력":"5개 필수 항목 입력","오너·버전·시행일·보안·업무 지정",missingMeta.length*4);
 add("민감정보 후보",pii.count?"보완":"확인",pii.count?pii.count+"개 패턴 후보 ("+pii.kinds.join(", ")+")":"패턴 탐지 0건 (개인정보 없음의 증명 아님)","현업 및 보안 검토·필요 시 비식별화",pii.count?15:0);
 if(s.limited)add("분석 범위","확인","표본·문자·구조 제한에 도달","전수 검증으로 보완",10);
 const severe=!chars||s.emptyPages>0||(s.images??0)>0||s.limited;
 score=Math.max(0,Math.min(100,score));
 const grade:Diagnosis["grade"]=!chars?"C":severe||score<70?"C":score<95||missingMeta.length||pii.count?"B":"A";
 return {grade,score,routes:[...new Set(routes)],findings,characters:chars,sensitive:pii.count,sensitiveKinds:pii.kinds,chunks:chunkUnits(s.units).length,missingMeta};
}
/** Never split table rows across chunks by merging unrelated sections. Long rows split with retained origin. */
export function chunkUnits(units:StructureUnit[],limit=900){
 const result:{location:string;kind:StructureUnit["kind"];text:string}[]=[];
 for(const u of units){if(!u.text.trim())continue;for(let i=0;i<u.text.length;i+=limit)result.push({location:u.location+(u.text.length>limit?" · "+(Math.floor(i/limit)+1):""),kind:u.kind,text:u.text.slice(i,i+limit)});}
 return result;
}
function grams(s:string){const v=s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,"").slice(0,20000),m=new Map<string,number>();for(let i=0;i<v.length-2;i++){const k=v.slice(i,i+3);m.set(k,(m.get(k)??0)+1);}return m;}
export function similarity(a:string,b:string){const x=grams(a),y=grams(b);let dot=0,xx=0,yy=0;for(const [k,n] of x){xx+=n*n;dot+=n*(y.get(k)??0);}for(const n of y.values())yy+=n*n;return xx&&yy?dot/Math.sqrt(xx*yy):0;}
export function compareDocuments(docs:{id:string;digest:string;text:string;taskId:string}[]){
 const pairs:{a:string;b:string;score:number;kind:string}[]=[];
 for(let i=0;i<docs.length;i++)for(let j=i+1;j<docs.length;j++){const a=docs[i],b=docs[j];if(a.digest&&a.digest===b.digest){pairs.push({a:a.id,b:b.id,score:1,kind:"파일 해시 동일"});continue;}if(a.taskId!==b.taskId)continue;const score=similarity(a.text,b.text);if(score>=0.65)pairs.push({a:a.id,b:b.id,score,kind:"문자열 유사 후보"});}
 return pairs;
}
export function detectConflictCandidates(docs:{id:string;text:string;taskId:string}[]){
 const result:NonNullable<DiagnosisRecord["conflicts"]>=[];
 const rules=[{topic:"기한 표현",regex:/\d+\s*(?:영업일|일)\s*(?:이내)?/g},{topic:"승인권자 표현",regex:/(?:팀장|부서장|본부장)\s*승인/g}];
 for(let i=0;i<docs.length;i++)for(let j=i+1;j<docs.length;j++){
  const a=docs[i],b=docs[j];if(a.taskId!==b.taskId)continue;
  for(const rule of rules){const extract=(text:string)=>[...new Set((text.match(rule.regex)??[]).map(v=>v.replace(/\s+/g,"").replace(/이내$/,"")))];const x=extract(a.text),y=extract(b.text);if(x.length&&y.length&&(x.some(v=>!y.includes(v))||y.some(v=>!x.includes(v))))result.push({a:a.id,b:b.id,topic:rule.topic,valuesA:x,valuesB:y});}
 }
 return result;
}
export function diagnosisSheets(records:DiagnosisRecord[]){
 return [
 {name:"실문서 진단 결과",headers:["진단 ID","파일명","형식","바이트","SHA256","업무 ID","등급 후보","점수","추출 문자","페이지","분석 페이지","표","이미지","무텍스트 페이지","처리 경로","민감정보 후보","상태","검토자","검토 의견","시각"],rows:records.map(r=>[r.id,r.filename,r.format,r.bytes,r.digest,r.meta.taskId,r.diagnosis.grade,r.diagnosis.score,r.diagnosis.characters,r.structure.pages,r.structure.sampledPages,r.structure.tables,r.structure.images,r.structure.emptyPages,r.diagnosis.routes.join(", "),r.diagnosis.sensitive,r.status,r.reviewer,r.note,r.at])},
 {name:"실문서 조치 목록",headers:["진단 ID","영역","판정","근거","조치","감점"],rows:records.flatMap(r=>r.diagnosis.findings.map(f=>[r.id,f.area,f.status,f.evidence,f.action,f.deduction??0]))},
 {name:"실문서 유사·AI 검토",headers:["진단 ID","관련 ID·모델","유형","점수·요약","액션"],rows:records.flatMap(r=>[...(r.related??[]).map(x=>[r.id,x.id,x.kind,Math.round(x.score*100), "현업 대조 필요"]),...(r.conflicts??[]).map(c=>[r.id,c.a===r.id?c.b:c.a,c.topic+" 차이",c.valuesA.join("/")+" ↔ "+c.valuesB.join("/"),"적용 조건·유효 기준 현업 대조"]),...(r.ai?[[r.id,r.ai.model,"LLM 검토 후보",r.ai.summary+" / "+r.ai.issues.join(" / "),r.ai.actions.join(" / ")]]:[])])}
 ];
}
