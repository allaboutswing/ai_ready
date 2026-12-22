"use client";
import { useEffect, useState } from "react";

const menu = [
  ["Dashboard","HOME"],["Knowledge Intake","WORKSPACE"],["Data Diagnosis","WORKSPACE"],["Business Definition","WORKSPACE"],
  ["Standardization","WORKSPACE"],["Quality Center","WORKSPACE"],["Review Center","WORKSPACE"],["Participation Monitor","WORKSPACE"],
  ["Knowledge Governance","GOVERNANCE"],["Ontology Studio","GOVERNANCE"],["Knowledge Graph","GOVERNANCE"],
  ["Platform Requirements","GOVERNANCE"],["PoC Evaluation","GOVERNANCE"],
  ["Agent Center","ADMINISTRATION"],["Settings","ADMINISTRATION"]
];

const kpis = [
  ["분석 대상 문서","485","Demo Data"],["AI-Ready 진단","443","91.3% 완료"],["현업 참여율","89%","설문·인터뷰 통합"],
  ["현업 의견","37","검토·분석 중"],["개선 반영","28","반영 완료"]
];

function Shell({page,setPage,children}:{page:string,setPage:(p:string)=>void,children:React.ReactNode}) {
  let last="";
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">AI</div><span>CJ AI-Ready Studio</span></div>
      {menu.map(([label,group]) => <div key={label}>
        {last!==group && (last=group) && <div className="nav-group">{group}</div>}
        <button className={"nav "+(page===label?"active":"")} onClick={()=>setPage(label)}><span className="dot"/>{label}</button>
      </div>)}
    </aside>
    <main className="main">
      <header className="topbar">
        <input className="search" placeholder="Search knowledge, documents, issues..."/>
        <div className="top-actions">
          <button className="icon-btn" title="사용자 가이드" aria-label="사용자 가이드">▤</button>
          <button className="icon-btn" title="알림" aria-label="알림">🔔</button>
          <div className="avatar">JM</div>
        </div>
      </header>
      <div className="content">{children}</div>
      <div className="global-demo-note"><b>Demo Data</b> · 본 화면은 예시 데이터입니다. 승인된 AI·보안 환경 내 협의 범위로 활용하며, 고객 원문은 외부 Demo 환경에 입력하지 않습니다.</div>
    </main>
  </div>
}

function Title({name,desc}:{name:string,desc:string}) {
  return <div className="page-title"><div><div className="eyebrow">Mirae Asset Securities</div><h1>{name}</h1><div className="sub">{desc}</div></div><div className="actions"><button className="btn">Export</button><button className="btn primary">+ 새 Workspace</button></div></div>
}

function Dashboard(){
  return <>
    <Title name="AI-Ready Knowledge Dashboard" desc="비정형 지식의 진단·분석·구조화와 현업 참여·검증을 지원하는 Agent 기반 프로젝트 수행 지원 도구입니다."/>
    <div className="support-strip">
      <div><b>01</b><span>비정형 데이터 현황 및<br/>AI-Ready 수준 진단</span></div>
      <div><b>02</b><span>문서 품질 분석 및<br/>개선방안 도출</span></div>
      <div><b>03</b><span>메타데이터·분류체계·<br/>온톨로지 설계 지원</span></div>
      <div><b>04</b><span>참여 현황 모니터링<br/>현업 참여율 관리</span></div>
      <div><b>05</b><span>분석 결과<br/>시각화 및 관리</span></div>
    </div>
    <div className="grid kpis">{kpis.map(([a,b,c])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{c}</div></div>)}</div>
    <div className="card" style={{marginBottom:16}}>
      <div className="section-title">Agent 기반 수행 지원 Flow</div><div className="section-sub">수집·진단 → 품질 분석 → 구조화 → 시각화 · 현업 참여와 검증은 전 과정에 연결</div>
      <div className="workflow">{[["수집·진단","AI-Ready 수준 파악"],["품질 분석","중복·최신성·구조"],["구조화","메타데이터·분류체계"],["현업 검증","의견·전문가 검토"],["시각화","결과·참여현황 관리"]].map((s,i)=><span key={s[0]} style={{display:"contents"}}><div className="step"><strong>{i+1}. {s[0]}</strong><span>{s[1]}</span></div>{i<4&&<div className="arrow">→</div>}</span>)}</div>
    </div>
    <div className="grid two">
      <div className="card"><div className="section-title">현업 참여 현황 <span className="badge blue">Demo Data</span></div>
        <div className="participation-summary">
          <div><span>설문</span><b>120</b><small>대상</small></div><div><span>완료</span><b>103</b><small>85.8%</small></div><div><span>인터뷰</span><b>32</b><small>대상</small></div><div><span>완료</span><b>24</b><small>75.0%</small></div>
        </div>
        { [["WM","92"],["연금","87"],["출납","81"],["채권","95"]].map(([n,v])=><div className="progress-row" key={n}><div className="progress-meta"><span>{n}</span><b>{v}%</b></div><div className="track"><div className="fill" style={{width:v+"%"}}/></div></div>)}
      </div>
      <div className="card"><div className="section-title">현업 의견 반영 현황</div>
        {[
          ["문서 최신성 확인 필요","분석 반영","green"],
          ["업무 용어 표준화 필요","현업 확인","amber"],
          ["중복 자료 정리 필요","반영 완료","green"],
          ["검색 편의성 개선 필요","검토 중","blue"]
        ].map(([t,s,cl])=><div className="feedback-row" key={t}><span>{t}</span><span className={"badge "+cl}>{s}</span></div>)}
      </div>
    </div>
    <div className="card fde-flow" style={{marginTop:16}}><div className="section-title">현업과 함께 검증하고 개선</div><div className="fde-steps">{["현업 의견 수집","AI-Ready Studio 분석","CJ 전문가 검토","미래에셋증권 현업 검증","분석 결과 보완","개선안 반영"].map((v,i)=><span key={v}>{v}{i<5&&<b>→</b>}</span>)}</div><div className="section-sub">AI 분석 + 전문가 검토 + 현업 검증</div></div>
  </>
}

function Intake(){return <><Title name="Knowledge Intake" desc="업무 문서 등록·분류·텍스트 추출 상태를 관리합니다."/><div className="card"><table className="table"><thead><tr><th>문서명</th><th>업무</th><th>유형</th><th>버전</th><th>분석상태</th></tr></thead><tbody>{[["연금업무지침.pdf","연금","PDF","v3.2","완료"],["WM매뉴얼.docx","WM","Word","v2.1","완료"],["업무공문_01.pdf","연금","Scan","-","처리중"]].map(r=><tr key={r[0]}>{r.map((c,i)=><td key={i}>{i===4?<span className={"badge "+(c==="완료"?"green":"blue")}>{c}</span>:c}</td>)}</tr>)}</tbody></table></div></>}

function Standardize({onNext}:{onNext:(text:string)=>void}){
  const source="퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 3영업일 이내 처리한다. 예외사항 발생 시 팀장 승인을 받아 처리한다.";
  return <><Title name="Standardization" desc="여러 원문을 비교하여 근거 추적 가능한 표준 업무매뉴얼 초안을 생성합니다."/>
    <div className="card conflict-banner"><div><span className="badge amber">현업 확인 필요</span><h3>퇴직연금 계좌이전 · 처리기한 상충</h3><p>AI가 서로 다른 원문의 기준값을 자동 탐지했습니다. 승인 문서와 시행일 확인 후 현업 판단이 필요합니다.</p></div><b>3영업일 ↔ 5영업일</b></div>
    <div className="panel-3">
      <div className="card source-box"><div className="section-title">Source A · 업무지침 p.17</div><div className="source-text">퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 <b>3영업일 이내</b> 처리한다.<br/><br/>예외사항 발생 시 팀장 승인을 받아 처리한다.</div><div className="evidence-tag">최신 승인 문서 · 시행일 2026-10-01</div></div>
      <div className="card source-box"><div className="section-title">Source B · 기존 매뉴얼 p.8</div><div className="source-text">계좌이전 접수 후 관련 확인 절차를 거쳐 <b>5영업일 이내</b> 처리한다.</div><div className="evidence-tag warning">구버전 후보 · 개정일 확인 필요</div><div className="section-title" style={{marginTop:20}}>AI Extracted Knowledge</div>{[["업무","퇴직연금 계좌이전"],["처리기한 후보","3영업일 / 5영업일"],["승인권자","팀장"],["상충 유형","Critical Value"]].map(([a,b])=><div className="field" key={a}><label>{a}</label><b>{b}</b></div>)}</div>
      <div className="card source-box"><div className="section-title">Standard Manual Draft</div><div className="manual"><b>1. 업무 개요</b><p>고객의 퇴직연금 계좌 이전 요청을 처리한다.</p><b>2. 처리 기준</b><p><mark>3영업일 이내</mark> 처리를 우선안으로 제시하며, 기존 매뉴얼의 5영업일 기준은 현업 확인 대상으로 분리한다.</p><b>3. 예외 및 승인</b><p>예외사항 발생 시 팀장 승인을 받는다.</p></div><div className="actions" style={{marginTop:16}}><button className="btn">Word/Markdown Export</button><button className="btn primary" onClick={()=>onNext(source)}>현업 검토로 전달 →</button></div></div>
    </div>
  </>;
}

function Quality({onNext}:{onNext:()=>void}){
  const qs=[["원문 근거","100%","PASS","문서·페이지·문장 근거 연결"],["정확성","100%","PASS","핵심 기준값과 업무 기준 대조"],["완전성","98%","PASS","필수 업무 항목 누락 검사"],["일관성","95%","PASS","동일 업무 기준 표현 일치"],["최신성","96%","PASS","시행일·버전·개정 이력 확인"],["현업 검증","92%","PASS","담당 부서 검토·승인 현황"],["의견 반영","89%","PASS","수집 의견의 분석·개선 반영 상태"]];
  return <><Title name="Quality Center" desc="표준 업무매뉴얼 품질을 7개 측정 관점에서 검증하고 증적을 관리합니다."/>
    <div className="demo-note">가상 데이터 기반 개선 화면 예시 · 최종 측정지표와 임계치는 발주사 협의 후 확정</div>
    <div className="grid quality-grid">{qs.map(([a,b,s,d])=><button className="card quality-item quality-click" key={a}><h3>{a}</h3><div className="big">{b}</div><span className="badge green">{s}</span><p>{d}</p><small>클릭 시 검증 대상·측정 방법·오류 목록·원문 근거 확인</small></button>)}</div>
    <div className="card" style={{marginTop:16}}><div className="section-title">Ontology 기술 검증 지표</div><div className="section-sub">업무매뉴얼 품질검증과 분리된 후속 확장 검증 영역</div><div className="metric"><span>Ontology Conformance</span><span className="status-pass">98% PASS</span></div><div className="metric"><span>Relation Integrity</span><span className="status-pass">100% PASS</span></div></div>
    <div className="actions" style={{marginTop:16}}><button className="btn primary" onClick={onNext}>품질 확정 후 구축요건 도출 →</button></div>
  </>;
}

function Review(){
  const [selected,setSelected]=useState("deadline");
  const [decision,setDecision]=useState("pending");
  const issues:any={
    deadline:{title:"처리기한 불일치",a:"3영업일",b:"5영업일",sourceA:"업무지침 v3.2 · p.17 · 시행 2026-10-01",sourceB:"기존 업무매뉴얼 v2.1 · p.8 · 시행일 확인 필요",recommend:"최신 승인 문서인 업무지침의 3영업일 기준을 우선안으로 제시합니다."},
    approver:{title:"승인권자 확인",a:"팀장",b:"부서장",sourceA:"연금업무지침 · 예외 처리 절",sourceB:"과거 FAQ · 승인 절차",recommend:"규정성 문서를 우선하고 FAQ는 참고자료로 분류하는 안을 제시합니다."}
  };
  const x=issues[selected];
  return <><Title name="Review Center" desc="AI가 단독으로 결정하지 않고 CJ 전문가와 미래에셋증권 현업이 함께 검증해 결과를 확정합니다."/><div className="review-principle">AI 분석 → CJ 전문가 검토 → 미래에셋증권 현업 검증 → 분석 결과 보완 → 개선안 반영</div>
    <div className="review-layout">
      <div className="card"><div className="section-title">현업 확인 필요 목록</div>{[["deadline","CRITICAL","퇴직연금 계좌이전","처리기한 3일 ↔ 5일"],["approver","REVIEW","퇴직연금 예외처리","승인권자 팀장 ↔ 부서장"]].map(([id,s,t,d])=><button className={"review-list-item "+(selected===id?"active":"")} key={id} onClick={()=>{setSelected(id);setDecision("pending");}}><span className={"badge "+(s==="CRITICAL"?"red":"amber")}>{s}</span><b>{t}</b><small>{d}</small></button>)}</div>
      <div className="card"><div className="section-title">검토 상세</div><h2>{x.title}</h2><div className="compare-grid"><div><label>원문 A</label><strong>{x.a}</strong><p>{x.sourceA}</p></div><div><label>원문 B</label><strong>{x.b}</strong><p>{x.sourceB}</p></div></div><div className="ai-recommend"><b>AI 검토 의견</b><p>{x.recommend}</p></div><label className="review-label">현업 의견</label><textarea className="ontology-input" defaultValue="최신 시행 문서를 기준으로 확정합니다."/><div className="actions" style={{marginTop:12}}><button className="btn" onClick={()=>setDecision("rejected")}>반려</button><button className="btn" onClick={()=>setDecision("edited")}>수정 후 승인</button><button className="btn primary" onClick={()=>setDecision("approved")}>승인</button></div>{decision!=="pending"&&<div className={"decision-box "+decision}>처리 결과: {decision==="approved"?"승인 완료":decision==="edited"?"수정 후 승인":"반려"}</div>}</div>
    </div>
  </>;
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
  workSummary:{business:"퇴직연금",subBusiness:"계좌관리",process:"계좌이전",task:"퇴직연금 계좌이전 처리",purpose:"고객의 퇴직연금 계좌 이전 요청을 정확한 기한 내 처리",trigger:"고객의 계좌이전 신청 접수",procedure:["신청 접수","요건 확인","계좌이전 처리","처리결과 안내"],conditions:["신청 정보 및 필수 서류 확인"],exceptions:["예외사항 발생 시 팀장 승인"],responsibleOrg:"연금업무팀",approver:"팀장",inputs:["계좌이전 신청"],outputs:["계좌이전 처리결과"],criticalValues:["처리기한 3영업일","예외 시 팀장 승인"]},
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

function OntologyStudio({goGraph,initialText}:{goGraph:(result:OntologyResult)=>void,initialText?:string}){
  const [text,setText]=useState("고객이 퇴직연금 계좌 이전을 신청한 경우 3영업일 이내 처리하며, 예외 발생 시 팀장 승인을 받는다.");
  const [apiKey,setApiKey]=useState("");
  const [model,setModel]=useState("gpt-4o-mini");
  const [result,setResult]=useState<OntologyResult|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [restored,setRestored]=useState(false);
  const [history,setHistory]=useState<OntologyHistoryItem[]>([]);
  const [dbConfigured,setDbConfigured]=useState(false);
  const [historyQuery,setHistoryQuery]=useState("");
  const [uploading,setUploading]=useState(false);
  const [sourceName,setSourceName]=useState("직접 입력");

  useEffect(()=>{
    if(initialText) setText(initialText);
  },[initialText]);

  useEffect(()=>{
    async function restore(){
      try{
        const savedText=localStorage.getItem("ai-ready:ontology:text");
        const savedModel=localStorage.getItem("ai-ready:ontology:model");
        const savedResult=localStorage.getItem("ai-ready:ontology:result");
        const savedHistory=localStorage.getItem("ai-ready:ontology:history");
        if(savedText) setText(savedText);
        if(savedModel) setModel(savedModel);
        if(savedResult) setResult(JSON.parse(savedResult));
        if(savedHistory) setHistory(JSON.parse(savedHistory));

        const r=await fetch("/api/ontology/history",{cache:"no-store"});
        const data=await r.json();
        setDbConfigured(Boolean(data.configured));
        if(data.ok && Array.isArray(data.history) && data.history.length){
          setHistory(data.history);
          localStorage.setItem("ai-ready:ontology:history",JSON.stringify(data.history));
        }
      }catch{}
      setRestored(true);
    }
    restore();
  },[]);

  useEffect(()=>{
    if(!restored) return;
    try{
      localStorage.setItem("ai-ready:ontology:text",text);
      localStorage.setItem("ai-ready:ontology:model",model);
      if(result) localStorage.setItem("ai-ready:ontology:result",JSON.stringify(result));
      else localStorage.removeItem("ai-ready:ontology:result");
      localStorage.setItem("ai-ready:ontology:history",JSON.stringify(history));
    }catch{}
  },[text,model,result,history,restored]);
  async function loadFile(file:File){
    setUploading(true); setError("");
    try{
      const form=new FormData(); form.append("file",file);
      const r=await fetch("/api/intake/extract",{method:"POST",body:form});
      const data=await r.json();
      if(!data.ok){setError(data.error||"파일 추출에 실패했습니다.");return;}
      setText(data.text); setSourceName(data.name);
    }catch{setError("파일 업로드 중 오류가 발생했습니다.");}
    finally{setUploading(false);}
  }

  async function updateHistory(item:OntologyHistoryItem, patch:{title?:string,favorite?:boolean}){
    const optimistic={...item,...patch};
    setHistory(prev=>prev.map(h=>h.id===item.id?optimistic:h));
    if(dbConfigured){
      try{
        const r=await fetch("/api/ontology/history",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:item.id,...patch})});
        const data=await r.json();
        if(data.ok&&data.item) setHistory(prev=>prev.map(h=>h.id===item.id?data.item:h));
      }catch{}
    }
  }

  async function analyze(){
    setLoading(true);
    setError("");
    try{
      const r=await fetch("/api/ontology/extract",{method:"POST",headers:{"Content-Type":"application/json","x-openai-api-key":apiKey},body:JSON.stringify({text,source:sourceName,model})});
      const data=await r.json();
      if(data.ok) {
        setResult(data);
        const item:OntologyHistoryItem={
          id:Date.now().toString(),
          createdAt:new Date().toISOString(),
          text,
          model,
          result:data
        };
        setHistory(prev=>[item,...prev].slice(0,20));
        try {
          localStorage.setItem("ai-ready:ontology:result",JSON.stringify(data));
          localStorage.setItem("ai-ready:ontology:text",text);
          localStorage.setItem("ai-ready:ontology:model",model);
          const existing=JSON.parse(localStorage.getItem("ai-ready:ontology:history")||"[]");
          localStorage.setItem("ai-ready:ontology:history",JSON.stringify([item,...existing].slice(0,20)));
        } catch {}

        try{
          const saved=await fetch("/api/ontology/history",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({text,model,result:data})
          });
          const savedData=await saved.json();
          if(savedData.ok && savedData.item){
            setDbConfigured(true);
            setHistory(prev=>[savedData.item,...prev.filter(h=>h.id!==item.id)].slice(0,20));
          }
        }catch{}
      }
      else setError(data.error||"Ontology 생성에 실패했습니다.");
    } catch {
      setError("OpenAI API 호출 중 오류가 발생했습니다.");
    } finally { setLoading(false); }
  }
  return <><Title name="Ontology Studio" desc="메타데이터·분류체계 기반의 Ontology 설계를 지원하고 후속 구축 확장 가능성을 검증합니다."/><div className="demo-note">후속 사업 확장 검증 기능 · 현재 사업의 계약상 Ontology 시스템 구축 범위와 구분</div>
    <div className="ontology-layout">
      <div className="card history-panel">
        <div className="section-title">최근 Ontology 분석</div>
        <div className="section-sub">{dbConfigured?"Supabase DB에 영구 저장 · 최근 20건":"브라우저 임시 저장 · Supabase 연결 대기"}</div>
        <input className="history-search" placeholder="업무명·원문 검색..." value={historyQuery} onChange={e=>setHistoryQuery(e.target.value)}/>
        {history.filter(item=>{
          const q=historyQuery.trim().toLowerCase();
          if(!q) return true;
          return ((item.title||"")+" "+item.text+" "+(item.result.workSummary.task||"")+" "+(item.result.workSummary.business||"")).toLowerCase().includes(q);
        }).sort((a,b)=>Number(Boolean(b.favorite))-Number(Boolean(a.favorite))).map(item=><div className="history-item" key={item.id}>
          <div className="history-tools">
            <button className={"star-btn "+(item.favorite?"active":"")} onClick={()=>updateHistory(item,{favorite:!item.favorite})}>{item.favorite?"★":"☆"}</button>
            <button className="mini-btn" onClick={()=>{const next=prompt("분석명 변경",item.title||item.result.workSummary.task||"Ontology 분석");if(next) updateHistory(item,{title:next});}}>이름변경</button>
            <button className="mini-btn" onClick={()=>goGraph(item.result)}>Graph</button>
          </div>
          <button className="history-main" onClick={()=>{setText(item.text);setModel(item.model);setResult(item.result);setError("");}}>
            <div className="history-title">{item.title||item.result.workSummary.task||item.result.workSummary.process||"Ontology 분석"}</div>
            <div className="history-meta">{new Date(item.createdAt).toLocaleString("ko-KR")} · {item.model}</div>
            <div className="history-preview">{item.text.length>70?item.text.slice(0,70)+"…":item.text}</div>
            <div className="history-stats">Entity {item.result.entities.length} · Relation {item.result.relations.length}</div>
          </button>
          <button className="history-delete" onClick={async()=>{
            setHistory(prev=>prev.filter(h=>h.id!==item.id));
            try{
              if(dbConfigured) await fetch("/api/ontology/history?id="+encodeURIComponent(item.id),{method:"DELETE"});
              const next=history.filter(h=>h.id!==item.id);
              localStorage.setItem("ai-ready:ontology:history",JSON.stringify(next));
            }catch{}
          }}>삭제</button>
        </div>)}
      </div>
      <div>
      <div className="grid two">
      <div className="card"><div className="section-title">Source Knowledge</div><div className="section-sub">OpenAI Structured Output으로 Entity·Relation·Attribute를 추출합니다.</div>
        <div className="api-config">
          <div><label>OpenAI API Key</label><input type="password" className="ontology-key" placeholder="sk-..." value={apiKey} onChange={e=>setApiKey(e.target.value)}/></div>
          <div><label>Model</label><select className="ontology-select" value={model} onChange={e=>setModel(e.target.value)}><option value="gpt-4o-mini">gpt-4o-mini</option><option value="gpt-4o">gpt-4o</option></select></div>
        </div>
        <div className="security-note">API Key는 저장하지 않습니다. 입력 문장·분석 결과·선택 모델은 이 브라우저에 자동 저장되어 메뉴 이동이나 새로고침 후에도 복원됩니다.</div>
        <div className="upload-row"><label className="btn file-btn">{uploading?"추출 중...":"PDF/DOCX/TXT 업로드"}<input type="file" accept=".pdf,.docx,.txt,.md,.csv,.json" onChange={e=>{const file=e.target.files?.[0];if(file) loadFile(file);}}/></label><span>{sourceName}</span></div>
        <textarea className="ontology-input" value={text} onChange={e=>setText(e.target.value)}/>
        {error&&<div className="api-error">{error}</div>}
        <div className="actions" style={{marginTop:12}}><button className="btn" onClick={()=>{setText("퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 3영업일 이내 처리한다. 예외사항 발생 시 팀장 승인을 받아 처리한다.");setSourceName("연금업무지침_v3.2.pdf");setResult(SAMPLE_ONTOLOGY);}}>사전 생성 샘플 보기</button><button className="btn primary" disabled={!apiKey||loading} onClick={analyze}>{loading?"OpenAI 분석 중...":"OpenAI Ontology 생성"}</button><button className="btn" onClick={()=>{setText("");setResult(null);setError("");try{localStorage.removeItem("ai-ready:ontology:text");localStorage.removeItem("ai-ready:ontology:result");}catch{}}}>저장 결과 초기화</button></div>
      </div>
      <div className="card"><div className="section-title">Validation Summary</div>{result?<><div className={"ontology-pass "+(result.validation.conforms?"ok":"bad")}>{result.validation.conforms?"SHACL-like Validation PASS":"Validation REVIEW"}</div>{result.validation.checks.map(c=><div className="metric" key={c.rule}><span>{c.rule}</span><span className={c.pass?"status-pass":"status-review"}>{c.pass?"PASS":"REVIEW"}</span></div>)}</>:<div className="empty-state">후보 생성 후 검증 결과가 표시됩니다.</div>}</div>
    </div>
    {result&&<>
      <div className="card" style={{marginTop:16}}>
        <div className="section-title">Work Knowledge Structure</div><div className="section-sub">업무계층·목적·Trigger·절차·조건·예외·입출력·핵심값을 구조화했습니다.</div>
        <div className="summary-grid">
          {[["Business",result.workSummary.business],["SubBusiness",result.workSummary.subBusiness],["Process",result.workSummary.process],["Task",result.workSummary.task],["Purpose",result.workSummary.purpose],["Trigger",result.workSummary.trigger],["Responsible Org",result.workSummary.responsibleOrg],["Approver",result.workSummary.approver]].map(([k,v])=><div className="summary-item" key={k}><label>{k}</label><b>{v||"미확인"}</b></div>)}
        </div>
        <div className="detail-grid">
          <div><h4>Procedure</h4>{result.workSummary.procedure.length?result.workSummary.procedure.map((v,i)=><div className="detail-row" key={i}>{i+1}. {v}</div>):<div className="detail-row">미확인</div>}</div>
          <div><h4>Conditions / Exceptions</h4>{[...result.workSummary.conditions.map(v=>"조건 · "+v),...result.workSummary.exceptions.map(v=>"예외 · "+v)].map((v,i)=><div className="detail-row" key={i}>{v}</div>)}</div>
          <div><h4>Inputs / Outputs / Critical</h4>{[...result.workSummary.inputs.map(v=>"Input · "+v),...result.workSummary.outputs.map(v=>"Output · "+v),...result.workSummary.criticalValues.map(v=>"Critical · "+v)].map((v,i)=><div className="detail-row" key={i}>{v}</div>)}</div>
        </div>
      </div>
      <div className="grid two" style={{marginTop:16}}>
        <div className="card"><div className="section-title">Detailed Ontology Candidates</div><div className="section-sub">각 Entity/Relation에 근거문장과 신뢰도를 포함합니다.</div>
          <div className="ontology-cards">{result.entities.map(e=><div className="ontology-card" key={e.id}><div className="ontology-card-head"><span className="entity-chip"><b>{e.type}</b>{e.name}</span><span className="confidence">{Math.round(e.confidence*100)}%</span></div><p>{e.description}</p><small>근거: {e.evidence||"없음"}</small></div>)}</div>
        </div>
        <div className="card"><div className="section-title">Relations & Attributes</div>
          {result.relations.map((r,i)=><div className="relation-card" key={"r"+i}><div><b>{r.subject}</b> <span>→ {r.predicate} →</span> <b>{r.object}</b></div><p>{r.rationale}</p><small>근거: {r.evidence} · 신뢰도 {Math.round(r.confidence*100)}%</small></div>)}
          {result.attributes.map((a,i)=><div className="relation-card" key={"a"+i}><div><b>{a.subject}</b> <span>→ {a.predicate}</span></div><p>{a.value} → <b>{a.normalizedValue}</b> {a.unit}</p><small>근거: {a.evidence} · 신뢰도 {Math.round(a.confidence*100)}%</small></div>)}
        </div>
      </div>
      <div className="card" style={{marginTop:16}}><div className="section-title">Turtle Preview</div><pre className="code-block">{result.turtle}</pre><div className="actions" style={{marginTop:12}}><button className="btn primary" onClick={()=>goGraph(result)}>Knowledge Graph 보기</button><button className="btn">Human Review 요청</button></div></div>
    </>}
      </div>
    </div>
  </>;
}

function KnowledgeGraph({data}:{data:OntologyResult|null}){
  const [selectedId,setSelectedId]=useState<string|null>(null);
  if(!data){
    return <><Title name="Knowledge Graph" desc="Ontology Studio에서 생성한 결과를 관계 그래프로 탐색합니다."/><div className="card placeholder"><div><span className="badge blue">ONTOLOGY REQUIRED</span><h2>먼저 Ontology Studio에서 지식을 생성해 주세요.</h2><p>생성된 Entity·Relation·Attribute가 이 화면의 Knowledge Graph에 동적으로 반영됩니다.</p></div></div></>;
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

  return <><Title name="Knowledge Graph" desc="OpenAI가 추출한 업무지식을 실제 관계 그래프로 시각화합니다."/>
    <div className="card" style={{marginBottom:16}}>
      <div className="section-title">업무 지식 요약</div>
      <div className="summary-grid">
        {[["업무영역",data.workSummary.business],["세부업무",data.workSummary.subBusiness],["프로세스",data.workSummary.process],["업무",data.workSummary.task],["담당조직",data.workSummary.responsibleOrg],["승인권자",data.workSummary.approver]].map(([k,v])=><div className="summary-item" key={k}><label>{k}</label><b>{v||"미확인"}</b></div>)}
      </div>
    </div>
    <div className="card graph-wrap">
      <div className="graph-canvas dynamic-graph">
        {center&&<button className={"g-node task "+(selected?.id===center.id?"selected":"")} style={{left:"43%",top:"42%"}} onClick={()=>setSelectedId(center.id)}>{center.name}<small>{typeLabel[center.type]||center.type}</small></button>}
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
    <div className="grid two" style={{marginTop:16}}>
      <div className="card"><div className="section-title">관계 상세</div>{data.relations.map((r,i)=><div className="relation-card" key={i}><div><b>{data.entities.find(e=>e.id===r.subject)?.name||r.subject}</b> <span>→ {relationLabel[r.predicate]||r.predicate} →</span> <b>{data.entities.find(e=>e.id===r.object)?.name||r.object}</b></div><p>{r.rationale}</p><small>근거: {r.evidence} · 신뢰도 {Math.round(r.confidence*100)}%</small></div>)}</div>
      <div className="card"><div className="section-title">절차·조건·예외</div>
        {data.workSummary.procedure.map((v,i)=><div className="detail-row" key={"p"+i}>{i+1}. {v}</div>)}
        {data.workSummary.conditions.map((v,i)=><div className="detail-row" key={"c"+i}>조건 · {v}</div>)}
        {data.workSummary.exceptions.map((v,i)=><div className="detail-row" key={"e"+i}>예외 · {v}</div>)}
      </div>
    </div>
  </>;
}


function DataDiagnosis(){
  const channels=[["WM게시판","86","게시글·첨부파일","최신성·첨부 중복","양호"],["Mi-Square","74","업무 게시판·문서","업무 분류·Owner","검토"],["그룹웨어","69","공문·결재문서","승인·시행일","양호"],["KMS","61","업무지식·매뉴얼","중복·구버전","검토"],["Confluence","58","페이지·첨부","페이지 관계·링크","양호"],["Jira","43","이슈·처리이력","Task 연결","양호"],["파일서버","72","PDF·DOCX·XLSX","중복·권한·OCR","검토"],["플로우","22","협업자료·첨부","최신성·Owner","검토"]];
  return <><Title name="Data Diagnosis" desc="8개 정보채널의 비정형 지식자산을 진단하고 AI-Ready 적합성을 평가합니다."/>
    <div className="grid kpis">{[["진단 문서","485","8개 정보채널"],["텍스트 추출","443","91.3%"],["중복/유사","22","상세 비교 대상"],["상충 후보","12","현업 확인 필요"],["OCR 필요","27","스캔 문서"]].map(([a,b,d])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{d}</div></div>)}</div>
    <div className="card"><div className="section-title">정보채널별 진단 현황</div><table className="table"><thead><tr><th>채널</th><th>문서</th><th>주요 데이터</th><th>핵심 진단</th><th>상태</th></tr></thead><tbody>{channels.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===4?<span className={"badge "+(v==="양호"?"green":"amber")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
    <div className="grid two" style={{marginTop:16}}><div className="card"><div className="section-title">AI-Ready 적합성</div>{[["문서 최신성","89%"],["파싱/OCR 가능성","91%"],["메타데이터 완전성","84%"],["중복 제거 가능성","95%"],["근거 추적성","78%"]].map(([n,v])=><div className="progress-row" key={n}><div className="progress-meta"><span>{n}</span><b>{v}</b></div><div className="track"><div className="fill" style={{width:v}}/></div></div>)}</div><div className="card"><div className="section-title">진단 산출물</div>{["정보채널별 진단계획서","문서 인벤토리 및 분류 결과","중복·상충 문서 비교표","OCR·파싱 결과표","채널별 관리책임 진단","종합 진단결과서"].map((v,i)=><div className="deliverable" key={v}><span>{String(i+1).padStart(2,"0")}</span><b>{v}</b><span className="badge blue">생성 가능</span></div>)}</div></div>
  </>;
}

function BusinessDefinition(){
  const domains=[["WM 고객/계좌","5","18","계좌개설·고객정보·자산관리","확정"],["퇴직연금","4","15","가입·이전·지급·해지","확정"],["출납","3","12","입출금·이체·정산","검토"],["채권","4","16","주문·결제·만기·상환","검토"],["해외주식","4","14","주문·환전·권리처리","초안"]];
  return <><Title name="Business Definition" desc="업무영역·세부업무·프로세스·Task를 표준 분류체계로 정의합니다."/>
    <div className="grid two">
      <div className="card"><div className="section-title">업무 분류체계</div><div className="section-sub">Business → SubBusiness → Process → Task 4단계 기준</div>
        {domains.map(([b,s,p,scope,status])=><div className="definition-row" key={b}><div><b>{b}</b><span>{scope}</span></div><div><strong>{s}</strong><small>세부업무</small></div><div><strong>{p}</strong><small>프로세스/Task</small></div><span className={"badge "+(status==="확정"?"green":status==="검토"?"amber":"blue")}>{status}</span></div>)}
      </div>
      <div className="card"><div className="section-title">표준 업무 정의 원칙</div>{[["MECE","업무영역 간 중복 최소화 및 누락 방지"],["업무용어","현업에서 사용하는 명칭을 우선 적용"],["추적성","각 Task를 근거문서와 연결"],["Critical Value","금액·기한·비율·승인권자를 별도 속성화"],["확장성","Ontology/Knowledge Graph 확장 가능한 구조"]].map(([a,b],i)=><div className="principle" key={a}><span>{i+1}</span><div><b>{a}</b><p>{b}</p></div></div>)}</div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">정의 진행 현황</div><table className="table"><thead><tr><th>업무영역</th><th>Owner</th><th>정의율</th><th>미결 이슈</th><th>다음 Action</th></tr></thead><tbody>{[["퇴직연금","연금업무팀","100%","0","표준화 진행"],["WM","WM기획팀","96%","2","용어 확정"],["출납","업무지원팀","83%","3","프로세스 경계 검토"],["채권","채권영업팀","76%","4","Task 통합 검토"],["해외주식","글로벌사업팀","68%","5","예외업무 식별"]].map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===2?<b>{v}</b>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function ParticipationMonitor(){
  const opinions=[
    ["문서 최신성 확인 필요","인터뷰","퇴직연금","분석 반영","연금업무팀"],
    ["업무 용어 표준화 필요","설문","WM","현업 확인","WM기획팀"],
    ["중복 자료 정리 필요","인터뷰","출납","반영 완료","업무지원팀"],
    ["검색 편의성 개선 필요","설문","전사","검토 중","공통"],
    ["예외처리 기준 명확화 필요","인터뷰","채권","후속 확인","채권영업팀"]
  ];
  return <><Title name="Participation Monitor" desc="설문·인터뷰 등 현업 참여 현황을 관리하고, 수집된 의견을 진단·분석·개선 과정과 연결합니다."/>
    <div className="demo-note">Demo Data · 설문과 인터뷰를 AI가 자동 수행하는 기능이 아니라, 프로젝트 참여 현황과 의견 반영 상태를 관리하는 수행 지원 기능입니다.</div>
    <div className="grid kpis">{[
      ["설문 대상","120","완료 103 · 진행 9 · 미응답 8"],
      ["인터뷰 대상","32","완료 24 · 예정 5 · 후속확인 3"],
      ["현업 의견","37","신규·검토·반영 포함"],
      ["반영 완료","28","75.7%"],
      ["후속 확인","5","현업 재확인 필요"]
    ].map(([a,b,d])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{d}</div></div>)}</div>
    <div className="grid two">
      <div className="card"><div className="section-title">부서별 참여율</div>{[["WM","92"],["연금","87"],["출납","81"],["채권","95"],["해외주식","84"]].map(([n,v])=><div className="progress-row" key={n}><div className="progress-meta"><span>{n}</span><b>{v}%</b></div><div className="track"><div className="fill" style={{width:v+"%"}}/></div></div>)}</div>
      <div className="card"><div className="section-title">의견 처리 Flow</div><div className="opinion-flow">{["설문·인터뷰","현업 의견 수집","의견 분류","분석","개선사항 도출","현업 검증","결과 반영"].map((v,i)=><span key={v}>{v}{i<6&&<b>→</b>}</span>)}</div></div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">현업 의견 반영 현황</div><table className="table"><thead><tr><th>의견</th><th>출처</th><th>업무</th><th>상태</th><th>담당</th></tr></thead><tbody>{opinions.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===3?<span className={"badge "+(v==="반영 완료"||v==="분석 반영"?"green":v==="검토 중"?"blue":"amber")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function KnowledgeGovernance(){
  return <><Title name="Knowledge Governance" desc="지식의 생성·검토·승인·배포·폐기 기준과 책임체계를 관리합니다."/>
    <div className="grid kpis">{[["승인 지식","318","71.8%"],["검토중","42","현업 Review"],["만료 예정","17","30일 이내"],["Owner 미지정","6","조치 필요"],["정책 위반","0","Critical"]].map(([a,b,c])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{c}</div></div>)}</div>
    <div className="grid two">
      <div className="card"><div className="section-title">Governance Policy</div><table className="table"><thead><tr><th>정책</th><th>기준</th><th>적용</th><th>상태</th></tr></thead><tbody>{[["근거 필수","모든 지식은 Source 연결","전체","적용"],["Critical Value","중요값 100% 원문 대조","금융기준","적용"],["Human Review","Conflict/저신뢰도 필수 검토","품질미달","적용"],["유효기간","12개월 주기 재검증","매뉴얼","적용"],["AI 생성표시","AI 추출/수정 이력 보존","전체","적용"]].map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===3?<span className="badge green">{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
      <div className="card"><div className="section-title">RACI 책임체계</div>{[["Knowledge Owner","업무 내용·정책 최종 책임","현업 부서"],["Reviewer","근거·기준값·예외 검토","업무 전문가"],["Data Steward","분류·메타데이터·품질 관리","데이터 담당"],["Platform Admin","권한·배포·이력 관리","IT 운영"],["AI Agent","추출·비교·품질검사 자동화","CJ AI-Ready Studio"]].map(([r,d,o])=><div className="governance-role" key={r}><div><b>{r}</b><p>{d}</p></div><span>{o}</span></div>)}</div>
    </div>
  </>;
}

function PlatformRequirements(){
  const reqs=[["FR-001","통합 문서 수집","SR-01","Confluence/Jira/파일/게시판 연계","Must","DEFINED"],["FR-002","원문 근거 추적","SR-01","문서·페이지·문장 단위 Grounding","Must","DEFINED"],["FR-003","메타데이터 관리","GR-03 · SR-01","작성자·승인자·시행일·Owner","Must","DEFINED"],["FR-004","Ontology·Graph 확장","SR-03","후속 사업 확장 가능한 구조","Should","MVP"],["FR-005","LLM 연계","SR-01","OpenAI/사내 LLM 교체 가능","Must","DEFINED"],["FR-006","MCP 연계","SR-01 · SR-05","외부 업무도구 연계 검증","Should","OPEN"],["NFR-001","권한 및 감사","SR-02 · SCR-04","RBAC·접근·변경 이력","Must","OPEN"]];
  return <><Title name="Platform Requirements" desc="RFP 요구사항 → 진단 결과 → 상세 구축요건 → PoC 검증 결과를 추적합니다."/>
    <div className="grid kpis">{[["상세 요구사항","37","FR/NFR 체계"],["RFP 추적","100%","연결 ID 관리"],["Must","22","59%"],["Open Issue","8","Workshop 필요"],["PoC 검증","7","핵심 요건"]].map(([a,b,d])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{d}</div></div>)}</div>
    <div className="card"><div className="section-title">RFP Traceability Matrix</div><div className="section-sub">RFP ID는 원 의미를 유지하고, 상세 기능은 FR/NFR ID로 별도 관리</div><table className="table"><thead><tr><th>상세 ID</th><th>기능 요건</th><th>RFP 연결</th><th>상세</th><th>우선순위</th><th>상태</th></tr></thead><tbody>{reqs.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===4?<span className={"badge "+(v==="Must"?"red":"blue")}>{v}</span>:i===5?<span className={"badge "+(v==="DEFINED"||v==="MVP"?"green":"amber")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function PoCEvaluation(){
  const vendors=[["Databricks","22","18","23","18","8","89"],["Snowflake","23","17","22","17","9","88"],["OpenSearch + Neptune","20","18","21","16","9","84"],["Custom OSS Stack","19","16","20","15","10","80"]];
  return <><Title name="PoC Evaluation" desc="정성제안서의 솔루션 PoC 평가기준으로 후보를 동일 조건에서 비교합니다."/>
    <div className="demo-note">평가 예시 / 시뮬레이션 · 아래 점수는 실제 PoC 결과가 아닌 Mockup 데이터입니다.</div>
    <div className="grid two">
      <div className="card"><div className="section-title">PoC 평가 기준 · 100점</div>{[["저장 구조·메타데이터·권한","25%","데이터 구조와 권한 모델 적합성"],["문서 파싱·청킹","20%","다양한 비정형 문서 처리"],["검색","25%","정확도·근거·응답성"],["MCP 연계","20%","Agent/업무도구 연계"],["운영 부담·비용","10%","운영 난이도·TCO"]].map(([a,w,d])=><div className="score-row" key={a}><div><b>{a}</b><span>{d}</span></div><strong>{w}</strong></div>)}</div>
      <div className="card"><div className="section-title">PoC 진행 Gate</div>{[["환경 구성","완료","PASS"],["샘플 문서 적재","완료","PASS"],["동일 Query Set","30개","PASS"],["권한 시나리오","5종","PASS"],["MCP Tool Test","3종","진행중"]].map(([n,r,s])=><div className="gate-row" key={n}><div><b>{n}</b><span>공통 조건</span></div><strong>{r}</strong><span className={"badge "+(s==="PASS"?"green":"amber")}>{s}</span></div>)}</div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">후보 솔루션 비교 · 평가 예시</div><table className="table"><thead><tr><th>후보</th><th>저장/권한 25</th><th>파싱 20</th><th>검색 25</th><th>MCP 20</th><th>운영/TCO 10</th><th>총점</th></tr></thead><tbody>{vendors.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i>0?<b>{v}</b>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function Settings(){
  return <><Title name="Settings" desc="Workspace, AI 모델, 품질 기준, 데이터 보존 정책을 관리합니다."/>
    <div className="settings-grid">
      {[
        ["Workspace","Mirae Asset AI-Ready","사업명 / 기본 업무영역 / 담당 조직"],
        ["AI Model","OpenAI API","Ontology Builder 모델 및 API Key 정책"],
        ["Quality Gate","Zero Critical Error","Critical Value 100% 일치 / Conflict Review"],
        ["History Storage","Supabase","Ontology 분석 이력 영구 저장"],
        ["Retention","365일","분석 이력 및 감사로그 보존기간"],
        ["Security","Server-side Secret","API Key 비저장 / 서버 전용 DB 접근"]
      ].map(([t,v,d])=><div className="card setting-card" key={t}><div><span>{t}</span><h3>{v}</h3><p>{d}</p></div><button className="btn">설정</button></div>)}
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">Agent 실행 정책</div>{[["Ontology Builder","사용","OpenAI 호출 시 사용자 API Key 필요"],["Quality Validator","사용","Critical Error 발생 시 자동 FAIL"],["Human Review","사용","Conflict/Confidence < 85% Review"],["Data Diagnosis","사용","신규 문서 등록 시 자동 진단"],["Graph RAG","준비중","Knowledge Graph 승인 데이터만 사용"]].map(([n,s,d])=><div className="settings-row" key={n}><div><b>{n}</b><span>{d}</span></div><span className={"badge "+(s==="사용"?"green":"blue")}>{s}</span></div>)}</div>
  </>;
}

function Agents(){const as=[["Knowledge Standardizer","ACTIVE","문서 → 구조화 지식"],["Quality Validator","ACTIVE","근거·기준값 검증"],["Ontology Builder","MVP","Entity·Relation 후보 생성"],["Ontology Validator","MVP","SHACL-like 규칙 검증"],["Human Review","ACTIVE","현업 검토·승인"]];return <><Title name="Agent Center" desc="Agent별 활성화 상태와 개발 로드맵을 관리합니다."/><div className="grid quality-grid">{as.map(([n,s,d])=><div className="card" key={n}><div style={{display:"flex",justifyContent:"space-between"}}><b>{n}</b><span className={"badge "+(s==="ACTIVE"?"green":"blue")}>{s}</span></div><p className="sub">{d}</p></div>)}</div></>}

function Placeholder({page}:{page:string}){return <><Title name={page} desc="CJ AI-Ready Studio 확장 모듈"/><div className="card placeholder"><div><span className="badge blue">ROADMAP</span><h2>{page}</h2><p>초기 UI Shell에 포함된 화면입니다. 핵심 Agent와 데이터 연결을 단계적으로 활성화합니다.</p></div></div></>}

export default function Home(){
  const [page,setPage]=useState("Dashboard");
  const [ontologyData,setOntologyData]=useState<OntologyResult|null>(SAMPLE_ONTOLOGY);
  const [workflowText,setWorkflowText]=useState("");

  useEffect(()=>{
    try{
      const saved=localStorage.getItem("ai-ready:ontology:result");
      if(saved) setOntologyData(JSON.parse(saved));
    }catch{}
  },[]);
  let content:React.ReactNode=<Dashboard/>;
  if(page==="Knowledge Intake") content=<Intake/>;
  else if(page==="Data Diagnosis") content=<DataDiagnosis/>;
  else if(page==="Business Definition") content=<BusinessDefinition/>;
  else if(page==="Standardization") content=<Standardize onNext={(t)=>{setWorkflowText(t);setPage("Review Center");}}/>;
  else if(page==="Quality Center") content=<Quality onNext={()=>setPage("Platform Requirements")}/>;
  else if(page==="Review Center") content=<Review/>;
  else if(page==="Participation Monitor") content=<ParticipationMonitor/>;
  else if(page==="Knowledge Governance") content=<KnowledgeGovernance/>;
  else if(page==="Ontology Studio") content=<OntologyStudio initialText={workflowText||undefined} goGraph={(result)=>{setOntologyData(result);try{localStorage.setItem("ai-ready:ontology:result",JSON.stringify(result));}catch{}setPage("Knowledge Graph");}}/>;
  else if(page==="Knowledge Graph") content=<KnowledgeGraph data={ontologyData}/>;
  else if(page==="Platform Requirements") content=<PlatformRequirements/>;
  else if(page==="PoC Evaluation") content=<PoCEvaluation/>;
  else if(page==="Agent Center") content=<Agents/>;
  else if(page==="Settings") content=<Settings/>;
  else if(page!=="Dashboard") content=<Placeholder page={page}/>;
  return <Shell page={page} setPage={setPage}>{content}</Shell>
}