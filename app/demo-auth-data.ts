export type Account={id:string;name:string;role:"관리자"|"사용자";salt:string;hash:string;mustChange:boolean};
export const ACCOUNT_STORAGE="cj-ai-ready:local-accounts:v1";
export const SESSION_STORAGE="cj-ai-ready:local-login:v1";
const bytesToHex=(bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
const hexToBytes=(hex:string)=>Uint8Array.from(hex.match(/.{2}/g)??[],v=>parseInt(v,16));
export const validPassword=(pw:string)=>pw.length>=8&&pw.length<=128&&/[A-Z]/.test(pw)&&/[a-z]/.test(pw)&&/[0-9]/.test(pw)&&/[^A-Za-z0-9\s]/.test(pw);
export const validId=(id:string)=>/^[a-zA-Z0-9_.-]{3,32}$/.test(id);
export async function deriveHash(pw:string,salt:string){
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]);
 const result=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:hexToBytes(salt),iterations:600000},key,256);
 return bytesToHex(new Uint8Array(result));
}
export async function createAccount(id:string,name:string,role:Account["role"],pw:string,mustChange=false):Promise<Account>{
 if(!validId(id)||!name.trim()||(!validPassword(pw)&&!(mustChange&&id.toLowerCase()==="admin"&&role==="관리자"&&pw==="0000000")))throw Error("ID 또는 비밀번호 정책을 확인하세요.");
 const salt=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
 return {id:id.toLowerCase(),name:name.trim(),role,salt,hash:await deriveHash(pw,salt),mustChange};
}
export async function verifyPassword(a:Account,pw:string){return pw.length<=128&&await deriveHash(pw,a.salt)===a.hash;}
