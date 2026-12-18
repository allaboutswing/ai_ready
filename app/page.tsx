"use client";
import { useState } from "react";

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
        <div className="top-actions"><button className="icon-btn">?</button><button className="icon-btn">◌</button><div className="avatar">JM</div></div>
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

function Standardize(){return <><Title name="Standardization" desc="원문 근거와 추출 지식을 연결하여 표준 업무매뉴얼을 생성합니다."/><div className="panel-3"><div className="card source-box"><div className="section-title">Source Document</div><div className="source-text">퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 <b>3영업일 이내</b> 처리한다.<br/><br/>예외사항 발생 시 팀장 승인을 받아 처리한다.</div></div><div className="card source-box"><div className="section-title">Extracted Knowledge</div>{[["업무","퇴직연금 계좌이전"],["처리기한","3영업일"],["승인권자","팀장"],["Source","업무지침 p.17 ✓"]].map(([a,b])=><div className="field" key={a}><label>{a}</label><b>{b}</b></div>)}</div><div className="card source-box"><div className="section-title">Standard Manual</div><div className="manual"><b>1. 업무 개요</b><p>고객의 퇴직연금 계좌 이전 요청을 처리한다.</p><b>2. 처리 기준</b><p>3영업일 이내 처리하며 예외사항은 팀장 승인을 받는다.</p></div></div></div></>}

function Quality(){const qs=[["Source Grounding","100%","PASS"],["Critical Value Match","100%","PASS"],["Completeness","98%","PASS"],["Ontology Conformance","100%","PASS"],["Relation Integrity","100%","PASS"],["Critical Error","0","PASS"]];return <><Title name="Quality Center" desc="지식과 온톨로지 품질을 함께 검증합니다."/><div className="grid quality-grid">{qs.map(([a,b,c])=><div className="card quality-item" key={a}><h3>{a}</h3><div className="big">{b}</div><div style={{marginTop:10}}><span className="badge green">{c}</span></div></div>)}</div></>}

function Review(){return <><Title name="Review Center" desc="AI가 해결하지 않고 사람이 판단해야 하는 항목만 선별합니다."/><div className="card review-card"><span className="badge amber">CONFLICT</span><div><h3>퇴직연금 / 계좌이전</h3><p>처리기한 불일치: 3영업일 ↔ 5영업일</p></div><button className="btn primary">검토하기</button></div></>}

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

function OntologyStudio({goGraph}:{goGraph:()=>void}){
  const [text,setText]=useState("고객이 퇴직연금 계좌 이전을 신청한 경우 3영업일 이내 처리하며, 예외 발생 시 팀장 승인을 받는다.");
  const [apiKey,setApiKey]=useState("");
  const [model,setModel]=useState("gpt-4o-mini");
  const [result,setResult]=useState<OntologyResult|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  async function analyze(){
    setLoading(true);
    setError("");
    try{
      const r=await fetch("/api/ontology/extract",{method:"POST",headers:{"Content-Type":"application/json","x-openai-api-key":apiKey},body:JSON.stringify({text,source:"연금업무지침_v3.2.pdf",model})});
      const data=await r.json();
      if(data.ok) setResult(data);
      else setError(data.error||"Ontology 생성에 실패했습니다.");
    } catch {
      setError("OpenAI API 호출 중 오류가 발생했습니다.");
    } finally { setLoading(false); }
  }
  return <><Title name="Ontology Studio" desc="승인된 업무지식을 Entity·Relation·Constraint 구조로 변환합니다."/>
    <div className="grid two">
      <div className="card"><div className="section-title">Source Knowledge</div><div className="section-sub">OpenAI Structured Output으로 Entity·Relation·Attribute를 추출합니다.</div>
        <div className="api-config">
          <div><label>OpenAI API Key</label><input type="password" className="ontology-key" placeholder="sk-..." value={apiKey} onChange={e=>setApiKey(e.target.value)}/></div>
          <div><label>Model</label><select className="ontology-select" value={model} onChange={e=>setModel(e.target.value)}><option value="gpt-4o-mini">gpt-4o-mini</option><option value="gpt-4o">gpt-4o</option></select></div>
        </div>
        <div className="security-note">API Key는 이 화면의 현재 세션에서만 사용되며 GitHub·DB·브라우저 저장소에 저장하지 않습니다.</div>
        <textarea className="ontology-input" value={text} onChange={e=>setText(e.target.value)}/>
        {error&&<div className="api-error">{error}</div>}
        <div className="actions" style={{marginTop:12}}><button className="btn primary" disabled={!apiKey||loading} onClick={analyze}>{loading?"OpenAI 분석 중...":"OpenAI Ontology 생성"}</button><button className="btn" onClick={()=>{setText("");setResult(null);setError("");}}>초기화</button></div>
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
      <div className="card" style={{marginTop:16}}><div className="section-title">Turtle Preview</div><pre className="code-block">{result.turtle}</pre><div className="actions" style={{marginTop:12}}><button className="btn primary" onClick={goGraph}>Knowledge Graph 보기</button><button className="btn">Human Review 요청</button></div></div>
    </>}
  </>;
}

function KnowledgeGraph(){
  return <><Title name="Knowledge Graph" desc="업무지식의 관계를 그래프로 탐색합니다."/><div className="card graph-wrap"><div className="graph-canvas">
    <div className="g-node business" style={{left:"8%",top:"38%"}}>퇴직연금<small>Business</small></div>
    <div className="g-line" style={{left:"22%",top:"48%",width:"18%"}}/><span className="g-label" style={{left:"27%",top:"40%"}}>belongsTo</span>
    <div className="g-node task" style={{left:"40%",top:"35%"}}>계좌이전<small>Task</small></div>
    <div className="g-line" style={{left:"55%",top:"32%",width:"16%",transform:"rotate(-18deg)"}}/><span className="g-label" style={{left:"58%",top:"18%"}}>approvedBy</span>
    <div className="g-node role" style={{left:"72%",top:"10%"}}>팀장<small>Role</small></div>
    <div className="g-line" style={{left:"55%",top:"58%",width:"16%",transform:"rotate(20deg)"}}/><span className="g-label" style={{left:"59%",top:"67%"}}>groundedIn</span>
    <div className="g-node doc" style={{left:"72%",top:"65%"}}>업무지침 v3.2<small>Document</small></div>
    <div className="g-attr" style={{left:"42%",top:"70%"}}>Deadline · 3영업일</div>
  </div><div className="graph-detail"><div className="section-title">Selected Node</div><h3>계좌이전</h3><div className="field"><label>Type</label><b>Task</b></div><div className="field"><label>Business</label><b>퇴직연금</b></div><div className="field"><label>Deadline</label><b>3영업일</b></div><div className="field"><label>Approver</label><b>팀장</b></div><div className="field"><label>Source</label><b>연금업무지침 v3.2</b></div><span className="badge green">VALIDATED</span></div></div></>;
}

function Agents(){const as=[["Knowledge Standardizer","ACTIVE","문서 → 구조화 지식"],["Quality Validator","ACTIVE","근거·기준값 검증"],["Ontology Builder","MVP","Entity·Relation 후보 생성"],["Ontology Validator","MVP","SHACL-like 규칙 검증"],["Human Review","ACTIVE","현업 검토·승인"]];return <><Title name="Agent Center" desc="Agent별 활성화 상태와 개발 로드맵을 관리합니다."/><div className="grid quality-grid">{as.map(([n,s,d])=><div className="card" key={n}><div style={{display:"flex",justifyContent:"space-between"}}><b>{n}</b><span className={"badge "+(s==="ACTIVE"?"green":"blue")}>{s}</span></div><p className="sub">{d}</p></div>)}</div></>}

function Placeholder({page}:{page:string}){return <><Title name={page} desc="CJ AI-Ready Studio 확장 모듈"/><div className="card placeholder"><div><span className="badge blue">ROADMAP</span><h2>{page}</h2><p>초기 UI Shell에 포함된 화면입니다. 핵심 Agent와 데이터 연결을 단계적으로 활성화합니다.</p></div></div></>}

export default function Home(){
  const [page,setPage]=useState("Dashboard");
  let content:React.ReactNode=<Dashboard/>;
  if(page==="Knowledge Intake") content=<Intake/>;
  else if(page==="Standardization") content=<Standardize/>;
  else if(page==="Quality Center") content=<Quality/>;
  else if(page==="Review Center") content=<Review/>;
  else if(page==="Ontology Studio") content=<OntologyStudio goGraph={()=>setPage("Knowledge Graph")}/>;
  else if(page==="Knowledge Graph") content=<KnowledgeGraph/>;
  else if(page==="Agent Center") content=<Agents/>;
  else if(page!=="Dashboard") content=<Placeholder page={page}/>;
  return <Shell page={page} setPage={setPage}>{content}</Shell>
}