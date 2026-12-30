import {OPS_KINDS,OPS_STORAGE,validOps,affectedKnowledge,type OpsKind} from "./demo-ops-data.ts";
export type Cell=string|number|boolean|null;
export type Row=Record<string,unknown>;
export type Field={key:string;label:string;type:"text"|"enum"|"int"|"date";options?:readonly string[];min?:number;max?:number};
const t=(key:string,label:string):Field=>({key,label,type:"text"});
const e=(key:string,label:string,options:readonly string[]):Field=>({key,label,type:"enum",options});
const n=(key:string,label:string,min=0,max=100):Field=>({key,label,type:"int",min,max});
const d=(key:string,label:string):Field=>({key,label,type:"date"});
export const EXCEL_SHEETS=[
 {name:"문서 인벤토리",source:"docs",fields:[t("owner","담당자"),t("category","문서 분류"),t("version","버전"),d("date","시행일"),e("security","보안등급",["공개","사내","기밀","대외비"]),e("grade","활용등급",["A","B","C","D"]),n("score","진단점수"),t("issue","진단 의견")]},
 {name:"업무매뉴얼",source:"manuals",fields:[t("note","검토 의견"),e("status","작업 상태",["미착수","작성","검토"])]},
 {name:"설문",source:"people",fields:[e("survey","응답 상태",["완료","진행","미응답"])]},
 {name:"인터뷰",source:"interviews",fields:[d("date","인터뷰일"),t("topic","주제"),e("status","상태",["완료","예정","후속 확인"]),t("note","의견")]},
 {name:"현업 의견",source:"feedback",fields:[t("topic","의견 제목"),e("status","반영상태",["반영 완료","검토 중","후속 확인"]),t("note","조치 내용")]},
 {name:"산출물",source:"projects",fields:[t("owner","담당자"),n("progress","진척률",0,99),t("note","진척 의견")]},
 {name:"구축 요건",source:"requirements",fields:[t("detail","설계 방향"),e("priority","우선순위",["필수","선택"]),e("status","정의 상태",["정의 완료","검토 중","대기"])]},
 {name:"방법론 에셋",source:"assets",fields:[t("owner","관리 담당"),t("version","버전"),t("body","표준 양식"),t("custom","맞춤 적용 사항")]},
 {name:"업무 단위 정의",source:"tasks",fields:[t("purpose","업무 목적"),t("start","시작 조건"),t("end","종료 조건"),t("inputs","입력 자료"),t("exceptions","예외 기준"),t("owner","업무 책임자"),t("group","포커스 그룹"),d("date","협의일"),t("note","합의 의견")]},
 {name:"방법론 Gap",source:"gap",fields:[t("current","현행 기준"),t("target","목표 기준"),e("decision","판정",["현업 합의 필요","기존 기준 유지","기존 기준 보완","신규 기준 추가","중복 기준 통합"]),t("owner","담당"),t("evidence","근거")]},
 {name:"KMS 연계",source:"kms",fields:[e("structure","문서 구조",["미확인","적합","보완 필요","부적합"]),e("latest","최신성",["미확인","적합","보완 필요","부적합"]),e("access","접근성",["미확인","적합","보완 필요","부적합"]),e("plan","연계 방향",["선행 진단","기존 활용","메타데이터 연계","정비 후 연계","제외 검토"]),t("sync","동기화 기준"),t("versionEvidence","버전 근거"),t("owner","담당")]},
 {name:"실행 일정",source:"schedule",fields:[t("owner","담당"),n("progress","진척률",0,99),n("deadline","완료 목표 주",1,16)]},
 {name:"후속 확산",source:"expansion",fields:[e("difficulty","난이도",["상","중","하"]),n("hours","예상 공수 시간",1,1000),t("owner","운영 담당"),t("education","교육 이관 계획"),d("date","이관 예정일"),e("status","진행 상태",["계획","교육 예정","교육 완료","이관 검토"])]}
,
 {name:"지식 항목 매핑",source:"lineage",fields:[t("manualId","매뉴얼 ID"),t("sourceIds","원천 문서 ID (쉼표)"),t("lawIds","법령 ID (쉼표)"),t("location","원문 위치"),t("rule","판단 기준"),t("exception","예외"),t("regimes","적용 제도 (쉼표)"),d("effective","시행일"),d("expiry","유효기간 종료"),e("audience","이용 대상",["직원용","고객용","공통"]),e("disposition","처리 구분",["반영","중복","제외","보완"])]},
 {name:"법령 변경관리",source:"laws",fields:[t("sourceId","원천 문서 ID"),t("clause","조항"),t("version","버전"),d("effective","시행일"),d("expiry","유효기간 종료"),t("owner","전문부서"),t("change","변경 내용")]},
 {name:"현업 검토 요청",source:"reviews",fields:[t("manualId","매뉴얼 ID"),t("sourceIds","근거 문서 ID (쉼표)"),t("owner","담당자"),d("due","회신 기한"),t("question","확인 질문"),t("before","변경 전"),t("after","변경 후 / 제안")]},
 {name:"골든셋",source:"gold",fields:[t("question","질문"),t("answer","기대 답변"),t("expected","정답 근거 ID (쉼표)"),t("group","질문 그룹"),e("dataset","데이터 구분",["작성용","검증용"]),e("difficulty","난이도",["상","중","하"]),n("frequency","빈도",1,1000000),t("beforeRanked","정비 전 검색 ID (순위순)"),t("afterRanked","정비 후 검색 ID (순위순)"),e("beforeCoverage","정비 전 커버리지",["미평가","답변 가능","부분 가능","불가능"]),e("afterCoverage","정비 후 커버리지",["미평가","답변 가능","부분 가능","불가능"]),e("beforeAnswer","정비 전 채점",["미평가","정답","오답"]),e("afterAnswer","정비 후 채점",["미평가","정답","오답"]),t("note","채점 근거")]},
 {name:"표준 용어 사전",source:"terms",fields:[t("standard","표준 용어"),t("aliases","동의어·약어"),t("definition","정의"),t("owner","담당자")]},
 {name:"전처리 보정",source:"parsing",fields:[t("sourceId","원천 문서 ID"),e("strategy","처리 방식",["PDF 텍스트","레이아웃·표","OCR·이미지","HTML·링크","문서 구조"]),t("original","원문"),t("extracted","추출 결과"),t("corrected","보정 결과"),t("owner","담당자"),t("note","보정 사유")]},
 {name:"지식 보안 정책",source:"securityPolicy",fields:[t("sourceIds","원천 문서 ID (쉼표)"),e("audience","이용 대상",["직원용","고객용","공통"]),e("aiUse","AI 활용",["금지","별도 승인","권한별 허용"]),t("owner","담당자"),t("reason","보안 판단 근거")]}
] as const;
export type Source=typeof EXCEL_SHEETS[number]["source"];
export type ExcelRow={row:number;values:Cell[]};
export type ExcelSheet={name:string;header:Cell[];rows:ExcelRow[]};
export type Sources=Record<Source,Row[]>;
export type Change={sheet:string;row:number;id:string;label:string;old:Row;values:Row};
export type ImportPlan={changes:Change[];errors:string[];skipped:number};
export function excelHeader(s:typeof EXCEL_SHEETS[number]){return ["ID","대상명(참고)",...s.fields.map(f=>f.label)]}
function fieldValue(f:Field,v:Cell):unknown{
 if(f.type==="text"){if(typeof v!=="string"&&typeof v!=="number")throw Error("문자 입력");const x=String(v).trim();if(x.length>12000)throw Error("최대 12,000자");return x;}
 if(f.type==="enum"){if(typeof v!=="string"||!f.options!.includes(v.trim()))throw Error("허용값: "+f.options!.join(" / "));return v.trim();}
 if(f.type==="int"){const x=typeof v==="number"?v:typeof v==="string"&&/^\d+$/.test(v.trim())?Number(v):NaN;if(!Number.isInteger(x)||x<f.min!||x>f.max!)throw Error(f.min+"~"+f.max+"의 정수");return x;}
 let date:string;
 if(typeof v==="number"&&Number.isInteger(v)&&v>=61&&v<=100000){date=new Date(Date.UTC(1899,11,30)+v*86400000).toISOString().slice(0,10);}else if(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v.trim()))date=v.trim();else throw Error("날짜 YYYY-MM-DD");
 const parsed=new Date(date+"T00:00:00Z");if(!Number.isFinite(+parsed)||parsed.toISOString().slice(0,10)!==date)throw Error("유효한 날짜 입력");return date;
}
const blank=(v:Cell|undefined)=>v==null||typeof v==="string"&&!v.trim();
export function planExcel(sheets:ExcelSheet[],sources:Sources):ImportPlan{
 const changes:Change[]=[],errors:string[]=[],seen=new Set<string>();let skipped=0,recognized=0;
 for(const sheet of sheets){
  const def=EXCEL_SHEETS.find(s=>s.name===sheet.name);if(!def){if(sheet.name!=="작성 안내")errors.push(sheet.name+": 지원하지 않는 시트");continue;}recognized++;
  const header=excelHeader(def);
  if(header.some((h,i)=>sheet.header[i]!==h)||sheet.header.slice(header.length).some(v=>!blank(v))){errors.push(sheet.name+": 5행의 열 제목 또는 순서 불일치");continue;}
  const byId=new Map(sources[def.source].map(r=>[String(r.id),r]));
  for(const row of sheet.rows){
   const vals=row.values,loc=sheet.name+" "+row.row+"행";
   if(vals.slice(2).every(blank)){skipped++;continue;}
   if(vals.slice(header.length).some(v=>!blank(v))){errors.push(loc+": 정의되지 않은 열에 입력");continue;}
   const id=typeof vals[0]==="string"?vals[0].trim():"",record=byId.get(id),key=def.source+":"+id;
   const ops=OPS_KINDS.includes(def.source as OpsKind);
   if(!id||(!record&&!ops)){errors.push(loc+": 등록된 ID가 아님 ("+id+")");continue;}
   if(seen.has(key)){errors.push(loc+": 동일 ID 중복 수정 ("+id+")");continue;}seen.add(key);
   const prior=record??{},values:Row={},old:Row={};let valid=true;
   if(!record&&ops){const label=typeof vals[1]==="string"?vals[1].trim():"";if(!label){errors.push(loc+": 신규 대상명 입력 필요");valid=false;}values.label=label;}
   def.fields.forEach((f,i)=>{const cell=vals[i+2];if(blank(cell))return;try{const x=fieldValue(f,cell!);if(prior[f.key]!==x){values[f.key]=x;old[f.key]=prior[f.key]??"";}}catch(err){errors.push(loc+" · "+f.label+": "+(err as Error).message);valid=false;}});
   if(def.source==="schedule"&&typeof values.deadline==="number"&&values.deadline<Number(prior.start)){errors.push(loc+": 완료 목표 주가 시작 주보다 빠릅니다.");valid=false;}
   if(valid&&Object.keys(values).length)changes.push({sheet:sheet.name,row:row.row,id,label:String(prior.label??values.label??id),values,old});else if(valid)skipped++;
  }
 }
 const projectedLaws=[...(sources.laws??[])];for(const c of changes.filter(c=>c.sheet==="법령 변경관리")){const i=projectedLaws.findIndex(r=>r.id===c.id);if(i>=0)projectedLaws[i]={...projectedLaws[i],...c.values};else projectedLaws.push({id:c.id,...c.values});}
 for(const c of changes){const def=EXCEL_SHEETS.find(s=>s.name===c.sheet)!;if(OPS_KINDS.includes(def.source as OpsKind)){const prior=sources[def.source].find(r=>r.id===c.id)??{};for(const err of validOps(def.source as OpsKind,{...prior,...c.values,id:c.id},sources.docs,sources.manuals,projectedLaws))errors.push(c.sheet+" "+c.row+"행: "+err);}}
 if(!recognized)errors.push("지원되는 입력 시트가 없습니다.");
 return {changes,errors,skipped};
}
export type Batch=Record<string,Row>;
export function makeExcelBatch(plan:ImportPlan,sources:Sources,patches:Batch):Batch{
 if(plan.errors.length)throw Error("오류 수정 후 다시 검증하세요.");
 const out:Batch={},merge=(id:string,values:Row)=>{out[id]={...out[id],...values}};
 const replace=(source:Source,key:string,container:string,id:string,v:Row)=>{const rows=(out[key]?.[container]??patches[key]?.[container]??sources[source]) as Row[];merge(key,{[container]:rows.map(r=>String(r.id??r.label??r.channel)===id?{...r,...v}:r)});};
 for(const c of plan.changes){
  const def=EXCEL_SHEETS.find(s=>s.name===c.sheet)!;const v={...c.values};
  if(OPS_KINDS.includes(def.source as OpsKind)){
   const key=OPS_STORAGE(def.source),rows=(out[key]?.rows??patches[key]?.rows??sources[def.source]) as Row[],prior=rows.find(r=>r.id===c.id);
   const status=def.source==="reviews"?"검토 요청":def.source==="securityPolicy"?"미승인":"검토 대기";
   const edited:Row={...prior,...v,id:c.id,status,...(def.source==="reviews"?{history:[...((prior?.history as Row[])??[]),{time:new Date().toISOString(),action:"Excel 수정 · 재검토 요청",before:prior?.after??"",after:v.after??prior?.after??""}],level:"담당자"}:{})};
   merge(key,{rows:prior?rows.map(r=>r.id===c.id?edited:r):[...rows,edited]});
   const invalidate=(id:unknown)=>{if(typeof id!=="string"||!sources.manuals.some(m=>m.id===id))return;merge(id,{status:"검토",note:"지식·검토 변경으로 재검증 필요"});merge("ADV-QUALITY-"+id,{decision:"미검증"});merge("DEL-RECON-"+id,{confirmed:false});merge("DEL-APPROVAL-"+id,{steps:Array.from({length:6},()=>({status:"대기",reviewer:"",note:""}))});};
   if(def.source==="lineage"||def.source==="reviews"){invalidate(prior?.manualId);invalidate(edited.manualId);}
   if(def.source==="laws")affectedKnowledge(edited,(out[OPS_STORAGE("lineage")]?.rows??sources.lineage??[]) as Row[]).forEach(r=>invalidate(r.manualId));
   continue;
  }
  if(def.source==="docs"){
   if(v.grade){v.migration=({A:"이관 후보",B:"정비 후 이관",C:"변환 후 이관",D:"제외"} as Row)[String(v.grade)];v.status=v.grade==="D"?"제외":"대기";}
   merge(c.id,v);
  }else if(def.source==="manuals"){
   merge(c.id,{...v,status:v.status??"검토"});merge("ADV-QUALITY-"+c.id,{decision:"미검증"});merge("DEL-RECON-"+c.id,{confirmed:false});merge("DEL-APPROVAL-"+c.id,{steps:Array.from({length:6},()=>({status:"대기",reviewer:"",note:""}))});
  }else if(def.source==="assets")replace("assets","DEL-ASSETS","items",c.id,{...v,applied:false});
  else if(def.source==="tasks")merge("DEL-WORK-"+c.id,{...v,status:"초안"});
  else if(def.source==="gap")replace("gap","DEL-GAP","rows",c.id,v);
  else if(def.source==="kms")replace("kms","DEL-KMS","rows",c.id,v);
  else if(def.source==="schedule")replace("schedule","DEL-SCHEDULE","items",c.id,v);
  else if(def.source==="expansion")merge("DEL-EXP-"+c.id,{...v,handover:false});
  else merge(c.id,v);
 }
 return out;
}
