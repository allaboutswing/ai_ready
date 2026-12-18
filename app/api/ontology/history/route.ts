import { NextRequest, NextResponse } from "next/server";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const appSecret = process.env.ONTOLOGY_APP_SECRET;
  return { url, key, appSecret, configured: Boolean(url && key && appSecret) };
}

function headers(key: string, appSecret: string) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "x-app-api-key": appSecret
  };
}

function mapRow(row: any) {
  return {
    id: row.id,
    createdAt: row.created_at,
    text: row.source_text,
    model: row.model,
    title: row.title || row.task_name || "Ontology 분석",
    favorite: Boolean(row.favorite),
    result: row.result_json
  };
}

export async function GET() {
  const { url, key, appSecret, configured } = config();
  if (!configured || !url || !key || !appSecret) {
    return NextResponse.json({ ok: true, configured: false, history: [] });
  }

  const res = await fetch(`${url}/rest/v1/rpc/ontology_history_list`, {
    method: "POST",
    headers: headers(key, appSecret),
    body: "{}",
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
  const { url, key, appSecret, configured } = config();
  if (!configured || !url || !key || !appSecret) {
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

  const res = await fetch(`${url}/rest/v1/rpc/ontology_history_insert`, {
    method: "POST",
    headers: headers(key, appSecret),
    body: JSON.stringify({
      p_source_text: text,
      p_model: model,
      p_result_json: result
    })
  });

  const data = await res.json().catch(() => ({}));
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
  const { url, key, appSecret, configured } = config();
  if (!configured || !url || !key || !appSecret) {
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

  const res = await fetch(`${url}/rest/v1/rpc/ontology_history_delete`, {
    method: "POST",
    headers: headers(key, appSecret),
    body: JSON.stringify({ p_id: id })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, configured: true, error: data?.message || "Supabase 삭제에 실패했습니다." },
      { status: res.status }
    );
  }

  return NextResponse.json({ ok: true, configured: true, deleted: Boolean(data) });
}


export async function PATCH(req: NextRequest) {
  const { url, key, appSecret, configured } = config();
  if (!configured || !url || !key || !appSecret) {
    return NextResponse.json(
      { ok: false, configured: false, error: "Supabase 환경변수가 설정되지 않았습니다." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const id = String(body?.id ?? "").trim();
  const title = body?.title === undefined ? null : String(body.title).trim();
  const favorite = body?.favorite === undefined ? null : Boolean(body.favorite);

  if (!id) {
    return NextResponse.json(
      { ok: false, configured: true, error: "수정할 이력 ID가 없습니다." },
      { status: 400 }
    );
  }

  const res = await fetch(`${url}/rest/v1/rpc/ontology_history_update`, {
    method: "POST",
    headers: headers(key, appSecret),
    body: JSON.stringify({
      p_id: id,
      p_title: title,
      p_favorite: favorite
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, configured: true, error: data?.message || "Supabase 이력 수정에 실패했습니다." },
      { status: res.status }
    );
  }

  const saved = Array.isArray(data) ? data[0] : data;
  return NextResponse.json({ ok: true, configured: true, item: mapRow(saved) });
}
