import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const compiled=ts.transpileModule(fs.readFileSync(new URL("../app/workspace-tabs.tsx",import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText;
const mod={exports:{}};new Function("require","module","exports",compiled)(require,mod,mod.exports);
const {WorkspaceTabs}=mod.exports;
const tabs=[{id:"first",label:"초안",content:React.createElement("input",{defaultValue:"원문 내용"})},{id:"second",label:"검수",content:React.createElement("p",null,"검수 기록")}];
test("tabs render accessible navigation and retain inactive panel markup",()=>{
 const html=renderToStaticMarkup(React.createElement(WorkspaceTabs,{tabs,initial:"second"}));
 assert.equal((html.match(/role="tab"/g)||[]).length,2);
 assert.equal((html.match(/role="tabpanel"/g)||[]).length,2);
 assert.equal((html.match(/aria-selected="true"/g)||[]).length,1);
 assert.equal((html.match(/ hidden=""/g)||[]).length,1);
 assert.match(html,/aria-selected="false" tabindex="-1">초안/);
 assert.match(html,/aria-selected="true" tabindex="0">검수/);
 assert.match(html,/원문 내용/);
 assert.match(html,/검수 기록/);
});
test("invalid selected ID falls back to the first tab",()=>{
 const html=renderToStaticMarkup(React.createElement(WorkspaceTabs,{tabs,value:"missing"}));
 assert.match(html,/aria-selected="true" tabindex="0">초안/);
});
