import test from "node:test";
import assert from "node:assert/strict";
import {qualityGate,evaluateBenchmark,classificationReview,routeForLayout} from "../app/demo-enhanced-data.ts";
test("quality criteria are independent; critical errors, invalid denominators and missing sources block approval",()=>{
 const counts=[{pass:19,total:20},{pass:19,total:20},{pass:1,total:1},{pass:1,total:1},{pass:1,total:1},{pass:19,total:20}];
 assert.equal(qualityGate(counts,0,true).passed,true);
 assert.equal(qualityGate(counts,1,true).passed,false);
 assert.equal(qualityGate(counts,0,false).passed,false);
 assert.equal(qualityGate(counts.map((x,i)=>i===2?{pass:0,total:0}:x),0,true).passed,false);
 assert.equal(qualityGate(counts.map((x,i)=>i===2?{pass:9,total:10}:x),0,true).passed,false);
});
test("Hit, Recall and MRR distinguish incomplete retrieval",()=>{
 const stage={covered:true,ranked:["X","A","A"],correct:{pass:1,total:2},faithful:{pass:1,total:1},complete:{pass:1,total:2}};
 const r=evaluateBenchmark([{question:"q",expected:["A","B"],before:stage,after:{...stage,ranked:["B","A"]}}],2);
 assert.deepEqual(r.before,[100,100,50,.5,50,100,50]);
 assert.deepEqual(r.after,[100,100,100,1,50,100,50]);
 assert.equal(evaluateBenchmark([],5),null);
});
test("ambiguous classification requires review; layout routes",()=>{
 assert.equal(classificationReview([],90),true);assert.equal(classificationReview(["A","B"],99),true);assert.equal(classificationReview(["A"],84),true);assert.equal(classificationReview(["A"],85),false);
 assert.equal(routeForLayout("스캔","PDF"),"OCR·이미지");assert.equal(routeForLayout("표","PDF"),"레이아웃·표");
});
