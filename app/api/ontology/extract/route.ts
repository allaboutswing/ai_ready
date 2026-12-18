import { NextRequest, NextResponse } from "next/server";

type Entity = {
  id: string;
  type: "Business" | "SubBusiness" | "Process" | "Task" | "Document" | "Rule" | "Condition" | "Exception" | "Organization" | "Role" | "Product" | "Customer" | "Approval" | "CriticalValue" | "Input" | "Output";
  name: string;
  description: string;
  evidence: string;
  confidence: number;
};

type Relation = {
  subject: string;
  predicate: "belongsTo" | "hasSubBusiness" | "hasProcess" | "hasTask" | "handledBy" | "approvedBy" | "hasCondition" | "hasException" | "requiresDocument" | "requiresInput" | "producesOutput" | "groundedIn" | "appliesTo";
  object: string;
  rationale: string;
  evidence: string;
  confidence: number;
};

type Attribute = {
  subject: string;
  predicate: "hasDeadline" | "hasAmount" | "hasRate" | "hasValue" | "hasTrigger" | "hasSequence";
  value: string;
  normalizedValue: string;
  unit: string;
  evidence: string;
  confidence: number;
};

type WorkSummary = {
  business: string;
  subBusiness: string;
  process: string;
  task: string;
  purpose: string;
  trigger: string;
  procedure: string[];
  conditions: string[];
  exceptions: string[];
  responsibleOrg: string;
  approver: string;
  inputs: string[];
  outputs: string[];
  criticalValues: string[];
};

type OntologyPayload = {
  workSummary: WorkSummary;
  entities: Entity[];
  relations: Relation[];
  attributes: Attribute[];
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["workSummary", "entities", "relations", "attributes"],
  properties: {
    workSummary: {
      type: "object",
      additionalProperties: false,
      required: ["business","subBusiness","process","task","purpose","trigger","procedure","conditions","exceptions","responsibleOrg","approver","inputs","outputs","criticalValues"],
      properties: {
        business: { type: "string" },
        subBusiness: { type: "string" },
        process: { type: "string" },
        task: { type: "string" },
        purpose: { type: "string" },
        trigger: { type: "string" },
        procedure: { type: "array", items: { type: "string" } },
        conditions: { type: "array", items: { type: "string" } },
        exceptions: { type: "array", items: { type: "string" } },
        responsibleOrg: { type: "string" },
        approver: { type: "string" },
        inputs: { type: "array", items: { type: "string" } },
        outputs: { type: "array", items: { type: "string" } },
        criticalValues: { type: "array", items: { type: "string" } }
      }
    },
    entities: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "type", "name", "description", "evidence", "confidence"],
        properties: {
          id: { type: "string" },
          type: {
            type: "string",
            enum: ["Business","SubBusiness","Process","Task","Document","Rule","Condition","Exception","Organization","Role","Product","Customer","Approval","CriticalValue","Input","Output"]
          },
          name: { type: "string" },
          description: { type: "string" },
          evidence: { type: "string" },
          confidence: { type: "number", minimum: 0, maximum: 1 }
        }
      }
    },
    relations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["subject", "predicate", "object", "rationale", "evidence", "confidence"],
        properties: {
          subject: { type: "string" },
          predicate: {
            type: "string",
            enum: ["belongsTo","hasSubBusiness","hasProcess","hasTask","handledBy","approvedBy","hasCondition","hasException","requiresDocument","requiresInput","producesOutput","groundedIn","appliesTo"]
          },
          object: { type: "string" },
          rationale: { type: "string" },
          evidence: { type: "string" },
          confidence: { type: "number", minimum: 0, maximum: 1 }
        }
      }
    },
    attributes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["subject", "predicate", "value", "normalizedValue", "unit", "evidence", "confidence"],
        properties: {
          subject: { type: "string" },
          predicate: { type: "string", enum: ["hasDeadline","hasAmount","hasRate","hasValue","hasTrigger","hasSequence"] },
          value: { type: "string" },
          normalizedValue: { type: "string" },
          unit: { type: "string" },
          evidence: { type: "string" },
          confidence: { type: "number", minimum: 0, maximum: 1 }
        }
      }
    }
  }
};

function normalizeId(v: string) {
  return v.trim().replace(/\s+/g, "_").replace(/[^0-9A-Za-z가-힣_-]/g, "").toLowerCase();
}

function addSource(payload: OntologyPayload, source: string) {
  const sourceId = "doc_" + normalizeId(source || "source_document");
  if (!payload.entities.some((e) => e.id === sourceId)) {
    payload.entities.push({
      id: sourceId,
      type: "Document",
      name: source || "Source Document",
      description: "Ontology extraction source document",
      evidence: source || "Source Document",
      confidence: 1
    });
  }

  const taskIds = payload.entities.filter((e) => e.type === "Task").map((e) => e.id);
  for (const taskId of taskIds) {
    if (!payload.relations.some((r) => r.subject === taskId && r.predicate === "groundedIn")) {
      payload.relations.push({
        subject: taskId,
        predicate: "groundedIn",
        object: sourceId,
        rationale: "Task knowledge is grounded in the supplied source document.",
        evidence: source,
        confidence: 1
      });
    }
  }
}

function validate(payload: OntologyPayload, sourceText: string) {
  const taskIds = payload.entities.filter((e) => e.type === "Task").map((e) => e.id);
  const checks = [
    {
      rule: "Task must have source evidence",
      pass: taskIds.every((id) => payload.relations.some((r) => r.subject === id && r.predicate === "groundedIn"))
    },
    {
      rule: "Task should belong to Business/SubBusiness",
      pass: taskIds.every((id) => payload.relations.some((r) => r.subject === id && r.predicate === "belongsTo"))
    },
    {
      rule: "Approval-required task should have approver",
      pass: !/승인|결재/.test(sourceText) || taskIds.every((id) => payload.relations.some((r) => r.subject === id && r.predicate === "approvedBy"))
    },
    {
      rule: "Deadline should be normalized",
      pass: !/영업일|기한|이내/.test(sourceText) || taskIds.every((id) => payload.attributes.some((a) => a.subject === id && a.predicate === "hasDeadline" && a.normalizedValue))
    },
    {
      rule: "Every extracted relation should include evidence",
      pass: payload.relations.every((r) => Boolean(r.evidence))
    },
    {
      rule: "Every entity should include confidence",
      pass: payload.entities.every((e) => typeof e.confidence === "number")
    }
  ];
  return { conforms: checks.every((c) => c.pass), checks };
}

function toTurtle(payload: OntologyPayload) {
  const lines = ["@prefix : <https://cj.ai-ready/ontology#> .", ""];
  for (const e of payload.entities) {
    lines.push(`:${normalizeId(e.id)} a :${e.type} ; :label "${e.name.replace(/"/g, '\\"')}" ; :confidence "${e.confidence}" .`);
  }
  for (const r of payload.relations) {
    lines.push(`:${normalizeId(r.subject)} :${r.predicate} :${normalizeId(r.object)} .`);
  }
  for (const a of payload.attributes) {
    lines.push(`:${normalizeId(a.subject)} :${a.predicate} "${a.normalizedValue.replace(/"/g, '\\"')}" .`);
  }
  return lines.join("\n");
}

function extractResponseText(data: any) {
  if (typeof data?.output_text === "string") return data.output_text;
  const chunks: string[] = [];
  for (const item of data?.output ?? []) {
    for (const content of item?.content ?? []) {
      if (content?.type === "output_text" && typeof content?.text === "string") chunks.push(content.text);
    }
  }
  return chunks.join("");
}

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-openai-api-key")?.trim();
  const body = await req.json().catch(() => ({}));
  const text = String(body?.text ?? "").trim();
  const source = String(body?.source ?? "Source Document");
  const model = String(body?.model ?? "gpt-4o-mini").trim();

  if (!text) return NextResponse.json({ ok: false, error: "분석할 문장을 입력해 주세요." }, { status: 400 });
  if (!apiKey) return NextResponse.json({ ok: false, error: "OpenAI API Key를 입력해 주세요." }, { status: 401 });

  const prompt = [
    "You are a senior financial-services ontology architect. All human-readable output values, descriptions, rationales, summaries, procedures, conditions, exceptions, evidence explanations, and labels MUST be written in Korean unless the source itself contains an unavoidable technical term.",
    "Analyze the Korean source text as enterprise operational knowledge, not as simple named-entity extraction.",
    "Extract only facts supported by the source. Never invent missing organization names, products, approvals, conditions, or values.",
    "",
    "Your output MUST be detailed enough to support an enterprise knowledge graph.",
    "1. Decompose work into Business > SubBusiness > Process > Task whenever the text supports it.",
    "2. Identify purpose, trigger, ordered procedure, conditions, exceptions, inputs, outputs, responsible organization, approver, and critical values.",
    "3. Create entities for meaningful operational concepts, not generic nouns.",
    "4. For every entity include a concise Korean description, exact supporting evidence phrase, and confidence 0-1.",
    "5. For every relation include a Korean rationale, exact evidence, and confidence.",
    "6. Normalize deadlines, amounts, rates and thresholds. Example: '3영업일 이내' => normalizedValue='3', unit='business_day'.",
    "7. Model approval roles, exceptions, conditions, documents, inputs, outputs, and critical values as explicit nodes when supported.",
    "8. If a field is unsupported, return an empty string or empty array rather than guessing.",
    "9. Stable IDs must be lowercase snake_case English where practical.",
    "10. Prefer multiple precise relations over one vague relation.",
    "",
    "Source document: " + source,
    "Source text:",
    text
  ].join("\n");

  const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      input: [
        { role: "system", content: "Return a detailed enterprise ontology extraction that conforms exactly to the JSON Schema. Use Korean for all human-readable fields. Be conservative about unsupported facts but explicit and granular about supported operational knowledge." },
        { role: "user", content: prompt }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "detailed_ontology_candidates",
          strict: true,
          schema
        }
      }
    })
  });

  const raw = await openaiResponse.json();
  if (!openaiResponse.ok) {
    const message = raw?.error?.message || "OpenAI API 호출에 실패했습니다.";
    return NextResponse.json({ ok: false, error: message }, { status: openaiResponse.status });
  }

  const outputText = extractResponseText(raw);
  if (!outputText) return NextResponse.json({ ok: false, error: "OpenAI 응답에서 구조화 결과를 찾지 못했습니다." }, { status: 502 });

  let payload: OntologyPayload;
  try { payload = JSON.parse(outputText); }
  catch { return NextResponse.json({ ok: false, error: "OpenAI 구조화 결과를 JSON으로 해석하지 못했습니다." }, { status: 502 }); }

  addSource(payload, source);
  const validation = validate(payload, text);

  return NextResponse.json({
    ok: true,
    mode: "OPENAI_DETAILED_ONTOLOGY",
    model,
    workSummary: payload.workSummary,
    entities: payload.entities,
    relations: payload.relations,
    attributes: payload.attributes,
    validation,
    turtle: toTurtle(payload)
  });
}
