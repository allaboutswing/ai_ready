export class StudioRequestError extends Error {constructor(public status:number,message:string){super(message);}}
export async function studio<T=any>(action:string,data:Record<string,unknown>={}):Promise<T>{
 const r=await fetch("/api/studio",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...data}),cache:"no-store"});
 const result=await r.json();if(!r.ok)throw new StudioRequestError(r.status,result.error||"서버 요청 실패");return result;
}
