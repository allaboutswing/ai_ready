import { NextRequest, NextResponse } from "next/server";

type Knowledge = {
  business: string;
  subBusiness: string;
  trigger: string;
  deadline: string | null;
  approver: string | null;
  criticalValues: string[];
  sourceEvidence: string[];
  confidence: number;
};

function firstMatch(text: string, pattern: RegExp) {
  const m = text.match(pattern);
  return m?.[1]?.trim() ?? null;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const text = String(body?.text ?? "").trim();

  if (!text) {
    return NextResponse.json(
      { ok: false, error: "분석할 원문이 필요합니다." },
      { status: 400 }
    );
  }

  // MVP deterministic extractor.
  // LLM Adapter will replace/augment this in the next implementation step.
  const deadline =
    firstMatch(text, /(\d+\s*영업일\s*이내)/) ||
    firstMatch(text, /(\d+\s*일\s*이내)/);

  const approver =
    firstMatch(text, /(팀장|본부장|부서장|임원)\s*(?:승인|결재)/) ||
    firstMatch(text, /(?:승인권자|결재권자)\s*[:：]?\s*(팀장|본부장|부서장|임원)/);

  const criticalValues = [
    ...Array.from(text.matchAll(/\d+\s*영업일/g), (m) => m[0]),
    ...Array.from(text.matchAll(/[0-9,.]+\s*(?:원|만원|억원|%)/g), (m) => m[0]),
  ].filter((v, i, a) => a.indexOf(v) === i);

  const result: Knowledge = {
    business: String(body?.business ?? "미분류"),
    subBusiness: String(body?.subBusiness ?? "자동 분류 예정"),
    trigger: String(body?.trigger ?? "업무 요청/조건 발생"),
    deadline,
    approver,
    criticalValues,
    sourceEvidence: [text.slice(0, 240)],
    confidence: deadline || approver ? 0.92 : 0.78,
  };

  return NextResponse.json({
    ok: true,
    agent: "Knowledge Standardization Agent",
    mode: "MVP_RULE_BASED",
    result,
    next: ["Quality Validation", "Human Review"],
  });
}
