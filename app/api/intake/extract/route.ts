import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok:false, error:"파일을 선택해 주세요." }, { status:400 });
    }

    const name = file.name || "document";
    const ext = name.split(".").pop()?.toLowerCase() || "";
    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (["txt","md","csv","json","log"].includes(ext)) {
      text = buffer.toString("utf-8");
    } else if (ext === "docx") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      text = result.value || "";
    } else if (ext === "pdf") {
      const mod:any = await import("pdf-parse");
      const pdfParse = mod.default || mod;
      const result = await pdfParse(buffer);
      text = result.text || "";
    } else {
      return NextResponse.json(
        { ok:false, error:"지원 형식: PDF, DOCX, TXT, MD, CSV, JSON" },
        { status:415 }
      );
    }

    const normalized = text.replace(/\r/g,"").replace(/\n{3,}/g,"\n\n").trim();
    if (!normalized) {
      return NextResponse.json({ ok:false, error:"파일에서 텍스트를 추출하지 못했습니다." }, { status:422 });
    }

    return NextResponse.json({
      ok:true,
      name,
      size:file.size,
      text:normalized.slice(0, 120000),
      truncated:normalized.length > 120000
    });
  } catch (e:any) {
    return NextResponse.json(
      { ok:false, error:e?.message || "문서 텍스트 추출 중 오류가 발생했습니다." },
      { status:500 }
    );
  }
}
