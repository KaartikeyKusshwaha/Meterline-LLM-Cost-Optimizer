import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateReport,calculateLine,listCost,scenario} from '../src/engine.ts';
import {modelById,rates,tier} from '../src/catalog.ts';
import {intakeSchema,type Workload} from '../src/schema.ts';
import {Store} from '../src/store.ts';
const line:Workload={modelId:'gpt-6.3-astra',requests:1000,inputTokens:2000,outputTokens:1000,task:'chat',quality:'frontier',repeatedPrefix:0,batchable:0};
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('list cost uses input and output per million',()=>close(listCost(line,modelById.get(line.modelId)!),56));
test('frontier requirement excludes lower task tiers',()=>assert.ok(calculateLine(line).options.every(o=>o.tier===3)));
test('cheapest option respects context and task tiers',()=>{const result=calculateLine({...line,quality:'cheapest'});assert.ok(result.optimized<=result.currentCost);assert.ok(result.options.every(o=>tier(modelById.get(o.id)!,'chat')>=1));});
test('cache includes 20% writes and 80% reads',()=>{const result=scenario({...line,repeatedPrefix:100},modelById.get(line.modelId)!);close(result.caching,11.36);});
test('short repeated prefix cannot claim savings',()=>close(scenario({...line,repeatedPrefix:10},modelById.get(line.modelId)!).caching,0));
test('batch only applies to eligible traffic',()=>close(scenario({...line,batchable:50},modelById.get(line.modelId)!).batch,14));
test('lever reconciliation proves no double counting',()=>{const r=calculateReport([{...line,quality:'balanced',repeatedPrefix:80,batchable:50}]);close(Object.values(r.savings).reduce((a,b)=>a+b,0),r.monthly);close(r.current-r.optimized,r.monthly);close(r.annual,r.monthly*12);close(r.committed,r.optimized*.2);});
test('cache and batch discounts are applied to remaining cost',()=>{const r=scenario({...line,repeatedPrefix:100,batchable:100},modelById.get(line.modelId)!);close(r.total,(r.base-r.caching)*.5);});
test('long context rates are calculated at applicable band',()=>{const r=rates(modelById.get('gpt-6.3-astra')!,300000);close(r.input,16);close(r.output,60);close(r.cache!,.8);});
test('multiple lines sum exactly',()=>{const r=calculateReport([line,{...line,requests:2000}]);close(r.current,168);});
test('invalid LLM model and range rejected',()=>{assert.equal(intakeSchema.safeParse({lines:[{line:{...line,modelId:'fictional'},inferred:[]}]}).success,false);assert.equal(intakeSchema.safeParse({lines:[{line:{...line,batchable:101},inferred:[]}]}).success,false);});
test('valid structured intake preserves inferred fields',()=>{const input={lines:[{line,inferred:['requests','quality']}]};assert.deepEqual(intakeSchema.parse(input),input);});
test('unknown fields cannot leak to public report',()=>assert.throws(()=>calculateReport([{...line,email:'test@example.invalid'}])));
test('storage atomic budget reservation and lead isolation',async()=>{const before=process.env.SQLITE_PATH;process.env.SQLITE_PATH=':memory:';const db=new Store();if(before===undefined)delete process.env.SQLITE_PATH;else process.env.SQLITE_PATH=before;assert.equal(await db.reserve('d',100,500),true);for(let i=0;i<4;i++)assert.equal(await db.reserve('d',100,500),true);assert.equal(await db.reserve('d',100,500),false);const r=calculateReport([line]);await db.saveReport('report',r);await db.saveLead({reportId:'report',email:'example@example.invalid',interest:'report'});assert.deepEqual(await db.getReport('report'),r);});

test('routing keeps 80 percent on an eligible balanced model while using economy on easy requests',()=>{const r=calculateLine({...line,modelId:'together-glm-5.3-flash',quality:'balanced'});assert.ok(r.savings.routing>0);close(r.savings.downgrade,0);close(r.currentCost-r.optimized,Object.values(r.savings).reduce((a,b)=>a+b,0));});
test('frontier workloads never route to lower tiers',()=>{const r=calculateLine(line);assert.equal(r.routingAlternative,null);close(r.savings.routing,0);});
test('intake calls only fixed free-tier model and validates structured response',async t=>{const {extractWorkload}=await import('../src/intake.ts');const expected={lines:[{line,inferred:['requests']}]};const fetchMock=t.mock.method(globalThis,'fetch',async (url: string,options:RequestInit)=>{assert.ok(url.includes('gemini-3.1-flash-lite:generateContent'));assert.equal(JSON.parse(String(options.body)).generationConfig.maxOutputTokens,2048);return new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(expected)}]}}]}),{status:200});});assert.deepEqual(await extractWorkload('Example test','synthetic-key'),expected);assert.equal(fetchMock.mock.callCount(),1);});
test('intake rejects invalid provider JSON and upstream failure',async t=>{const {extractWorkload}=await import('../src/intake.ts');const fetchMock=t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:'{"lines":[]}' }]}}]}),{status:200}));await assert.rejects(extractWorkload('Example test','synthetic-key'));fetchMock.mock.mockImplementation(async()=>new Response('',{status:503}));await assert.rejects(extractWorkload('Example test','synthetic-key'));});
test('a $0 caching line explains itself',()=>{
 const short=calculateLine({...line,inputTokens:3000,quality:'balanced',repeatedPrefix:60});
 close(short.savings.caching,0);assert.match(short.cacheNote!,/1800 tokens.*2048/);
 assert.equal(calculateLine({...line,repeatedPrefix:100}).cacheNote,null);
 assert.equal(calculateLine(line).cacheNote,null);
});
test('routing never suggests the model already recommended',()=>{
 const r=calculateLine({...line,modelId:'claude-fable-5-2',task:'classification',quality:'cheapest'});
 assert.notEqual(r.routingAlternative?.model,r.recommended);
});
test('same-model savings exclude any model change',()=>{
 const r=calculateReport([{...line,quality:'balanced',repeatedPrefix:100,batchable:50}]);
 const same=scenario({...line,repeatedPrefix:100,batchable:50},modelById.get(line.modelId)!);
 close(r.sameModel,same.base-same.total);assert.ok(r.sameModel<r.monthly);
});
