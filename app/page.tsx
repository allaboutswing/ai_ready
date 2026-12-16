"use client";
import { useState } from "react";

const menu = [
  ["Dashboard","HOME"],["Knowledge Intake","WORKSPACE"],["Data Diagnosis","WORKSPACE"],["Business Definition","WORKSPACE"],
  ["Standardization","WORKSPACE"],["Quality Center","WORKSPACE"],["Review Center","WORKSPACE"],
  ["Knowledge Governance","GOVERNANCE"],["Platform Requirements","GOVERNANCE"],["PoC Evaluation","GOVERNANCE"],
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
        <div className="workflow">{[["Intake","485 docs"],["Diagnosis","443 analyzed"],["Standardize","7 / 10"],["Validate","96.8%"],["Review","12 pending"],["Approve","5 done"]].map((s,i)=><><div className="step" key={s[0]}><strong>{i+1}. {s[0]}</strong><span>{s[1]}</span></div>{i<5&&<div className="arrow">→</div>}</>)}</div>
      </div>
      <div className="card"><div className="section-title">Knowledge Quality</div><div className="quality-score"><div className="ring"><b>96.8</b></div><div style={{flex:1}}>
        <div className="metric"><span>Source Grounding</span><span className="status-pass">100% PASS</span></div>
        <div className="metric"><span>Critical Value Match</span><span className="status-pass">100% PASS</span></div>
        <div className="metric"><span>Conflict Resolution</span><span className="status-review">87% REVIEW</span></div>
      </div></div></div>
    </div>
    <div className="grid lower">
      <div className="card"><div className="section-title">업무별 표준화 진행률</div>{[["WM 고객/계좌",92],["출납",86],["연금",74],["채권",61],["해외주식",43]].map(([n,v])=><div className="progress-row" key={n as string}><div className="progress-meta"><span>{n}</span><b>{v}%</b></div><div className="track"><div className="fill" style={{width:v+"%"}}/></div></div>)}</div>
      <div className="card"><div className="section-title">AI 발견 주요 이슈</div>
        <div className="issue"><span className="badge red">CRITICAL 2</span><strong style={{display:"block",marginTop:8}}>처리기한 불일치</strong><small>업무지침 A ↔ 기존 매뉴얼 B</small></div>
        <div className="issue"><span className="badge amber">CONFLICT 5</span><strong style={{display:"block",marginTop:8}}>승인권자 기준 상충</strong><small>팀장 ↔ 본부장</small></div>
        <div className="issue"><span className="badge blue">REVIEW 5</span><strong style={{display:"block",marginTop:8}}>개정 공문 반영 확인</strong><small>Human review required</small></div>
      </div>
      <div className="card"><div className="section-title">Agent Status</div>{[["Knowledge Standardizer","ACTIVE"],["Quality Validator","ACTIVE"],["Human Review","ACTIVE"],["Data Diagnosis","BETA"],["Knowledge Governance","PLANNED"]].map(([n,s])=><div className="agent" key={n}><span>{n}</span><span className={"badge "+(s==="ACTIVE"?"green":s==="BETA"?"blue":"amber")}>{s}</span></div>)}</div>
    </div>
  </>
}

function Intake(){
  return <><Title name="Knowledge Intake" desc="업무 문서 등록·분류·텍스트 추출 상태를 관리합니다."/><div className="card"><div className="actions" style={{marginBottom:15}}><button className="btn primary">+ 문서 등록</button><button className="btn">일괄 등록</button><button className="btn">분석 시작</button></div><table className="table"><thead><tr><th>문서명</th><th>업무</th><th>유형</th><th>버전</th><th>텍스트</th><th>분석상태</th></tr></thead><tbody>
    {[["연금업무지침.pdf","연금","PDF","v3.2","정상","완료"],["WM매뉴얼.docx","WM","Word","v2.1","정상","완료"],["업무공문_01.pdf","연금","Scan","-","OCR 필요","처리중"],["채권업무가이드.pptx","채권","PPT","v1.8","정상","완료"]].map(r=><tr key={r[0]}>{r.map((c,i)=><td key={i}>{i===5?<span className={"badge "+(c==="완료"?"green":"blue")}>{c}</span>:c}</td>)}</tr>)}
  </tbody></table></div></>
}

function Standardize(){
  return <><Title name="Standardization" desc="원문 근거와 추출 지식을 연결하여 표준 업무매뉴얼을 생성합니다."/><div className="panel-3">
    <div className="card source-box"><div className="section-title">Source Document</div><div className="section-sub">연금업무지침_v3.2.pdf · p.17</div><div className="source-text">퇴직연금 계좌 이전 요청은 고객의 신청 접수 후 <b>3영업일 이내</b> 처리한다.<br/><br/>업무 담당자는 신청서와 본인확인 자료를 검토하고, 예외사항 발생 시 팀장 승인을 받아 처리한다.<br/><br/>처리 완료 후 고객에게 결과를 통지하고 관련 기록을 보존한다.</div></div>
    <div className="card source-box"><div className="section-title">Extracted Knowledge</div><div className="section-sub">Knowledge Schema 기반 구조화 결과</div>
      {[["업무","퇴직연금 계좌이전"],["Trigger","고객 이전 요청"],["처리기한","3영업일"],["승인권자","팀장"],["Output","처리 결과 통지"],["Source","업무지침 p.17 ✓"]].map(([a,b])=><div className="field" key={a}><label>{a}</label><b>{b}</b></div>)}
    </div>
    <div className="card source-box"><div className="section-title">Standard Manual</div><div className="section-sub">AI Draft · Grounded ✓</div><div className="manual"><b>1. 업무 개요</b><p>고객의 퇴직연금 계좌 이전 요청을 접수하여 기준에 따라 처리한다.</p><b>2. 처리 절차</b><p>① 신청 접수<br/>② 신청서 및 본인확인 자료 검토<br/>③ 3영업일 이내 이전 처리<br/>④ 예외사항은 팀장 승인<br/>⑤ 고객 결과 통지</p><b>3. 근거</b><p>연금업무지침 v3.2, p.17</p></div></div>
  </div></>
}

function Quality(){
  const qs=[["Source Grounding","100%","PASS"],["Critical Value Match","100%","PASS"],["Completeness","98%","PASS"],["Semantic Fidelity","96%","PASS"],["Conflict Resolution","87%","REVIEW"],["Critical Error","0","PASS"]];
  return <><Title name="Quality Center" desc="근거·기준값·완전성·상충 여부를 품질 게이트로 검증합니다."/><div className="grid quality-grid">{qs.map(([a,b,c])=><div className="card quality-item" key={a}><h3>{a}</h3><div className="big">{b}</div><div style={{marginTop:10}}><span className={"badge "+(c==="PASS"?"green":"amber")}>{c}</span></div></div>)}</div><div className="card" style={{marginTop:16}}><div className="section-title">Validation Queue</div><table className="table"><thead><tr><th>업무</th><th>검증항목</th><th>이슈</th><th>상태</th></tr></thead><tbody><tr><td>퇴직연금</td><td>Critical Value</td><td>처리기한 3일 ↔ 5일</td><td><span className="badge red">REVIEW</span></td></tr><tr><td>WM 고객정보</td><td>Conflict</td><td>승인권자 팀장 ↔ 본부장</td><td><span className="badge amber">REVIEW</span></td></tr></tbody></table></div></>
}

function Review(){
  return <><Title name="Review Center" desc="AI가 해결하지 않고 사람이 판단해야 하는 항목만 선별합니다."/>
    {[["CRITICAL","퇴직연금 / 계좌이전","처리기한 불일치: 3영업일 ↔ 5영업일"],["CONFLICT","WM / 고객정보변경","승인권자 불일치: 팀장 ↔ 본부장"],["REVIEW","채권 / 상품정보","개정 공문의 최신성 확인 필요"]].map(([s,t,d])=><div className="card review-card" key={t}><span className={"badge "+(s==="CRITICAL"?"red":s==="CONFLICT"?"amber":"blue")}>{s}</span><div><h3>{t}</h3><p>{d}</p></div><button className="btn primary">검토하기</button></div>)}
  </>
}

function Agents(){
  const as=[["Knowledge Standardizer","ACTIVE","문서 → 구조화 지식"],["Quality Validator","ACTIVE","근거·기준값·상충 검증"],["Human Review","ACTIVE","현업 검토·승인"],["Data Diagnosis","BETA","중복·버전·텍스트 진단"],["Business Definition","BETA","업무·세부업무 분류"],["Knowledge Governance","PLANNED","메타데이터·관리규칙"],["Platform Requirement","PLANNED","구축요건·아키텍처"],["PoC Evaluation","PLANNED","후보 솔루션 비교평가"]];
  return <><Title name="Agent Center" desc="Agent별 활성화 상태와 단계적 개발 로드맵을 관리합니다."/><div className="grid quality-grid">{as.map(([n,s,d])=><div className="card" key={n}><div style={{display:"flex",justifyContent:"space-between",gap:12}}><b>{n}</b><span className={"badge "+(s==="ACTIVE"?"green":s==="BETA"?"blue":"amber")}>{s}</span></div><p className="sub">{d}</p><div className="kpi-foot">Runs 247 · Success 98.7%</div></div>)}</div></>
}

function Placeholder({page}:{page:string}){return <><Title name={page} desc="CJ AI-Ready Studio 확장 모듈"/><div className="card placeholder"><div><span className="badge blue">ROADMAP</span><h2>{page}</h2><p>초기 UI Shell에 포함된 화면입니다. 핵심 3-Agent MVP 완성 후 이 모듈의 실제 Agent 기능과 데이터 연결을 단계적으로 활성화합니다.</p></div></div></>}

export default function Home(){
  const [page,setPage]=useState("Dashboard");
  let content:React.ReactNode=<Dashboard/>;
  if(page==="Knowledge Intake") content=<Intake/>;
  else if(page==="Standardization") content=<Standardize/>;
  else if(page==="Quality Center") content=<Quality/>;
  else if(page==="Review Center") content=<Review/>;
  else if(page==="Agent Center") content=<Agents/>;
  else if(page!=="Dashboard") content=<Placeholder page={page}/>;
  return <Shell page={page} setPage={setPage}>{content}</Shell>
}
