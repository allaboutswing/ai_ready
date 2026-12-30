import {NextRequest,NextResponse} from "next/server";
import {createHash, randomBytes, pbkdf2, timingSafeEqual} from "node:crypto";
import {promisify} from "node:util";
import {parsePDF,llmConfigured,semanticDiagnosis} from "../../demo-diagnosis-server";
import {maskSensitive} from "../../demo-diagnosis-data";
import {validPassword,validId} from "../../demo-auth-data";
const derive=promisify(pbkdf2);
const COOKIE="studio_session";
const hash=(v:string)=>createHash("sha256").update(v).digest("hex");
const messages:Record<string,string>={invalid_login:"ID 또는 비밀번호가 올바르지 않습니다.",unauthorized:"로그인이 필요합니다.",rate_limit:"시도 횟수를 초과했습니다. 10분 후 다시 시도하세요.",forbidden:"접근 권한이 없습니다.",password_change_required:"비밀번호 변경이 필요합니다.",duplicate:"이미 등록된 ID입니다.",conflict:"다른 사용자가 변경했습니다. 현재 변경을 내보낸 뒤 새로고침하세요.",invalid_data:"올바르지 않은 데이터입니다."};
class StudioError extends Error{constructor(public status:number,message:string){super(message);}}
async function rpc(action:string,session:string,p:Record<string,unknown>={}){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY,secret=process.env.STUDIO_DB_SECRET;
 if(!url||!key||!secret)throw new StudioError(503,"중앙 서버 설정을 확인하세요.");
 const r=await fetch(url.replace(/\/$/,"")+"/rest/v1/rpc/studio_central",{method:"POST",headers:{apikey:key,"content-type":"application/json",...(key.startsWith("eyJ")?{Authorization:"Bearer "+key}:{})},body:JSON.stringify({p_secret:secret,p_action:action,p_session:session,p}),cache:"no-store"});
 if(!r.ok)throw new StudioError(503,"중앙 데이터베이스 연결에 실패했습니다.");
 const data=await r.json();if(data?.status)throw new StudioError(data.status,messages[data.error]||"작업을 처리할 수 없습니다.");return data;
}
async function verify(pw:string,salt:string,expected:string){if(pw.length>128)return false;const value=await derive(pw,Buffer.from(salt,"hex"),600000,32,"sha256");const h=Buffer.from(expected,"hex");return h.length===value.length&&timingSafeEqual(h,value);}
async function password(pw:string){if(!validPassword(pw))throw new StudioError(400,"8자 이상 대·소문자, 숫자, 특수문자를 조합하세요.");const salt=randomBytes(16);return {salt:salt.toString("hex"),hash:(await derive(pw,salt,600000,32,"sha256")).toString("hex")};}
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:NextRequest){
 try{
  if(req.headers.get("origin")!==req.nextUrl.origin)throw new StudioError(403,"요청 출처가 올바르지 않습니다.");
  const length=Number(req.headers.get("content-length")||0);if(length>5_000_000)throw new StudioError(413,"저장 데이터가 너무 큽니다.");
  const raw=await req.text();if(raw.length>5_000_000)throw new StudioError(413,"저장 데이터가 너무 큽니다.");
  const body=JSON.parse(raw), action=body.action, token=req.cookies.get(COOKIE)?.value||"",session=token?hash(token):"";
  const id=String(body.id||"").trim().toLowerCase(),pw=String(body.password||"");
  if(action==="login"){
   if(!validId(id)||pw.length>128)throw new StudioError(401,messages.invalid_login);
   let a;try{a=await rpc("login_lookup","",{id});}catch(e){if(e instanceof StudioError&&e.status===401){await derive(pw,Buffer.alloc(16),600000,32,"sha256");}throw e;}
   if(!await verify(pw,a.salt,a.hash))throw new StudioError(401,messages.invalid_login);
   const newToken=randomBytes(32).toString("hex");const user=await rpc("login_issue","",{id,hash:a.hash,tokenHash:hash(newToken)});
   const response=json(user);response.cookies.set(COOKIE,newToken,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:28800});return response;
  }
  if(action==="logout"){if(session)try{await rpc("logout",session);}catch(e){if(!(e instanceof StudioError&&e.status===401))throw e;}const response=json({ok:true});response.cookies.delete(COOKIE);return response;}
  if(!session)throw new StudioError(401,messages.unauthorized);
  if(action==="session"||action==="accounts"||action==="workspace_get")return json(await rpc(action,session));
  if(action==="password_change"){const a=await rpc("password_lookup",session);const old=String(body.old||"");if(old===pw||!await verify(old,a.salt,a.hash))throw new StudioError(400,"현재 비밀번호를 확인하고 다른 새 비밀번호를 사용하세요.");return json(await rpc(action,session,{oldHash:a.hash,...await password(pw)}));}
  if(action==="account_create"||action==="account_reset"||action==="account_delete"){
   const a=await rpc("session",session);if(a.role!=="관리자"||a.mustChange)throw new StudioError(403,messages.forbidden);
   if(!validId(id))throw new StudioError(400,"ID 규칙을 확인하세요.");
   if(action==="account_delete")return json(await rpc(action,session,{id}));
   const name=String(body.name||"").trim(),role=body.role;
   if(action==="account_create"&&(!name||name.length>100||!["관리자","사용자"].includes(role)))throw new StudioError(400,"이름 및 사용자 역할을 확인하세요.");
   return json(await rpc(action,session,{id,name,role,...await password(pw)}));
  }
  if(action==="diagnosis_config"||action==="diagnosis_pdf"||action==="diagnosis_ai"){
   const a=await rpc("session",session);if(a.mustChange)throw new StudioError(403,messages.forbidden);
   if(action==="diagnosis_config")return json({llm:llmConfigured()});
   if(action==="diagnosis_pdf"){
    if(body.authorized!==true||typeof body.base64!=="string"||body.base64.length>2800000)throw new StudioError(400,"승인된 2MB 이하 PDF만 전송하세요.");
    try{return json(await parsePDF(Buffer.from(body.base64,"base64")));}catch{throw new StudioError(422,"PDF 텍스트 추출 실패 · 암호, 파일 형식 또는 구조를 확인하세요.");}
   }
   if(!llmConfigured()||body.authorized!==true||body.security!=="공개"||typeof body.text!=="string"||!body.text.trim()||body.text.length>12000)throw new StudioError(400,"승인 모델 설정, 공개 자료, 전송 동의 및 분석 범위를 확인하세요.");
   const masked=maskSensitive(body.text);if(masked.count)throw new StudioError(400,"민감정보 후보를 먼저 제거하고 재검토하세요.");
   try{return json(await semanticDiagnosis(body.text));}catch{throw new StudioError(502,"AI 진단 요청을 완료하지 못했습니다.");}
  }
  if(action==="workspace_save"){
   if(!Number.isInteger(body.version)||!body.data||typeof body.data!=="object"||Array.isArray(body.data)||!body.data.patches||!Array.isArray(body.data.added)||!Array.isArray(body.data.runs)||!body.data.settings)throw new StudioError(400,messages.invalid_data);
   return json(await rpc(action,session,{version:body.version,data:body.data}));
  }
  throw new StudioError(400,"지원하지 않는 요청입니다.");
 }catch(e){return json({error:e instanceof StudioError?e.message:"요청 처리에 실패했습니다."},e instanceof StudioError?e.status:500);}
}
