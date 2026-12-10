import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { SAMPLE_HTML, selectorFor } from "../src/app/games/selector-studio/selector-rules.ts";

const puzzles = Array.from({length:32},(_,offset)=>
  selectorFor(new Date(Date.UTC(2026,11,1+offset)).toISOString().slice(0,10))
);

test("daily selector rotation covers eight requests and all four correct-choice positions",()=>{
  assert.equal(new Set(puzzles.map(p=>p.goal)).size,8);
  for(const p of puzzles){
    assert.equal(new Set(p.options).size,4);
    for(const id of p.target) assert(SAMPLE_HTML.includes('id="'+id+'"'));
  }
  const family = puzzles.filter(p=>p.goal===puzzles[0].goal);
  assert.equal(new Set(family.map(p=>p.options.indexOf(puzzles[0].options[0]))).size,4);
});

test("native Chromium selectors match exactly one option for every daily puzzle", {skip:!process.env.AIG_TEST_CHROME},()=>{
  const temp=mkdtempSync(join(tmpdir(),"aig-css-selector-"));
  try {
    const html=join(temp,"test.html");
    writeFileSync(html,'<!doctype html><body><script>'+
      'const examples='+JSON.stringify(puzzles)+'; const table=document.createElement("template"); table.innerHTML='+JSON.stringify(SAMPLE_HTML)+';'+
      'document.body.textContent=JSON.stringify(examples.map(p=>p.options.map(s=>[...table.content.querySelectorAll(s)].map(node=>node.id).join(",")).filter(ids=>ids===p.target.join(",")).length));'+
      '</script>');
    const result=spawnSync(process.env.AIG_TEST_CHROME,["--headless","--disable-gpu","--no-first-run","--user-data-dir="+join(temp,"profile"),"--dump-dom",pathToFileURL(html).href],{encoding:"utf8",timeout:40000});
    assert.equal(result.status,0,result.error?.message||result.stderr);
    assert.match(result.stdout,new RegExp("\\["+Array(32).fill("1").join(",")+"\\]"));
  } finally { rmSync(temp,{recursive:true,force:true,maxRetries:8,retryDelay:150}); }
});
