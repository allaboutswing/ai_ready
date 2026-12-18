import { NextRequest, NextResponse } from "next/server";

type Entity = { id: string; type: string; name: string };
type Relation = { subject: string; predicate: string; object: string };
type Attribute = { subject: string; predicate: string; value: string };

function slug(s: string) {
  return s.replace(/\s+/g, "_").replace(/[^0-9A-Za-z가-힣_]/g, "").toLowerCase();
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const text = String(body?.text ?? "").trim();

  if (!text) {
    return NextResponse.json({ ok: false, error: "분석할 문장을 입력해 주세요." }, { status: 400 });
  }

  const entities: Entity[] = [];
  const relations: Relation[] = [];
  const attributes: Attribute[] = [];

  const hasPension = /퇴직연금|연금/.test(text);
  const hasTransfer = /계좌\s*이전|이전\s*신청/.test(text);
  const deadline = text.match(/(\d+)\s*영업일\s*이내/);
  const approver = text.match(/(팀장|본부장|부서장|임원)\s*(?:승인|결재)/);
  const source = String(body?.source ?? "연금업무지침_v3.2.pdf");

  if (hasPension) entities.push({ id: "business_retirement_pension", type: "Business", name: "퇴직연금" });
  if (hasTransfer) entities.push({ id: "task_account_transfer", type: "Task", name: "계좌이전" });

  if (approver) {
    const name = approver[1];
    entities.push({ id: "role_" + slug(name), type: "Role", name });
  }

  entities.push({ id: "doc_source", type: "Document", name: source });

  if (hasPension && hasTransfer) {
    relations.push({ subject: "task_account_transfer", predicate: "belongsTo", object: "business_retirement_pension" });
  }

  if (approver && hasTransfer) {
    relations.push({ subject: "task_account_transfer", predicate: "approvedBy", object: "role_" + slug(approver[1]) });
  }

  if (hasTransfer) {
    relations.push({ subject: "task_account_transfer", predicate: "groundedIn", object: "doc_source" });
  }

  if (deadline && hasTransfer) {
    attributes.push({ subject: "task_account_transfer", predicate: "hasDeadline", value: deadline[1] + "영업일" });
  }

  const validation = {
    conforms: Boolean(hasTransfer && relations.some(r => r.predicate === "groundedIn")),
    checks: [
      { rule: "Task must have source evidence", pass: relations.some(r => r.predicate === "groundedIn") },
      { rule: "Task should belong to Business", pass: relations.some(r => r.predicate === "belongsTo") },
      { rule: "Approval-required task should have approver", pass: !/승인|결재/.test(text) || relations.some(r => r.predicate === "approvedBy") },
      { rule: "Deadline should be normalized", pass: !deadline || attributes.some(a => a.predicate === "hasDeadline") }
    ]
  };

  return NextResponse.json({
    ok: true,
    mode: "MVP_RULE_BASED",
    entities,
    relations,
    attributes,
    validation,
    turtle: [
      "@prefix : <https://cj.ai-ready/ontology#> .",
      "",
      hasTransfer ? ':AccountTransfer a :Task .' : "",
      hasPension && hasTransfer ? ':AccountTransfer :belongsTo :RetirementPension .' : "",
      deadline ? ':AccountTransfer :hasDeadline "' + deadline[1] + '영업일" .' : "",
      approver ? ':AccountTransfer :approvedBy :' + approver[1] + ' .' : "",
      hasTransfer ? ':AccountTransfer :groundedIn :SourceDocument .' : ""
    ].filter(Boolean).join("\n")
  });
}
