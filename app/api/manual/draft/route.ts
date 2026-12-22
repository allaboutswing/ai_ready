import { NextRequest, NextResponse } from "next/server";

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["manual","evidence","conflicts","reviewItems"],
  properties: {
    manual: {
      type: "object",
      additionalProperties: false,
      required: ["title","purpose","scope","procedure","criticalValues","conditions","exceptions","terms"],
      properties: {
        title:{type:"string"}, purpose:{type:"string"}, scope:{type:"string"},
        procedure:{type:"array",items:{type:"string"}},
        criticalValues:{type:"array",items:{type:"string"}},
        conditions:{type:"array",items:{type:"string"}},
        exceptions:{type:"array",items:{type:"string"}},
        terms:{type:"array",items:{type:"string"}}
      }
    },
    evidence: {
      type:"array",
      items:{type:"object",additionalProperties:false,required:["item","source","quote"],properties:{
        item:{type:"string"},source:{type:"string"},quote:{type:"string"}
      }}
    },
    conflicts: {
      type:"array",
      items:{type:"object",additionalProperties:false,required:["topic","values","sources","reason"],properties:{
        topic:{type:"string"},values:{type:"array",items:{type:"string"}},sources:{type:"array",items:{type:"string"}},reason:{type:"string"}
      }}
    },
    reviewItems: {
      type:"array",
      items:{type:"object",additionalProperties:false,required:["item","reason","priority"],properties:{
        item:{type:"string"},reason:{type:"string"},priority:{type:"string",enum:["HIGH","MEDIUM","LOW"]}
      }}
    }
  }
};

function extractResponseText(data:any){
  if(typeof data?.output_text==="string") return data.output_text;
  const chunks:string[]=[];
  for(const item of data?.output??[]) for(const content of item?.content??[])
    if(content?.type==="output_text"&&typeof content?.text==="string") chunks.push(content.text);
  return chunks.join("");
}

export async function POST(req:NextRequest){
  const apiKey=req.headers.get("x-openai-api-key")?.trim();
  const body=await req.json().catch(()=>({}));
  if(!apiKey) return NextResponse.json({ok:false,error:"OpenAI API Key를 입력해 주세요."},{status:401});

  const role=String(body?.role??"").trim();
  const input=String(body?.input??"").trim();
  const task=String(body?.task??"").trim();
  const output=String(body?.output??"").trim();
  const constraints=String(body?.constraints??"").trim();
  const model=String(body?.model??"gpt-4o-mini").trim();
  if(!input) return NextResponse.json({ok:false,error:"입력 자료를 입력해 주세요."},{status:400});

  const prompt=[
    "[ROLE]",role,
    "[INPUT]",input,
    "[TASK]",task,
    "[OUTPUT FORMAT]",output,
    "[CONSTRAINTS]",constraints,
    "",
    "반드시 다음 원칙을 지켜라:",
    "- 입력 자료에 없는 사실은 생성하지 않는다.",
    "- 금액·비율·기한·승인권자 등 핵심 기준값은 원문 표현을 보존한다.",
    "- 문서 간 값이 다르면 임의로 하나를 선택하지 말고 conflicts에 모두 기록한다.",
    "- 근거가 부족하거나 최신성 확인이 필요한 내용은 reviewItems에 기록한다.",
    "- evidence에는 가능한 한 실제 원문 구절과 출처 식별자를 연결한다.",
    "- 모든 설명은 한국어로 작성한다."
  ].join("\n");

  const res=await fetch("https://api.openai.com/v1/responses",{
    method:"POST",
    headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},
    body:JSON.stringify({
      model,
      input:[
        {role:"system",content:"You are a financial-services operational manual standardization assistant. Follow the user's five-part prompt exactly and return only schema-compliant JSON."},
        {role:"user",content:prompt}
      ],
      text:{format:{type:"json_schema",name:"manual_draft_result",strict:true,schema}}
    })
  });
  const raw=await res.json();
  if(!res.ok) return NextResponse.json({ok:false,error:raw?.error?.message||"AI 초안 생성에 실패했습니다."},{status:res.status});
  const text=extractResponseText(raw);
  try{
    const result=JSON.parse(text);
    return NextResponse.json({ok:true,model,result});
  }catch{
    return NextResponse.json({ok:false,error:"구조화 결과를 해석하지 못했습니다."},{status:502});
  }
}
