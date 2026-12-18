import { NextRequest, NextResponse } from "next/server";

type Entity = {
  id: string;
  type: "Business" | "SubBusiness" | "Process" | "Task" | "Document" | "Rule" | "Condition" | "Exception" | "Organization" | "Role" | "Product" | "Customer" | "Approval" | "CriticalValue";
  name: string;
};

type Relation = {
  subject: string;
  predicate: "belongsTo" | "hasSubBusiness" | "hasProcess" | "hasTask" | "handledBy" | "approvedBy" | "hasCondition" | "hasException" | "requiresDocument" | "producesOutput" | "groundedIn";
  object: string;
};

type Attribute = {
  subject: string;
  predicate: "hasDeadline" | "hasAmount" | "hasRate" | "hasValue";
  value: string;
};

type OntologyPayload = {
  entities: Entity[];
  relations: Relation[];
  attributes: Attribute[];
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["entities", "relations", "attributes"],
  properties: {
    entities: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "type", "name"],
        properties: {
          id: { type: "string" },
          type: {
            type: "string",
            enum: ["Business","SubBusiness","Process","Task","Document","Rule","Condition","Exception","Organization","Role","Product","Customer","Approval","CriticalValue"]
          },
          name: { type: "string" }
        }
      }
    },
    relations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["subject", "predicate", "object"],
        properties: {
          subject: { type: "string" },
          predicate: {
            type: "string",
            enum: ["belongsTo","hasSubBusiness","hasProcess","hasTask","handledBy","approvedBy","hasCondition","hasException","requiresDocument","producesOutput","groundedIn"]
          },
          object: { type: "string" }
        }
      }
    },
    attributes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["subject", "predicate", "value"],
        properties: {
          subject: { type: "string" },
          predicate: { type: "string", enum: ["hasDeadline","hasAmount","hasRate","hasValue"] },
          value: { type: "string" }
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
    payload.entities.push({ id: sourceId, type: "Document", name: source || "Source Document" });
  }

  const taskIds = payload.entities.filter((e) => e.type === "Task").map((e) => e.id);
  for (const taskId of taskIds) {
    if (!payload.relations.some((r) => r.subject === taskId && r.predicate === "groundedIn")) {
      payload.relations.push({ subject: taskId, predicate: "groundedIn", object: sourceId });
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
      pass: !/영업일|기한|이내/.test(sourceText) || taskIds.every((id) => payload.attributes.some((a) => a.subject === id && a.predicate === "hasDeadline"))
    }
  ];

  return { conforms: checks.every((c) => c.pass), checks };
}

function toTurtle(payload: OntologyPayload) {
  const lines = ["@prefix : <https://cj.ai-ready/ontology#> .", ""];
  for (const e of payload.entities) {
    lines.push(`:${normalizeId(e.id)} a :${e.type} ; :label "${e.name.replace(/"/g, '\\"')}" .`);
  }
  for (const r of payload.relations) {
    lines.push(`:${normalizeId(r.subject)} :${r.predicate} :${normalizeId(r.object)} .`);
  }
  for (const a of payload.attributes) {
    lines.push(`:${normalizeId(a.subject)} :${a.predicate} "${a.value.replace(/"/g, '\\"')}" .`);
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

  if (!text) {
    return NextResponse.json({ ok: false, error: "분석할 문장을 입력해 주세요." }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json({ ok: false, error: "OpenAI API Key를 입력해 주세요." }, { status: 401 });
  }

  const prompt = [
    "You are an enterprise knowledge ontology extraction engine.",
    "Extract only knowledge explicitly supported by the Korean source text.",
    "Do not invent missing facts.",
    "Create stable snake_case IDs.",
    "Prefer these ontology levels: Business > SubBusiness > Process > Task.",
    "Use approvedBy for approval roles, handledBy for organizations, belongsTo for hierarchy, and groundedIn for document evidence.",
    "Normalize deadlines such as '3영업일 이내' to '3영업일'.",
    "",
    "Source document: " + source,
    "Source text:",
    text
  ].join("\n");

  const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "system",
          content: "Return ontology candidates that conform exactly to the provided JSON Schema."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "ontology_candidates",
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
  if (!outputText) {
    return NextResponse.json({ ok: false, error: "OpenAI 응답에서 구조화 결과를 찾지 못했습니다." }, { status: 502 });
  }

  let payload: OntologyPayload;
  try {
    payload = JSON.parse(outputText);
  } catch {
    return NextResponse.json({ ok: false, error: "OpenAI 구조화 결과를 JSON으로 해석하지 못했습니다." }, { status: 502 });
  }

  addSource(payload, source);
  const validation = validate(payload, text);

  return NextResponse.json({
    ok: true,
    mode: "OPENAI_STRUCTURED_OUTPUT",
    model,
    entities: payload.entities,
    relations: payload.relations,
    attributes: payload.attributes,
    validation,
    turtle: toTurtle(payload)
  });
}
