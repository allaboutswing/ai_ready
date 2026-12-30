import test from "node:test";
import assert from "node:assert/strict";
import {EXCEL_SHEETS,excelHeader,planExcel,makeExcelBatch} from "../app/demo-excel-data.ts";
const base=()=>Object.fromEntries(EXCEL_SHEETS.map(s=>[s.source,[]]));
const subject=EXCEL_SHEETS[0],header=excelHeader(subject);
test("blank cells preserve data; zero and valid Excel date are applied",()=>{
 const s=base();s.docs=[{id:"DOC-1",label:"문서",owner:"기존",score:80,date:"2026-01-01",security:"사내"}];
 const p=planExcel([{name:subject.name,header,rows:[{row:6,values:["DOC-1","문서",null,null,null,46200,"기밀",null,0]}]}],s);
 assert.equal(p.errors.length,0);assert.equal(p.changes[0].values.score,0);assert.equal(p.changes[0].values.security,"기밀");assert.equal(p.changes[0].values.owner,undefined);
 assert.match(p.changes[0].values.date,/^2026-/);
 assert.equal(makeExcelBatch(p,s,{})["DOC-1"].score,0);
});
test("unknown IDs, duplicate rows, invalid range and header errors block whole batch",()=>{
 const s=base();s.docs=[{id:"DOC-1",label:"문서",score:80}];
 const sheet={name:subject.name,header,rows:[{row:6,values:["DOC-1","","담당"]},{row:7,values:["DOC-1","","중복"]},{row:8,values:["DOC-X","","오류"]},{row:9,values:["DOC-1","",null,null,null,null,null,null,101]}]};
 const p=planExcel([sheet],s);assert.ok(p.errors.length>=3);assert.throws(()=>makeExcelBatch(p,s,{}));
 assert.equal(planExcel([{...sheet,header:["ID","변경"]}],s).errors.length,1);
});
test("manual updates invalidate quality and approval; cannot upload 완료 status",()=>{
 const s=base();s.manuals=[{id:"MAN-1",label:"매뉴얼",status:"완료",note:"기존"}];
 const d=EXCEL_SHEETS.find(x=>x.source==="manuals");
 const p=planExcel([{name:d.name,header:excelHeader(d),rows:[{row:6,values:["MAN-1","","변경 의견","검토"]}]}],s);
 const b=makeExcelBatch(p,s,{});assert.equal(b["MAN-1"].status,"검토");assert.equal(b["ADV-QUALITY-MAN-1"].decision,"미검증");assert.equal(b["DEL-APPROVAL-MAN-1"].steps.length,6);
 const bad=planExcel([{name:d.name,header:excelHeader(d),rows:[{row:6,values:["MAN-1","","","완료"]}]}],s);assert.equal(bad.errors.length,1);
});
test("bulk array update preserves other records",()=>{
 const s=base();s.assets=[{id:"asset-0",label:"A",owner:"기존",applied:true},{id:"asset-1",label:"B",owner:"기존"}];
 const d=EXCEL_SHEETS.find(x=>x.source==="assets");
 const p=planExcel([{name:d.name,header:excelHeader(d),rows:[{row:6,values:["asset-0","","신규"]}]}],s);
 const b=makeExcelBatch(p,s,{});assert.equal(b["DEL-ASSETS"].items[0].applied,false);assert.equal(b["DEL-ASSETS"].items[1].owner,"기존");
});
