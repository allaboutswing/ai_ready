import { NextRequest, NextResponse } from "next/server";

const PROJECT_NAME = "miraeasset-ai-ready";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { url, key, configured: Boolean(url && key) };
}

function headers(key: string) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json"
  };
}

function mapRow(row: any) {
  return {
    id: row.id,
    createdAt: row.created_at,
    text: row.source_text,
    model: row.model,
    result: row.result_json
  };
}

export async function GET() {
  const { url, key, configured } = config();
  if (!configured || !url || !key) {
    return NextResponse.json({ ok: true, configured: false, history: [] });
  }

  const endpoint =
    `${url}/rest/v1/ontology_history?project_name=eq.${encodeURIComponent(PROJECT_NAME)}&select=id,created_at,source_text,model,result_json&order=created_at.desc&limit=20`;

  const res = await fetch(endpoint, {
    headers: headers(key),
    cache: "no-store"
  });

  const data = await res.json().catch(() => []);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, configured: true, error: data?.message || "Supabase 조회에 실패했습니다." },
      { status: res.status }
    );
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    history: Array.isArray(data) ? data.map(mapRow) : []
  });
}

export async function POST(req: NextRequest) {
  const { url, key, configured } = config();
  if (!configured || !url || !key) {
    return NextResponse.json(
      { ok: false, configured: false, error: "Supabase 환경변수가 설정되지 않았습니다." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const text = String(body?.text ?? "").trim();
  const model = String(body?.model ?? "").trim();
  const result = body?.result;

  if (!text || !result) {
    return NextResponse.json(
      { ok: false, configured: true, error: "저장할 Ontology 결과가 없습니다." },
      { status: 400 }
    );
  }

  const row = {
    project_name: PROJECT_NAME,
    source_text: text,
    model,
    task_name:
      result?.workSummary?.task ||
      result?.workSummary?.process ||
      result?.workSummary?.subBusiness ||
      "Ontology 분석",
    entity_count: Array.isArray(result?.entities) ? result.entities.length : 0,
    relation_count: Array.isArray(result?.relations) ? result.relations.length : 0,
    work_summary: result?.workSummary ?? {},
    entities: result?.entities ?? [],
    relations: result?.relations ?? [],
    attributes: result?.attributes ?? [],
    validation: result?.validation ?? {},
    turtle_text: result?.turtle ?? "",
    result_json: result
  };

  const res = await fetch(`${url}/rest/v1/ontology_history`, {
    method: "POST",
    headers: {
      ...headers(key),
      Prefer: "return=representation"
    },
    body: JSON.stringify(row)
  });

  const data = await res.json().catch(() => []);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, configured: true, error: data?.message || "Supabase 저장에 실패했습니다." },
      { status: res.status }
    );
  }

  const saved = Array.isArray(data) ? data[0] : data;
  return NextResponse.json({ ok: true, configured: true, item: mapRow(saved) });
}

export async function DELETE(req: NextRequest) {
  const { url, key, configured } = config();
  if (!configured || !url || !key) {
    return NextResponse.json(
      { ok: false, configured: false, error: "Supabase 환경변수가 설정되지 않았습니다." },
      { status: 503 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { ok: false, configured: true, error: "삭제할 이력 ID가 없습니다." },
      { status: 400 }
    );
  }

  const endpoint =
    `${url}/rest/v1/ontology_history?id=eq.${encodeURIComponent(id)}&project_name=eq.${encodeURIComponent(PROJECT_NAME)}`;

  const res = await fetch(endpoint, {
    method: "DELETE",
    headers: {
      ...headers(key),
      Prefer: "return=minimal"
    }
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(
      { ok: false, configured: true, error: data?.message || "Supabase 삭제에 실패했습니다." },
      { status: res.status }
    );
  }

  return NextResponse.json({ ok: true, configured: true });
}
