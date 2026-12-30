"use client";
import {AssetLibrary,ReconcilePanel} from "./demo-delivery";
import {AuthGate,AccountManagement,SessionControls} from "./demo-auth";
import {OpsPanel} from "./demo-ops";
import type {OpsKind} from "./demo-ops-data";
import {DualManual} from "./demo-enhanced";
import { useEffect, useState } from "react";
import {Search,Settings as SettingsIcon,History,ArrowLeft,ArrowRight,Menu,X} from "lucide-react";
import { DemoProvider, useDemo, ExcelWorkspace, DemoDashboard, DocumentWorkspace, ManualPortfolio, KnowledgeStructureExample, QualityWorkspace, CollaborationWorkspace, ProjectWorkspace, PlatformWorkspace, PoCWorkspace, AgentWorkspace, SettingsWorkspace } from "./demo-workspace";
import { DEMO_STORAGE, TASKS, downloadFile, readDemoStorage } from "./demo-data";
import { makeDemoDraft, demoSource } from "./demo-analysis";
import {NAV_GROUPS,WORK_STAGES,workNavigation,pageLabel} from "./demo-workflow";
import {ManualPackageWorkspace} from "./demo-manual-package";
import {WorkspaceTabs} from "./workspace-tabs";

function WorkGuide({page,navigate}:{page:string;navigate:(p:string)=>void}){
  const flow=workNavigation(page);
  if(!flow)return null;
  const {stage,stageIndex,previous,next}=flow;
  return <section className="work-guide" aria-label="업무 진행 순서">
    <div className="work-guide-copy"><div className="work-guide-stage">업무 흐름 · {String(stageIndex+1).padStart(2,"0")} / {WORK_STAGES.length}</div><strong>{stage.title}</strong><p>{stage.guide}</p><small>완료 확인: {stage.done}</small></div>
    <div className="work-guide-actions"><button type="button" className="btn" onClick={()=>navigate(previous||"Dashboard")}><ArrowLeft size={15}/> {previous?"이전 업무":"대시보드"}{previous&&<small>{pageLabel(previous)}</small>}</button><button type="button" className="btn primary" onClick={()=>navigate(next||"Project Control")}>{next?"다음 업무":"최종 이관 확인"} <ArrowRight size={15}/>{<small>{pageLabel(next||"Project Control")}</small>}</button></div>
  </section>;
}

function Shell({page,setPage,children,onSearch}:{page:string,setPage:(p:string)=>void,children:React.ReactNode,onSearch:(q:string)=>void}) {
  const {store,saved,save,saving,error,load,isAdmin}=useDemo();
  const [query,setQuery]=useState("");
  const [menuOpen,setMenuOpen]=useState(false);
  const navigate=(target:string)=>{setPage(target);setMenuOpen(false);};
  return <div className="app">
    <aside id="studio-sidebar" className={"sidebar workflow-sidebar "+(menuOpen?"menu-open":"")}>
      <button type="button" className="brand brand-home" aria-label="CJ AI-Ready Studio 홈으로 이동" title="홈으로 이동" onClick={()=>{navigate("Dashboard");window.scrollTo({top:0,behavior:"auto"});}}><span className="brand-mark" aria-hidden="true">AI</span><span>CJ AI-Ready Studio</span></button>
      <nav aria-label="업무 메뉴">{NAV_GROUPS.map(group=><div className="work-nav-group" key={group.label}>
        <div className="nav-group">{group.label}</div>
        {group.items.map(([label,description])=><button type="button" key={label} className={"nav work-nav "+(page===label?"active":"")} aria-current={page===label?"page":undefined} onClick={()=>navigate(label)}><span className="dot"/><span className="work-nav-copy"><span>{pageLabel(label,isAdmin)}</span><small>{label==="Account Management"&&!isAdmin?"내 비밀번호 변경":description}</small></span></button>)}
      </div>)}</nav>
    </aside>
    {menuOpen&&<button type="button" className="work-menu-backdrop" aria-label="메뉴 닫기" onClick={()=>setMenuOpen(false)}/>}
    <main className="main">
      <header className="topbar"><button type="button" className="btn work-menu-toggle" aria-label={menuOpen?"업무 메뉴 닫기":"업무 메뉴 열기"} aria-controls="studio-sidebar" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?<X size={21}/>:<Menu size={21}/>}</button>
        <form className="demo-global-search" onSubmit={e=>{e.preventDefault();onSearch(query);}}><input className="search" aria-label="문서 통합 검색" placeholder="문서명·업무 검색..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="btn primary topbar-action" type="submit" aria-label="검색"><Search size={16} aria-hidden="true"/><span>검색</span></button></form>
        <div className="top-actions"><SessionControls canLogout={()=>saved||confirm("저장하지 않은 변경이 있습니다. 로그아웃할까요?")}/>
          <button className="btn primary topbar-action" disabled={saved||saving} onClick={save}>{saving?"저장 중…":saved?"서버 저장 완료":"서버 저장"}</button><button className="btn topbar-action" disabled={saving} onClick={()=>{if(saved||confirm("저장하지 않은 변경을 버리고 서버 데이터를 불러올까요?"))load();}}>새로고침</button><button className="btn topbar-action" aria-label="설정" onClick={()=>setPage("Settings")}><SettingsIcon size={16} aria-hidden="true"/><span>설정</span></button><button className="btn topbar-action topbar-history" title="실행 이력" aria-label={"실행 이력 "+store.runs.length+"건"} onClick={()=>setPage("Agent Center")}><History size={16} aria-hidden="true"/><span>실행 이력</span><b>{store.runs.length}</b></button>
        </div>
      </header>
      <div className="content">{error&&<p role="alert" className="auth-error">{error}</p>}<WorkGuide page={page} navigate={navigate}/>{children}</div>
      <div className="global-demo-note"><b>시연용 데이터</b> · 실제 고객 정보 및 측정 결과가 아닙니다. 업무 변경사항은 서버 저장 버튼으로 공유합니다. 온톨로지·매뉴얼 편집 초안도 함께 저장됩니다.</div>
    </main>
  </div>
}

function Title({name,desc}:{name:string,desc:string}) {
  return <div className="page-title"><div><div className="eyebrow">미래에셋증권</div><h1>{pageLabel(name)}</h1><div className="sub">{desc}</div></div></div>
}

type OntologyHistoryItem = {
  id:string;
  createdAt:string;
  text:string;
  model:string;
  title?:string;
  favorite?:boolean;
  result:OntologyResult;
};

type OntologyResult = {
  workSummary:{
    business:string; subBusiness:string; process:string; task:string; purpose:string; trigger:string;
    procedure:string[]; conditions:string[]; exceptions:string[]; responsibleOrg:string; approver:string;
    inputs:string[]; outputs:string[]; criticalValues:string[];
  };
  entities:{id:string,type:string,name:string,description:string,evidence:string,confidence:number}[];
  relations:{subject:string,predicate:string,object:string,rationale:string,evidence:string,confidence:number}[];
  attributes:{subject:string,predicate:string,value:string,normalizedValue:string,unit:string,evidence:string,confidence:number}[];
  validation:{conforms:boolean,checks:{rule:string,pass:boolean}[]};
  turtle:string;
};


const SAMPLE_ONTOLOGY:OntologyResult = {
  workSummary:{business:"퇴직연금",subBusiness:"계좌관리",process:"계좌이전",task:"퇴직연금 계좌이전 처리",purpose:"계좌 이전 요청 처리 기준 후보 구조화",trigger:"고객의 계좌이전 신청 접수",procedure:["신청 접수","요건 확인","계좌이전 처리","처리결과 안내"],conditions:["신청 정보 및 필수 서류 확인"],exceptions:["예외사항 발생 시 팀장 승인"],responsibleOrg:"연금업무팀",approver:"팀장",inputs:["계좌이전 신청"],outputs:["계좌이전 처리결과"],criticalValues:["지침 A: 3영업일","기존 매뉴얼 B: 5영업일 · 상충 확인 필요","예외 시 팀장 승인 후보"]},
  entities:[
    {id:"business_retirement_pension",type:"Business",name:"퇴직연금",description:"퇴직연금 관련 업무영역",evidence:"퇴직연금 계좌 이전 요청",confidence:0.99},
    {id:"task_account_transfer",type:"Task",name:"계좌이전 처리",description:"고객의 퇴직연금 계좌를 이전하는 업무",evidence:"계좌 이전 요청은 고객의 신청 접수 후 3영업일 이내 처리",confidence:0.98},
    {id:"role_team_leader",type:"Role",name:"팀장",description:"예외사항 승인권자",evidence:"예외사항 발생 시 팀장 승인을 받아 처리",confidence:0.99},
    {id:"doc_pension_manual",type:"Document",name:"연금업무지침 v3.2",description:"계좌이전 업무의 승인된 근거문서",evidence:"업무지침 p.17",confidence:1}
  ],
  relations:[
    {subject:"task_account_transfer",predicate:"belongsTo",object:"business_retirement_pension",rationale:"계좌이전 업무는 퇴직연금 업무영역에 속함",evidence:"퇴직연금 계좌 이전",confidence:0.99},
    {subject:"task_account_transfer",predicate:"approvedBy",object:"role_team_leader",rationale:"예외사항은 팀장 승인이 필요함",evidence:"예외사항 발생 시 팀장 승인을 받아 처리",confidence:0.99},
    {subject:"task_account_transfer",predicate:"groundedIn",object:"doc_pension_manual",rationale:"업무 기준은 연금업무지침을 근거로 함",evidence:"연금업무지침 v3.2 p.17",confidence:1}
  ],
  attributes:[{subject:"task_account_transfer",predicate:"hasDeadline",value:"3영업일 이내",normalizedValue:"3",unit:"business_day",evidence:"3영업일 이내 처리",confidence:0.99}],
  validation:{conforms:true,checks:[{rule:"Task must have source evidence",pass:true},{rule:"Approval-required task should have approver",pass:true},{rule:"Deadline should be normalized",pass:true}]},
  turtle:"@prefix : <https://cj.ai-ready/ontology#> .\n:task_account_transfer a :Task ; :hasDeadline \"3\" ; :approvedBy :role_team_leader ; :groundedIn :doc_pension_manual ."
};

function demoOntology(taskId:string):OntologyResult {
  const {task,docs}=demoSource(taskId);
  if(task.id===TASKS[0].id){
    return {...SAMPLE_ONTOLOGY,
      entities:[...SAMPLE_ONTOLOGY.entities.map(e=>e.type==="Document"?{...e,id:docs[0].id,name:docs[0].title,evidence:docs[0].excerpt}:e),{id:docs[1].id,type:"Document",name:docs[1].title,description:"상충 기준 원문",evidence:docs[1].excerpt,confidence:1}],
      relations:[...SAMPLE_ONTOLOGY.relations.map(r=>r.predicate==="groundedIn"?{...r,object:docs[0].id,evidence:docs[0].excerpt}:r),{subject:"task_account_transfer",predicate:"groundedIn",object:docs[1].id,rationale:"기존 매뉴얼의 다른 처리기한 후보 병기",evidence:docs[1].excerpt,confidence:1}],
      attributes:[...SAMPLE_ONTOLOGY.attributes,{subject:"task_account_transfer",predicate:"hasDeadline",value:"5영업일 이내 (상충 후보)",normalizedValue:"5",unit:"business_day",evidence:docs[1].excerpt,confidence:1}],
      validation:{conforms:false,checks:[{rule:"업무에 원문 근거 연결",pass:true},{rule:"관계의 양 끝 노드 존재",pass:true},{rule:"처리기한 상충 해결",pass:false}]},
      turtle:SAMPLE_ONTOLOGY.turtle.replaceAll("doc_pension_manual",docs[0].id)+`\n:task_account_transfer :hasDeadline "5" ; :groundedIn :${docs[1].id} .`};
  }
  const evidence=docs[0].excerpt;
  const taskNode=task.id, businessNode=task.id+"-business", deptNode=task.id+"-dept", approvalNode=task.id+"-approval", docNode=docs[0].id;
  const entity=(id:string,type:string,name:string,description:string)=>({id,type,name,description,evidence,confidence:0.95});
  return {
    workSummary:{business:task.domain,subBusiness:task.action,process:task.action,task:task.task,purpose:"신청 처리 및 결과 기록",trigger:"신청 접수",procedure:["신청 접수","필수 항목 확인","처리 결과 기록"],conditions:["필수 항목 확인"],exceptions:["예외는 승인권자 확인 후 처리"],responsibleOrg:task.dept,approver:"승인권자(직책 미확인)",inputs:["신청 내용"],outputs:["처리 결과"],criticalValues:["구체적 기한·금액은 원문에 없음"]},
    entities:[entity(taskNode,"Task",task.task,"업무"),entity(businessNode,"Business",task.domain,"업무 영역"),entity(deptNode,"Organization",task.dept,"문서 담당부서"),entity(approvalNode,"Role","승인권자","원문상 승인 역할"),entity(docNode,"Document",docs[0].title,"근거 문서")],
    relations:[{subject:taskNode,predicate:"belongsTo",object:businessNode,rationale:"업무 분류",evidence,confidence:0.95},{subject:taskNode,predicate:"handledBy",object:deptNode,rationale:"담당부서",evidence:docs[0].department,confidence:0.95},{subject:taskNode,predicate:"approvedBy",object:approvalNode,rationale:"예외 승인 역할",evidence,confidence:0.95},{subject:taskNode,predicate:"groundedIn",object:docNode,rationale:"원문 연결",evidence,confidence:1}],
    attributes:[],validation:{conforms:true,checks:[{rule:"업무에 원문 근거 연결",pass:true},{rule:"예외 승인 역할 연결",pass:true},{rule:"관계의 양 끝 노드 존재",pass:true}]},
    turtle:`@prefix : <https://cj.ai-ready/ontology#> .\n:${taskNode} a :Task ; :belongsTo :${businessNode} ; :handledBy :${deptNode} ; :approvedBy :${approvalNode} ; :groundedIn :${docNode} .`
  };
}
const ONTO_KEY=DEMO_STORAGE+":ontology";
const initialResult=demoOntology(TASKS[0].id);
function initialHistory():OntologyHistoryItem[]{
  return [TASKS[0],TASKS[8],TASKS[40]].map((task,i)=>({id:"demo-ontology-"+task.id,createdAt:"2026-12-22T01:0"+i+":00Z",text:demoSource(task.id).docs[0].excerpt,model:"규칙 기반 시연",title:task.task,favorite:i===0,result:demoOntology(task.id)}));
}
function OntologyStudio({goGraph}:{goGraph:(result:OntologyResult)=>void}){
  const [workTab,setWorkTab]=useState("input");
  const {log,store,patch}=useDemo();
  const [text,setText]=useState(demoSource(TASKS[0].id).docs[0].excerpt);
  const [taskId,setTaskId]=useState(TASKS[0].id);
  const [result,setResult]=useState<OntologyResult|null>(initialResult);
  const [history,setHistory]=useState<OntologyHistoryItem[]>(initialHistory);
  const [restored,setRestored]=useState(false);
  const [error,setError]=useState("");
  const [historyQuery,setHistoryQuery]=useState("");
  const [sourceName,setSourceName]=useState(demoSource(TASKS[0].id).docs[0].id);
  useEffect(()=>{
    try{const data=store.patches["STUDIO-ONTOLOGY"]; if(data){if(Array.isArray(data.history))setHistory(data.history.map((item:OntologyHistoryItem)=>({...item,model:"규칙 기반 시연"})));if(data.result)setResult(data.result as OntologyResult);if(data.text)setText(String(data.text));if(data.taskId)setTaskId(String(data.taskId));if(data.sourceName)setSourceName(String(data.sourceName));}}catch{}
    setRestored(true);
  },[]);
  useEffect(()=>{if(restored){const next={text,result,history,taskId,sourceName};if(JSON.stringify(store.patches["STUDIO-ONTOLOGY"])!==JSON.stringify(next))patch("STUDIO-ONTOLOGY",next);}},[text,result,history,taskId,sourceName,restored]);
  function chooseTask(id:string){const data=demoSource(id);setTaskId(id);setText(data.docs[0].excerpt);setSourceName(data.docs[0].id);setError("");}
  function updateHistory(item:OntologyHistoryItem,patch:{title?:string;favorite?:boolean}){setHistory(prev=>prev.map(h=>h.id===item.id?{...h,...patch}:h));}
  function analyze(){
    const next=demoOntology(taskId);
    const item:OntologyHistoryItem={id:"demo-"+Date.now(),createdAt:new Date().toISOString(),text,model:"규칙 기반 시연",result:next,title:next.workSummary.task};
    setResult(next);setHistory(prev=>[item,...prev].slice(0,20));setError("");setWorkTab("structure");window.scrollTo(0,0);log("Ontology Builder",next.workSummary.task+" · Entity "+next.entities.length+", Relation "+next.relations.length+" 관계 후보");
  }
  return <><Title name="Ontology Design" desc="메타데이터·분류체계 기반의 온톨로지 설계를 지원하고 후속 구축 확장 가능성을 검증합니다."/>
<div className="demo-note">후속 사업 확장 검증 기능 · 현재 사업의 계약상 Ontology 시스템 구축 범위와 구분</div><WorkspaceTabs value={workTab} onChange={setWorkTab} tabs={[
{id:"input",label:"원천 지식·생성",content:<>
<div className="grid two">
      <div className="card"><div className="section-title">원천 지식</div><div className="section-sub">업무 원문에서 사전 구성된 관계 후보를 생성합니다. 실제 LLM 호출 또는 SHACL 엔진 실행이 아닙니다.</div>
        <div className="demo-toolbar"><select className="demo-select" aria-label="업무 원문" value={taskId} onChange={e=>chooseTask(e.target.value)}>{TASKS.map(t=><option key={t.id} value={t.id}>{t.task}</option>)}</select></div>
        <div className="security-note">원문과 편집 이력은 서버 저장 시 중앙 워크스페이스에 공유됩니다. 외부 LLM 호출은 하지 않습니다.</div>
        <div className="upload-row"><span>근거 문서: {sourceName}</span></div>
        <textarea className="ontology-input" aria-label="원문" readOnly value={text}/>
        {error&&<div className="api-error">{error}</div>}
        <div className="actions" style={{marginTop:12}}><button className="btn primary" onClick={analyze}>온톨로지 생성 및 저장</button><button className="btn" onClick={()=>{chooseTask(TASKS[0].id);setResult(initialResult);}}>기본 예시 복원</button></div>
      </div>
      <div className="card"><div className="section-title">검증 결과</div>{result?<><div className={"ontology-pass "+(result.validation.conforms?"ok":"bad")}>{result.validation.conforms?"규칙 검증 통과":"규칙 검토 필요"}</div>{result.validation.checks.map(c=><div className="metric" key={c.rule}><span>{c.rule}</span><span className={c.pass?"status-pass":"status-review"}>{c.pass?"통과":"검토 필요"}</span></div>)}</>:<div className="empty-state">후보 생성 후 검증 결과가 표시됩니다.</div>}</div>
    </div>
</>},
{id:"structure",label:"업무 구조",content:<>
{result&&<> <div className="card" style={{marginTop:16}}>
        <div className="section-title">업무 지식 구조</div><div className="section-sub">업무계층·목적·시작 조건·절차·조건·예외·입출력·핵심값을 구조화했습니다.</div>
        <div className="summary-grid">
          {[["업무영역",result.workSummary.business],["세부업무",result.workSummary.subBusiness],["프로세스",result.workSummary.process],["업무",result.workSummary.task],["목적",result.workSummary.purpose],["시작 조건",result.workSummary.trigger],["담당조직",result.workSummary.responsibleOrg],["승인권자",result.workSummary.approver]].map(([k,v])=><div className="summary-item" key={k}><label>{k}</label><b>{v||"미확인"}</b></div>)}
        </div>
        <div className="detail-grid">
          <div><h4>처리 절차</h4>{result.workSummary.procedure.length?result.workSummary.procedure.map((v,i)=><div className="detail-row" key={i}>{i+1}. {v}</div>):<div className="detail-row">미확인</div>}</div>
          <div><h4>조건 및 예외</h4>{[...result.workSummary.conditions.map(v=>"조건 · "+v),...result.workSummary.exceptions.map(v=>"예외 · "+v)].map((v,i)=><div className="detail-row" key={i}>{v}</div>)}</div>
          <div><h4>입력·출력·핵심 기준값</h4>{[...result.workSummary.inputs.map(v=>"입력 · "+v),...result.workSummary.outputs.map(v=>"출력 · "+v),...result.workSummary.criticalValues.map(v=>"핵심 기준 · "+v)].map((v,i)=><div className="detail-row" key={i}>{v}</div>)}</div>
        </div>
      </div> </>}
</>},
{id:"relations",label:"관계·속성",content:<>
{result&&<> <div className="grid two" style={{marginTop:16}}>
        <div className="card"><div className="section-title">온톨로지 후보 상세</div><div className="section-sub">각 개체·관계에 근거문장과 신뢰도를 포함합니다.</div>
          <div className="ontology-cards">{result.entities.map(e=><div className="ontology-card" key={e.id}><div className="ontology-card-head"><span className="entity-chip"><b>{e.type}</b>{e.name}</span><span className="confidence">{Math.round(e.confidence*100)}%</span></div><p>{e.description}</p><small>근거: {e.evidence||"없음"}</small></div>)}</div>
        </div>
        <div className="card"><div className="section-title">관계 및 속성</div>
          {result.relations.map((r,i)=><div className="relation-card" key={"r"+i}><div><b>{r.subject}</b> <span>→ {r.predicate} →</span> <b>{r.object}</b></div><p>{r.rationale}</p><small>근거: {r.evidence} · 신뢰도 {Math.round(r.confidence*100)}%</small></div>)}
          {result.attributes.map((a,i)=><div className="relation-card" key={"a"+i}><div><b>{a.subject}</b> <span>→ {a.predicate}</span></div><p>{a.value} → <b>{a.normalizedValue}</b> {a.unit}</p><small>근거: {a.evidence} · 신뢰도 {Math.round(a.confidence*100)}%</small></div>)}
        </div>
      </div> </>}
</>},
{id:"output",label:"구조화 결과 내보내기",content:<>
{result&&<> <div className="card" style={{marginTop:16}}><div className="section-title">Turtle 미리보기</div><pre className="code-block">{result.turtle}</pre><div className="actions" style={{marginTop:12}}><button className="btn primary" onClick={()=>goGraph(result)}>지식 그래프 보기</button><button className="btn" onClick={()=>downloadFile("시연_ontology.ttl",result.turtle)}>Turtle 내보내기</button><button className="btn" onClick={()=>downloadFile("시연_ontology.json",JSON.stringify(result,null,2),"application/json")}>JSON 내보내기</button></div></div> </>}
</>},
{id:"history",label:"생성 이력",content:<>
<div className="card history-panel">
        <div className="section-title">최근 온톨로지 분석</div>
        <div className="section-sub">이력 · 최근 20건 관리</div>
        <input className="history-search" placeholder="업무명·원문 검색..." value={historyQuery} onChange={e=>setHistoryQuery(e.target.value)}/>
        {history.filter(item=>{
          const q=historyQuery.trim().toLowerCase();
          if(!q) return true;
          return ((item.title||"")+" "+item.text+" "+(item.result.workSummary.task||"")+" "+(item.result.workSummary.business||"")).toLowerCase().includes(q);
        }).sort((a,b)=>Number(Boolean(b.favorite))-Number(Boolean(a.favorite))).map(item=><div className="history-item" key={item.id}>
          <div className="history-tools">
            <button className={"star-btn "+(item.favorite?"active":"")} onClick={()=>updateHistory(item,{favorite:!item.favorite})}>{item.favorite?"★":"☆"}</button>
            <button className="mini-btn" onClick={()=>{const next=prompt("분석명 변경",item.title||item.result.workSummary.task||"온톨로지 분석");if(next) updateHistory(item,{title:next});}}>이름변경</button>
            <button className="mini-btn" onClick={()=>goGraph(item.result)}>그래프</button>
          </div>
          <button className="history-main" onClick={()=>{setText(item.text);setResult(item.result);setTaskId(TASKS.find(t=>t.task===item.result.workSummary.task)?.id||TASKS[0].id);setSourceName(item.result.entities.find(e=>e.type==="Document")?.id||"문서");setError("");setWorkTab("structure");window.scrollTo(0,0);}}>
            <div className="history-title">{item.title||item.result.workSummary.task||item.result.workSummary.process||"온톨로지 분석"}</div>
            <div className="history-meta">{new Date(item.createdAt).toLocaleString("ko-KR")} · {item.model}</div>
            <div className="history-preview">{item.text.length>70?item.text.slice(0,70)+"…":item.text}</div>
            <div className="history-stats">개체 {item.result.entities.length} · 관계 {item.result.relations.length}</div>
          </button>
          <button className="history-delete" onClick={()=>setHistory(prev=>prev.filter(h=>h.id!==item.id))}>삭제</button>
        </div>)}
      </div>
</>}
]}/></>;
}

function KnowledgeGraph({data}:{data:OntologyResult|null}){
  const [selectedId,setSelectedId]=useState<string|null>(null);
  if(!data){
    return <><Title name="Knowledge Graph" desc="온톨로지 설계에서 생성한 결과를 관계 그래프로 탐색합니다."/><div className="card placeholder"><div><span className="badge blue">온톨로지 생성 필요</span><h2>먼저 온톨로지 설계에서 지식을 생성해 주세요.</h2><p>생성된 개체·관계·속성가 이 화면의 지식 그래프에 동적으로 반영됩니다.</p></div></div></>;
  }

  const typeLabel:Record<string,string>={
    Business:"업무영역",SubBusiness:"세부업무",Process:"프로세스",Task:"업무",Document:"근거문서",Rule:"규칙",Condition:"조건",
    Exception:"예외",Organization:"담당조직",Role:"역할",Product:"상품",Customer:"고객",Approval:"승인",CriticalValue:"핵심기준값",Input:"입력",Output:"출력"
  };
  const relationLabel:Record<string,string>={
    belongsTo:"소속",hasSubBusiness:"세부업무 포함",hasProcess:"프로세스 포함",hasTask:"업무 포함",handledBy:"담당",approvedBy:"승인권자",
    hasCondition:"조건",hasException:"예외",requiresDocument:"필요문서",requiresInput:"입력",producesOutput:"출력",groundedIn:"근거",appliesTo:"적용대상"
  };

  const nodes=data.entities.slice(0,12);
  const selected=data.entities.find(n=>n.id===selectedId)||data.entities.find(n=>n.type==="Task")||data.entities[0];
  const center=nodes.find(n=>n.type==="Task")||nodes[0];
  const others=nodes.filter(n=>n.id!==center?.id);
  const positions=others.map((_,i)=>{
    const angle=(Math.PI*2*i)/Math.max(others.length,1);
    return {left:50+34*Math.cos(angle),top:48+34*Math.sin(angle)};
  });

  return <><Title name="Knowledge Graph" desc="업무 원문에 연결된 개체·관계 후보를 관계 그래프로 시각화합니다."/>
<div className="card" style={{marginBottom:16}}>
      <div className="section-title">업무 지식 요약 <span className="badge blue">개체 {data.entities.length} · 관계 {data.relations.length}</span></div>
      <div className="summary-grid">
        {[["업무영역",data.workSummary.business],["세부업무",data.workSummary.subBusiness],["프로세스",data.workSummary.process],["업무",data.workSummary.task],["담당조직",data.workSummary.responsibleOrg],["승인권자",data.workSummary.approver]].map(([k,v])=><div className="summary-item" key={k}><label>{k}</label><b>{v||"미확인"}</b></div>)}
      </div>
    </div><WorkspaceTabs  tabs={[
{id:"graph",label:"그래프 탐색",content:<>
<div className="card graph-wrap">
      <div className="graph-canvas dynamic-graph">
        {center&&<button className={"g-node task "+(selected?.id===center.id?"selected":"")} style={{left:"50%",top:"50%"}} onClick={()=>setSelectedId(center.id)}>{center.name}<small>{typeLabel[center.type]||center.type}</small></button>}
        {others.map((n,i)=><button className={"g-node "+(n.type==="Business"?"business":n.type==="Role"?"role":n.type==="Document"?"doc":"generic")+" "+(selected?.id===n.id?"selected":"")} style={{left:positions[i].left+"%",top:positions[i].top+"%"}} key={n.id} onClick={()=>setSelectedId(n.id)}>{n.name}<small>{typeLabel[n.type]||n.type}</small></button>)}
        <svg className="graph-svg" viewBox="0 0 1000 600" preserveAspectRatio="none">
          {data.relations.filter(r=>nodes.some(n=>n.id===r.subject)&&nodes.some(n=>n.id===r.object)).map((r,i)=>{
            const s=nodes.find(n=>n.id===r.subject); const o=nodes.find(n=>n.id===r.object);
            const sp=s?.id===center?.id?{x:500,y:300}:positions[others.findIndex(n=>n.id===s?.id)]?{x:positions[others.findIndex(n=>n.id===s?.id)].left*10,y:positions[others.findIndex(n=>n.id===s?.id)].top*6}:{x:500,y:300};
            const op=o?.id===center?.id?{x:500,y:300}:positions[others.findIndex(n=>n.id===o?.id)]?{x:positions[others.findIndex(n=>n.id===o?.id)].left*10,y:positions[others.findIndex(n=>n.id===o?.id)].top*6}:{x:500,y:300};
            return <g key={i}><line x1={sp.x} y1={sp.y} x2={op.x} y2={op.y} stroke="#91a4ce" strokeWidth="2"/><text x={(sp.x+op.x)/2} y={(sp.y+op.y)/2-6} fontSize="12" fill="#52627e">{relationLabel[r.predicate]||r.predicate}</text></g>
          })}
        </svg>
        <div className="graph-legend">
          {data.attributes.map((a,i)=><span key={i} className="g-attr-chip">{a.predicate==="hasDeadline"?"처리기한":a.predicate==="hasAmount"?"금액":a.predicate==="hasRate"?"비율":"기준값"} · {a.normalizedValue||a.value} {a.unit}</span>)}
        </div>
      </div>
      <div className="graph-detail">
        <div className="section-title">선택 노드 상세</div>
        <h3>{selected?.name||"업무"}</h3>
        <div className="field"><label>유형</label><b>{selected?typeLabel[selected.type]||selected.type:"-"}</b></div>
        <div className="field"><label>설명</label><b>{selected?.description||"미확인"}</b></div>
        <div className="field"><label>근거문장</label><b>{selected?.evidence||"미확인"}</b></div>
        <div className="field"><label>신뢰도</label><b>{selected?Math.round(selected.confidence*100)+"%":"-"}</b></div>
        <div className="field"><label>연결 관계</label><b>{selected?data.relations.filter(r=>r.subject===selected.id||r.object===selected.id).length:0}건</b></div>
        {selected&&data.attributes.filter(a=>a.subject===selected.id).map((a,i)=><div className="field" key={i}><label>{a.predicate}</label><b>{a.normalizedValue||a.value} {a.unit}</b></div>)}
        <span className={"badge "+(data.validation.conforms?"green":"amber")}>{data.validation.conforms?"검증 완료":"검토 필요"}</span>
      </div>
    </div>
</>},
{id:"details",label:"관계·속성 상세",content:<>
<div className="grid two" style={{marginTop:16}}>
      <div className="card"><div className="section-title">관계 상세</div>{data.relations.map((r,i)=><div className="relation-card" key={i}><div><b>{data.entities.find(e=>e.id===r.subject)?.name||r.subject}</b> <span>→ {relationLabel[r.predicate]||r.predicate} →</span> <b>{data.entities.find(e=>e.id===r.object)?.name||r.object}</b></div><p>{r.rationale}</p><small>근거: {r.evidence} · 신뢰도 {Math.round(r.confidence*100)}%</small></div>)}</div>
      <div className="card"><div className="section-title">절차·조건·예외</div>
        {data.workSummary.procedure.map((v,i)=><div className="detail-row" key={"p"+i}>{i+1}. {v}</div>)}
        {data.workSummary.conditions.map((v,i)=><div className="detail-row" key={"c"+i}>조건 · {v}</div>)}
        {data.workSummary.exceptions.map((v,i)=><div className="detail-row" key={"e"+i}>예외 · {v}</div>)}
      </div>
    </div>
</>}
]}/></>;
}



function ManualWorkbench(){
  const [workTab,setWorkTab]=useState("portfolio");
  const {manuals,docs,patch,log,store}=useDemo();
  const defaultPrompt={
    role:"너는 금융투자업의 업무매뉴얼 표준화 전문가야. 입력 자료에서 확인되는 내용만 사용해 현업 검토용 초안을 작성해.",
    input:demoSource(TASKS[0].id).input,
    task:"1. 업무 목적·처리절차·담당·기한·조건·예외·승인 기준을 추출해.\n2. 문서별 동일 항목을 비교해 상충을 확인해.\n3. 표준 업무매뉴얼 양식에 맞춰 작성해.\n4. 상충·누락은 '현업 확인 필요'로 분리해.\n5. 공통 지식과 업무별 지식을 분리하고 업무 범위에 맞는 통합·분할·참조 및 복수 산출물을 제안해.",
    output:"업무 정의 / 처리 절차 / 핵심 기준값 / 조건·예외 / 용어 / 근거가 포함된 제도·프로세스 초안, 핵심 수치 표, 적용 조건·슬롯·분기표, FAQ·용어집, 근거 및 상충 목록. (아래 구조화 예시는 사전 구성된 시연 데이터이며 실행 결과와 구분.)",
    constraints:"원문의 의미를 보존하고 자료에 없는 내용은 생성하지 마. 금액·비율·기한·승인권자는 원문을 유지해. 문서 간 값은 모두 병기하고 불확실한 사항은 현업 확인 필요로 표시해."
  };
  const conflictPrompt={...defaultPrompt,role:"너는 금융투자 업무 기준의 상충과 개정 영향 분석 전문가야.",input:"[지침 A · DOC-00001 p.17]\n퇴직연금 계좌 이전 요청은 3영업일 이내 처리하며 예외사항 발생 시 팀장 승인을 받는다.\n\n[매뉴얼 B · DOC-00002 p.8]\n계좌 이전 요청은 5영업일 이내 처리하며 예외사항 발생 시 부서장 승인을 받는다.",task:"1. 처리기한과 승인권자 표현을 문서별로 추출해.\n2. 상충 후보를 근거와 함께 병기해.\n3. 적용 기준을 임의 확정하지 말고 검토 필요 항목을 작성해."};
  const [taskId,setTaskId]=useState(TASKS[0].id);
  const [manualId,setManualId]=useState(manuals[0].id);
  const [prompt,setPrompt]=useState(defaultPrompt);
  const [promptResult,setPromptResult]=useState(()=>makeDemoDraft(defaultPrompt.input,TASKS[0].task));
  const [promptError,setPromptError]=useState("");
  const [notice,setNotice]=useState("");
  const [version,setVersion]=useState("v0.1");
  const [restored,setRestored]=useState(false);
  const manualKey=DEMO_STORAGE+":manual";
  useEffect(()=>{try{const data=store.patches["STUDIO-MANUAL"];if(data){if(data.prompt)setPrompt(data.prompt as typeof defaultPrompt);if(data.result)setPromptResult(data.result as typeof promptResult);if(data.version)setVersion(String(data.version));if(data.taskId)setTaskId(String(data.taskId));if(data.manualId)setManualId(String(data.manualId));}}catch{}setRestored(true);},[]);
  useEffect(()=>{if(restored){const next={prompt,result:promptResult,version,taskId,manualId};if(JSON.stringify(store.patches["STUDIO-MANUAL"])!==JSON.stringify(next))patch("STUDIO-MANUAL",next);}},[prompt,promptResult,version,taskId,manualId,restored]);
  const updatePrompt=(key:keyof typeof defaultPrompt,value:string)=>{setPrompt(p=>({...p,[key]:value}));setNotice("입력 변경됨 · 다시 실행하면 초안에 반영됩니다.");};
  function chooseTask(tid:string,mid?:string){
    const source=demoSource(tid);setTaskId(tid);setManualId(mid||manuals.find(m=>m.taskId===tid)?.id||manuals[0].id);setPrompt({...defaultPrompt,input:source.input});setPromptResult(makeDemoDraft(source.input,source.task.task));setNotice("업무 원문과 표준 프롬프트를 불러왔습니다.");setPromptError("");
  }
  function runPrompt(){
    setNotice("");setPromptError("");
    if(!prompt.input.trim()){setPromptError("시연용 원문을 입력해 주세요.");return;}
    const title=TASKS.find(t=>t.id===taskId)?.task||"업무";
    const draft=makeDemoDraft(prompt.input,title);
    setPromptResult(draft);setVersion(v=>"v"+(Number(v.replace("v",""))+0.1).toFixed(1));
    patch("DEL-RECON-"+manualId,{confirmed:false});patch("DEL-APPROVAL-"+manualId,{steps:Array.from({length:6},()=>({status:"대기",reviewer:"",note:""}))});patch("ADV-QUALITY-"+manualId,{decision:"미검증"});
    patch(manualId,{status:"검토",score:86,note:"룰 기반 초안 생성 · 현업 확인 필요"});
    log("Manual Draft Assistant",manualId+" 초안 생성 · 상충 후보 "+draft.conflicts.length+"건");
    setNotice("초안을 생성했습니다. 서버 저장 버튼으로 변경 사항을 공유하세요.");setWorkTab("draft");window.scrollTo(0,0);
  }
  return <><Title name="Manual Studio" desc="업무 정의 → 자료 정리 → 프롬프트 설계 → AI 초안 → 현업 검토 → 품질 검증 → 확정의 동일 공정으로 업무매뉴얼을 표준화합니다."/>
<div className="execution-flow six">{["업무 정의","자료 정리","프롬프트","초안 작성","현업 검토","품질 검증"].map((v,i)=><span key={v}>{i+1}<b>{v}</b></span>)}</div><div className="work-selection-summary"><span>선택 업무: <b>{TASKS.find(t=>t.id===taskId)?.task||taskId}</b></span><span>매뉴얼 {manualId} · {version}</span></div><WorkspaceTabs value={workTab} onChange={setWorkTab} tabs={[
{id:"portfolio",label:"표준화 대상",content:<>
<ManualPortfolio onSelect={(tid,mid)=>{chooseTask(tid,mid);setWorkTab("package");window.scrollTo({top:0,behavior:"smooth"});}}/>
</>},
{id:"package",label:"다중 문서·산출물",content:<ManualPackageWorkspace key={taskId} taskId={taskId} taskName={TASKS.find(t=>t.id===taskId)?.task||taskId} docs={docs} patches={store.patches} patch={patch} log={log} onPrompt={input=>{updatePrompt("input",input);setWorkTab("prompt");window.scrollTo(0,0);}}/>},
{id:"prompt",label:"프롬프트 설계",content:<>
<div className="card prompt-designer">
      <div className="prompt-head">
        <div><div className="section-title">업무매뉴얼 초안 프롬프트 설계</div><div className="section-sub">5구획 템플릿을 고정해 모델이 바뀌어도 같은 방식으로 초안을 생성합니다.</div></div>
        <div className="actions">
          <button className="btn" onClick={()=>chooseTask(TASKS[0].id)}>기본 예시</button>
          <button className="btn" onClick={()=>{setTaskId(TASKS[0].id);setManualId(manuals[0].id);setPrompt(conflictPrompt);setPromptResult(makeDemoDraft(conflictPrompt.input,TASKS[0].task));setNotice("상충 사례를 불러왔습니다.");}}>상충 비교 예시</button>
          <span className="badge blue">{version}</span>
        </div>
      </div>

      <div className="prompt-grid">
        <div className="prompt-editor">
          {[
            ["role","01 역할","AI가 어떤 전문가 역할로 초안을 작성할지 정의"],
            ["input","02 입력 자료","업무 단위로 모은 원문과 표준 양식"],
            ["task","03 수행 업무","추출·비교·상충 탐지·초안 작성 절차"],
            ["output","04 출력 형식","표준 매뉴얼·근거·상충·확인 필요 목록"],
            ["constraints","05 제약 조건","원문 보존·비생성·근거·핵심값 보호"]
          ].map(([key,label,help])=><div className="prompt-field" key={key}><label><b>{label}</b><span>{help}</span></label><textarea aria-label={label} value={prompt[key as keyof typeof defaultPrompt]} onChange={e=>updatePrompt(key as keyof typeof defaultPrompt,e.target.value)} /></div>)}
        </div>

        <div className="prompt-runner">
          <div className="section-title">실행 설정</div>
          <label className="review-label">업무 선택</label>
          <select className="demo-select" aria-label="매뉴얼 업무 선택" value={taskId} onChange={e=>chooseTask(e.target.value)}>{TASKS.map(t=><option key={t.id} value={t.id}>{t.task}</option>)}</select>
          <div className="section-sub" style={{marginTop:10}}>실행 방식: 원문 규칙 추출 · 외부 API 사용 안 함. 5구획 프롬프트를 편집·저장할 수 있으나, 실제 LLM의 자연어 지시 수행을 재현하지는 않습니다.</div>
          <div className="prompt-policy">
            <b>프롬프트 준수 원칙</b>
            <span>✓ 원문 밖 내용 생성 금지</span>
            <span>✓ 금액·비율·기한·승인권자 원문 보존</span>
            <span>✓ 상충 값 모두 병기</span>
            <span>✓ 근거 부족 시 현업 확인 필요</span>
            <span>✓ 문장별 근거 연결</span>
          </div>
          <button className="btn primary prompt-run-btn" onClick={runPrompt}>프롬프트 실행 · 초안 생성</button>{notice&&<div className="decision-box approved" role="status">{notice}</div>}
          {promptError&&<div className="decision-box rejected">{promptError}</div>}
        </div>
      </div>
    </div>
</>},
{id:"draft",label:"초안 결과",content:<>
{promptResult&&<div className="card prompt-result">
      <div className="prompt-head"><div><div className="section-title">업무매뉴얼 초안 결과</div><div className="section-sub">규칙으로 추출한 검토 전 초안입니다. 실제 AI 결과가 아닙니다.</div></div><span className="badge amber">현업 검토 필요</span></div>
      <div className="grid two">
        <div>
          <h3>{promptResult.manual?.title||"표준 업무매뉴얼 초안"}</h3>
          <div className="field"><label>목적</label><b>{promptResult.manual?.purpose||"-"}</b></div>
          <div className="field"><label>범위</label><b>{promptResult.manual?.scope||"-"}</b></div>
          <div className="section-title" style={{marginTop:14}}>처리 절차</div>
          {(promptResult.manual?.procedure||[]).map((v:string,i:number)=><div className="detail-row" key={i}>{i+1}. {v}</div>)}
          <div className="section-title" style={{marginTop:14}}>핵심 기준값</div>
          {(promptResult.manual?.criticalValues||[]).map((v:string,i:number)=><div className="detail-row" key={i}>{v}</div>)}
          <div className="section-title" style={{marginTop:14}}>조건·예외</div>
          {[...promptResult.manual.conditions,...promptResult.manual.exceptions].length?[...new Set([...promptResult.manual.conditions,...promptResult.manual.exceptions])].map((v,i)=><div className="detail-row" key={i}>{v}</div>):<div className="detail-row">현업 확인 필요 · 원문에서 미확인</div>}
        </div>
        <div>
          <div className="section-title">상충 항목</div>
          {(promptResult.conflicts||[]).length===0?<div className="demo-note">탐지된 상충 없음</div>:(promptResult.conflicts||[]).map((x:any,i:number)=><div className="conflict-item" key={i}><b>{x.topic}</b><span>{(x.values||[]).join(" ↔ ")}</span><small>{x.reason}</small></div>)}
          <div className="section-title" style={{marginTop:16}}>현업 확인 필요</div>
          {(promptResult.reviewItems||[]).length===0?<div className="demo-note">확인 필요 항목 없음</div>:(promptResult.reviewItems||[]).map((x:any,i:number)=><div className="review-item-mini" key={i}><span className={"badge "+(x.priority==="HIGH"?"red":x.priority==="MEDIUM"?"amber":"blue")}>{x.priority==="HIGH"?"높음":x.priority==="MEDIUM"?"보통":x.priority==="LOW"?"낮음":x.priority}</span><div><b>{x.item}</b><small>{x.reason}</small></div></div>)}
        </div>
      </div>
      <div className="section-title" style={{marginTop:16}}>근거 연결</div>
      <table className="table"><thead><tr><th>항목</th><th>출처</th><th>원문 근거</th></tr></thead><tbody>{(promptResult.evidence||[]).map((x:any,i:number)=><tr key={i}><td>{x.item}</td><td>{x.source}</td><td>{x.quote}</td></tr>)}</tbody></table><div className="actions" style={{marginTop:12}}><button className="btn" onClick={()=>downloadFile("시연_매뉴얼초안.json",JSON.stringify({prompt,result:promptResult,version,manualId},null,2),"application/json")}>프롬프트 및 초안 내보내기</button><button className="btn" onClick={()=>{patch(manualId,{status:"검토",note:"현업 검토 요청"});log("Manual Studio",manualId+" 현업 검토 요청");setNotice("현업 검토 요청을 저장했습니다.");}}>현업 검토 요청</button></div>
    </div>}
</>},
{id:"format",label:"표준 양식·에셋",content:<>
<div className="grid two" style={{marginTop:16}}>
      <div className="card"><div className="section-title">표준 업무매뉴얼 양식</div>{[
        ["업무 정의","목적·범위·상품/제도·시스템·부서"],
        ["처리 절차","제도와 프로세스를 분리하여 기술"],
        ["기준값","금액·비율·기한을 표 구조로 정형화"],
        ["조건·예외","분기 처리표로 결과가 달라지는 조건 명시"],
        ["용어·동의어","사람과 AI가 같은 의미로 읽도록 고정"],
        ["근거","문서·쪽·조항 단위 출처 연결"]
      ].map(([a,b])=><div className="standard-row" key={a}><b>{a}</b><span>{b}</span></div>)}</div>
      <div className="card"><div className="section-title">AI 초안 작성 원칙</div>{[
        ["원문 의미 보존","자료에 없는 내용은 생성하지 않음"],
        ["근거 표시","서술마다 근거 문서·쪽 표기"],
        ["상충 병기","자료 간 값이 다르면 모두 표시"],
        ["확인 필요","근거 불충분·최신성 불명확 항목 분리"],
        ["모델 비종속","입력·출력 형식을 고정해 재사용"]
      ].map(([a,b])=><div className="standard-row" key={a}><b>{a}</b><span>{b}</span></div>)}</div>
    </div>
<AssetLibrary patches={store.patches} patch={patch} log={log} manualOnly onUsePrompt={text=>{updatePrompt("task",text);setWorkTab("prompt");window.scrollTo({top:0,behavior:"smooth"});}}/>
</>},
{id:"example",label:"구조화 예시",content:<>
<KnowledgeStructureExample onLoad={(tid)=>{chooseTask(tid);setWorkTab("prompt");window.scrollTo({top:0,behavior:"smooth"});}}/>
</>},
{id:"dual",label:"현업·AI 형태",content:<>
<DualManual draft={promptResult} taskId={taskId} manualId={manualId} version={version}/>
</>},
{id:"reconcile",label:"원문 대사",content:<>
{restored&&<ReconcilePanel patches={store.patches} patch={patch} log={log} manualId={manualId} draft={promptResult} version={version}/>}
</>},
{id:"lineage",label:"지식 항목 매핑",content:<>
<Ops kind="lineage"/>
</>}
]}/></>;
}

function Ops({kind}:{kind:OpsKind}){const {docs,manuals,store,applyBatch}=useDemo();return <OpsPanel key={kind} kind={kind} docs={docs} manuals={manuals} patches={store.patches} applyBatch={applyBatch}/>;}

function DemoHome(){
  const [page,setPage]=useState("Dashboard");
  useEffect(()=>{window.scrollTo(0,0);},[page]);
  const [query,setQuery]=useState("");
  const {store,patch}=useDemo();
  const [ontologyData,setOntologyData]=useState<OntologyResult>(()=>(store.patches["STUDIO-GRAPH"]?.result||store.patches["STUDIO-ONTOLOGY"]?.result||initialResult) as OntologyResult);
  function goGraph(result:OntologyResult){setOntologyData(result);setPage("Knowledge Graph");patch("STUDIO-GRAPH",{result});}
  let content:React.ReactNode=<DemoDashboard navigate={setPage}/>;
  if(page==="My Work") content=<><Title name="My Work" desc="확인 요청·회신기한·검토 이력 관리"/><Ops kind="reviews"/></>;
  else if(page==="Data Assessment") content=<><DocumentWorkspace key="diagnosis" initialQuery={query} extra={{parsing:<Ops kind="parsing"/>}}/></>;
  else if(page==="Knowledge Management") content=<><DocumentWorkspace key="management" management extra={{lineage:<Ops kind="lineage"/>,laws:<Ops kind="laws"/>,terms:<Ops kind="terms"/>}}/></>;
  else if(page==="Manual Studio") content=<><ManualWorkbench/></>;
  else if(page==="Quality Gate") content=<><QualityWorkspace extra={<Ops kind="gold"/>}/></>;
  else if(page==="Field Collaboration") content=<><CollaborationWorkspace extra={<Ops kind="reviews"/>}/></>;
  else if(page==="Project Control") content=<ProjectWorkspace/>;
  else if(page==="Platform Design") content=<PlatformWorkspace/>;
  else if(page==="PoC Lab") content=<PoCWorkspace/>;
  else if(page==="Ontology Design") content=<OntologyStudio goGraph={goGraph}/>;
  else if(page==="Knowledge Graph") content=<KnowledgeGraph data={ontologyData}/>;
  else if(page==="Agent Center") content=<AgentWorkspace navigate={setPage}/>;
  else if(page==="Excel Center") content=<ExcelWorkspace/>;
  else if(page==="Account Management") content=<AccountManagement/>;
  else if(page==="Settings") content=<><SettingsWorkspace extra={<Ops kind="securityPolicy"/>}/></>;
  return <Shell page={page} setPage={setPage} onSearch={q=>{setQuery(q);setPage("Data Assessment");}}>{content}</Shell>;
}
export default function Home(){return <AuthGate><DemoProvider><DemoHome/></DemoProvider></AuthGate>;}
