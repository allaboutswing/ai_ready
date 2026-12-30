import test from "node:test";
import assert from "node:assert/strict";
import {SCHEDULE,forecastSchedule,timeSavings,pocEligible,approvalEligible,reconcileText,ASSETS} from "../app/demo-delivery-data.ts";
test("forecast dependency and delay",()=>{
 const r=forecastSchedule(SCHEDULE,3);
 assert.equal(r[1].blocked,true);
 assert.ok(r[1].start>r[0].finish);
 assert.equal(r[5].delay,Math.max(0,r[5].finish-16));
});
test("time savings includes worsening and missing baselines",()=>{
 assert.equal(timeSavings(120,30),75);assert.equal(timeSavings(10,20),-100);assert.equal(timeSavings(0,30),null);
});
test("PoC approval excludes conflicted evaluators and requires common plan evidence",()=>{
 const plan={sample:"s",environment:"e",criteria:"c",locked:true},review={reviewer:"담당",affiliation:"고객",participant:false,evidence:"근거",environmentNote:"",conditionsConfirmed:true};
 assert.equal(pocEligible(plan,review),true);
 assert.equal(pocEligible({...plan,locked:false},review),false);
 assert.equal(pocEligible(plan,{...review,participant:true}),false);
 assert.equal(pocEligible(plan,{...review,affiliation:"모비젠"}),false);
 assert.equal(pocEligible(plan,{...review,evidence:""}),false);
});
test("approval cannot skip predecessor or required quality and reconciliation",()=>{
 const steps=Array.from({length:6},()=>({status:"완료",reviewer:"r",note:"n"}));
 assert.equal(approvalEligible(3,steps,true,false),false);
 assert.equal(approvalEligible(5,steps,true,true),true);
 assert.equal(approvalEligible(5,steps.map((v,i)=>i===2?{...v,status:"대기"}:v),true,true),false);
});
test("exact reconciliation flags missing sentences and asset IDs unique",()=>{
 assert.deepEqual(reconcileText("첫 문장.\n두 번째 문장.","첫 문장.").map(x=>x.match),[true,false]);
 assert.equal(new Set(ASSETS.map(a=>a.id)).size,12);
});
