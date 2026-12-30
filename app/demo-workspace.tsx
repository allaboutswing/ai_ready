"use client";
import {DiagnosisEngine} from "./demo-diagnosis";
import {DIAG_PREFIX,type DiagnosisRecord} from "./demo-diagnosis-data";
import {ExcelCenter} from "./demo-excel";
import {AssetLibrary,GapPanel,KMSPanel,WorkDefinition,WorkloadPanel,ApprovalPanel,SchedulePanel,ExpansionPanel,POCPanel,pocState,DeliverySummary} from "./demo-delivery";
import {KnowledgeEnhancement,EnhancedQuality,ParserPanel,ProjectPanel,PolicyPanel} from "./demo-enhanced";
import {ArrowRight,ClipboardCheck,Database,FileText,ShieldCheck,Users,CalendarCheck,Layers,Network,FileSpreadsheet} from "lucide-react";
import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import {Donut,ProportionStrip,Gauge,Ring,Waffle,MetricColumns,Heatmap,Treemap,StackedColumns,Radar,StatusBoard,Timeline} from "./demo-charts";
import {CHART_COLORS,GRADE_COLORS,STATUS_COLORS,share} from "./demo-chart-data";
import {AGENTS,average,CHANNELS,CHANNEL_PROFILES,DOMAINS,ISA_DEMO_TASK,ISA_SLOTS,ISA_VALUES,ISA_BRANCHES,ISA_QA,resolveDemoIsa,DEMO_STORAGE,DEPARTMENTS,DOCUMENTS,downloadCsv,downloadFile,readDemoStorage,FEEDBACK,GRADES,GRADE_LABEL,INTERVIEWS,MANUALS,MANUAL_STATUS,PEOPLE,percent,POC,PROJECTS,REQUIREMENTS,SECURITY,TASKS,type DocumentRecord} from "./demo-data";

import {studio} from "./studio-client";
import {WorkspaceTabs} from "./workspace-tabs";
import {WORK_STAGES,workflowMetrics,pageLabel,activityLabel} from "./demo-workflow";
import {useAuth} from "./demo-auth";
type Row={id:string};
type Store={patches:Record<string,Record<string,unknown>>;added:DocumentRecord[];runs:{id:string;agent:string;time:string;result:string}[];settings:{workspace:string;target:number;retention:number};};
const base=():Store=>({patches:{},added:[],runs:[
  {id:"seed-run-1",agent:"Ontology Builder",time:"2026-12-22T01:05:00Z",result:"퇴직연금 원문 Entity·Relation 후보 구성"},
  {id:"seed-run-2",agent:"Diagnosis Assistant",time:"2026-12-22T01:00:00Z",result:"문서 인벤토리 초기 진단 결과 생성"},
  {id:"seed-run-3",agent:"Manual Draft Assistant",time:"2026-12-22T00:55:00Z",result:"DOC-00001 / DOC-00002 처리기한 상충 예시 준비"}
],settings:{workspace:"Mirae Asset AI-Ready · Demo",target:90,retention:365}});
function merge<T extends Row>(rows:T[],store:Store):T[]{return rows.map(r=>({...r,...store.patches[r.id]}));}
function useStore(){
  const [store,setStore]=useState<Store>(base),[ready,setReady]=useState(false),[version,setVersion]=useState(0),[baseline,setBaseline]=useState(""),[saving,setSaving]=useState(false),[loadKey,setLoadKey]=useState(0),[error,setError]=useState("");
  const {user}=useAuth();
  const saved=ready&&JSON.stringify(store)===baseline;
  async function load(){setError("");try{const response=await studio<{data:Store|null;version:number}>("workspace_get");const data=response.data??base();setStore(data);setBaseline(JSON.stringify(data));setVersion(response.version);setReady(true);setLoadKey(k=>k+1);}catch(e){setError(e instanceof Error?e.message:"워크스페이스 불러오기 실패");}}
  useEffect(()=>{void load();},[]);
  useEffect(()=>{if(saved||!ready)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[saved,ready]);
  async function save(){if(saving||!ready||saved)return;setSaving(true);setError("");const snapshot=JSON.stringify(store);try{const response=await studio<{version:number}>("workspace_save",{data:JSON.parse(snapshot),version});setVersion(response.version);setBaseline(snapshot);}catch(e){setError(e instanceof Error?e.message:"저장 실패");}finally{setSaving(false);}}
  function importLocal(){try{const raw=localStorage.getItem(DEMO_STORAGE);if(!raw){alert("이 브라우저에 기존 작업 데이터가 없습니다.");return;}const data=readDemoStorage(raw,true);if(!data.patches||!Array.isArray(data.added)||!Array.isArray(data.runs)||!data.settings)throw Error("이전 저장 형식이 올바르지 않습니다.");if(confirm("기존 브라우저 작업을 현재 화면으로 불러옵니다. 확인 후 서버 저장을 눌러야 공유됩니다.")){for(const [suffix,key] of [[":ontology","STUDIO-ONTOLOGY"],[":manual","STUDIO-MANUAL"],[":graph","STUDIO-GRAPH"]]){const raw=localStorage.getItem(DEMO_STORAGE+suffix);if(raw)try{const parsed=readDemoStorage(raw);data.patches[key]=suffix===":graph"?{result:parsed}:parsed;}catch{}}setStore(data);setLoadKey(k=>k+1);}}catch(e){alert(e instanceof Error?e.message:"불러오기 실패");}}
  const docs=useMemo(()=>merge([...DOCUMENTS,...store.added],store),[store]);
  const manuals=useMemo(()=>merge(MANUALS,store),[store]);
  const people=useMemo(()=>merge(PEOPLE,store),[store]);
  const interviews=useMemo(()=>merge(INTERVIEWS,store),[store]);
  const feedback=useMemo(()=>merge(FEEDBACK,store),[store]);
  const projects=useMemo(()=>merge(PROJECTS,store),[store]);
  const requirements=useMemo(()=>merge(REQUIREMENTS,store),[store]);
  const poc=useMemo(()=>merge(POC,store),[store]);
  function patch(id:string,changes:Record<string,unknown>){setStore(s=>({...s,patches:{...s.patches,[id]:{...s.patches[id],...changes}}}));}
  function applyBatch(batch:Record<string,Record<string,unknown>>,summary:string){
    setStore(s=>{const patches={...s.patches};for(const [id,changes] of Object.entries(batch))patches[id]={...patches[id],...changes};return {...s,patches,runs:[{id:String(Date.now())+"-Excel",agent:batch["DEL-EXCEL-HISTORY"]?"Excel Import":"Knowledge Operations",time:new Date().toISOString(),result:summary},...s.runs].slice(0,50)};});
  }
  function addDocument(taskId:string){
    const task=TASKS.find(t=>t.id===taskId)||TASKS[0];const doc=DOCUMENTS.find(d=>d.taskId===task.id)||DOCUMENTS[0];
    const newDoc={...doc,id:`DOC-DEMO-${Date.now()}`,title:`${task.task} 신규 점검표`,category:"점검표",version:"v1.0",grade:"B" as const,score:78,status:"대기",issue:"메타데이터 확인 필요",migration:"정비 후 이관",postId:`POST-DEMO-${Date.now()}`};
    setStore(s=>({...s,added:[newDoc,...s.added]}));return newDoc.id;
  }
  function registerDiagnosis(doc:DocumentRecord,record:DiagnosisRecord){
    setStore(s=>s.added.some(d=>d.id===doc.id)?s:{...s,added:[doc,...s.added],patches:{...s.patches,[DIAG_PREFIX+doc.id]:{record}},runs:[{id:String(Date.now())+"-diag",agent:"Diagnosis Assistant",time:new Date().toISOString(),result:doc.id+" 실제 파일 진단 등록"},...s.runs].slice(0,50)});
  }
  const log=(agent:string,result:string)=>setStore(s=>({...s,runs:[{id:String(Date.now())+"-"+agent,agent,time:new Date().toISOString(),result},...s.runs].slice(0,50)}));
  const reset=()=>{if(user.role==="관리자")setStore(base());};
  return {store,docs,manuals,people,interviews,feedback,projects,requirements,poc,patch,applyBatch,addDocument,registerDiagnosis,log,reset,saved,save,load,ready,saving,error,loadKey,importLocal,isAdmin:user.role==="관리자",setSettings:(patch:Partial<Store["settings"]>)=>setStore(s=>({...s,settings:{...s.settings,...patch}}))};
}
const Context=createContext<ReturnType<typeof useStore>|null>(null);
export function DemoProvider({children}:{children:ReactNode}){const value=useStore();return <Context.Provider value={value}>{value.ready?<div key={value.loadKey} style={{display:"contents"}}>{children}</div>:<div className="auth-main"><div className="auth-card"><h2>중앙 워크스페이스</h2><p>{value.error||"데이터를 불러오는 중입니다."}</p>{value.error&&<button className="btn primary" onClick={value.load}>다시 시도</button>}</div></div>}</Context.Provider>;}
export function useDemo(){const value=useContext(Context);if(!value)throw Error("DemoProvider missing");return value;}
const fmt=(n:number)=>n.toLocaleString("ko-KR");
const stateColor=(s:string)=>["완료","반영 완료","정의 완료","A","통과"].includes(s)?"green":["미착수","미응답","제외","D","반려"].includes(s)?"gray":["검토","검토 중","후속 확인","C","대기"].includes(s)?"amber":"blue";
const Badge=({value}:{value:string})=><span className={"badge "+stateColor(value)}>{value}</span>;
export function DemoTitle({title,desc,children}:{title:string;desc:string;children?:ReactNode}){return <div className="page-title"><div><div className="eyebrow">미래에셋증권</div><h1>{pageLabel(title)}</h1><div className="sub">{desc}</div></div>{children&&<div className="actions">{children}</div>}</div>;}
function KPIs({items}:{items:[string,string|number,string][]}){return <div className="grid kpis demo-kpis">{items.map(([name,value,sub])=><div className="card" key={name}><div className="kpi-label">{name}</div><div className="kpi-value">{value}</div><div className="kpi-foot">{sub}</div></div>)}</div>;}

function Select({value,values,onChange,label}:{value:string;values:readonly string[];onChange:(v:string)=>void;label:string}){return <select className="demo-select" aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select>;}
function Paging({page,setPage,count,size=12}:{page:number;setPage:(n:number)=>void;count:number;size?:number}){const pages=Math.max(1,Math.ceil(count/size));return <div className="demo-pagination"><span>총 {fmt(count)}건 · {Math.min(page+1,pages)} / {pages} 페이지</span><button className="btn" disabled={page<=0} onClick={()=>setPage(page-1)}>이전</button><button className="btn" disabled={page>=pages-1} onClick={()=>setPage(page+1)}>다음</button></div>;}
function Table({headers,children}:{headers:string[];children:ReactNode}){return <div className="demo-table-scroll"><table className="table demo-table"><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;}
function DashboardAction({label,onClick}:{label:string;onClick:()=>void}){return <button type="button" className="btn dashboard-action" onClick={onClick}>{label}<ArrowRight size={15} aria-hidden="true"/></button>;}
function Empty({columns}:{columns:number}){return <tr><td colSpan={columns} className="demo-empty">조건에 맞는 데이터가 없습니다.</td></tr>;}
export function DemoDashboard({navigate}:{navigate:(p:string)=>void}){
  const {docs,manuals,people,interviews,feedback,store,patch,log,projects,requirements,poc}=useDemo();
  const metrics=workflowMetrics({docs,manuals,feedback,projects,requirements,poc,patches:store.patches});
  const stageIcons=[CalendarCheck,Database,ShieldCheck,FileText,ClipboardCheck,Layers,Network,FileSpreadsheet];
  const survey=people.filter(p=>p.survey==="완료").length, interview=interviews.filter(i=>i.status==="완료").length, analyzed=docs.filter(d=>d.status==="완료").length;
  return <><DemoTitle title="Dashboard" desc="금융 업무 데이터를 바탕으로 비정형 지식의 진단, 관리, 표준화 및 현업 검증 현황을 확인합니다."/>
<KPIs items={[
    ["수집 문서",fmt(docs.length),DEPARTMENTS.length+"개 부서 · "+CHANNELS.length+"개 채널"],
    ["AI-Ready 진단 점수",average(docs.map(d=>d.score)).toFixed(1)+"점",`목표 ${store.settings.target}점 · 평가`],
    ["진단 완료",fmt(analyzed),percent(analyzed,docs.length)+"%"],
    ["설문 참여율",percent(survey,people.length)+"%",`${survey} / ${people.length}명`],
    ["인터뷰 완료율",percent(interview,interviews.length)+"%",`${interview} / ${interviews.length}건`]
  ]}/><WorkspaceTabs  tabs={[
{id:"summary",label:"종합 현황",content:<>
<section className="card demo-workflow project-workflow"><div className="viz-head"><div><div className="section-title">프로젝트 업무 흐름</div><p className="viz-sub">권장 업무 순서 · 현재 저장 또는 편집 중인 기록 기준 · 병행 수행 가능</p></div><DashboardAction label="나의 업무" onClick={()=>navigate("My Work")}/></div><div className="project-stage-grid">{WORK_STAGES.map((stage,i)=>{
    const Icon=stageIcons[i],metric=metrics[stage.id];
    return <div className="project-stage" key={stage.id}><button type="button" className="project-stage-main" onClick={()=>navigate(stage.pages[0])}><div className="project-stage-top"><span className="project-stage-icon"><Icon size={19} aria-hidden="true"/></span><span className="project-stage-number">{String(i+1).padStart(2,"0")}</span><ArrowRight size={16}/></div><strong>{stage.title}</strong><div className="project-stage-metric"><span>{metric.label}</span>{metric.value!==null&&<b>{metric.value}%</b>}</div>{metric.value!==null&&<div className="project-stage-meter" role="progressbar" aria-label={metric.label} aria-valuenow={metric.value} aria-valuemin={0} aria-valuemax={100}><i style={{width:metric.value+"%"}}/></div>}{metric.detail&&<small>{metric.detail}</small>}</button><div className="project-stage-links">{stage.pages.map(p=><button type="button" key={p} onClick={()=>navigate(p)}>{pageLabel(p)}<ArrowRight size={12}/></button>)}{stage.id==="handover"&&<button type="button" onClick={()=>navigate("Project Control")}>이관 계획<ArrowRight size={12}/></button>}</div></div>;
  })}</div><p className="viz-sub project-workflow-note">단계별 지표의 분모와 기준이 서로 다르며, 전체 사업 완료율 또는 실제 AI 성능을 의미하지 않습니다.</p></section>
</>},
{id:"diagnosis",label:"진단·보안 현황",content:<><div className="viz-dashboard tab-dashboard-triple"><div className="card viz-overview-card viz-index-card"><div className="viz-head"><div className="section-title">AI-Ready 진단 지수</div><DashboardAction label="진단 상세" onClick={()=>navigate("Data Assessment")}/></div><Gauge value={average(docs.map(d=>d.score))} unit="점" label="전체 평균" target={store.settings.target} detail={"목표 "+store.settings.target+"점 · 진단 완료 "+percent(analyzed,docs.length)+"%"}/></div>
<div className="card viz-overview-card"><div className="viz-head"><div className="section-title">문서 활용등급</div></div><Donut items={GRADES.map((g,i)=>({label:g+" · "+GRADE_LABEL[g],value:docs.filter(d=>d.grade===g).length,color:GRADE_COLORS[i]}))} caption="전체 문서"/></div>
<div className="card viz-half"><div className="viz-head"><div className="section-title">보안등급별 문서</div></div><ProportionStrip items={SECURITY.map((grade,i)=>({label:grade,value:docs.filter(d=>d.security===grade).length,color:GRADE_COLORS[i]}))}/></div></div></>},
{id:"channels",label:"부서·채널 현황",content:<><div className="viz-dashboard "><div className="card viz-wide"><div className="viz-head"><div className="section-title">부서별 문서 활용등급 분포</div><DashboardAction label="진단 현황" onClick={()=>navigate("Data Assessment")}/></div><p className="viz-sub">부서명 옆 평균 진단점수 · 각 등급의 부서 내 문서 비중</p><Heatmap columns={["A","B","C","D"]} rows={DEPARTMENTS.map(dept=>{const rows=docs.filter(d=>d.department===dept);return {label:dept+" · "+average(rows.map(d=>d.score)).toFixed(0)+"점",values:GRADES.map(g=>share(rows.filter(d=>d.grade===g).length,rows.length)),details:GRADES.map(g=>fmt(rows.filter(d=>d.grade===g).length)+"건")};})}/></div>
<div className="card viz-channel-card"><div className="viz-head"><div className="section-title">채널별 문서 분포</div><DashboardAction label="채널 상세" onClick={()=>navigate("Data Assessment")}/></div><div className="viz-channel-body"><Treemap items={CHANNELS.map((c,i)=>({label:c,value:docs.filter(d=>d.channel===c).length,color:CHART_COLORS[i]}))}/></div><p className="viz-sub">면적은 채널별 수집 문서 수에 비례합니다.</p></div></div></>},
{id:"manual",label:"표준화·현업 참여",content:<>
<div className="viz-dashboard tab-dashboard-pair"><div className="card viz-overview-card"><div className="viz-head"><div className="section-title">표준화 후보 매뉴얼</div><DashboardAction label="매뉴얼 관리" onClick={()=>navigate("Manual Studio")}/></div><Donut items={MANUAL_STATUS.map((status,i)=>({label:status,value:manuals.filter(m=>m.status===status).length,color:STATUS_COLORS[i]}))} caption="후보 매뉴얼"/><p className="viz-sub">시연 대상 10개 업무는 업무매뉴얼 표준화에서 별도 확인합니다.</p></div><div className="card viz-half"><div className="viz-head"><div className="section-title">현업 참여 및 의견</div><DashboardAction label="참여 현황" onClick={()=>navigate("Field Collaboration")}/></div><MetricColumns items={[{label:"설문 완료",value:share(survey,people.length),detail:survey+" / "+people.length+"명"},{label:"인터뷰 완료",value:share(interview,interviews.length),detail:interview+" / "+interviews.length+"건"},{label:"의견 반영",value:share(feedback.filter(f=>f.status==="반영 완료").length,feedback.length),detail:feedback.filter(f=>f.status==="반영 완료").length+" / "+feedback.length+"건"}]}/></div></div>
</>},
{id:"project",label:"사업관리",content:<>
<DeliverySummary patches={store.patches} patch={patch} log={log} navigate={navigate}/>
</>}
]}/></>;
}

export function DocumentWorkspace({management=false,initialQuery="",extra}:{management?:boolean;initialQuery?:string;extra?:{lineage?:ReactNode;laws?:ReactNode;terms?:ReactNode;parsing?:ReactNode}}){
  const {docs,manuals,store,patch,addDocument,registerDiagnosis,log}=useDemo();
  const [workTab,setWorkTab]=useState(initialQuery?"inventory":"overview");
  const [query,setQuery]=useState(initialQuery);const [dept,setDept]=useState("전체 부서");const [channel,setChannel]=useState("전체 채널");const [filter,setFilter]=useState("전체");const [domain,setDomain]=useState("전체 업무");const [board,setBoard]=useState("전체 게시판");const [layout,setLayout]=useState("전체 형식");const [page,setPage]=useState(0);const [selected,setSelected]=useState<string>("DOC-00001");const [newTask,setNewTask]=useState(TASKS[0].id);const [notice,setNotice]=useState("");
  useEffect(()=>{setQuery(initialQuery);setPage(0);if(initialQuery)setWorkTab("inventory");},[initialQuery]);
  const filtered=useMemo(()=>docs.filter(d=>(!query||[d.title,d.id,d.taskId,d.owner,d.excerpt,d.domain,d.board,d.subtype,d.knowledgeType,d.sourceLayout].join(" ").toLowerCase().includes(query.toLowerCase()))&&(dept==="전체 부서"||d.department===dept)&&(channel==="전체 채널"||d.channel===channel)&&(filter==="전체"||(management?d.security===filter:d.grade===filter))&&(domain==="전체 업무"||d.domain===domain)&&(board==="전체 게시판"||d.board===board)&&(layout==="전체 형식"||d.sourceLayout===layout)),[docs,query,dept,channel,filter,management,domain,board,layout]);
  const current=docs.find(d=>d.id===selected);
  const [edit,setEdit]=useState({owner:"",security:"사내",category:"",version:"",date:""});
  useEffect(()=>{if(current)setEdit({owner:current.owner,security:current.security,category:current.category,version:current.version,date:current.date});},[current?.id,current?.owner,current?.security,current?.category,current?.version,current?.date]);
  function runDiagnosis(d:DocumentRecord){if(store.patches[DIAG_PREFIX+d.id]){setWorkTab("engine");setNotice("실제 파일 진단은 AI 문서 진단 엔진에서 검토합니다.");return;}const grade=d.issue==="활용 제외"?"D":d.issue==="텍스트 변환 필요"?"C":d.issue==="이상 없음"?"A":"B";const score={A:96,B:83,C:58,D:29}[grade];patch(d.id,{grade,score,status:grade==="D"?"제외":"완료",migration:grade==="D"?"제외":grade==="C"?"변환 후 이관":grade==="B"?"정비 후 이관":"이관 후보"});log("Diagnosis Assistant",d.id+" 룰 진단: "+grade+" / "+score);setNotice(d.id+" 규칙 판정이 저장되었습니다. 실제 AI 평가가 아닙니다.");}
  function saveMeta(){if(!current)return;patch(current.id,edit);log("Knowledge Management",current.id+" 메타데이터·보안등급 수정");setNotice("메타데이터 수정 이력을 저장했습니다.");}
  const shown=filtered.slice(page*12,(page+1)*12);
  return <><DemoTitle title={management?"Knowledge Management":"Data Assessment"} desc={management?"업무 분류·표준 메타데이터·보안등급·지식 오너를 관리합니다.":CHANNELS.length+"개 정보채널의 비정형 문서 인벤토리와 AI 활용 등급을 진단합니다."}><button className="btn" onClick={()=>downloadCsv("시연_문서인벤토리.csv",[["ID","문서명","업무 ID","부서","채널","대분류","중분류","소분류","지식 유형","원천 형식","용량 KB","이관","등급","점수","보안등급","진단상태"],...filtered.map(d=>[d.id,d.title,d.taskId,d.department,d.channel,d.board,d.domain,d.subtype,d.knowledgeType,d.sourceLayout,d.sizeKB,d.migration,d.grade,d.score,d.security,d.status])])}>CSV 내보내기</button></DemoTitle>
<KPIs items={management?[["관리 문서",fmt(docs.length),"문서"],["업무 분류",TASKS.length,DOMAINS.length+"개 업무영역"],...SECURITY.slice(1).map(s=>[s,fmt(docs.filter(d=>d.security===s).length),"보안등급"] as [string,string,string])]:[["전체 문서",fmt(docs.length),CHANNELS.length+"개 정보채널"],...GRADES.map(g=>[g+" · "+GRADE_LABEL[g],fmt(docs.filter(d=>d.grade===g).length),"활용등급"] as [string,string,string])]}/><WorkspaceTabs value={workTab} onChange={setWorkTab} tabs={management?[{id:"overview",label:"현황·생명주기",content:<>
<div className="grid two" style={{marginBottom:16}}>
    <div className="card"><div className="section-title">{management?"보안등급 분포":"활용등급 분포"}</div><p className="viz-sub">범례를 선택하면 아래 인벤토리의 등급 필터가 적용됩니다.</p>{management?<ProportionStrip items={SECURITY.map((g,i)=>({label:g,value:docs.filter(d=>d.security===g).length,color:GRADE_COLORS[i]}))} selected={filter} onSelect={g=>{setFilter(g);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);}}/>:<Donut items={GRADES.map((g,i)=>({label:g,value:docs.filter(d=>d.grade===g).length,color:GRADE_COLORS[i]}))} onSelect={g=>{setFilter(g);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);}}/>}</div>
    <div className="card"><div className="section-title">정보채널별 문서 규모</div><p className="viz-sub">채널을 선택하면 인벤토리의 채널 필터가 적용됩니다.</p><Treemap items={CHANNELS.map((c,i)=>({label:c,value:docs.filter(d=>d.channel===c).length,color:CHART_COLORS[i]}))} onSelect={c=>{setChannel(c);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);}}/></div>
  </div>
<div className="card" style={{marginTop:16}}><div className="section-title">{management?"관리 방법론 · 지식 생명주기":"채널별 진단 현황"}</div>{management?<div className="workflow">{["생성","확인","승인","게시","개정","폐기"].map(s=><div key={s} className="step"><strong>{s}</strong></div>)}</div>:<StackedColumns rows={CHANNELS.map(c=>({label:c,values:["완료","대기","제외"].map(status=>docs.filter(d=>d.channel===c&&d.status===status).length)}))} series={[{label:"완료",color:"#164C83"},{label:"대기",color:"#76A9D8"},{label:"제외",color:"#D2E4F6"}]} onSelect={c=>{setChannel(c);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);setQuery("");}}/>}</div>
</>},{id:"inventory",label:"문서 목록",content:<>
<div className="card"><div className="section-title">{management?"업무 분류 및 메타데이터 인벤토리":"문서 인벤토리 및 진단 결과"}</div><div className="demo-toolbar"><input className="demo-input" aria-label="문서 검색" placeholder="문서명·ID·업무·원문 검색" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/><Select label="부서" value={dept} values={["전체 부서",...DEPARTMENTS]} onChange={v=>{setDept(v);setPage(0);}}/><Select label="채널" value={channel} values={["전체 채널",...CHANNELS]} onChange={v=>{setChannel(v);setPage(0);}}/><Select label={management?"보안등급":"활용등급"} value={filter} values={["전체",...(management?SECURITY:GRADES)]} onChange={v=>{setFilter(v);setPage(0);}}/><Select label="업무 영역" value={domain} values={["전체 업무",...DOMAINS]} onChange={v=>{setDomain(v);setPage(0);}}/><Select label="게시판 대분류" value={board} values={["전체 게시판",...new Set(docs.map(d=>d.board))]} onChange={v=>{setBoard(v);setPage(0);}}/><Select label="원천 형식" value={layout} values={["전체 형식",...new Set(docs.map(d=>d.sourceLayout))]} onChange={v=>{setLayout(v);setPage(0);}}/></div>
  <Table headers={["문서 ID","문서명","부서","채널",management?"분류":"진단 등급",management?"보안등급":"점수","상태"]}>{shown.length?shown.map(d=><tr key={d.id} className={d.id===selected?"demo-selected":""}><td>{d.id}</td><td><button className="demo-link" onClick={()=>{setSelected(d.id);setNotice("");setWorkTab("detail");window.scrollTo(0,0);}}>{d.title}</button><small className="demo-id">{d.board} › {d.domain} › {d.subtype}</small></td><td>{d.department}</td><td>{d.channel}</td><td>{management?d.category:<Badge value={d.grade}/>}</td><td>{management?d.security:d.score+"점"}</td><td><Badge value={d.status}/></td></tr>):<Empty columns={7}/>}</Table><Paging page={page} setPage={setPage} count={filtered.length}/>
  <div className="demo-toolbar"><select className="demo-select" aria-label="등록할 업무" value={newTask} onChange={e=>setNewTask(e.target.value)}>{TASKS.map(t=><option key={t.id} value={t.id}>{t.task}</option>)}</select><button className="btn primary" onClick={()=>{const id=addDocument(newTask);setSelected(id);setQuery(id);setDept("전체 부서");setChannel("전체 채널");setFilter("전체");setDomain("전체 업무");setBoard("전체 게시판");setLayout("전체 형식");setPage(0);setNotice("신규 문서를 생성했습니다.");setWorkTab("detail");window.scrollTo(0,0);}}>+ 문서 등록</button></div></div>
</>},{id:"detail",label:"메타데이터 편집",content:<>
{current&&<div className="grid two" style={{marginTop:16}}><div className="card"><div className="section-title">선택 문서 · {current.id}</div><h3>{current.title}</h3><p className="source-text">{current.excerpt}</p><div className="field"><label>업무 분류</label><b>{TASKS.find(t=>t.id===current.taskId)?.task||current.taskId}</b></div><div className="field"><label>지식 유형 / 대상</label><b>{current.knowledgeType} · {current.audience}</b></div><div className="field"><label>원천 / 이관</label><b>{current.sourceLayout} · {fmt(current.sizeKB)}KB · {current.migration}</b></div><div className="field"><label>진단 결과</label><b>{current.grade} · {current.score}점 · {current.issue}</b></div><button className="btn primary" onClick={()=>runDiagnosis(current)}>규칙으로 재진단</button></div><div className="card"><div className="section-title">표준 메타데이터 편집</div><div className="demo-form">
  {([["owner","지식 오너"],["category","문서 분류"],["version","버전"],["date","시행일"]] as const).map(([k,label])=><label key={k}>{label}<input className="demo-input" value={edit[k]} type={k==="date"?"date":"text"} onChange={e=>setEdit(v=>({...v,[k]:e.target.value}))}/></label>)}<label>보안등급<Select label="보안등급 편집" value={edit.security} values={SECURITY} onChange={v=>setEdit(e=>({...e,security:v}))}/></label></div><div className="section-sub">보안등급은 시연용 메타데이터이며 접근제어를 시행하는 운영 보안 기능이 아닙니다.</div><button className="btn primary" onClick={saveMeta}>메타데이터 저장</button></div></div>}
{notice&&<div className="decision-box approved" role="status">{notice}</div>}
</>},{id:"method",label:"관리 기준",content:<>
<div className="card" style={{marginTop:16}}><div className="section-title">{management?"관리 기준 및 책임":"진단 방법론 적용"}</div><div className="grid two"><div>{(management?[["분류체계","업무 ID·문서 유형을 연결하고 동일 업무 지식의 관리 기준을 정합니다."],["표준 메타데이터","작성·승인·시행일·버전·지식 오너·보안등급을 확인합니다."],["지식 오너","변경·승인·게시·폐기 책임을 구분합니다."]]:[["원천·업무 지식 대조","본문·첨부·원문 추출본과 업무 조건·예외 확인"],["문서 관계·변경 영향","개정·중복·상충 후보와 원문 근거 확인"],["분류·메타데이터 기준","업무 분류·필수값·관리 책임 확인"]]).map(([a,b])=><div className="standard-row" key={a}><b>{a}</b><span>{b}</span></div>)}</div><div><div className="section-sub">{management?"업무 단위 메타데이터를 검토 후 승인하고 관리 정책을 반영합니다.":"데이터 진단 및 업무 필요지식 진단을 병행하고, 보완과 미확인 항목은 현업 검토 대상으로 분리합니다."}</div>{(management?SECURITY:GRADES).map((v,i)=><div className="metric" key={v}><b>{v}</b><span>{management?["외부 공개 가능 후보","업무 내부 공유 후보","제한 공유 후보","외부 제공 제한 후보"][i]:GRADE_LABEL[v as keyof typeof GRADE_LABEL]}</span></div>)}</div></div></div>
</>},{id:"classification",label:"분류·원문 추적",content:<>
{management?<KnowledgeEnhancement docs={docs} manuals={manuals} patches={store.patches} patch={patch} log={log}/>:<ParserPanel docs={docs} patches={store.patches} patch={patch} log={log}/>}
</>},{id:"assets",label:"방법론 에셋",content:<>
<AssetLibrary patches={store.patches} patch={patch} log={log}/>
</>},{id:"definition",label:"업무 단위 정의",content:<>
<WorkDefinition patches={store.patches} patch={patch} log={log}/>
</>},{id:"lineage",label:"지식 항목 매핑",content:<>
{extra?.lineage}
</>},{id:"law",label:"법령·내규",content:<>
{extra?.laws}
</>},{id:"terms",label:"용어 사전",content:<>
{extra?.terms}
</>}]:[{id:"overview",label:"진단 현황",content:<>
<div className="grid two" style={{marginBottom:16}}>
    <div className="card"><div className="section-title">{management?"보안등급 분포":"활용등급 분포"}</div><p className="viz-sub">범례를 선택하면 아래 인벤토리의 등급 필터가 적용됩니다.</p>{management?<ProportionStrip items={SECURITY.map((g,i)=>({label:g,value:docs.filter(d=>d.security===g).length,color:GRADE_COLORS[i]}))} selected={filter} onSelect={g=>{setFilter(g);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);}}/>:<Donut items={GRADES.map((g,i)=>({label:g,value:docs.filter(d=>d.grade===g).length,color:GRADE_COLORS[i]}))} onSelect={g=>{setFilter(g);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);}}/>}</div>
    <div className="card"><div className="section-title">정보채널별 문서 규모</div><p className="viz-sub">채널을 선택하면 인벤토리의 채널 필터가 적용됩니다.</p><Treemap items={CHANNELS.map((c,i)=>({label:c,value:docs.filter(d=>d.channel===c).length,color:CHART_COLORS[i]}))} onSelect={c=>{setChannel(c);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);}}/></div>
  </div>
<div className="card" style={{marginTop:16}}><div className="section-title">{management?"관리 방법론 · 지식 생명주기":"채널별 진단 현황"}</div>{management?<div className="workflow">{["생성","확인","승인","게시","개정","폐기"].map(s=><div key={s} className="step"><strong>{s}</strong></div>)}</div>:<StackedColumns rows={CHANNELS.map(c=>({label:c,values:["완료","대기","제외"].map(status=>docs.filter(d=>d.channel===c&&d.status===status).length)}))} series={[{label:"완료",color:"#164C83"},{label:"대기",color:"#76A9D8"},{label:"제외",color:"#D2E4F6"}]} onSelect={c=>{setChannel(c);setPage(0);setWorkTab("inventory");window.scrollTo(0,0);setQuery("");}}/>}</div>
</>},{id:"engine",label:"AI 문서 진단 엔진",content:<DiagnosisEngine docs={docs} patches={store.patches} register={registerDiagnosis} patch={patch} log={log}/>},{id:"inventory",label:"문서 목록",content:<>
<div className="card"><div className="section-title">{management?"업무 분류 및 메타데이터 인벤토리":"문서 인벤토리 및 진단 결과"}</div><div className="demo-toolbar"><input className="demo-input" aria-label="문서 검색" placeholder="문서명·ID·업무·원문 검색" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/><Select label="부서" value={dept} values={["전체 부서",...DEPARTMENTS]} onChange={v=>{setDept(v);setPage(0);}}/><Select label="채널" value={channel} values={["전체 채널",...CHANNELS]} onChange={v=>{setChannel(v);setPage(0);}}/><Select label={management?"보안등급":"활용등급"} value={filter} values={["전체",...(management?SECURITY:GRADES)]} onChange={v=>{setFilter(v);setPage(0);}}/><Select label="업무 영역" value={domain} values={["전체 업무",...DOMAINS]} onChange={v=>{setDomain(v);setPage(0);}}/><Select label="게시판 대분류" value={board} values={["전체 게시판",...new Set(docs.map(d=>d.board))]} onChange={v=>{setBoard(v);setPage(0);}}/><Select label="원천 형식" value={layout} values={["전체 형식",...new Set(docs.map(d=>d.sourceLayout))]} onChange={v=>{setLayout(v);setPage(0);}}/></div>
  <Table headers={["문서 ID","문서명","부서","채널",management?"분류":"진단 등급",management?"보안등급":"점수","상태"]}>{shown.length?shown.map(d=><tr key={d.id} className={d.id===selected?"demo-selected":""}><td>{d.id}</td><td><button className="demo-link" onClick={()=>{setSelected(d.id);setNotice("");setWorkTab("detail");window.scrollTo(0,0);}}>{d.title}</button><small className="demo-id">{d.board} › {d.domain} › {d.subtype}</small></td><td>{d.department}</td><td>{d.channel}</td><td>{management?d.category:<Badge value={d.grade}/>}</td><td>{management?d.security:d.score+"점"}</td><td><Badge value={d.status}/></td></tr>):<Empty columns={7}/>}</Table><Paging page={page} setPage={setPage} count={filtered.length}/>
  <div className="demo-toolbar"><select className="demo-select" aria-label="등록할 업무" value={newTask} onChange={e=>setNewTask(e.target.value)}>{TASKS.map(t=><option key={t.id} value={t.id}>{t.task}</option>)}</select><button className="btn primary" onClick={()=>{const id=addDocument(newTask);setSelected(id);setQuery(id);setDept("전체 부서");setChannel("전체 채널");setFilter("전체");setDomain("전체 업무");setBoard("전체 게시판");setLayout("전체 형식");setPage(0);setNotice("신규 문서를 생성했습니다.");setWorkTab("detail");window.scrollTo(0,0);}}>+ 문서 등록</button></div></div>
</>},{id:"detail",label:"문서 진단·편집",content:<>
{current&&<div className="grid two" style={{marginTop:16}}><div className="card"><div className="section-title">선택 문서 · {current.id}</div><h3>{current.title}</h3><p className="source-text">{current.excerpt}</p><div className="field"><label>업무 분류</label><b>{TASKS.find(t=>t.id===current.taskId)?.task||current.taskId}</b></div><div className="field"><label>지식 유형 / 대상</label><b>{current.knowledgeType} · {current.audience}</b></div><div className="field"><label>원천 / 이관</label><b>{current.sourceLayout} · {fmt(current.sizeKB)}KB · {current.migration}</b></div><div className="field"><label>진단 결과</label><b>{current.grade} · {current.score}점 · {current.issue}</b></div><button className="btn primary" onClick={()=>runDiagnosis(current)}>규칙으로 재진단</button></div><div className="card"><div className="section-title">표준 메타데이터 편집</div><div className="demo-form">
  {([["owner","지식 오너"],["category","문서 분류"],["version","버전"],["date","시행일"]] as const).map(([k,label])=><label key={k}>{label}<input className="demo-input" value={edit[k]} type={k==="date"?"date":"text"} onChange={e=>setEdit(v=>({...v,[k]:e.target.value}))}/></label>)}<label>보안등급<Select label="보안등급 편집" value={edit.security} values={SECURITY} onChange={v=>setEdit(e=>({...e,security:v}))}/></label></div><div className="section-sub">보안등급은 시연용 메타데이터이며 접근제어를 시행하는 운영 보안 기능이 아닙니다.</div><button className="btn primary" onClick={saveMeta}>메타데이터 저장</button></div></div>}
{notice&&<div className="decision-box approved" role="status">{notice}</div>}
</>},{id:"method",label:"진단 방법론",content:<>
<div className="card" style={{marginTop:16}}><div className="section-title">{management?"관리 기준 및 책임":"진단 방법론 적용"}</div><div className="grid two"><div>{(management?[["분류체계","업무 ID·문서 유형을 연결하고 동일 업무 지식의 관리 기준을 정합니다."],["표준 메타데이터","작성·승인·시행일·버전·지식 오너·보안등급을 확인합니다."],["지식 오너","변경·승인·게시·폐기 책임을 구분합니다."]]:[["원천·업무 지식 대조","본문·첨부·원문 추출본과 업무 조건·예외 확인"],["문서 관계·변경 영향","개정·중복·상충 후보와 원문 근거 확인"],["분류·메타데이터 기준","업무 분류·필수값·관리 책임 확인"]]).map(([a,b])=><div className="standard-row" key={a}><b>{a}</b><span>{b}</span></div>)}</div><div><div className="section-sub">{management?"업무 단위 메타데이터를 검토 후 승인하고 관리 정책을 반영합니다.":"데이터 진단 및 업무 필요지식 진단을 병행하고, 보완과 미확인 항목은 현업 검토 대상으로 분리합니다."}</div>{(management?SECURITY:GRADES).map((v,i)=><div className="metric" key={v}><b>{v}</b><span>{management?["외부 공개 가능 후보","업무 내부 공유 후보","제한 공유 후보","외부 제공 제한 후보"][i]:GRADE_LABEL[v as keyof typeof GRADE_LABEL]}</span></div>)}</div></div></div>
</>},{id:"migration",label:"이관·용량",content:<>
{!management&&<div className="card" style={{marginTop:16}}><div className="section-title">채널별 이관·용량 산정 시연</div><p className="section-sub">문서별 임의 용량 합산 · 실제 원천 실측이 아닙니다. 이메일·개인 PC·결재문서는 산정 제외.</p><Table headers={["정보채널","산정 방식","문서","용량 (GiB)","OCR 대상","이관 범위"]}>{CHANNEL_PROFILES.map(([name,method,track,scope])=>{const rows=docs.filter(d=>d.channel===name);return <tr key={name}><td><button className="demo-link" onClick={()=>{setChannel(name);setPage(0);setQuery("");}}>{name}</button></td><td>{method}<small className="demo-id">{track}</small></td><td>{fmt(rows.length)}</td><td>{(rows.reduce((n,d)=>n+d.sizeKB,0)/1048576).toFixed(2)}</td><td>{fmt(rows.filter(d=>d.sourceLayout==="본문 이미지").length)}</td><td>{scope}</td></tr>})}</Table><button className="btn" onClick={()=>downloadCsv("시연_채널별_산정.csv",[["채널","문서수","용량 KiB","OCR대상"],...CHANNELS.map(c=>{const r=docs.filter(d=>d.channel===c);return [c,r.length,r.reduce((n,d)=>n+d.sizeKB,0),r.filter(d=>d.sourceLayout==="본문 이미지").length]})])}>채널 산정표 내보내기</button></div>}
</>},{id:"parser",label:"전처리",content:<>
<ParserPanel docs={docs} patches={store.patches} patch={patch} log={log}/>
</>},{id:"correction",label:"수동 보정",content:<>{extra?.parsing}</>},{id:"gap",label:"현행 Gap",content:<>
<GapPanel patches={store.patches} patch={patch} log={log}/>
</>},{id:"kms",label:"기존 KMS 연계",content:<>
<KMSPanel patches={store.patches} patch={patch} log={log} docs={docs}/>
</>}]}/></>;
}

export function ManualPortfolio({onSelect}:{onSelect?:(taskId:string,manualId:string)=>void}){
  const {manuals,patch,docs,log}=useDemo();const [query,setQuery]=useState("");const [status,setStatus]=useState("전체");const [target,setTarget]=useState(false);const [page,setPage]=useState(0);
  const list=manuals.filter(m=>(!target||m.target)&&(status==="전체"||m.status===status)&&(!query||[m.title,m.id,m.department].join(" ").includes(query)));
  return <div className="card" style={{marginTop:16}}><div className="section-title">표준화 포트폴리오 <span className="badge blue">후보 {manuals.length}건</span></div><div className="section-sub">시연 대상 10개 업무와 전체 후보 매뉴얼을 분리하여 관리합니다. 승인 상태는 실제 승인 결과가 아닙니다.</div><StatusBoard selected={status} onSelect={v=>{setStatus(v);setPage(0);}} items={MANUAL_STATUS.map((m,i)=>{const rows=manuals.filter(r=>r.status===m&&(!target||r.target));return {label:m,value:rows.length,color:STATUS_COLORS[i],samples:rows.slice(0,2).map(r=>r.title)};})}/><div className="demo-toolbar"><input className="demo-input" aria-label="매뉴얼 검색" placeholder="매뉴얼·부서 검색" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/><Select label="매뉴얼 상태" value={status} values={["전체",...MANUAL_STATUS]} onChange={v=>{setStatus(v);setPage(0);}}/><label className="demo-check"><input type="checkbox" checked={target} onChange={e=>{setTarget(e.target.checked);setPage(0);}}/>10개 시연 대상만</label><button className="btn" onClick={()=>downloadCsv("시연_표준매뉴얼.csv",[["ID","업무","원문 ID","상태"],...list.map(m=>[m.id,m.title,m.sourceId,m.status])])}>CSV 내보내기</button></div><Table headers={["매뉴얼","근거 문서","담당 부서","상태","초안 프롬프트"]}>{list.length?list.slice(page*12,page*12+12).map(m=><tr key={m.id}><td>{m.title}<small className="demo-id">{m.id}</small></td><td title={docs.find(d=>d.id===m.sourceId)?.title}>{m.sourceId}</td><td>{m.department}</td><td><Select label={m.id+" 상태"} value={m.status} values={MANUAL_STATUS} onChange={v=>{patch(m.id,{status:v,score:v==="완료"?98:v==="검토"?86:v==="작성"?72:0});log("Manual Studio",m.id+" 상태: "+v);}}/></td><td><button className="btn" onClick={()=>onSelect?.(m.taskId,m.id)} disabled={!onSelect}>불러오기</button></td></tr>):<Empty columns={5}/>}</Table><Paging page={page} setPage={setPage} count={list.length}/></div>;
}

export function QualityWorkspace({extra}:{extra?:ReactNode}){
 const {manuals,docs,store,patch,log}=useDemo();
 return <><DemoTitle title="Quality Gate" desc="독립 품질 지표와 정비 전후 검색·답변 성능을 검증합니다."/><WorkspaceTabs  tabs={[
{id:"quality",label:"품질·성능 평가",content:<>
<EnhancedQuality manuals={manuals} docs={docs} patches={store.patches} patch={patch} log={log}/>
</>},
{id:"approval",label:"검수·승인",content:<>
<ApprovalPanel patches={store.patches} patch={patch} log={log} manuals={manuals} docs={docs}/>
</>},
{id:"gold",label:"골든셋",content:<>
{extra}
</>}
]}/></>;
}

export function CollaborationWorkspace({extra}:{extra?:ReactNode}){
  const [workTab,setWorkTab]=useState("summary");
  const {people,interviews,feedback,patch,log,store}=useDemo();const [tab,setTab]=useState("설문");const [dept,setDept]=useState("전체 부서");const [page,setPage]=useState(0);
  const q=people.filter(p=>dept==="전체 부서"||p.department===dept),iv=interviews.filter(p=>dept==="전체 부서"||p.department===dept),fb=feedback.filter(p=>dept==="전체 부서"||p.department===dept);
  const count=tab==="설문"?q.length:tab==="인터뷰"?iv.length:fb.length;
  const update=(id:string,value:string,field="status")=>{patch(id,{[field]:value});log("Field Collaboration",id+" "+value);};
  return <><DemoTitle title="Field Collaboration" desc="담당자별 설문·인터뷰 일정과 현업 의견 반영 현황을 조회하고 갱신합니다."/>
<KPIs items={[["설문 대상",people.length,"담당자"],["설문 완료",people.filter(p=>p.survey==="완료").length+"명",percent(people.filter(p=>p.survey==="완료").length,people.length)+"%"],["인터뷰 예정·완료",interviews.length+"건",interviews.filter(i=>i.status==="완료").length+"건 완료"],["현업 의견",feedback.length+"건","응답"],["반영 완료",feedback.filter(f=>f.status==="반영 완료").length+"건",percent(feedback.filter(f=>f.status==="반영 완료").length,feedback.length)+"%"]]}/><WorkspaceTabs value={workTab} onChange={setWorkTab} tabs={[
{id:"summary",label:"참여 현황",content:<>
<div className="grid two viz-collab-grid"><div className="card viz-collab-summary"><div className="section-title">현업 참여 현황</div><div className="viz-rings"><Ring label="설문 완료" value={share(people.filter(p=>p.survey==="완료").length,people.length)}/><Ring label="인터뷰 완료" value={share(interviews.filter(p=>p.status==="완료").length,interviews.length)}/><Ring label="의견 반영" value={share(feedback.filter(p=>p.status==="반영 완료").length,feedback.length)}/></div><div className="viz-survey-section"><div className="section-title">설문 응답 상태</div><Waffle unit="명" items={["완료","진행","미응답"].map((v,i)=>({label:v,value:people.filter(p=>p.survey===v).length,color:[STATUS_COLORS[0],STATUS_COLORS[1],STATUS_COLORS[3]][i]}))}/></div></div><div className="card"><div className="section-title">부서별 참여율 매트릭스</div><p className="viz-sub">셀을 선택하면 해당 부서와 참여 유형의 상세 목록을 표시합니다.</p><Heatmap columns={["설문","인터뷰","현업 의견"]} rows={DEPARTMENTS.map(d=>{const p=people.filter(x=>x.department===d),iv=interviews.filter(x=>x.department===d),fb=feedback.filter(x=>x.department===d);return {label:d,values:[share(p.filter(x=>x.survey==="완료").length,p.length),share(iv.filter(x=>x.status==="완료").length,iv.length),share(fb.filter(x=>x.status==="반영 완료").length,fb.length)],details:[p.length+"명 대상",iv.length+"건 대상",fb.length+"건 대상"]};})} onSelect={(d,c)=>{setDept(d);setTab(c);setPage(0);setWorkTab("responses");window.scrollTo(0,0);}}/></div></div>
</>},
{id:"responses",label:"설문·인터뷰·의견",content:<>
<div className="card" style={{marginTop:16}}><div className="demo-toolbar"><div className="demo-tabs">{["설문","인터뷰","현업 의견"].map(t=><button key={t} className={"btn "+(tab===t?"primary":"")} onClick={()=>{setTab(t);setPage(0);}}>{t}</button>)}</div><Select label="부서 필터" value={dept} values={["전체 부서",...DEPARTMENTS]} onChange={v=>{setDept(v);setPage(0);}}/><button className="btn" onClick={()=>downloadCsv("시연_"+tab+".csv",tab==="설문"?[["ID","담당자","부서","응답"],...q.map(r=>[r.id,r.name,r.department,r.survey])]:tab==="인터뷰"?[["ID","담당자","부서","날짜","주제","상태"],...iv.map(r=>[r.id,r.person,r.department,r.date,r.topic,r.status])]:[["ID","의견","부서","출처","상태"],...fb.map(r=>[r.id,r.topic,r.department,r.source,r.status])])}>CSV 내보내기</button></div>
  {tab==="설문"?<Table headers={["ID","담당자","부서","응답 상태"]}>{q.length?q.slice(page*12,page*12+12).map(r=><tr key={r.id}><td>{r.id}</td><td>{r.name}</td><td>{r.department}</td><td><Select label={r.id+" 응답 상태"} value={r.survey} values={["완료","진행","미응답"]} onChange={v=>update(r.id,v,"survey")}/></td></tr>):<Empty columns={4}/>}</Table>:tab==="인터뷰"?<Table headers={["ID","담당자","부서","예정일","주제","상태"]}>{iv.length?iv.slice(page*12,page*12+12).map(r=><tr key={r.id}><td>{r.id}</td><td>{r.person}</td><td>{r.department}</td><td><input className="demo-input" type="date" aria-label={r.id+" 예정일"} value={r.date} onChange={e=>patch(r.id,{date:e.target.value})}/></td><td>{r.topic}</td><td><Select label={r.id+" 상태"} value={r.status} values={["완료","예정","후속 확인"]} onChange={v=>update(r.id,v)}/></td></tr>):<Empty columns={6}/>}</Table>:<Table headers={["ID","의견","부서","출처","상태"]}>{fb.length?fb.slice(page*12,page*12+12).map(r=><tr key={r.id}><td>{r.id}</td><td>{r.topic}</td><td>{r.department}</td><td>{r.source}</td><td><Select label={r.id+" 상태"} value={r.status} values={["반영 완료","검토 중","후속 확인"]} onChange={v=>update(r.id,v)}/></td></tr>):<Empty columns={5}/>}</Table>}<Paging page={page} setPage={setPage} count={count}/></div>
</>},
{id:"definition",label:"업무 단위 정의",content:<>
<WorkDefinition patches={store.patches} patch={patch} log={log}/>
</>},
{id:"workload",label:"현업 업무부하",content:<>
<WorkloadPanel patches={store.patches} patch={patch} log={log}/>
</>},
{id:"review",label:"검토 요청·이력",content:<>
{extra}
</>}
]}/></>;
}

export function ProjectWorkspace(){const {projects,patch,log,store,manuals}=useDemo();return <><DemoTitle title="Project Control" desc="산출물별 작업 진척과 상태를 관리합니다."><button className="btn" onClick={()=>downloadCsv("시연_산출물.csv",[["산출물","단계","진척률","담당자"],...projects.map(p=>[p.title,p.phase,p.progress,p.owner])])}>산출물 목록 내보내기</button></DemoTitle>
<KPIs items={[["산출물",projects.length,"목록"],["평균 진척",average(projects.map(p=>p.progress)).toFixed(1)+"%","산출물 기준"],["완료",projects.filter(p=>p.progress===100).length,"100%"],["진행",projects.filter(p=>p.progress>0&&p.progress<100).length,"검토 포함"],["대기",projects.filter(p=>p.progress===0).length,"0%"]]}/><WorkspaceTabs  tabs={[
{id:"start",label:"착수·이슈 관리",content:<>
<ProjectPanel patches={store.patches} patch={patch} log={log}/>
</>},
{id:"deliverables",label:"산출물 관리",content:<>
<div className="card" style={{marginTop:16}}><Table headers={["산출물","단계","담당","진척률 편집","상태","보고서"]}>{projects.map(p=><tr key={p.id}><td>{p.title}</td><td>{p.phase}</td><td>{p.owner}</td><td><input className="demo-input demo-num" type="number" min={0} max={100} aria-label={p.title+" 진척률"} value={p.progress} onChange={e=>patch(p.id,{progress:Math.max(0,Math.min(100,Number(e.target.value)))})}/> %</td><td><Badge value={p.progress===100?"완료":p.progress===0?"대기":"진행"}/></td><td><button className="btn" onClick={()=>{downloadFile("시연_"+p.id+".md",`# ${p.title}\n\n- 단계: ${p.phase}\n- 진척률: ${p.progress}%\n- 담당: ${p.owner}\n- 본 산출물은 시연용 상태 요약입니다. 실제 고객 산출물이 아닙니다.\n`);log("Project Control",p.id+" 상태 요약 내보내기");}}>상태 요약</button></td></tr>)}</Table></div>
</>},
{id:"schedule",label:"진척·일정",content:<>
<div className="card"><div className="section-title">단계별 진척</div><Timeline items={Array.from(new Set(projects.map(p=>p.phase))).map(phase=>{const rows=projects.filter(p=>p.phase===phase);return {label:phase,value:average(rows.map(p=>p.progress)),detail:rows.filter(p=>p.progress===100).length+" / "+rows.length+"개 산출물 완료"};})}/><p className="viz-sub">단계별 산출물 평균 진척률 · 기간이 아닌 진행 상태를 표시합니다.</p></div>
<SchedulePanel patches={store.patches} patch={patch} log={log}/>
</>},
{id:"transfer",label:"전사 확산·이관",content:<>
<ExpansionPanel patches={store.patches} patch={patch} log={log} manuals={manuals}/>
</>}
]}/></>;}

export function PlatformWorkspace(){const {requirements,patch,store,log,docs}=useDemo();return <><DemoTitle title="Platform Design" desc="진단·관리·표준화 결과를 후속 구축 기능으로 설계하고 정의 상태를 관리합니다."><button className="btn" onClick={()=>downloadCsv("시연_플랫폼설계.csv",[["기능","설계 방향","우선순위","상태"],...requirements.map(r=>[r.title,r.detail,r.priority,r.status])])}>CSV 내보내기</button></DemoTitle>
<KPIs items={[["기능",requirements.length,"기능 목록"],["필수",requirements.filter(r=>r.priority==="필수").length,"우선 설계"],["정의 완료",requirements.filter(r=>r.status==="정의 완료").length,"검토 완료"],["검토 중",requirements.filter(r=>r.status==="검토 중").length,"현업 협의"],["완료율",percent(requirements.filter(r=>r.status==="정의 완료").length,requirements.length)+"%","상태"]]}/><WorkspaceTabs  tabs={[
{id:"summary",label:"구축요건 현황",content:<>
<div className="grid two" style={{marginBottom:16}}><div className="card"><div className="section-title">구축 기능 정의 상태</div><Donut items={["정의 완료","검토 중","대기"].map((v,i)=>({label:v,value:requirements.filter(r=>r.status===v).length,color:STATUS_COLORS[i]}))} unit="개" caption="기능 정의"/></div><div className="card"><div className="section-title">구축 기능 우선순위</div><Donut items={["필수","선택"].map((v,i)=>({label:v,value:requirements.filter(r=>r.priority===v).length,color:CHART_COLORS[i]}))} unit="개" caption="기능 분류"/></div></div>
</>},
{id:"requirements",label:"기능요건 관리",content:<>
<div className="card"><div className="section-title">플랫폼 기능 구성도</div><Table headers={["기능","설계 방향","우선순위","상태"]}>{requirements.map(r=><tr key={r.id}><td>{r.title}</td><td>{r.detail}</td><td><Select label={r.title+" 우선순위"} value={r.priority} values={["필수","선택"]} onChange={v=>patch(r.id,{priority:v})}/></td><td><Select label={r.title+" 상태"} value={r.status} values={["정의 완료","검토 중","대기"]} onChange={v=>patch(r.id,{status:v})}/></td></tr>)}</Table></div>
</>},
{id:"kms",label:"기존 KMS 연계",content:<>
<KMSPanel patches={store.patches} patch={patch} log={log} docs={docs}/>
</>}
]}/></>;}

export function PoCWorkspace(){const {poc,patch,log,store}=useDemo();const max=[25,20,25,20,10];const labels=["저장·권한","파싱","검색","MCP","운영·비용"];const [selected,setSelected]=useState(poc[0].id);const [compare,setCompare]=useState("");const row=poc.find(p=>p.id===selected)||poc[0];const governance=pocState({patches:store.patches,patch,log},row.id);const benchmark=poc.find(p=>p.id===compare&&p.id!==selected);return <><DemoTitle title="PoC Lab" desc="첨부문서 중심 WM형과 본문·인라인 이미지 중심 그룹웨어형 시나리오의 후보 솔루션 평가 항목을 비교합니다."><button className="btn" onClick={()=>downloadCsv("시연_PoC_점수.csv",[["후보",...labels,"합계"],...poc.map(p=>[p.name,...p.scores,p.scores.reduce((a,b)=>a+b,0)])])}>CSV 내보내기</button></DemoTitle>
<div className="demo-note">초기 점수는 동일한 시연용 기준값이며 실제 성능·비용 또는 평가 순위를 의미하지 않습니다. 솔루션별 적용 범위와 연계 구성을 확인해 평가합니다.</div><WorkspaceTabs  tabs={[
{id:"compare",label:"후보 비교",content:<>
<div className="grid two" style={{marginBottom:16}}><div className="card"><div className="section-title">후보별 평가 프로파일</div><div className="demo-toolbar"><select className="demo-select" aria-label="평가 후보" value={selected} onChange={e=>setSelected(e.target.value)}>{poc.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><select className="demo-select" aria-label="비교 후보" value={benchmark?.id||""} onChange={e=>setCompare(e.target.value)}><option value="">비교 후보 선택</option>{poc.filter(p=>p.id!==selected).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><Radar labels={labels} series={[{label:row.name,values:row.scores.map((v,i)=>share(v,max[i])),color:"#245AA5"},...(benchmark?[{label:benchmark.name,values:benchmark.scores.map((v,i)=>share(v,max[i])),color:"#76A9D8"}]:[])]}/><p className="viz-sub">항목별 배점 대비 달성률(%) · 동일 점수인 후보는 겹쳐 표시됩니다.</p></div><div className="card"><div className="section-title">{row.name} · 종합 점수</div><Gauge label="종합 평가" unit="점" value={row.scores.reduce((a,b)=>a+b,0)} detail="100점 만점 · 시연 점수"/><div className="viz-tile-legend">{labels.map((l,i)=><span key={l}>{l} <b>{row.scores[i]} / {max[i]}</b></span>)}</div></div></div>
<div className="card"><div className="section-title">PoC 평가표 · 100점</div><Table headers={["후보",...labels.map((l,i)=>l+" "+max[i]),"합계","상태"]}>{poc.map(p=><tr className={p.id===selected?"demo-selected":""} key={p.id}><td><button className="demo-link" onClick={()=>setSelected(p.id)}>{p.name}</button></td>{p.scores.map((s,i)=><td key={i}>{s}</td>)}<td><b>{p.scores.reduce((a,b)=>a+b,0)}</b></td><td><Badge value={pocState({patches:store.patches,patch,log},p.id).allowed?p.status:"대기"}/></td></tr>)}</Table></div>
</>},
{id:"plan",label:"공통 평가계획",content:<>
<div className="card tab-context-row"><label>평가 후보 <select className="demo-select" value={selected} onChange={e=>setSelected(e.target.value)}>{poc.map(candidate=><option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}</select></label></div>
<POCPanel patches={store.patches} patch={patch} log={log} candidate={row} all={poc}/>
</>},
{id:"score",label:"평가 점수 편집",content:<>
<div className="card tab-context-row"><label>평가 후보 <select className="demo-select" value={selected} onChange={e=>setSelected(e.target.value)}>{poc.map(candidate=><option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}</select></label></div>
<div className="card" style={{marginTop:16}}><div className="section-title">{row.name} · 평가 점수 편집</div>{labels.map((l,i)=><div className="metric" key={l}><label htmlFor={"score"+i}>{l} (최대 {max[i]})</label><input id={"score"+i} className="demo-input demo-num" type="number" disabled={!governance.allowed} min="0" max={max[i]} value={row.scores[i]} onChange={e=>{const scores=[...row.scores];scores[i]=Math.max(0,Math.min(max[i],Number(e.target.value)));patch(row.id,{scores,status:"대기"});}}/></div>)}<button className="btn primary" disabled={!governance.allowed} onClick={()=>{patch(row.id,{status:"완료"});log("PoC Lab",row.name+" 시연 평가 저장");}}>평가 저장</button></div>
</>}
]}/></>;}

export function AgentWorkspace({navigate}:{navigate:(p:string)=>void}){const {docs,manuals,feedback,store,log}=useDemo();const [query,setQuery]=useState("퇴직연금");const [results,setResults]=useState<DocumentRecord[]>([]);const [searched,setSearched]=useState(false);function search(){const q=query.trim().toLowerCase();const words=q.split(/\s+/).filter(Boolean);const matches=q?docs.filter(d=>words.every(w=>[d.title,d.excerpt,d.id].join(" ").toLowerCase().includes(w))).slice(0,8):[];setResults(matches);setSearched(true);log("Graph RAG","원문 검색: "+matches.length+"건 반환 (최대 8건)");}const pages=["Data Assessment","Manual Studio","Quality Gate","Field Collaboration","Ontology Design","Knowledge Graph"];const reports=[`정비·변환 대상 ${docs.filter(d=>d.grade==="B"||d.grade==="C").length}건`,`표준화 후보 ${manuals.length}건 · 작성 ${manuals.filter(m=>m.status==="작성").length}건`,`완료 상태 ${manuals.filter(m=>m.status==="완료").length}건`,`후속 확인 ${feedback.filter(f=>f.status==="후속 확인").length}건`,"온톨로지 설계 화면에서 업무 원문을 선택해 관계 후보 생성","아래 원문 키워드 검색 도구 사용"];return <><DemoTitle title="Agent Center" desc="외부 모델을 호출하지 않는 규칙 기반 에이전트 실행과 근거 문서 조회를 시연합니다."/><WorkspaceTabs  tabs={[
{id:"agents",label:"에이전트 실행",content:<>
<div className="grid quality-grid">{AGENTS.map((a,i)=><div className="card" key={a.id}><div className="demo-agent-head"><b>{activityLabel(a.name)}</b><span className="badge blue">시연</span></div><p className="sub">{a.description}</p><div className="actions"><button className="btn primary" onClick={()=>log(a.name,reports[i])}>실행</button><button className="btn" onClick={()=>navigate(pages[i])}>업무 화면</button></div></div>)}</div>
</>},
{id:"search",label:"지식 검색",content:<>
<div className="card" style={{marginTop:16}}><div className="section-title">지식검색 · 키워드 방식</div><div className="demo-toolbar"><input className="demo-input" value={query} aria-label="지식검색 키워드" onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")search();}}/><button className="btn primary" onClick={search}>근거 검색</button></div>{searched&&(results.length?results.map(d=><div className="relation-card" key={d.id}><b>{d.title}</b><p>{d.excerpt}</p><small>근거: {d.id} · {d.version} · {d.security}</small></div>):<p>일치하는 문서가 없습니다.</p>)}</div>
</>},
{id:"history",label:"실행·변경 이력",content:<>
<div className="card" style={{marginTop:16}}><div className="section-title">실행 및 변경 이력</div>{store.runs.length?<ol className="viz-activity">{store.runs.slice(0,20).map(r=><li key={r.id}><span className="viz-activity-dot"/><div><strong>{activityLabel(r.agent)}</strong><time dateTime={r.time}>{new Date(r.time).toLocaleString("ko-KR")}</time><p>{r.result}</p></div></li>)}</ol>:<p className="sub">실행 버튼을 누르면 결과가 여기에 기록됩니다.</p>}</div>
</>}
]}/></>;}

export function SettingsWorkspace({extra}:{extra?:ReactNode}){const {store,setSettings,reset,saved,save,saving,error,importLocal,isAdmin,docs,manuals,people,interviews,feedback,patch,log}=useDemo();return <><DemoTitle title="Settings" desc="워크스페이스 설정과 시연 데이터 초기화를 관리합니다."/><WorkspaceTabs  tabs={[
{id:"settings",label:"워크스페이스",content:<>
<div className="grid two"><div className="card"><div className="section-title">워크스페이스 설정</div><div className="demo-form"><label>워크스페이스 이름<input className="demo-input" value={store.settings.workspace} onChange={e=>setSettings({workspace:e.target.value})}/></label><label>AI-Ready 목표 점수<input className="demo-input" type="number" min={0} max={100} value={store.settings.target} onChange={e=>setSettings({target:Math.max(0,Math.min(100,Number(e.target.value)))})}/></label><label>보존 기간 정책 예시(일)<input className="demo-input" type="number" min={1} max={3650} value={store.settings.retention} onChange={e=>setSettings({retention:Math.max(1,Math.min(3650,Number(e.target.value)))})}/></label></div><p className="sub">변경 후 상단 서버 저장 버튼을 누르면 다른 PC에서도 확인할 수 있습니다. 보존 기간은 정책 예시이며 자동 삭제 기능은 아닙니다.</p><span className={"badge "+(saved?"green":"amber")}>{saved?"서버 저장 완료":"저장되지 않은 변경"}</span></div><div className="card"><div className="section-title">데모 데이터 관리</div><p>모든 목록 및 결과는 시연용으로 생성되었습니다. 승인된 사용자가 중앙 워크스페이스를 공유합니다. 실제 고객 데이터는 별도 보안 검증 전 입력하지 마세요.</p><div className="metric"><span>문서</span><b>{fmt(docs.length)}건</b></div><div className="metric"><span>매뉴얼</span><b>{manuals.length}건</b></div><div className="metric"><span>참여자 / 인터뷰</span><b>{people.length}명 / {interviews.length}건</b></div><div className="metric"><span>의견</span><b>{feedback.length}건</b></div><div className="actions" style={{marginTop:16}}><button className="btn" onClick={()=>downloadFile("시연_워크스페이스설정.json",JSON.stringify(store,null,2),"application/json")}>변경 내용 내보내기</button>{isAdmin&&<><button className="btn" onClick={importLocal}>기존 브라우저 데이터 불러오기</button><button className="btn demo-danger" onClick={()=>{if(confirm("변경·실행 이력을 초기화할까요? 서버 저장 후 공유 데이터에 반영됩니다."))reset();}}>시연 데이터 초기화</button></>}</div></div></div>
</>},
{id:"policy",label:"보안 정책",content:<>
<PolicyPanel patches={store.patches} patch={patch} log={log}/>
</>},
{id:"inheritance",label:"권한 상속",content:<>
{extra}
</>}
]}/></>;}

export function KnowledgeStructureExample({onLoad}:{onLoad:(taskId:string)=>void}){
 const [age,setAge]=useState("미성년"),[income,setIncome]=useState("확인됨"),[tax,setTax]=useState("");
 const [tested,setTested]=useState(false);
 const resolved=resolveDemoIsa(age,income,tax);
 return <div className="card" style={{marginTop:16}}>
 <div className="section-title">표준 지식 산출물 · ISA 조건 검토 예시</div>
 <p className="section-sub">제도·프로세스·FAQ·용어집 분리, 수치표, 슬롯, 분기표 및 질의 검증. 시연용 처리 상태이며 실제 가입 자격·세법 판단이 아닙니다.</p>
 <div className="grid two">
 <div><h3>제도 / 프로세스 분리</h3><div className="standard-row"><b>제도</b><span>신청 조건, 확인 항목, 검토 목표</span></div><div className="standard-row"><b>프로세스</b><span>요청 등록 → 서류 검토 → 담당자 확인 → 결과 기록</span></div><div className="standard-row"><b>FAQ</b><span>확인되지 않은 슬롯은 추가로 질문</span></div><div className="standard-row"><b>용어집</b><span>근로소득 · 급여소득 · 아르바이트 소득의 표기 변형 관리</span></div><button className="btn" onClick={()=>onLoad(ISA_DEMO_TASK.id)}>ISA 원문을 프롬프트에 불러오기</button></div>
 <div><h3>핵심 수치 표</h3><Table headers={["항목","값","근거","유효기간"]}>{ISA_VALUES.map(v=><tr key={v.item}><td>{v.item}</td><td>{v.value}</td><td>{v.source}</td><td>{v.valid}</td></tr>)}</Table></div></div>
 <h3>표준 슬롯 정의</h3><Table headers={["표준명","키","값 형식","표기 변형"]}>{ISA_SLOTS.map(s=><tr key={s.key}><td>{s.label}</td><td>{s.key}</td><td>{s.format}</td><td>{s.aliases}</td></tr>)}</Table>
 <h3>분기 처리표</h3><Table headers={["연령","근로소득","과세 확인","처리 결과","근거"]}>{ISA_BRANCHES.map(b=><tr key={b.age+b.income+b.tax}><td>{b.age}</td><td>{b.income}</td><td>{b.tax}</td><td>{b.result}</td><td>{b.source}</td></tr>)}</Table>
 <h3>질의 조건 매칭 시연</h3><div className="demo-toolbar"><Select label="연령 범주" value={age} values={["",...ISA_SLOTS[0].options]} onChange={v=>{setAge(v);setTested(false);}}/><Select label="직전 연도 근로소득" value={income} values={["",...ISA_SLOTS[1].options]} onChange={v=>{setIncome(v);setTested(false);}}/><select aria-label="금융소득종합과세 확인" className="demo-select" value={tax} onChange={e=>{setTax(e.target.value);setTested(false);}}><option value="">과세 여부 미확인</option>{ISA_SLOTS[2].options.map(v=><option key={v}>{v}</option>)}</select><button className="btn primary" onClick={()=>setTested(true)}>분기 매칭 실행</button></div>
 {tested&&<div className="decision-box approved" role="status">{resolved.result}{resolved.missing.length?" · "+resolved.missing.join(", "):" · 근거 "+resolved.source}</div>}
 <h3>검증용 질의·정답 세트</h3><Table headers={["질의","기대 결과","규칙 검사"]}>{ISA_QA.map(q=><tr key={q.question}><td>{q.question}</td><td>{q.expected}</td><td><Badge value={resolveDemoIsa(q.age,q.income,q.tax).result===q.expected?"통과":"검토"}/></td></tr>)}</Table>
 <button className="btn" onClick={()=>downloadFile("시연_ISA_표준지식.json",JSON.stringify({notice:"지식 · 실제 법령 아님",slots:ISA_SLOTS,values:ISA_VALUES,branches:ISA_BRANCHES,qa:ISA_QA},null,2),"application/json")}>표준 지식 예시 내보내기</button>
 </div>;
}


export function ExcelWorkspace(){const {docs,manuals,people,interviews,feedback,projects,requirements,poc,store,applyBatch}=useDemo();return <><DemoTitle title="Excel Center" desc="표준 Excel 양식으로 프로젝트 데이터를 검증하고 일괄 업데이트합니다."/><ExcelCenter docs={docs} manuals={manuals} people={people} interviews={interviews} feedback={feedback} projects={projects} requirements={requirements} poc={poc} runs={store.runs} patches={store.patches} applyBatch={applyBatch}/></>;}
