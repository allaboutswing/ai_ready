import JSZip from "jszip";
import type {Cell,ExcelSheet} from "./demo-excel-data";
const MAX_XML=24*1024*1024;
const els=(root:Document|Element,name:string)=>Array.from(root.getElementsByTagNameNS("*",name));
const child=(root:Element,name:string)=>Array.from(root.childNodes).find((e):e is Element=>e.nodeType===1&&(e as Element).localName===name);
function xml(s:string){if(s.length>MAX_XML||/<!DOCTYPE|<!ENTITY/i.test(s))throw Error("허용되지 않는 XML 또는 파일 크기");const d=new DOMParser().parseFromString(s,"application/xml");if(els(d,"parsererror").length)throw Error("Excel XML을 읽을 수 없습니다.");return d;}
function cellCol(ref:string){const m=/^([A-Z]+)\d+$/.exec(ref);if(!m)throw Error("잘못된 셀 주소");return [...m[1]].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1;}
export async function readExcel(file:File):Promise<ExcelSheet[]>{
 if(!/\.xlsx$/i.test(file.name)||file.size>10*1024*1024)throw Error("10MB 이하의 .xlsx 파일만 지원합니다.");
 const zip=await JSZip.loadAsync(await file.arrayBuffer());
 if(Object.keys(zip.files).length>500)throw Error("Excel 구성 파일이 너무 많습니다.");
 const read=async(path:string)=>{const f=zip.file(path);if(!f)throw Error("Excel 구성 누락: "+path);const size=(f as unknown as {_data?:{uncompressedSize?:number}})._data?.uncompressedSize;if(size!==undefined&&size>MAX_XML)throw Error("Excel XML 크기 제한을 초과했습니다.");return xml(await f.async("string"));};
 const book=await read("xl/workbook.xml"),rels=await read("xl/_rels/workbook.xml.rels"),paths=new Map(els(rels,"Relationship").filter(e=>e.getAttribute("TargetMode")!=="External").map(e=>[e.getAttribute("Id"),e.getAttribute("Target")]));
 if(els(book,"workbookPr")[0]?.getAttribute("date1904")==="1")throw Error("1904 날짜 체계는 지원하지 않습니다. Excel에서 1900 날짜 체계로 저장하세요.");
 const shared=zip.file("xl/sharedStrings.xml")?els(await read("xl/sharedStrings.xml"),"si").map(si=>els(si,"t").map(t=>t.textContent||"").join("")):[];
 const sheets:ExcelSheet[]=[];let total=0;
 for(const sh of els(book,"sheet")){
  const name=sh.getAttribute("name")||"",rid=Array.from(sh.attributes).find(a=>a.localName==="id")?.value,target=paths.get(rid||"");
  if(!target)throw Error("시트 경로 누락: "+name);if(name==="작성 안내")continue;
  const path=target.startsWith("/")?target.slice(1):"xl/"+target;
  if(!/^xl\/worksheets\/[^\/]+\.xml$/.test(path))throw Error("허용되지 않는 시트 경로");
  const data=await read(path),rows:ExcelSheet["rows"]=[];let header:Cell[]=[];
  for(const r of els(data,"row")){const ri=Number(r.getAttribute("r"));if(ri<5)continue;const vals:Cell[]=[];
   for(const c of els(r,"c")){const ref=c.getAttribute("r")||"",col=cellCol(ref);if(col<1)continue;if(col>64)throw Error(name+" "+ref+": 열 제한을 초과했습니다.");
    if(child(c,"f"))throw Error(name+" "+ref+": 수식은 지원하지 않습니다. 값으로 붙여넣으세요.");
    const ty=c.getAttribute("t"),raw=child(c,"v")?.textContent??"";
    if(ty==="e")throw Error(name+" "+ref+": Excel 오류 셀");
    let value:Cell=null;
    if(ty==="s"){const index=Number(raw);if(!Number.isInteger(index)||shared[index]===undefined)throw Error("잘못된 공유 문자열");value=shared[index];}
    else if(ty==="inlineStr")value=els(c,"t").map(t=>t.textContent||"").join("");
    else if(ty==="str"||ty==="d")value=raw;else if(ty==="b")value=raw==="1";else if(raw!==""){const n=Number(raw);if(!Number.isFinite(n))throw Error("잘못된 숫자");value=n;}
    vals[col-1]=value;
   }
   if(ri===5)header=vals;else if(vals.some(v=>v!==null&&v!==undefined&&v!=="")){rows.push({row:ri,values:vals});if(++total>25000)throw Error("최대 25,000개 입력 행을 지원합니다.");}
  }
  sheets.push({name,header,rows});
 }
 return sheets;
}
