"use client";
import { useEffect, useState } from "react";

const menu = [
  ["Dashboard","HOME"],["Knowledge Intake","WORKSPACE"],["Data Diagnosis","WORKSPACE"],["Business Definition","WORKSPACE"],
  ["Standardization","WORKSPACE"],["Quality Center","WORKSPACE"],["Review Center","WORKSPACE"],
  ["Knowledge Governance","GOVERNANCE"],["Ontology Studio","GOVERNANCE"],["Knowledge Graph","GOVERNANCE"],
  ["Platform Requirements","GOVERNANCE"],["PoC Evaluation","GOVERNANCE"],
  ["Agent Center","ADMINISTRATION"],["Settings","ADMINISTRATION"]
];

const kpis = [
  ["등록 문서","485","+32 이번 주"],["분석 완료","443","91.3% 완료"],["표준화 업무","7 / 10","70% 진행"],
  ["Review Pending","12","8건 감소"],["Critical Error","0","Quality Gate PASS"]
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
    </main>
  </div>
}

function Title({name,desc}:{name:string,desc:string}) {
  return <div className="page-title"><div><div className="eyebrow">Mirae Asset Securities</div><h1>{name}</h1><div className="sub">{desc}</div></div><div className="actions"><button className="btn">Export</button><button className="btn primary">+ 새 Workspace</button></div></div>
}

function Dashboard(){
  return <>
    <Title name="AI-Ready Knowledge Dashboard" desc="비정형 업무자료를 신뢰 가능한 AI-Ready Knowledge로 전환하는 진행 현황입니다."/>
    <div className="grid kpis">{kpis.map(([a,b,c])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className={"kpi-value "+(a==="Critical Error"?"critical":"")}>{b}</div><div className={"kpi-foot "+(a==="Critical Error"?"up":"")}>{c}</div></div>)}</div>
    <div className="grid two">
      <div className="card"><div className="section-title">AI-Ready Workflow</div><div className="section-sub">문서 수집부터 승인 지식까지 End-to-End 처리 흐름</div>
        <div className="workflow">{[["Intake","485 docs"],["Diagnosis","443 analyzed"],["Standardize","7 / 10"],["Validate","96.8%"],["Ontology","MVP"],["Approve","5 done"]].map((s,i)=><span key={s[0]} style={{display:"contents"}}><div className="step"><strong>{i+1}. {s[0]}</strong><span>{s[1]}</span></div>{i<5&&<div className="arrow">→</div>}</span>)}</div>
      </div>
      <div className="card"><div className="section-title">Knowledge Quality</div><div className="quality-score"><div className="ring"><b>96.8</b></div><div style={{flex:1}}>
        <div className="metric"><span>Source Grounding</span><span className="status-pass">100% PASS</span></div>
        <div className="metric"><span>Critical Value Match</span><span className="status-pass">100% PASS</span></div>
        <div className="metric"><span>Ontology Conformance</span><span className="status-pass">100% PASS</span></div>
      </div></div></div>
    </div>
    <div className="grid lower">
      <div className="card"><div className="section-title">업무별 표준화 진행률</div>{[["WM 고객/계좌",92],["출납",86],["연금",74],["채권",61],["해외주식",43]].map(([n,v])=><div className="progress-row" key={n as string}><div className="progress-meta"><span>{n}</span><b>{v}%</b></div><div className="track"><div className="fill" style={{width:v+"%"}}/></div></div>)}</div>
      <div className="card"><div className="section-title">AI 발견 주요 이슈</div><div className="issue"><span className="badge red">CRITICAL 2</span><strong style={{display:"block",marginTop:8}}>처리기한 불일치</strong><small>업무지침 A ↔ 기존 매뉴얼 B</small></div><div className="issue"><span className="badge amber">CONFLICT 5</span><strong style={{display:"block",marginTop:8}}>승인권자 기준 상충</strong><small>팀장 ↔ 본부장</small></div></div>
      <div className="card"><div className="section-title">Agent Status</div>{[["Knowledge Standardizer","ACTIVE"],["Quality Validator","ACTIVE"],["Ontology Builder","MVP"],["Human Review","ACTIVE"],["Data Diagnosis","BETA"]].map(([n,s])=><div className="agent" key={n}><span>{n}</span><span className={"badge "+(s==="ACTIVE"?"green":s==="MVP"||s==="BETA"?"blue":"amber")}>{s}</span></div>)}</div>
    </div>
  </>
}

function Intake(){return <><Title name="Knowledge Intake" desc="업무 문서 등록·분류·텍스트 추출 상태를 관리합니다."/><div className="card"><table className="table"><thead><tr><th>문서명</th><th>업무</th><th>유형</th><th>버전</th><th>분석상태</th></tr></thead><tbody>{[["연금업무지침.pdf","연금","PDF","v3.2","완료"],["WM매뉴얼.docx","WM","Word","v2.1","완료"],["업무공문_01.pdf","연금","Scan","-","처리중"]].map(r=><tr key={r[0]}>{r.map((c,i)=><td key={i}>{i===4?<span className={"badge "+(c==="완료"?"green":"blue")}>{c}</span>:c}</td>)}</tr>)}</tbody></table></div></>}

function Standardize({onNext}:{onNext:(text:string)=>void}){const source="퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 3영업일 이내 처리한다. 예외사항 발생 시 팀장 승인을 받아 처리한다.";return <><Title name="Standardization" desc="원문 근거와 추출 지식을 연결하여 표준 업무매뉴얼을 생성합니다."/><div className="panel-3"><div className="card source-box"><div className="section-title">Source Document</div><div className="source-text">퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 <b>3영업일 이내</b> 처리한다.<br/><br/>예외사항 발생 시 팀장 승인을 받아 처리한다.</div></div><div className="card source-box"><div className="section-title">Extracted Knowledge</div>{[["업무","퇴직연금 계좌이전"],["처리기한","3영업일"],["승인권자","팀장"],["Source","업무지침 p.17 ✓"]].map(([a,b])=><div className="field" key={a}><label>{a}</label><b>{b}</b></div>)}</div><div className="card source-box"><div className="section-title">Standard Manual</div><div className="manual"><b>1. 업무 개요</b><p>고객의 퇴직연금 계좌 이전 요청을 처리한다.</p><b>2. 처리 기준</b><p>3영업일 이내 처리하며 예외사항은 팀장 승인을 받는다.</p></div><div className="actions" style={{marginTop:16}}><button className="btn primary" onClick={()=>onNext(source)}>품질 검증으로 이동 →</button></div></div></div></>}

function Quality({onNext}:{onNext:()=>void}){const qs=[["Source Grounding","100%","PASS"],["Critical Value Match","100%","PASS"],["Completeness","98%","PASS"],["Ontology Conformance","100%","PASS"],["Relation Integrity","100%","PASS"],["Critical Error","0","PASS"]];return <><Title name="Quality Center" desc="지식과 온톨로지 품질을 함께 검증합니다."/><div className="grid quality-grid">{qs.map(([a,b,c])=><div className="card quality-item" key={a}><h3>{a}</h3><div className="big">{b}</div><div style={{marginTop:10}}><span className="badge green">{c}</span></div></div>)}</div><div className="actions" style={{marginTop:16}}><button className="btn primary" onClick={onNext}>PASS 지식 Ontology로 전달 →</button></div></>}

function Review(){return <><Title name="Review Center" desc="AI가 해결하지 않고 사람이 판단해야 하는 항목만 선별합니다."/><div className="card review-card"><span className="badge amber">CONFLICT</span><div><h3>퇴직연금 / 계좌이전</h3><p>처리기한 불일치: 3영업일 ↔ 5영업일</p></div><button className="btn primary">검토하기</button></div></>}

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
  return <><Title name="Ontology Studio" desc="승인된 업무지식을 Entity·Relation·Constraint 구조로 변환합니다."/>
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
        <div className="actions" style={{marginTop:12}}><button className="btn primary" disabled={!apiKey||loading} onClick={analyze}>{loading?"OpenAI 분석 중...":"OpenAI Ontology 생성"}</button><button className="btn" onClick={()=>{setText("");setResult(null);setError("");try{localStorage.removeItem("ai-ready:ontology:text");localStorage.removeItem("ai-ready:ontology:result");}catch{}}}>저장 결과 초기화</button></div>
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
  const rows=[["연금","126","PDF 68 · DOCX 41 · Scan 17","94%","중복 8건","양호"],["WM","104","PDF 51 · DOCX 46 · XLSX 7","91%","구버전 11건","검토"],["출납","82","PDF 43 · DOCX 34 · Scan 5","96%","중복 3건","양호"],["채권","91","PDF 55 · DOCX 31 · XLSX 5","88%","미분류 9건","검토"],["해외주식","82","PDF 39 · DOCX 36 · HTML 7","93%","링크오류 4건","양호"]];
  return <><Title name="Data Diagnosis" desc="비정형 지식자산의 현황·품질·중복·노후도를 진단합니다."/>
    <div className="grid kpis">{[["진단 문서","485","100% 인벤토리"],["텍스트 추출","443","91.3%"],["중복/유사","22","4.5%"],["구버전 후보","31","6.4%"],["미분류","9","우선 정비"]].map(([a,b,d])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{d}</div></div>)}</div>
    <div className="grid two">
      <div className="card"><div className="section-title">업무별 데이터 진단</div><table className="table"><thead><tr><th>업무</th><th>문서</th><th>구성</th><th>추출률</th><th>이슈</th><th>상태</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===5?<span className={"badge "+(v==="양호"?"green":"amber")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
      <div className="card"><div className="section-title">AI-Ready 진단 항목</div>{[["문서 최신성","89%","정비대상 31건"],["텍스트 추출 가능성","91%","스캔/OCR 27건"],["중복 제거","95%","유사문서 22건"],["메타데이터 완전성","84%","소유부서 누락 18건"],["근거 추적성","78%","페이지/절 위치 보강 필요"]].map(([n,v,d])=><div className="progress-row" key={n}><div className="progress-meta"><span>{n}</span><b>{v}</b></div><div className="track"><div className="fill" style={{width:v}}/></div><div className="kpi-foot">{d}</div></div>)}</div>
    </div>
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
  const reqs=[["SR-01","통합 문서 수집","Confluence/Jira/파일/게시판 연계","Must","OPEN"],["SR-02","원문 근거 추적","문서·페이지·문장 단위 Grounding","Must","DEFINED"],["SR-03","Ontology/Graph","업무지식 관계 및 SPARQL 조회","Should","MVP"],["SR-04","LLM 연계","OpenAI 및 사내 LLM 교체 가능 구조","Must","DEFINED"],["SR-05","권한/감사","RBAC·접근이력·변경이력","Must","OPEN"],["SR-06","품질 Gate","Critical Error Zero 및 Review Workflow","Must","MVP"],["SR-07","Graph RAG","Vector+Graph Hybrid 검색","Should","ROADMAP"]];
  return <><Title name="Platform Requirements" desc="AI-Ready 지식관리 플랫폼의 기능·비기능 요구사항을 구조화합니다."/>
    <div className="grid kpis">{[["총 요구사항","37","기능 24 · 비기능 13"],["Must","22","59%"],["정의 완료","29","78%"],["Open Issue","8","Workshop 필요"],["PoC 대상","7","핵심 기능"]].map(([a,b,c])=><div className="card" key={a}><div className="kpi-label">{a}</div><div className="kpi-value">{b}</div><div className="kpi-foot">{c}</div></div>)}</div>
    <div className="card"><div className="section-title">핵심 요구사항</div><table className="table"><thead><tr><th>ID</th><th>요구사항</th><th>상세</th><th>우선순위</th><th>상태</th></tr></thead><tbody>{reqs.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===3?<span className={"badge "+(v==="Must"?"red":"blue")}>{v}</span>:i===4?<span className={"badge "+(v==="DEFINED"||v==="MVP"?"green":v==="OPEN"?"amber":"blue")}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div>
  </>;
}

function PoCEvaluation(){
  const vendors=[["Databricks","92","94","90","88","91","추천"],["Snowflake","89","91","87","92","88","추천"],["OpenSearch + Neptune","86","93","84","79","90","조건부"],["Custom OSS Stack","81","88","76","74","86","검토"]];
  return <><Title name="PoC Evaluation" desc="후보 기술/솔루션을 동일한 평가체계로 비교하고 의사결정 근거를 관리합니다."/>
    <div className="grid two">
      <div className="card"><div className="section-title">PoC 평가 기준</div>{[["검색 정확도","30%","근거기반 검색·정답성"],["Ontology/Graph","20%","관계 탐색·Graph Query"],["운영성","20%","모니터링·배포·확장"],["보안/금융적합성","20%","망구성·권한·감사"],["TCO","10%","라이선스·인프라·운영비"]].map(([a,w,d])=><div className="score-row" key={a}><div><b>{a}</b><span>{d}</span></div><strong>{w}</strong></div>)}</div>
      <div className="card"><div className="section-title">PoC Gate</div>{[["근거문장 정확도","≥ 95%","97.2%","PASS"],["Critical Value Match","100%","100%","PASS"],["응답시간 P95","≤ 5 sec","3.8 sec","PASS"],["권한 누출","0건","0건","PASS"],["Hallucination","≤ 2%","1.4%","PASS"]].map(([n,t,r,s])=><div className="gate-row" key={n}><div><b>{n}</b><span>기준 {t}</span></div><strong>{r}</strong><span className="badge green">{s}</span></div>)}</div>
    </div>
    <div className="card" style={{marginTop:16}}><div className="section-title">후보 솔루션 비교</div><table className="table"><thead><tr><th>후보</th><th>검색</th><th>Graph</th><th>운영</th><th>보안</th><th>종합</th><th>의견</th></tr></thead><tbody>{vendors.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===6?<span className={"badge "+(v==="추천"?"green":v==="조건부"?"amber":"blue")}>{v}</span>:i>0&&i<6?<b>{v}</b>:v}</td>)}</tr>)}</tbody></table></div>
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
  const [ontologyData,setOntologyData]=useState<OntologyResult|null>(null);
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
  else if(page==="Standardization") content=<Standardize onNext={(t)=>{setWorkflowText(t);setPage("Quality Center");}}/>;
  else if(page==="Quality Center") content=<Quality onNext={()=>setPage("Ontology Studio")}/>;
  else if(page==="Review Center") content=<Review/>;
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