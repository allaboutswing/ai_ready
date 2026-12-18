import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const ontology = body?.ontology;
  const sourceText = String(body?.sourceText ?? "");

  if (!ontology) {
    return NextResponse.json({ ok:false, error:"검증할 Ontology 결과가 없습니다." }, { status:400 });
  }

  const entities = Array.isArray(ontology.entities) ? ontology.entities : [];
  const relations = Array.isArray(ontology.relations) ? ontology.relations : [];
  const attributes = Array.isArray(ontology.attributes) ? ontology.attributes : [];
  const taskIds = entities.filter((e:any)=>e.type==="Task").map((e:any)=>e.id);

  const checks = [
    {
      id:"TASK_SOURCE",
      label:"업무(Task)는 근거문서를 가져야 함",
      severity:"critical",
      pass: taskIds.length>0 && taskIds.every((id:string)=>relations.some((r:any)=>r.subject===id && r.predicate==="groundedIn"))
    },
    {
      id:"TASK_HIERARCHY",
      label:"업무(Task)는 업무영역/세부업무 계층에 연결되어야 함",
      severity:"major",
      pass: taskIds.length>0 && taskIds.every((id:string)=>relations.some((r:any)=>r.subject===id && r.predicate==="belongsTo"))
    },
    {
      id:"APPROVAL_ROLE",
      label:"승인/결재 업무는 승인권자를 가져야 함",
      severity:"critical",
      pass: !/승인|결재/.test(sourceText) || taskIds.every((id:string)=>relations.some((r:any)=>r.subject===id && r.predicate==="approvedBy"))
    },
    {
      id:"DEADLINE_NORMALIZED",
      label:"처리기한은 정규화 값과 단위를 가져야 함",
      severity:"critical",
      pass: !/영업일|기한|이내/.test(sourceText) || taskIds.every((id:string)=>attributes.some((a:any)=>a.subject===id && a.predicate==="hasDeadline" && a.normalizedValue && a.unit))
    },
    {
      id:"RELATION_EVIDENCE",
      label:"모든 관계는 원문 근거를 가져야 함",
      severity:"major",
      pass: relations.every((r:any)=>Boolean(r.evidence))
    },
    {
      id:"ENTITY_CONFIDENCE",
      label:"모든 Entity는 신뢰도를 가져야 함",
      severity:"minor",
      pass: entities.every((e:any)=>typeof e.confidence==="number" && e.confidence>=0 && e.confidence<=1)
    }
  ];

  const criticalFailures = checks.filter(c=>!c.pass && c.severity==="critical").length;
  const failed = checks.filter(c=>!c.pass).length;
  const score = Math.round((checks.filter(c=>c.pass).length / checks.length) * 100);

  return NextResponse.json({
    ok:true,
    engine:"SHACL_COMPATIBLE_MVP",
    conforms: failed===0,
    gate: criticalFailures===0 ? (failed===0 ? "PASS" : "REVIEW") : "FAIL",
    score,
    criticalFailures,
    checks
  });
}
