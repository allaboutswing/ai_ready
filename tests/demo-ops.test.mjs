import test from "node:test";
import assert from "node:assert/strict";
import {affectedKnowledge, goldReport, inheritedSecurity, nextReview, opsRows, validOps} from "../app/demo-ops-data.ts";
import {EXCEL_SHEETS,excelHeader,planExcel,makeExcelBatch} from "../app/demo-excel-data.ts";
import {createAccount,validPassword,verifyPassword} from "../app/demo-auth-data.ts";
const docs=[{id:"DOC-1",taskId:"T",security:"공개"},{id:"DOC-2",taskId:"T",security:"기밀"}], manuals=[{id:"MAN-1",sourceId:"DOC-1",taskId:"T"}];
test("knowledge security inherits most restrictive, fails closed on missing source",()=>{
 assert.equal(inheritedSecurity(["DOC-1","DOC-2"],docs),"기밀");assert.equal(inheritedSecurity(["unknown"],docs),"미확인");
});
test("law impact and review transitions",()=>{
 const laws=opsRows("laws",{},docs,manuals),ln=opsRows("lineage",{},docs,manuals);assert.equal(affectedKnowledge(laws[0],ln).length,1);
 assert.equal(nextReview("검토 요청","승인","A","근거"),"승인");assert.equal(nextReview("승인","보류","A","근거"),null);assert.equal(nextReview("검토 요청","승인","","근거"),null);
 assert.equal(validOps("lineage",ln[0],docs,manuals,laws).length,0);
});
test("goldset excludes authoring questions and prevents group leakage",()=>{
 const qa=opsRows("gold",{},docs,manuals);const r=goldReport(qa,5);assert.equal(r.validation,1);assert.equal(r.after[2],100);assert.equal(r.before[2],0);
 assert.equal(goldReport([qa[0],{...qa[1],group:qa[0].group}],5).leakage,true);
});
test("Excel creates a valid new knowledge row and invalidates approval",()=>{
 const sources=Object.fromEntries(EXCEL_SHEETS.map(d=>[d.source,[]]));sources.docs=docs;sources.manuals=manuals;sources.laws=opsRows("laws",{},docs,manuals);
 const def=EXCEL_SHEETS.find(d=>d.source==="lineage");
 const p=planExcel([{name:def.name,header:excelHeader(def),rows:[{row:6,values:["KN-NEW","새 기준","MAN-1","DOC-1","LAW-001","1절","기준","","DC","2027-01-01","","직원용","반영"]}]}],sources);
 assert.deepEqual(p.errors,[]);const b=makeExcelBatch(p,sources,{});assert.equal(b["OPS-lineage"].rows[0].id,"KN-NEW");assert.equal(b["ADV-QUALITY-MAN-1"].decision,"미검증");
 const wrong=planExcel([{name:def.name,header:excelHeader(def),rows:[{row:6,values:["KN-BAD","잘못된 기준","MAN-1","DOC-UNKNOWN","","1절","기준","","DC","2027-01-01","","직원용","반영"]}]}],sources);assert.ok(wrong.errors.length);
});
test("password policy; salted SHA256 derivation and bootstrap exemption",async()=>{
 assert.equal(validPassword("0000000"),false);assert.equal(validPassword("Abcd123!"),true);assert.equal(validPassword("abcd123!"),false);assert.equal(validPassword("ABCD123!"),false);assert.equal(validPassword("Abcd1234"),false);
 const admin=await createAccount("admin","관리자","관리자","0000000",true);assert.equal(admin.mustChange,true);assert.equal(admin.hash.length,64);assert.ok(await verifyPassword(admin,"0000000"));assert.ok(!await verifyPassword(admin,"0000001"));
 const a=await createAccount("user1","사용자","사용자","Abcd123!"),b=await createAccount("user2","사용자","사용자","Abcd123!");assert.notEqual(a.hash,b.hash);assert.notEqual(a.salt,b.salt);
});
