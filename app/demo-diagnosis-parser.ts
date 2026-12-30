"use client";
import JSZip from "jszip";
import {blanks,MAX_CHARS,type Structure,type StructureUnit} from "./demo-diagnosis-data";
const MAX_XML=8*1024*1024,MAX_ARCHIVE=32*1024*1024;
const el=(node:Document|Element,name:string)=>Array.from(node.getElementsByTagNameNS("*",name));
const txt=(node:Document|Element,name="t")=>el(node,name).map(x=>x.textContent??"").join("");
const attr=(e:Element,name:string)=>Array.from(e.attributes).find(a=>a.localName===name)?.value??"";
function xml(s:string){if(s.length>MAX_XML||/<!DOCTYPE|<!ENTITY/i.test(s))throw Error("허용되지 않는 XML 또는 파일 크기입니다.");const x=new DOMParser().parseFromString(s,"application/xml");if(el(x,"parsererror").length)throw Error("문서 XML 해석 실패");return x;}
function add(s:Structure,u:StructureUnit){if(!u.text.trim())return;const remain=MAX_CHARS-s.units.reduce((n,x)=>n+x.text.length,0);if(remain<=0||s.units.length>=1000){s.limited=true;return;}if(u.text.length>remain)s.limited=true;s.units.push({...u,text:u.text.slice(0,remain)});}
export async function parseOffice(file:File):Promise<Structure>{
 const ext=file.name.split(".").pop()!.toLowerCase(),s={...blanks(),format:ext.toUpperCase()};
 if(file.size>10*1024*1024)throw Error("파일당 최대 10MB입니다.");
 if(["png","jpg","jpeg","webp"].includes(ext)){s.images=1;s.notes.push("이미지 파일 · 실제 OCR 미실행");return s;}
 if(["txt","md","csv"].includes(ext)){const text=await file.text();s.tables=ext==="csv"?1:0;s.images=0;s.headings=0;s.paragraphs=0;for(const [i,line] of text.split(/\r?\n/).entries()){if(!line.trim())continue;const title=/^#{1,6}\s/.test(line);if(title)s.headings++;s.paragraphs++;add(s,{location:"행 "+(i+1),kind:title?"제목":ext==="csv"?"표":"본문",text:line});}return s;}
 if(!["docx","pptx","xlsx"].includes(ext))throw Error("지원 형식: DOCX, PPTX, XLSX, PDF, TXT, MD, CSV, PNG, JPG, WEBP");
 const z=await JSZip.loadAsync(await file.arrayBuffer()),files=Object.values(z.files).filter(f=>!f.dir);
 if(files.length>2500)throw Error("문서 내부 구성 파일 개수 제한 초과");
 const size=(f:JSZip.JSZipObject)=>Number((f as unknown as {_data?:{uncompressedSize?:number}})._data?.uncompressedSize??0);
 if(files.reduce((n,f)=>n+size(f),0)>MAX_ARCHIVE)throw Error("압축 해제 크기 제한 초과");
 const read=async(path:string)=>{const f=z.file(path);if(!f)throw Error("문서 구성 누락: "+path);if(size(f)>MAX_XML)throw Error("XML 크기 제한 초과");return xml(await f.async("string"));};
 if(ext==="docx"){
  const d=await read("word/document.xml"),body=el(d,"body")[0];if(!body)throw Error("본문 누락");
  s.tables=el(d,"tbl").length;s.images=el(d,"drawing").length+el(d,"pict").length;s.headings=0;
  let i=0;for(const e of Array.from(body.children)){i++;if(e.localName==="p"){const value=txt(e);if(!value.trim())continue;const st=el(e,"pStyle")[0],heading=!!st&&/heading|title|제목/i.test(attr(st,"val"));if(heading)s.headings++;s.paragraphs++;add(s,{location:"본문 블록 "+i,kind:heading?"제목":"본문",text:value});}else if(e.localName==="tbl"){el(e,"tr").forEach((row,j)=>{const values=Array.from(row.children).filter(c=>c.localName==="tc").map(c=>el(c,"p").map(p=>txt(p)).join(" / "));add(s,{location:"표 블록 "+i+" · 행 "+(j+1),kind:"표",text:values.join(" | ")});});}else if(txt(e))s.limited=true;}
  s.notes.push("DOCX 본문 블록 순서 · 실제 페이지 번호·머리글/각주·병합 표는 별도 확인");
 }else if(ext==="pptx"){
  const paths=files.map(f=>f.name).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>Number(a.match(/\d+/)?.[0])-Number(b.match(/\d+/)?.[0]));if(!paths.length)throw Error("슬라이드 없음");s.pages=paths.length;s.sampledPages=Math.min(100,paths.length);s.limited=paths.length>100;s.images=0;s.tables=0;s.headings=0;
  for(const [i,path] of paths.slice(0,100).entries()){const d=await read(path);s.images+=el(d,"pic").length;s.tables+=el(d,"tbl").length;const shapes=el(d,"sp");let has=false;shapes.forEach((shape,j)=>{const p=el(shape,"ph")[0],heading=p&&["title","ctrTitle"].includes(attr(p,"type"));const value=el(shape,"p").map(e=>txt(e)).filter(Boolean).join("\n");if(value){has=true;s.paragraphs++;if(heading)s.headings!++;add(s,{location:"슬라이드 "+(i+1)+" · 도형 "+(j+1),kind:heading?"제목":"슬라이드",text:value});}});el(d,"tbl").forEach((t,j)=>el(t,"tr").forEach((r,k)=>{const value=el(r,"tc").map(c=>txt(c)).join(" | ");if(value.trim()){has=true;add(s,{location:"슬라이드 "+(i+1)+" 표 "+(j+1)+" 행 "+(k+1),kind:"표",text:value});}}));if(!has)s.emptyPages++;}
  s.notes.push("슬라이드 파일 번호 기준 · 발표자 노트·도형 읽기 순서는 별도 확인");
 }else{
  const book=await read("xl/workbook.xml"),rels=await read("xl/_rels/workbook.xml.rels"),paths=new Map(el(rels,"Relationship").filter(x=>attr(x,"TargetMode")!=="External").map(x=>[attr(x,"Id"),attr(x,"Target")]));
  const shared=z.file("xl/sharedStrings.xml")?el(await read("xl/sharedStrings.xml"),"si").map(e=>txt(e)):[];
  const sheets=el(book,"sheet");s.pages=sheets.length;s.sampledPages=Math.min(sheets.length,50);s.limited=sheets.length>50;s.tables=sheets.length;s.images=files.filter(f=>/^xl\/media\//.test(f.name)).length;s.headings=null;
  for(const sh of sheets.slice(0,50)){const name=attr(sh,"name"),target=paths.get(attr(sh,"id"));if(!target)throw Error("시트 경로 누락");const path=target.startsWith("/")?target.slice(1):"xl/"+target;if(!/^xl\/worksheets\/[^/]+\.xml$/.test(path))throw Error("허용되지 않는 시트 경로");const d=await read(path);let has=false;for(const r of el(d,"row").slice(0,1000)){const cells=el(r,"c").map(c=>{const type=attr(c,"t"),v=el(c,"v")[0]?.textContent??"",formula=el(c,"f").length;let value=type==="s"?shared[Number(v)]??"":type==="inlineStr"?txt(c):v;if(formula)value+=" [수식 캐시값·재계산 안 함]";return value?attr(c,"r")+": "+value:"";}).filter(Boolean);if(cells.length){has=true;s.paragraphs++;add(s,{location:name+" · 행 "+attr(r,"r"),kind:"시트",text:cells.join(" | ")});}}if(el(d,"row").length>1000)s.limited=true;if(!has)s.emptyPages++;}
  s.notes.push("워크시트 단위 · 수식 실행 없음, 캐시값·병합/숨김/참조 관계 별도 검수");
 }
 return s;
}
