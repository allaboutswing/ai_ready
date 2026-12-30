"use client";
import {useMemo,useState} from "react";
import {ArrowRight,CheckCircle2,FilePlus,Search,ShieldCheck} from "lucide-react";
import {EXCEL_SHEETS,type Batch,type Row} from "./demo-excel-data";
import {OPS_PREFIX,OPS_STORAGE,opsRows,validOps,inheritedSecurity,affectedKnowledge,goldReport,nextReview,words,type OpsKind} from "./demo-ops-data";
type Props={docs:Row[];manuals:Row[];patches:Batch;applyBatch:(b:Batch,summary:string)=>void;kind:OpsKind};
const copy=(x:Row)=>({...x});
const str=(v:unknown)=>String(v??"");
const definitions:Record<OpsKind,{title:string;desc:string;columns:string[]}>={
 lineage:{title:"지식 항목 및 원문 매핑",desc:"개별 판단 기준마다 원천·조항·매뉴얼을 연결합니다. 동일 매뉴얼에 여러 지식 항목을 등록할 수 있습니다.",columns:["manualId","sourceIds","location","rule","disposition"]},
 laws:{title:"법령·내규 변경관리",desc:"전문부서가 입력한 개정 정보를 기반으로 영향받는 지식과 매뉴얼을 찾고 검토 요청을 생성합니다. 법령 API 자동 수집은 하지 않습니다.",columns:["clause","version","effective","owner"]},
 reviews:{title:"My Work · 현업 검토 관리",desc:"확인 질문과 근거를 제공하고 승인·수정 요청·보류를 기록합니다. 변경 전후 및 담당자·부서장·협의체 조정 이력을 남깁니다.",columns:["manualId","owner","due","level","question"]},
 gold:{title:"골든셋 및 정비 전후 평가",desc:"작성용과 검증용을 분리하고 입력한 정답 근거·순위·채점 결과를 계산합니다. 검색이나 LLM 호출은 실행하지 않습니다.",columns:["question","dataset","frequency","beforeAnswer","afterAnswer"]},
 terms:{title:"표준 용어 및 동의어 사전",desc:"현업 용어, 약어와 표준 용어를 관리합니다. 같은 표준 용어에 동의어를 등록할 수 있습니다.",columns:["standard","aliases","owner"]},
 parsing:{title:"전처리 결과 비교 · 수동 보정",desc:"원문과 추출 결과를 직접 입력하여 표·이미지·문단의 누락과 구조 보정 이력을 관리합니다. 자동 파싱 엔진은 연결하지 않습니다.",columns:["sourceId","strategy","owner","note"]},
 securityPolicy:{title:"지식 보안 · 파생자산 권한 상속",desc:"연결한 원천 중 가장 제한적인 보안등급을 계산하고 고객용 공개 승인 조건을 점검합니다. 실제 검색 권한이나 외부 전송 차단이 아닙니다.",columns:["sourceIds","audience","aiUse","owner"]}
};
const stageLabels=["자료 요청","초안 작성","원문·품질 대사","현업 검토","반영 공유"];
function resetApproval(batch:Batch,manualId:unknown,manuals:Row[]){if(typeof manualId!=="string"||!manuals.some(m=>m.id===manualId))return;
 batch[manualId]={status:"검토",note:"지식·검토 변경 · 재검증 필요"};batch["ADV-QUALITY-"+manualId]={decision:"미검증"};batch["DEL-RECON-"+manualId]={confirmed:false};batch["DEL-APPROVAL-"+manualId]={steps:Array.from({length:6},()=>({status:"대기",reviewer:"",note:""}))};
}
export function OpsPanel(p:Props){
 const {kind,docs,manuals,patches}=p,def=EXCEL_SHEETS.find(d=>d.source===kind)!,info=definitions[kind];
 const rows=useMemo(()=>opsRows(kind,patches,docs,manuals),[kind,patches,docs,manuals]),laws=opsRows("laws",patches,docs,manuals),lineage=opsRows("lineage",patches,docs,manuals);
 const [selected,setSelected]=useState(""),[draft,setDraft]=useState<Row|null>(null),[filter,setFilter]=useState(""),[notice,setNotice]=useState(""),[reviewer,setReviewer]=useState(""),[opinion,setOpinion]=useState(""),[k,setK]=useState(5),[due,setDue]=useState(""),[page,setPage]=useState(0);
 const current=rows.find(r=>r.id===selected)||rows[0],v=draft??current,editing=!!draft;
 const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(filter.toLowerCase()));const shown=filtered.slice(page*10,page*10+10);
 const status=(r:Row)=>kind==="securityPolicy"&&r.status==="시연 공개 승인"&&inheritedSecurity(words(r.sourceIds),docs)!=="공개"?"재검토 필요":str(r.status||"");
 function edit(key:string,value:unknown){setDraft(x=>({...x??current,[key]:value}));setNotice("");}
 function choose(r:Row){setSelected(str(r.id));setDraft(null);setNotice("");setOpinion("");}
 function newRow(){const m=manuals[0],d=docs.find(x=>x.id===m?.sourceId)||docs[0];setDraft({id:OPS_PREFIX[kind]+"-"+Date.now(),label:"",manualId:m?.id,sourceId:d?.id,sourceIds:d?.id,expected:d?.id,audience:"직원용",disposition:"반영",aiUse:"별도 승인",dataset:"검증용",difficulty:"중",frequency:1,beforeCoverage:"미평가",afterCoverage:"미평가",beforeAnswer:"미평가",afterAnswer:"미평가",strategy:"레이아웃·표"});setNotice("");}
 function save(){
  if(!v)return;const errors=validOps(kind,v,docs,manuals,laws);if(errors.length){setNotice(errors.join(" / "));return;}
  const prior=rows.find(r=>r.id===v.id),next:Row={id:v.id,label:v.label,...Object.fromEntries(def.fields.map(f=>[f.key,v[f.key]??""])),status:kind==="reviews"?"검토 요청":kind==="securityPolicy"?"미승인":"검토 대기",updatedAt:new Date().toISOString()};
  if(kind==="reviews"){next.level="담당자";next.history=[...((prior?.history as Row[])??[]),{time:new Date().toISOString(),action:"검토 요청",before:prior?.after??"",after:next.after}];}
  const batch:Batch={[OPS_STORAGE(kind)]:{rows:prior?rows.map(r=>r.id===next.id?next:r):[...rows,next]}};
  if(["lineage","reviews"].includes(kind)){resetApproval(batch,prior?.manualId,manuals);resetApproval(batch,next.manualId,manuals);}
  if(kind==="laws"){for(const l of affectedKnowledge(next,lineage))resetApproval(batch,l.manualId,manuals);}
  p.applyBatch(batch,info.title+" · "+str(next.id)+" 저장");setSelected(str(next.id));setDraft(null);setNotice("저장했습니다. 검토 상태가 초기화되었습니다.");
 }
 function action(nextStatus:string){
  if(!current||editing||!reviewer.trim()||!opinion.trim())return;
  const next:Row={...current,status:nextStatus,reviewer,noteReview:opinion,reviewedAt:new Date().toISOString(),history:[...((current.history as Row[])??[]),{time:new Date().toISOString(),reviewer,action:nextStatus,note:opinion,before:current.before,after:current.after}]};
  const b:Batch={[OPS_STORAGE(kind)]:{rows:rows.map(r=>r.id===current.id?next:r)}};
  if(kind==="reviews"&&nextStatus!=="승인")resetApproval(b,current.manualId,manuals);
  p.applyBatch(b,info.title+" · "+nextStatus);setOpinion("");setNotice(nextStatus+" 기록 완료");
 }
 function escalate(){if(!current||editing||current.status==="승인"||!reviewer.trim()||!opinion.trim()||current.level==="협의체")return;
  const level=current.level==="담당자"?"부서장":"협의체";
  const next={...current,level,history:[...((current.history as Row[])??[]),{time:new Date().toISOString(),reviewer,action:level+" 조정 요청",note:opinion}]};
  p.applyBatch({[OPS_STORAGE(kind)]:{rows:rows.map(r=>r.id===current.id?next:r)}},"현업 이견 · "+level+" 조정");setOpinion("");setNotice(level+" 조정 요청 기록");
 }
 function impact(){if(!current||editing||!due||!reviewer.trim()||!opinion.trim())return;const affected=affectedKnowledge(current,lineage).filter(l=>l.disposition!=="제외"),existing=opsRows("reviews",patches,docs,manuals),now=new Date().toISOString();
  const additions=affected.filter(l=>!existing.some(r=>r.impactKey===str(current.id)+":"+str(current.version)+":"+str(l.id))).map((l,i)=>({id:"REV-"+Date.now()+"-"+i,label:"개정 검토 · "+str(l.label),manualId:l.manualId,sourceIds:l.sourceIds,owner:current.owner,due,question:str(current.change),before:l.rule,after:"전문부서 판단 및 개정 기준 확인 필요",status:"검토 요청",level:"담당자",impactKey:str(current.id)+":"+str(current.version)+":"+str(l.id),history:[{time:now,reviewer,action:"법령 변경 영향 검토",note:opinion}]}));
  if(!additions.length){setNotice("새로 생성할 영향 검토 요청이 없습니다.");return;}
  const b:Batch={[OPS_STORAGE("reviews")]:{rows:[...existing,...additions]},[OPS_STORAGE("laws")]:{rows:rows.map(r=>r.id===current.id?{...r,status:"영향 검토 요청",reviewer,noteReview:opinion}:r)}};
  for(const a of additions)resetApproval(b,a.manualId,manuals);
  p.applyBatch(b,"법령 변경 · "+additions.length+"건 검토 요청");setNotice(additions.length+"건의 현업 검토 요청을 생성했습니다.");
 }
 const report=kind==="gold"?goldReport(rows,k):null;
 const today=new Date().toISOString().slice(0,10);
 return <section className="card adv-panel delivery-panel ops-panel">
  <div className="viz-head"><div><div className="section-title">{info.title}</div><p className="adv-note">{info.desc}</p></div><button className="btn primary" onClick={newRow}><FilePlus size={16}/> 신규 등록</button></div>
  {kind==="reviews"&&<><div className="ops-week">{stageLabels.map((v,i)=><div key={v}><span>{["월","화","수","목","금"][i]}</span><b>{v}</b></div>)}</div><div className="delivery-metrics"><div><span>검토 대기</span><strong>{rows.filter(r=>r.status==="검토 요청").length}</strong></div><div><span>기한 초과 미완료</span><strong>{rows.filter(r=>r.status!=="승인"&&str(r.due)<today).length}</strong></div><div><span>승인 기록</span><strong>{rows.filter(r=>r.status==="승인").length}</strong></div></div></>}
  {report&&<><div className="delivery-metrics"><div><span>검증용 질문</span><strong>{report.validation}</strong></div><div><span>쌍체 평가 완료</span><strong>{report.evaluated}</strong></div><div><span>정비 후 오답 전환</span><strong>{report.regressions.length}</strong></div></div><label className="adv-field">Top K<input aria-label="골든셋 Top K" type="number" min={1} max={50} value={k} onChange={e=>setK(Math.max(1,Math.min(50,Math.trunc(Number(e.target.value)||1))))}/></label>{report.leakage?<p className="excel-error-text">작성용·검증용에 동일 질문 또는 질문 그룹이 포함되어 비교를 차단합니다.</p>:report.before&&report.after?<div className="adv-table"><table><thead><tr><th>평가 지표</th><th>정비 전</th><th>정비 후</th><th>변화</th></tr></thead><tbody>{["지식 커버리지 (%)","빈도 가중 커버리지 (%)","Hit@K (%)","Recall@K (%)","MRR@K","답변 정확도 (%)"].map((l,i)=><tr key={l}><td>{l}</td><td>{report.before![i].toFixed(i===4?3:1)}</td><td>{report.after![i].toFixed(i===4?3:1)}</td><td>{(report.after![i]-report.before![i]).toFixed(i===4?3:1)}</td></tr>)}</tbody></table></div>:<p className="adv-note">정비 전후 평가를 입력하면 비교 지표를 계산합니다.</p>}{!!report.regressions.length&&<p className="excel-error-text">오답 전환: {report.regressions.join(", ")}</p>}</>}
  <div className="ops-search"><Search size={16}/><input aria-label={info.title+" 검색"} placeholder="ID, 업무, 담당자 검색" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}/></div>
  <div className="adv-table"><table><thead><tr><th>대상 / ID</th>{info.columns.map(c=><th key={c}>{c==="level"?"조정 단계":def.fields.find(f=>f.key===c)?.label??c}</th>)}<th>상태</th></tr></thead><tbody>{shown.map(r=><tr key={str(r.id)} className={current?.id===r.id?"ops-selected":""}><td><button className="text-link" onClick={()=>choose(r)}>{str(r.label)}</button><small>{str(r.id)}</small></td>{info.columns.map(c=><td key={c}>{str(r[c])||"—"}</td>)}<td><span className={"badge "+(status(r)==="승인"||status(r)==="검토 완료"?"green":"blue")}>{status(r)}</span></td></tr>)}</tbody></table></div>
  <div className="adv-actions"><button className="btn" disabled={!page} onClick={()=>setPage(x=>x-1)}>이전</button><span>{filtered.length}건 · {page+1}/{Math.max(1,Math.ceil(filtered.length/10))}</span><button className="btn" disabled={(page+1)*10>=filtered.length} onClick={()=>setPage(x=>x+1)}>다음</button></div>
  {v&&<div className="adv-subcard"><div className="viz-head"><h3>{editing?"등록 / 수정":"상세 정보"} · {str(v.id)}</h3><span className="badge blue">{editing?"편집 중":status(v)}</span></div>
  <div className="adv-form"><label className="adv-field">대상명<input value={str(v.label)} onChange={e=>edit("label",e.target.value)}/></label>{def.fields.map(f=><label className="adv-field" key={f.key}>{f.label}{f.type==="enum"?<select value={str(v[f.key])} onChange={e=>edit(f.key,e.target.value)}><option value="">선택</option>{f.options?.map(o=><option key={o}>{o}</option>)}</select>:f.key==="manualId"?<select value={str(v[f.key])} onChange={e=>edit(f.key,e.target.value)}><option value="">선택</option>{manuals.map(m=><option key={str(m.id)} value={str(m.id)}>{str(m.id)} · {str(m.title)}</option>)}</select>:["original","extracted","corrected","rule","exception","question","answer","change","before","after","note","definition"].includes(f.key)?<textarea value={str(v[f.key])} onChange={e=>edit(f.key,e.target.value)}/>:<input type={f.type==="date"?"date":f.type==="int"?"number":"text"} value={str(v[f.key])} min={f.min} max={f.max} onChange={e=>edit(f.key,f.type==="int"?Number(e.target.value):e.target.value)}/>}</label>)}</div>
  {(kind==="lineage"||kind==="securityPolicy")&&<div className="ops-inheritance"><ShieldCheck size={18}/> 원천 보안등급 상속 <ArrowRight size={15}/> <b>{inheritedSecurity(words(v.sourceIds),docs)}</b><span className="adv-note">청크 · 요약 · AI 지식에 동일 등급 적용 기준</span></div>}
  {kind==="laws"&&<div className="adv-table"><table><thead><tr><th>영향 지식</th><th>매뉴얼</th><th>처리 구분</th></tr></thead><tbody>{affectedKnowledge(v,lineage).map(l=><tr key={str(l.id)}><td>{str(l.label)}<small>{str(l.id)}</small></td><td>{str(l.manualId)}</td><td>{str(l.disposition)}</td></tr>)}</tbody></table></div>}
  {kind==="parsing"&&<div className="adv-two">{[["원문",v.original],["추출 결과",v.extracted],["보정 결과",v.corrected]].map(([name,data])=><div className="adv-subcard" key={str(name)}><b>{str(name)}</b><p style={{whiteSpace:"pre-wrap"}}>{str(data)||"미입력"}</p></div>)}</div>}
  <div className="adv-actions"><button className="btn primary" disabled={!editing} onClick={save}>저장</button><button className="btn" disabled={!editing} onClick={()=>{setDraft(null);setNotice("");}}>취소</button></div>
  {kind!=="gold"&&!editing&&current&&<><div className="adv-divider"/><div className="adv-form"><label className="adv-field">검토자<input value={reviewer} onChange={e=>setReviewer(e.target.value)}/></label><label className="adv-field">판단 근거 / 변경 사유<input value={opinion} onChange={e=>setOpinion(e.target.value)}/></label>{kind==="laws"&&<label className="adv-field">검토 회신 기한<input type="date" value={due} onChange={e=>setDue(e.target.value)}/></label>}</div><div className="adv-actions">
  {kind==="laws"?<button className="btn primary" disabled={!due||!reviewer.trim()||!opinion.trim()} onClick={impact}>영향 대상 검토 요청 생성</button>:kind==="reviews"?<>{["승인","수정 요청","보류","재검토 요청"].map(a=><button className={"btn "+(a==="승인"?"primary":"")} key={a} disabled={!nextReview(str(current.status),a,reviewer,opinion)} onClick={()=>action(nextReview(str(current.status),a,reviewer,opinion)!)}>{a}</button>)}<button className="btn" disabled={current.status==="승인"||current.level==="협의체"||!reviewer.trim()||!opinion.trim()} onClick={escalate}>상위 조정 요청</button></>:kind==="securityPolicy"?<button className="btn primary" disabled={!reviewer.trim()||!opinion.trim()||inheritedSecurity(words(current.sourceIds),docs)!=="공개"||current.audience!=="고객용"||current.aiUse==="금지"} onClick={()=>action("시연 공개 승인")}>고객용 공개 승인 기록</button>:<button className="btn primary" disabled={!reviewer.trim()||!opinion.trim()} onClick={()=>action("검토 완료")}><CheckCircle2 size={16}/> 검토 기록</button>}
  </div>{Array.isArray(current.history)&&<div className="adv-table"><table><thead><tr><th>시각</th><th>처리</th><th>담당</th><th>의견</th></tr></thead><tbody>{(current.history as Row[]).slice().reverse().map((h,i)=><tr key={i}><td>{str(h.time).slice(0,16).replace("T"," ")}</td><td>{str(h.action)}</td><td>{str(h.reviewer)}</td><td>{str(h.note)}</td></tr>)}</tbody></table></div>}</>}
  </div>}
  {notice&&<p role="status" className="ops-notice">{notice}</p>}
 </section>;
}
