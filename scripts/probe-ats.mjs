import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
const sources = [
 ["greenhouse","stripe","https://boards-api.greenhouse.io/v1/boards/stripe/jobs"],
 ["greenhouse","anthropic","https://boards-api.greenhouse.io/v1/boards/anthropic/jobs"],
 ["ashby","ashby","https://api.ashbyhq.com/posting-api/job-board/ashby"],
 ["lever","palantir","https://api.lever.co/v0/postings/palantir?mode=json"],
];
const dir = "artifacts/ats-probe";
await mkdir(dir,{recursive:true});
let failures=0;
for(const [ats,slug,url] of sources){
 try {
  const start=performance.now();
  const response=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{accept:"application/json"}});
  assert.ok(response.ok,`HTTP ${response.status}`);
  const raw=await response.text();
  const payload=JSON.parse(raw);
  const jobs=ats==="lever"?payload:payload.jobs;
  assert.ok(Array.isArray(jobs),"Expected jobs array");
  await writeFile(`${dir}/${ats}-${slug}.json`,raw);
  assert.ok(jobs.length>0,"Empty board: cannot establish job contract");
  const ids=new Set();
  const fields={};
  for(const job of jobs){
   assert.ok(job && typeof job==="object");
   assert.ok((typeof job.id==="string" && job.id.length>0)||Number.isSafeInteger(job.id),"Missing or invalid ID");
   assert.ok(!ids.has(String(job.id)),"Duplicate ID in snapshot");
   ids.add(String(job.id));
   assert.ok(typeof (ats==="lever"?job.text:job.title)==="string","Missing title");
   for(const [key,value] of Object.entries(job)){
    fields[key]??={present:0,types:[]};
    fields[key].present++;
    const type=value===null?"null":Array.isArray(value)?"array":typeof value;
    if(!fields[key].types.includes(type)) fields[key].types.push(type);
   }
  }
  if(ats==="greenhouse" && typeof payload.meta?.total==="number") assert.equal(jobs.length,payload.meta.total,"Snapshot count mismatch");
  console.log(JSON.stringify({ats,slug,count:jobs.length,elapsedMs:Math.round(performance.now()-start),bytes:Buffer.byteLength(raw),fields,sample:Object.fromEntries(Object.entries(jobs[0]).filter(([k])=>/^(id|internal_job_id|title|text|location|secondaryLocations|categories|publishedAt|first_published|updated_at|createdAt|workplaceType|isRemote|isListed|absolute_url|jobUrl|applyUrl|hostedUrl)$/.test(k)))},null,2));
 }catch(error){failures++;console.error(ats,slug,error.message);}
}
process.exitCode=failures?1:0;
