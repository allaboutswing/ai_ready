import test from "node:test";
import assert from "node:assert/strict";
import {analyzePackage,changeSources,draftOutput,emptyPackage,newOutput,packageGate,packageSecurity,packageSheets,sourceFrom} from "../app/demo-manual-package-data.ts";
const docs=[{id:"DOC-1",title:"지침A",version:"v1",date:"2026-01-01",security:"사내",excerpt:"신청 접수. 3영업일 이내.",taskId:"T"},{id:"DOC-2",title:"지침B",version:"v1",date:"2026-01-02",security:"기밀",excerpt:"신청 접수. 5영업일 이내.",taskId:"T"}];
test("N:M preserves duplicate evidence and detects differing deadline candidates",()=>{
 const sources=docs.map(sourceFrom),a=analyzePackage(sources);assert.equal(a.duplicates,1);assert.equal(a.knowledge[0].refs.length,2);assert.equal(a.conflicts.length,1);assert.equal(packageSecurity(["DOC-1","DOC-2"],sources),"기밀");
 const o={...newOutput("OUT-1","종합","종합 업무매뉴얼"),knowledgeIds:a.knowledge.map(k=>k.id)};
 const p={...emptyPackage(),sources,outputs:[draftOutput(o,a.knowledge),draftOutput({...o,id:"OUT-2",type:"AI 구조화 지식"},a.knowledge)]};
 assert.match(p.outputs[0].body,/DOC-1/);assert.equal(JSON.parse(p.outputs[1].body).knowledge.length,3);assert.equal(packageSheets("T",p)[1].rows[0].at(-1),"OUT-1, OUT-2");
});
test("review gate invalidates source edits, version changes and unresolved conflicts",()=>{
 const sources=docs.map(sourceFrom),a=analyzePackage(sources);const o={...draftOutput({...newOutput("OUT-1","종합","종합 업무매뉴얼"),owner:"담당",knowledgeIds:a.knowledge.map(k=>k.id)},a.knowledge),status:"검토 완료",reviewer:"검토자",note:"원문 확인"};
 const p={...emptyPackage(),sources,outputs:[o]};assert.equal(packageGate(p,docs).ready,false);
 const ready={...p,decisions:{deadline:"제도별 기준 확인"}};assert.equal(packageGate(ready,docs).ready,true);
 assert.equal(packageGate(ready,[{...docs[0],version:"v2"},docs[1]]).ready,false);
 assert.equal(packageGate(changeSources(ready,sources),docs).ready,false);
 assert.equal(packageGate({...ready,outputs:[{...o,audience:"고객용"}]},docs).ready,false);
});
