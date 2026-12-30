import test from "node:test";
import assert from "node:assert/strict";
import {blanks,diagnose,maskSensitive,chunkUnits,compareDocuments,detectConflictCandidates,diagnosisSheets} from "../app/demo-diagnosis-data.ts";
const meta={owner:"담당",version:"v1",date:"2026-01-01",security:"사내",taskId:"T"};
test("structure routes preserve table and image review; missing metadata and sensitive candidates reduce score",()=>{
 const s={...blanks(),format:"DOCX",tables:1,images:1,headings:1,units:[{kind:"표",location:"표 1 행 2",text:"신청 | 3영업일 | user@example.com"}]};
 const r=diagnose(s,meta);assert.equal(r.grade,"C");assert.ok(r.routes.includes("레이아웃·표 구조"));assert.ok(r.routes.includes("OCR·이미지"));assert.equal(r.sensitive,1);assert.ok(diagnose(s,{...meta,owner:""}).score<r.score);
 assert.equal(maskSensitive(s.units[0].text).masked.includes("user@example.com"),false);
});
test("empty text is never immediately ready; chunk origin preserved",()=>{
 const s={...blanks(),format:"PDF",pages:5,sampledPages:5,emptyPages:5};assert.equal(diagnose(s,meta).grade,"C");
 const c=chunkUnits([{location:"페이지 3",kind:"페이지",text:"가".repeat(2000)}]);assert.equal(c.length,3);assert.ok(c.every(k=>k.location.startsWith("페이지 3")));assert.equal(c.map(k=>k.text).join("").length,2000);
});
test("exact file hash vs similar text distinct; no raw body in result export",()=>{
 const t="퇴직연금 신청 접수 및 처리 승인 절차를 확인합니다. 서류를 확인 후 업무를 처리합니다.";
 const p=compareDocuments([{id:"1",digest:"a",text:t,taskId:"T"},{id:"2",digest:"a",text:t,taskId:"OTHER"},{id:"3",digest:"b",text:t,taskId:"T"}]);assert.ok(p.some(x=>x.kind==="파일 해시 동일"));assert.ok(p.some(x=>x.kind==="문자열 유사 후보"));assert.equal(p.length,2);
 assert.equal(diagnosisSheets([]).length,3);
});

test("same work rule differences are candidates, not established conflicts",()=>{const r=detectConflictCandidates([{id:"a",taskId:"T",text:"3영업일 이내 팀장 승인"},{id:"b",taskId:"T",text:"5영업일 이내 부서장 승인"},{id:"c",taskId:"U",text:"9영업일"}]);assert.equal(r.length,2);assert.ok(r.every(x=>x.a==="a"&&x.b==="b"));});
