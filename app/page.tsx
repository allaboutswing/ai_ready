"use client";
import { useEffect, useState } from "react";

const menu = [
  ["Dashboard","HOME"],
  ["Data Assessment","WORKSPACE"],
  ["Knowledge Management","WORKSPACE"],
  ["Manual Studio","WORKSPACE"],
  ["Quality Gate","WORKSPACE"],
  ["Field Collaboration","WORKSPACE"],
  ["Project Control","PROJECT"],
  ["Platform Design","PROJECT"],
  ["PoC Lab","FUTURE"],
  ["Ontology Design","FUTURE"],
  ["Knowledge Graph","FUTURE"],
  ["Agent Center","ADMIN"],
  ["Settings","ADMIN"]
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
      <div className="global-demo-note"><b>FAKE / Demo Data</b> · 본 화면의 문서명, 부서명, 수치, 진단결과, 품질점수, PoC 결과는 모두 시연용 가상 데이터입니다. 실제 미래에셋증권 고객 원문과 운영 데이터는 외부 Demo 환경에 입력하지 않습니다.</div>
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
      <div className="section-title">AI-Ready Studio Workflow</div><div className="section-sub">5개 지원 기능은 진단·관리·표준화·후속 설계 전 과정을 지원하는 솔루션 기능입니다.</div>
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
    <div className="card fde-flow" style={{marginTop:16}}><div className="section-title">현업과 함께 검증하고 개선</div><div className="fde-steps">{["현업 의견 수집","AI-Ready Studio 지원","방법론 검토","품질 검증","미래에셋증권 현업 확인","개선안 반영"].map((v,i)=><span key={v}>{v}{i<5&&<b>→</b>}</span>)}</div><div className="section-sub">AI 분석 + 전문가 검토 + 현업 검증</div></div>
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
  return <><Title name="Ontology Design" desc="메타데이터·분류체계 기반의 Ontology 설계를 지원하고 후속 구축 확장 가능성을 검증합니다."/><div className="demo-note">후속 사업 확장 검증 기능 · 현재 사업의 계약상 Ontology 시스템 구축 범위와 구분</div>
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



function MethodologyMap(){
  const stages=[
    ["01","Data Assessment","AI가 쓸 수 있는가?","A~D 활용등급·중복·상충·책임 공백","진단·초안"],
    ["02","Knowledge Management","시스템이 지킬 수 있는가?","분류체계·메타데이터·관리 프로세스","표준화·확정"],
    ["03","Manual Studio","업무가 늘어도 같은 방식인가?","표준 업무매뉴얼 10개·품질게이트","표준화·확정"],
    ["04","Platform Design","후속 구축에 바로 활용 가능한가?","구축요건·목표 아키텍처·PoC 결과","확산·구축설계"]
  ];
  return <><Title name="Methodology Map" desc="진단 → 관리 → 표준화 → 구축요건을 하나의 근거 연결선으로 관리합니다."/>
    <div className="method-banner"><b>AI-Ready Knowledge Standard</b><span>사람과 AI가 같은 기준으로 사용하는 지식 기반</span></div>
    <div className="method-stage-grid">{stages.map(([n,t,q,out,m])=><div className="card method-stage" key={n}><div className="method-no">{n}</div><h3>{t}</h3><p className="method-question">{q}</p><div className="method-output"><label>핵심 결과</label><b>{out}</b></div><small>Project Phase · {m}</small></div>)}</div>
    <div className="card" style={{marginTop:16}}><div className="section-title">방법론 공통 요건</div><div className="common-grid">{[
      ["정합성","미래에셋증권 문제·목적과 원문 근거 일치"],
      ["범용성","업무·자료 형태와 무관하게 동일 절차 반복"],
      ["확장성","10개 업무에서 전사 업무로 확대"],
      ["현실성","4개월·현업 부담 최소화 범위에서 실행"],
      ["지속 가능성","정의서·프롬프트로 종료 후 자체 운영"]
    ].map(([a,b])=><div key={a}><b>{a}</b><span>{b}</span></div>)}</div></div>
    <div className="card fde-flow" style={{marginTop:16}}><div className="section-title">FDE 수행 체계</div><div className="role-grid">{[
      ["R1 · KPMG 업무 전담","자료 정리·초안 작성·공통 Pool 운영"],
      ["R2 · KPMG 방법론 Lead","진단·관리·표준화 기준 수립·품질 검토"],
      ["R3 · CJ 품질검증","독립 품질평가·원문 대조·품질지표 측정"],
      ["모비젠 FDE","현장 기술지원·데이터 처리 검증·PoC·구축요건 구체화"],
      ["미래에셋 현업","업무 기준 확인·검토·최종 승인"]
    ].map(([a,b])=><div className="role-card" key={a}><b>{a}</b><span>{b}</span></div>)}</div></div>
  </>;
}

function DiagnosisFramework(){
  const perspectives=[
    ["A","Assetization","수집 단위와 지식 단위 불일치","지식화할 실제 자산의 범위는?"],
    ["R","Relationship","문서 간 관계 정보 부재","문서 간 관계와 변경 영향 범위는?"],
    ["C","Context","업무 활용 맥락 미반영","어떤 업무에서 언제 사용하는 문서인가?"],
    ["G","Granularity","분류·메타 상세 수준 불균형","어느 수준까지 분류·관리할 것인가?"]
  ];
  return <><Title name="Data Assessment" desc="8개 정보채널의 비정형 데이터를 업무·문서·관계·분류 관점에서 진단하고 AI 활용 가능성을 평가합니다."/><div className="demo-note"><b>FAKE / Demo Data</b> · 아래 채널, 문서, 등급, 이슈는 실제 고객 데이터가 아닌 기능 시연용 예시입니다.</div>
    <div className="diag-perspectives">{perspectives.map(([k,en,issue,q])=><div className="card perspective-card" key={k}><div className="perspective-key">{k}</div><div><h3>{en}</h3><b>{issue}</b><p>{q}</p></div></div>)}</div>
    <div className="grid two" style={{marginTop:16}}>
      <div className="card"><div className="section-title">3대 진단 Key Point</div>{[
        ["01","원천 문서와 실제 업무 지식 대조","본문·첨부 구조, 원문·추출본, 필수 판단 조건·예외·근거 확인"],
        ["02","문서 관계 및 변경 영향도 검증","공문·매뉴얼·서식·상담문구 관계와 개정 영향 범위 확인"],
        ["03","분류·메타데이터 기준 비교 검증","분류 깊이·검색 결과·필수값 결측·관리 부담 비교"]
      ].map(([n,t,d])=><div className="keypoint-row" key={n}><span>{n}</span><div><b>{t}</b><p>{d}</p></div></div>)}</div>
      <div className="card"><div className="section-title">AI 활용 등급 A~D</div>{[
        ["A","바로 사용","즉시 표준화 가능","green"],
        ["B","정비 후 사용","관리기준 우선 적용","blue"],
        ["C","변환 필요","문서 변환·보완 기준 적용","amber"],
        ["D","대상 제외","이관 제외·보관","gray"]
      ].map(([g,t,d,cl])=><div className="grade-row" key={g}><span className={"grade "+cl}>{g}</span><div><b>{t}</b><small>{d}</small></div></div>)}</div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">공통 판정 기준</div><div className="judgement-grid">{[
      ["충족","필수 정보와 관리 기준 충족","green"],
      ["보완 필요","누락·오류·관리 절차 미흡","amber"],
      ["미확인","자료·권한 부족으로 판정 보류","blue"],
      ["해당 없음","해당 문서에 적용되지 않는 항목","gray"]
    ].map(([a,b,cl])=><div key={a}><span className={"badge "+cl}>{a}</span><p>{b}</p></div>)}</div></div>
  </>;
}

function DiagnosisExecution(){
  const channels=[["WM게시판","게시형","전수","A/B"],["Mi-Square","게시형","표본","B"],["그룹웨어","게시형","전수","B/C"],["KMS","텍스트형","전수","A/B"],["Confluence","위키형","전수","A"],["Jira","이슈형","표본","B"],["파일서버","파일형","층화표본","B/C"],["플로우","게시형","층화표본","B/C"]];
  return <><Title name="Diagnosis Execution" desc="데이터·업무 투트랙으로 메타데이터 수집, 표본 파싱, 설문·인터뷰, 판정·원인분석을 수행합니다."/>
    <div className="execution-flow">{["진단 계획 수립","메타데이터 수집","표본 Parsing","설문·인터뷰","판정·원인 분석","진단 결과서"].map((v,i)=><span key={v}>{i+1}<b>{v}</b></span>)}</div>
    <div className="grid two">
      <div className="card"><div className="section-title">Data Driven</div>{[
        ["① 데이터 원천","자료 유형·건수·권한·관리 상태","전체 자료 목록 / 자산화 범위"],
        ["② 문서 내용","추출 여부·중복·최신성·관계·불일치","A~D 등급 / 중복·상충 의심 목록"]
      ].map(([a,b,d])=><div className="track-card" key={a}><b>{a}</b><p>{b}</p><small>{d}</small></div>)}</div>
      <div className="card"><div className="section-title">Business Driven</div><div className="track-card"><b>③ 업무 필요지식</b><p>작성·사용·보관 방식, 개정·승인·폐기 절차, 실제 업무 사례와 문서 내용 대조</p><small>업무별 필요지식 / 근거문서 / 관리 개선사항</small></div><div className="survey-box"><b>현업 부담 최소화</b><span>설문 쟁점당 5분 이내 · 인터뷰 회당 15분 이내</span><small>미해결 쟁점만 선별 인터뷰</small></div></div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">8개 정보채널 진단 계획</div><table className="table"><thead><tr><th>채널</th><th>유형</th><th>진단 방식</th><th>예상 등급</th></tr></thead><tbody>{channels.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===3?<span className="badge blue">{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
    <div className="card" style={{marginTop:16}}><div className="section-title">진단 산출물</div><div className="deliverable-grid">{["판정 기준·측정 지표","원천 ID·판정 근거","표본 선정 이력","설문·인터뷰 가이드","진단 결과서·검증 양식","재검증 기준선·재진단 절차"].map(v=><span key={v}>{v}</span>)}</div></div>
  </>;
}

function ManagementFramework(){
  return <><Title name="Knowledge Management" desc="진단 결과를 분류체계·표준 메타데이터·관리 프로세스·지식 오너 체계로 전환합니다."/><div className="demo-note"><b>FAKE / Demo Data</b> · 메타데이터, Owner, 승인자, 보안등급은 시연용 가상 값입니다.</div>
    <div className="management-grid">{[
      ["분류체계","분류 체계·관리 기준","버전·보존·폐기·열람 범위·작성 형식","분류별 관리 기준"],
      ["메타데이터","표준 메타데이터","업무·분류·대상·담당부서·작성/승인자·시행/개정일·버전·근거","직접 입력 최소화"],
      ["관리 프로세스","관리 프로세스","생성 → 확인 → 승인 → 게시 → 개정 → 폐기","변경 영향·AI 활용 통제"],
      ["조직·역할","조직 체계·역할","지식 오너·작성자·승인자·변경관리자","책임 공백 제거"]
    ].map(([id,t,d,o])=><div className="card" key={id}><span className="badge blue">{id}</span><h3>{t}</h3><p>{d}</p><small>{o}</small></div>)}</div>
    <div className="grid two" style={{marginTop:16}}>
      <div className="card"><div className="section-title">표준 메타데이터</div><div className="metadata-grid">{[
        ["업무","퇴직연금"],["세부업무","계좌이전"],["분류","업무매뉴얼"],["대상","직원"],["담당부서","연금업무팀"],["작성자","자동 추출"],["승인자","본부장"],["시행일","2026-10-01"],["개정일","2026-09-20"],["버전","v3.2"],["지식등급","핵심"],["보안등급","내부"]
      ].map(([a,b])=><div key={a}><label>{a}</label><b>{b}</b></div>)}</div></div>
      <div className="card"><div className="section-title">Knowledge Lifecycle</div><div className="lifecycle">{["생성","확인","승인","게시","개정","폐기"].map((v,i)=><span key={v}>{v}{i<5&&<b>→</b>}</span>)}</div><div className="section-title" style={{marginTop:18}}>지식 오너 원칙</div><p className="sub">업무매뉴얼마다 최종 책임 부서를 하나로 지정하고, 개정 영향 대상과 완료 확인 책임을 분리합니다.</p></div>
    </div>
  </>;
}

function ManualWorkbench(){
  const businesses=[
    ["퇴직연금","42","완료","완료","PASS","승인","확정"],
    ["ISA","38","완료","진행","-","-","검토중"],
    ["펀드","51","진행","-","-","-","초안작성"],
    ["고객/계좌","46","완료","진행","-","-","검토중"],
    ["해외주식","44","진행","-","-","-","초안작성"],
    ["채권","37","준비","-","-","-","자료정리"],
    ["출납","35","준비","-","-","-","자료정리"],
    ["연금지급","39","완료","완료","PASS","승인","확정"],
    ["상품공통","41","진행","-","-","-","초안작성"],
    ["고객안내","33","준비","-","-","-","자료정리"]
  ];

  const defaultPrompt={
    role:"너는 금융투자업의 업무매뉴얼 표준화 전문가야. 입력 자료에서 확인되는 내용만 사용하여 현업이 검토하기 쉬운 표준 업무매뉴얼 초안을 작성해.",
    input:"[업무지침 p.17]\n[가상 예시] 퇴직연금 계좌 이전 요청은 고객 신청 접수 후 3영업일 이내 처리한다. 예외사항 발생 시 팀장 승인을 받는다.\n\n[기존 업무매뉴얼 p.8]\n계좌이전 접수 후 관련 확인 절차를 거쳐 5영업일 이내 처리한다.",
    task:"1. 자료에서 업무 목적, 처리 절차, 담당, 기한, 조건, 예외, 승인 기준을 원문 그대로 추출해.\n2. 동일 항목을 문서별로 비교해 상충 여부를 확인해.\n3. 표준 업무매뉴얼 양식에 맞춰 초안을 작성해.\n4. 불명확하거나 문서 간 값이 다른 항목은 '현업 확인 필요'로 분리해.",
    output:"업무 정의 / 처리 절차 / 핵심 기준값 / 조건·예외 / 용어 / 근거로 구성된 표준 업무매뉴얼 초안. 각 항목에 근거 문서와 위치를 표시하고, 별도로 상충 목록과 현업 확인 필요 목록을 제공해.",
    constraints:"원문의 의미를 보존하고 자료에 없는 내용은 생성하지 마. 금액·비율·기한·승인권자는 원문 표현을 그대로 유지해. 자료 간 값이 다르면 임의로 하나를 선택하지 말고 모두 병기해. 근거가 없거나 최신성 확인이 필요한 경우 반드시 '현업 확인 필요'로 표시해."
  };

  const conflictPrompt={
    role:"너는 금융투자업의 퇴직연금 업무와 내규 분석에 전문성을 갖춘 업무매뉴얼 표준화 전문가야.",
    input:"분석 대상: 소득세법 및 개정 이력, 퇴직연금 업무지침, 영업점 매뉴얼, 고객 상담 FAQ, 표준 업무매뉴얼 양식.\n\n[가상 규정 예시] 퇴직연금 수령 21년 차부터 퇴직소득세 50% 감면\n[업무지침] 퇴직연금 수령 21년 차부터 퇴직소득세 50% 감면\n[영업점 매뉴얼] 퇴직연금 수령 11년 차부터 퇴직소득세 40% 감면\n[고객 상담 FAQ] 퇴직연금 10년 초과 수령 시 퇴직소득세 최대 40% 감면",
    task:"1. 문서별 퇴직연금 수령 연차에 따른 세금 감면율과 적용 조건을 추출해.\n2. 동일 업무 항목을 기준으로 문서별 내용을 비교해.\n3. 개정 이력과 시행일을 기준으로 상충 내용과 미반영 항목을 식별해.\n4. 법령·내규의 위계와 시행일을 고려하되 근거가 충분한 항목만 현행 기준 후보로 제시해.\n5. 기존 업무매뉴얼과 고객 안내 문구의 수정 필요 항목을 정리해.",
    output:"1. 현행 세제 혜택을 반영한 표준 업무매뉴얼 초안\n2. 문서별 변경 전·후 내용, 변경 사유, 적용 근거 비교표\n3. 추가 검토가 필요한 항목과 확인 사유 목록",
    constraints:"원문의 의미를 보존하고 임의로 내용을 생성하지 마. 변경 항목별 근거 문서와 관련 조항을 명시해. 적용 기준이 불명확하면 '현업 확인 필요'로 표시해. 문서 간 값이 다를 경우 원문 값을 모두 병기해."
  };

  const [prompt,setPrompt]=useState(defaultPrompt);
  const [apiKey,setApiKey]=useState("");
  const [model,setModel]=useState("gpt-4o-mini");
  const [loading,setLoading]=useState(false);
  const [promptResult,setPromptResult]=useState<any>(null);
  const [promptError,setPromptError]=useState("");
  const [version,setVersion]=useState("v0.1");

  const updatePrompt=(key:keyof typeof defaultPrompt,value:string)=>setPrompt(p=>({...p,[key]:value}));

  async function runPrompt(){
    setLoading(true); setPromptError("");
    try{
      const res=await fetch("/api/manual/draft",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-openai-api-key":apiKey},
        body:JSON.stringify({...prompt,model})
      });
      const data=await res.json();
      if(!res.ok||!data.ok) throw new Error(data?.error||"AI 초안 생성에 실패했습니다.");
      setPromptResult(data.result);
      const next=Number(version.replace("v",""))+0.1;
      setVersion("v"+next.toFixed(1));
    }catch(e:any){setPromptError(e?.message||"실행 중 오류가 발생했습니다.");}
    finally{setLoading(false);}
  }

  return <><Title name="Manual Studio" desc="업무 정의 → 자료 정리 → Prompt 설계 → AI 초안 → 현업 검토 → 품질 검증 → 확정의 동일 공정으로 업무매뉴얼을 표준화합니다."/>
    <div className="execution-flow six">{["DEFINE","COLLECT","PROMPT","DRAFT","REVIEW","QUALITY"].map((v,i)=><span key={v}>{i+1}<b>{v}</b></span>)}</div>

    <div className="card prompt-designer">
      <div className="prompt-head">
        <div><div className="section-title">Manual Draft Prompt Designer</div><div className="section-sub">5구획 템플릿을 고정해 모델이 바뀌어도 같은 방식으로 초안을 생성합니다.</div></div>
        <div className="actions">
          <button className="btn" onClick={()=>{setPrompt(defaultPrompt);setPromptResult(null);}}>기본 예시</button>
          <button className="btn" onClick={()=>{setPrompt(conflictPrompt);setPromptResult(null);}}>상충 해소 예시</button>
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
          ].map(([key,label,help])=><div className="prompt-field" key={key}><label><b>{label}</b><span>{help}</span></label><textarea value={(prompt as any)[key]} onChange={e=>updatePrompt(key as keyof typeof defaultPrompt,e.target.value)} /></div>)}
        </div>

        <div className="prompt-runner">
          <div className="section-title">실행 설정</div>
          <label className="review-label">AI Model</label>
          <select className="ontology-input" value={model} onChange={e=>setModel(e.target.value)}><option value="gpt-4o-mini">gpt-4o-mini</option><option value="gpt-4o">gpt-4o</option></select>
          <label className="review-label" style={{marginTop:10}}>OpenAI API Key</label>
          <input className="ontology-input" type="password" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="실행 시에만 사용 · 저장하지 않음"/>
          <div className="prompt-policy">
            <b>Prompt Guardrails</b>
            <span>✓ 원문 밖 내용 생성 금지</span>
            <span>✓ 금액·비율·기한·승인권자 원문 보존</span>
            <span>✓ 상충 값 모두 병기</span>
            <span>✓ 근거 부족 시 현업 확인 필요</span>
            <span>✓ 문장별 근거 연결</span>
          </div>
          <button className="btn primary prompt-run-btn" onClick={runPrompt} disabled={loading}>{loading?"AI 초안 생성 중...":"Prompt 실행 → AI 초안 생성"}</button>
          {promptError&&<div className="decision-box rejected">{promptError}</div>}
        </div>
      </div>
    </div>

    {promptResult&&<div className="card prompt-result">
      <div className="prompt-head"><div><div className="section-title">AI Draft Result</div><div className="section-sub">자동 확정이 아니라 현업 검토 전 초안입니다.</div></div><span className="badge amber">현업 검토 필요</span></div>
      <div className="grid two">
        <div>
          <h3>{promptResult.manual?.title||"표준 업무매뉴얼 초안"}</h3>
          <div className="field"><label>목적</label><b>{promptResult.manual?.purpose||"-"}</b></div>
          <div className="field"><label>범위</label><b>{promptResult.manual?.scope||"-"}</b></div>
          <div className="section-title" style={{marginTop:14}}>처리 절차</div>
          {(promptResult.manual?.procedure||[]).map((v:string,i:number)=><div className="detail-row" key={i}>{i+1}. {v}</div>)}
          <div className="section-title" style={{marginTop:14}}>핵심 기준값</div>
          {(promptResult.manual?.criticalValues||[]).map((v:string,i:number)=><div className="detail-row" key={i}>{v}</div>)}
        </div>
        <div>
          <div className="section-title">상충 항목</div>
          {(promptResult.conflicts||[]).length===0?<div className="demo-note">탐지된 상충 없음</div>:(promptResult.conflicts||[]).map((x:any,i:number)=><div className="conflict-item" key={i}><b>{x.topic}</b><span>{(x.values||[]).join(" ↔ ")}</span><small>{x.reason}</small></div>)}
          <div className="section-title" style={{marginTop:16}}>현업 확인 필요</div>
          {(promptResult.reviewItems||[]).length===0?<div className="demo-note">확인 필요 항목 없음</div>:(promptResult.reviewItems||[]).map((x:any,i:number)=><div className="review-item-mini" key={i}><span className={"badge "+(x.priority==="HIGH"?"red":x.priority==="MEDIUM"?"amber":"blue")}>{x.priority}</span><div><b>{x.item}</b><small>{x.reason}</small></div></div>)}
        </div>
      </div>
      <div className="section-title" style={{marginTop:16}}>근거 연결</div>
      <table className="table"><thead><tr><th>항목</th><th>출처</th><th>원문 근거</th></tr></thead><tbody>{(promptResult.evidence||[]).map((x:any,i:number)=><tr key={i}><td>{x.item}</td><td>{x.source}</td><td>{x.quote}</td></tr>)}</tbody></table>
    </div>}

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

    <div className="card" style={{marginTop:16}}><div className="section-title">10개 업무 표준화 Portfolio <span className="badge blue">Demo Data</span></div><table className="table"><thead><tr><th>업무</th><th>원문</th><th>AI 초안</th><th>현업검토</th><th>Gate</th><th>승인</th><th>상태</th></tr></thead><tbody>{businesses.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===6?<span className={"badge "+(v==="확정"?"green":v==="검토중"?"amber":"blue")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function QualityGate(){
  const metrics=[
    ["원문 의미 보존율","98%","의미 보존","원문 대조 시 누락·왜곡 여부"],
    ["근거 표시율","100%","근거 일치","매뉴얼 항목별 근거 위치 표시"],
    ["근거 일치율","99%","근거 일치","표시 근거와 내용의 실제 일치"],
    ["재현성","97%","재현성","동일 원문·프롬프트 재실행 일치"],
    ["질의 정확도","96%","업무 활용성","검증 Q&A Set 정답 일치"],
    ["중요 정보 오류","0건","업무 활용성","금액·비율·기한·승인권 오류"],
    ["현업 승인율","90%","업무 활용성","담당 부서 승인 업무 / 대상 10개"]
  ];
  return <><Title name="Quality Gate" desc="4대 품질기준·7개 정량지표와 담당 부서 합의로 표준 업무매뉴얼 통과 여부를 판정합니다."/><div className="demo-note"><b>FAKE / Demo Data</b> · 품질점수와 승인 상태는 실제 측정결과가 아닌 시연용 예시입니다.</div>
    <div className="gate-process">{["1차 제안사 자체 검토","2차 현업 검토","3차 품질 게이트","담당 부서 승인","품질 검증 결과서"].map((v,i)=><span key={v}>{v}{i<4&&<b>→</b>}</span>)}</div>
    <div className="grid quality-grid">{metrics.map(([a,b,c,d])=><div className="card quality-item" key={a}><span className="badge blue">{c}</span><h3>{a}</h3><div className="big">{b}</div><p>{d}</p></div>)}</div>
    <div className="card" style={{marginTop:16}}><div className="section-title">Gate 판정 원칙</div><div className="gate-rule-grid"><div><span className="badge green">통과</span><b>지표 기준 충족 + 담당 부서 합의</b></div><div><span className="badge amber">재작업</span><b>미통과 시 1차 검토부터 반복</b></div><div><span className="badge blue">인수</span><b>미래에셋증권 승인 → 품질 검증 결과서</b></div></div></div>
  </>;
}

function ChangeManagement(){
  return <><Title name="Field Collaboration" desc="설문·인터뷰·초안 검토·승인 과정을 한 곳에서 관리해 현업의 참여 부담을 최소화합니다."/>
    <div className="grid two">
      <div className="card"><div className="section-title">Before → After</div>{[
        ["자료","흩어진 자료를 직접 찾아 정리","보유 자료만 제공"],
        ["작성","양식 없이 처음부터 작성","AI 초안의 확인 필요 항목만 검토"],
        ["최신본","담당자에게 일일이 문의","게시 상태·시행일 기준으로 판단"],
        ["개정","수작업으로 수정 위치 탐색","영향 매뉴얼 목록으로 대상 확인"],
        ["질의","담당자 개별 문의","단일 질의 창구 + FDE 기술 지원"]
      ].map(([a,b,d])=><div className="before-after" key={a}><b>{a}</b><span>{b}</span><strong>→</strong><span>{d}</span></div>)}</div>
      <div className="card"><div className="section-title">주간 협업 주기</div><div className="weekly-cycle">{[
        ["월","자료 요청"],["화~수","초안 작성"],["목","현업 검토 30~60분"],["금","반영·공유"]
      ].map(([d,t])=><div key={d}><b>{d}</b><span>{t}</span></div>)}</div><div className="section-title" style={{marginTop:18}}>현업 참여 원칙</div><p className="sub">착수 2주 이내 부서별 역할·일정·자료 제공·합의 방식을 안내하고, 대상 업무나 자료 규모가 바뀌면 일정을 갱신합니다.</p></div>
    </div>
  </>;
}

function DeliverablesMilestones(){
  const rows=[
    ["착수·설계","진단 설계·업무정의","진단 계획서 · 업무 정의서 · 표준 양식 초안 · 프롬프트 1차","진행","78%"],
    ["진단·초안","진단 결과 확정·초안 전달","진단 결과서 · 진단 방법론 정의서 · 업무별 초안 · 현업 검토","대기","42%"],
    ["표준화·확정","관리/표준화 확정","관리 방법론 정의서 · 표준화 방법론 정의서 · 표준 업무매뉴얼 10개 · 품질 결과서","대기","18%"],
    ["확산·구축설계","전사 적용·후속 구축 준비","전사 적용 방안 · 구축 요건서 · PoC 결과 · 구축 사업 근거 자료","대기","8%"]
  ];
  return <><Title name="Project Control" desc="프로젝트 단계별 핵심 산출물, 진행 상태, 현업 검토와 승인 현황을 한 화면에서 관리합니다."/><div className="demo-note"><b>FAKE / Demo Data</b> · 진척률과 상태는 기능 시연을 위한 가상 프로젝트 데이터입니다.</div>
    <div className="card"><table className="table"><thead><tr><th>진행 단계</th><th>목표</th><th>주요 산출물</th><th>상태</th><th>진척</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===3?<span className={"badge "+(v==="진행"?"blue":"gray")}>{v}</span>:i===4?<b>{v}</b>:v}</td>)}</tr>)}</tbody></table></div>
    <div className="card" style={{marginTop:16}}><div className="section-title">방법론 정의서 확정 상태</div><div className="common-grid">{[
      ["진단 체계","진단·초안 단계","재진단 가능한 기준·절차"],
      ["관리 체계","표준화·확정 단계","분류·메타·프로세스·조직"],
      ["표준화 체계","표준화·확정 단계","업무 정의·양식·AI 초안·품질 Gate"],
      ["플랫폼 설계","확산·구축설계 단계","목표 아키텍처·이관·PoC·근거자료"]
    ].map(([a,b,d])=><div key={a}><b>{a}</b><span>{b} · {d}</span></div>)}</div></div>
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
  const reqs=[
    ["통합 문서 수집","Confluence·Jira·파일·게시판 연계","Must","정의 완료"],
    ["원문 근거 추적","문서·페이지·문장 단위 Grounding","Must","정의 완료"],
    ["메타데이터 관리","작성자·승인자·시행일·지식 Owner","Must","정의 완료"],
    ["Ontology·Graph 확장","후속 사업에서 확장 가능한 구조","Should","기술 검증"],
    ["LLM 연계","승인된 AI 환경 및 모델 교체 가능 구조","Must","정의 완료"],
    ["MCP 연계","Agent·업무도구 연계 가능성 검증","Should","검토 중"],
    ["권한 및 감사","RBAC·접근·변경 이력 관리","Must","검토 중"]
  ];
  return <><Title name="Platform Design" desc="진단·관리·표준화 결과를 후속 플랫폼 구축에 활용 가능한 기능·비기능 요건으로 구조화합니다."/>
    <div className="grid kpis">{[["정의된 기능","37","기능·비기능 포함"],["핵심 요건","22","우선 구현 대상"],["정의 완료","29","78%"],["검토 이슈","8","현업 협의 필요"],["PoC 검증","7","핵심 시나리오"]].map(([a,b,d])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{d}</div></div>)}</div>
    <div className="card"><div className="section-title">Platform Capability Map</div><div className="section-sub">방법론 결과가 실제 시스템 기능으로 어떻게 연결되는지 보여줍니다.</div><table className="table"><thead><tr><th>기능</th><th>설계 방향</th><th>우선순위</th><th>상태</th></tr></thead><tbody>{reqs.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===2?<span className={"badge "+(v==="Must"?"red":"blue")}>{v}</span>:i===3?<span className={"badge "+(v==="정의 완료"||v==="기술 검증"?"green":"amber")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function PoCEvaluation(){
  const vendors=[["Databricks","22","18","23","18","8","89"],["Snowflake","23","17","22","17","9","88"],["OpenSearch + Neptune","20","18","21","16","9","84"],["Custom OSS Stack","19","16","20","15","10","80"]];
  return <><Title name="PoC Lab" desc="후보 기술을 동일한 업무 시나리오로 검증해 후속 플랫폼 설계의 근거를 확보합니다."/>
    <div className="demo-note">Demo Data · 제품 순위 선정이 아니라 저장·파싱·검색·연계·운영 요건을 검증하기 위한 예시 화면입니다.</div>
    <div className="grid two">
      <div className="card"><div className="section-title">PoC 평가 기준 · 100점</div>{[["저장 구조·메타데이터·권한","25%","데이터 구조와 권한 모델 적합성"],["문서 파싱·청킹","20%","다양한 비정형 문서 처리"],["검색","25%","정확도·근거·응답성"],["MCP 연계","20%","Agent/업무도구 연계"],["운영 부담·비용","10%","운영 난이도·TCO"]].map(([a,w,d])=><div className="score-row" key={a}><div><b>{a}</b><span>{d}</span></div><strong>{w}</strong></div>)}</div>
      <div className="card"><div className="section-title">PoC 진행 Gate</div>{[["환경 구성","완료","PASS"],["샘플 문서 적재","완료","PASS"],["동일 Query Set","30개","PASS"],["권한 시나리오","5종","PASS"],["MCP Tool Test","3종","진행중"]].map(([n,r,s])=><div className="gate-row" key={n}><div><b>{n}</b><span>공통 조건</span></div><strong>{r}</strong><span className={"badge "+(s==="PASS"?"green":"amber")}>{s}</span></div>)}</div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">기술 검증 결과 · 평가 예시</div><table className="table"><thead><tr><th>후보</th><th>저장/권한 25</th><th>파싱 20</th><th>검색 25</th><th>MCP 20</th><th>운영/TCO 10</th><th>총점</th></tr></thead><tbody>{vendors.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i>0?<b>{v}</b>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function Settings(){
  return <><Title name="Settings" desc="Workspace, AI 모델, 품질 기준, 데이터 보존 정책을 관리합니다."/>
    <div className="settings-grid">
      {[
        ["Workspace","Mirae Asset AI-Ready","사업명 / 기본 업무영역 / 담당 조직"],
        ["AI Model","승인 AI 환경","모델·API 사용 정책"],
        ["Quality Gate","중요 정보 오류 0건","품질 기준 충족 + 현업 합의"],
        ["History Storage","Supabase","Ontology 분석 이력 영구 저장"],
        ["Retention","365일","분석 이력 및 감사로그 보존기간"],
        ["Security","Server-side Secret","API Key 비저장 / 서버 전용 DB 접근"]
      ].map(([t,v,d])=><div className="card setting-card" key={t}><div><span>{t}</span><h3>{v}</h3><p>{d}</p></div><button className="btn">설정</button></div>)}
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">Agent 실행 정책</div>{[["Ontology Builder","사용","OpenAI 호출 시 사용자 API Key 필요"],["Quality Validator","사용","중요 정보 오류 발생 시 재검토"],["Human Review","사용","Conflict/Confidence < 85% Review"],["Diagnosis Assistant","사용","신규 문서 등록 시 진단 지원"],["Graph RAG","준비중","Knowledge Graph 승인 데이터만 사용"]].map(([n,s,d])=><div className="settings-row" key={n}><div><b>{n}</b><span>{d}</span></div><span className={"badge "+(s==="사용"?"green":"blue")}>{s}</span></div>)}</div>
  </>;
}

function Agents(){
  const projectAgents=[["Diagnosis Assistant","ACTIVE","문서 현황·중복·상충·AI 활용 가능성 분석"],["Manual Draft Assistant","ACTIVE","표준 양식 기반 업무매뉴얼 초안 생성"],["Quality Validator","ACTIVE","원문·근거·재현성·중요정보 오류 검증"],["Review Assistant","ACTIVE","현업 확인 필요 항목과 의견 정리"]];
  const futureAgents=[["Ontology Builder","MVP","Ontology 설계 후보 생성"],["Graph RAG","MVP","승인 지식 기반 Graph 검색 검증"]];
  return <><Title name="Agent Center" desc="프로젝트 수행을 지원하는 Agent와 향후 확장 검증 Agent를 구분하여 관리합니다."/>
    <div className="section-title">Project Support Agents</div><div className="grid quality-grid">{projectAgents.map(([n,s,d])=><div className="card" key={n}><div style={{display:"flex",justifyContent:"space-between"}}><b>{n}</b><span className="badge green">{s}</span></div><p className="sub">{d}</p></div>)}</div>
    <div className="section-title" style={{marginTop:18}}>Future Validation</div><div className="grid two">{futureAgents.map(([n,s,d])=><div className="card" key={n}><div style={{display:"flex",justifyContent:"space-between"}}><b>{n}</b><span className="badge blue">{s}</span></div><p className="sub">{d}</p><small>후속 구축 확장성 검증 영역</small></div>)}</div>
  </>;
}

export default function Home(){
  const [page,setPage]=useState("Dashboard");
  const [ontologyData,setOntologyData]=useState<OntologyResult|null>(SAMPLE_ONTOLOGY);

  useEffect(()=>{
    try{
      const saved=localStorage.getItem("ai-ready:ontology:result");
      if(saved) setOntologyData(JSON.parse(saved));
    }catch{}
  },[]);

  let content:React.ReactNode=<Dashboard/>;
  if(page==="Data Assessment") content=<DiagnosisFramework/>;
  else if(page==="Knowledge Management") content=<ManagementFramework/>;
  else if(page==="Manual Studio") content=<ManualWorkbench/>;
  else if(page==="Quality Gate") content=<QualityGate/>;
  else if(page==="Field Collaboration") content=<ChangeManagement/>;
  else if(page==="Project Control") content=<DeliverablesMilestones/>;
  else if(page==="Platform Design") content=<PlatformRequirements/>;
  else if(page==="PoC Lab") content=<PoCEvaluation/>;
  else if(page==="Ontology Design") content=<OntologyStudio goGraph={(result)=>{setOntologyData(result);try{localStorage.setItem("ai-ready:ontology:result",JSON.stringify(result));}catch{}setPage("Knowledge Graph");}}/>;
  else if(page==="Knowledge Graph") content=<KnowledgeGraph data={ontologyData}/>;
  else if(page==="Agent Center") content=<Agents/>;
  else if(page==="Settings") content=<Settings/>;
  return <Shell page={page} setPage={setPage}>{content}</Shell>;
}
