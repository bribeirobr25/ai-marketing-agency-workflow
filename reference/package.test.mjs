import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const files=[];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if(name.startsWith("."))continue;
    const full=path.join(dir,name);
    if(statSync(full).isDirectory())walk(full);else files.push(path.relative(root,full));
  }
}
walk(root);
const text=p=>readFileSync(path.join(root,p),"utf8");
test("manifest lists eight roles and does not grant authority",()=>{
  const m=JSON.parse(text("manifest.json"));
  assert.equal(new Set(m.roles).size,8);
  assert.deepEqual(Object.values(m.authorities),[false,false,false,false]);
  for(const p of [...m.entry,...m.playbooks,...m.quality,...m.reference.files,...m.examples]) assert.ok(files.includes(p),p);
});
test("all local Markdown file references resolve within package",()=>{
  for(const p of files.filter(p=>p.endsWith(".md"))) for(const match of text(p).matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){
    const dest=match[1].split("#")[0];
    if(!dest||/^https?:/.test(dest))continue;
    const target=path.normalize(path.join(path.dirname(p),dest));
    assert.ok(!target.startsWith("..")&&files.includes(target),p+" -> "+dest);
  }
});
test("source and destination gate tables preserve expected question counts",()=>{
  for(const [p,expected] of [["quality/visual-gates.md",[9,9,9,9,9,9,9,9,9]],["quality/destination-gates.md",[6,8,9,9,9,9,9,9,9,9,9,9,9,9]]]){
    const sections=text(p).split(/^## /m).slice(1);
    assert.deepEqual(sections.map(s=>s.split("\n").filter(l=>/^\|\s*\d+\s*\|/.test(l)).length),expected);
  }
});
test("no non-example hosts, email addresses, private absolute paths or credential-like literals",()=>{
  for(const p of files.filter(p=>p!=="reference/package.test.mjs")){
    const s=text(p);
    assert.doesNotMatch(s,/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,p);
    assert.doesNotMatch(s,/https?:\/\/(?!example\.com(?:\/|["'])|example\.org(?:\/|["'])|example\.net(?:\/|["']))[A-Za-z0-9.-]+/i,p);
    assert.doesNotMatch(s,/\/(?:Users|home|workspace|var|tmp)\//,p);
    assert.doesNotMatch(s,/\b(?:gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16})\b/,p);
  }
});
