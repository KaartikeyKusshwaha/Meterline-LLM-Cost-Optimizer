import {ogSvg} from '../src/og.ts';
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import type {Server} from 'node:http';
import type {AddressInfo} from 'node:net';
import {createApp,clientIp} from '../src/app.ts';
import {Store} from '../src/store.ts';
import {calculateLine} from '../src/engine.ts';
import {models} from '../src/catalog.ts';
import {extractWorkload,RESERVATION_CENTS,DAILY_CAP_CENTS,MAX_OUTPUT_TOKENS,SYSTEM_PROMPT,MAX_DESCRIPTION} from '../src/intake.ts';
import {intakeJsonSchema,type Workload} from '../src/schema.ts';

const line:Workload={modelId:'gpt-6.3-astra',requests:100000,inputTokens:2000,outputTokens:400,task:'chat',quality:'balanced',repeatedPrefix:30,batchable:20};
let server:Server,base='';
before(async()=>{
 delete process.env.GEMINI_API_KEY;delete process.env.RESEND_API_KEY;process.env.SQLITE_PATH=':memory:';
 server=createApp(new Store()).listen(0);
 await new Promise(done=>server.once('listening',done));
 base='http://127.0.0.1:'+(server.address() as AddressInfo).port;
});
after(()=>{server.close();});
const post=(path:string,body:unknown)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
const create=async()=>(await (await post('/api/reports',{lines:[line]})).json()) as {id:string};

test('public report never contains lead email or company',async()=>{
 const {id}=await create();
 const saved=await post('/api/leads',{reportId:id,email:'private@example.invalid',company:'Secret Co',interest:'report'});
 assert.equal(saved.status,200);
 const publicBody=await (await fetch(base+'/api/reports/'+id)).text()+await (await fetch(base+'/r/'+id)).text();
 assert.ok(!publicBody.includes('private@example.invalid')&&!publicBody.includes('Secret Co'));
});
test('shared report has social tags and a PNG preview',async()=>{
 const {id}=await create();
 assert.match(await (await fetch(base+'/r/'+id)).text(),/og:image[\s\S]*twitter:card/);
 const image=Buffer.from(await (await fetch(base+'/r/'+id+'/og.png')).arrayBuffer());
 assert.equal(image.subarray(1,4).toString(),'PNG');
});
test('intake without a key falls back to the manual form',async()=>{
 const res=await post('/api/intake',{description:'40k support chats a month'});
 assert.equal(res.status,503);assert.match(((await res.json()) as {error:string}).error,/manually/);
});
test('over-long descriptions are rejected',async()=>assert.equal((await post('/api/intake',{description:'x'.repeat(MAX_DESCRIPTION+1)})).status,400));
test('invalid workloads and emails are rejected',async()=>{
 assert.equal((await post('/api/reports',{lines:[{...line,requests:-1}]})).status,400);
 const {id}=await create();
 assert.equal((await post('/api/leads',{reportId:id,email:'not-an-email',interest:'report'})).status,400);
});
test('lead form is rate limited per IP',async()=>{
 let status=0;for(let i=0;i<8;i++)status=(await post('/api/leads',{})).status;
 assert.equal(status,429);
});
test('cross-origin posts are refused',async()=>{
 const res=await fetch(base+'/api/reports',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://evil.example'},body:'{}'});
 assert.equal(res.status,403);
});
test('reservation covers the worst-case intake price and keeps the daily cap at $5',()=>{
 // A byte per token is a deliberately pessimistic bound for the prompt, schema and description.
 const inputTokens=Buffer.byteLength(SYSTEM_PROMPT+JSON.stringify(intakeJsonSchema))+MAX_DESCRIPTION*4;
 const dollars=(inputTokens*.25+MAX_OUTPUT_TOKENS*1.5)/1e6;
 assert.ok(dollars*2<=RESERVATION_CENTS/100,String(dollars));
 assert.equal(DAILY_CAP_CENTS,500);
});
test('catalog covers six providers with at least three models each except DeepSeek',()=>{
 const count=new Map<string,number>();for(const m of models)count.set(m.provider,(count.get(m.provider)??0)+1);
 assert.ok(count.size>=6);
 for(const [provider,n] of count)assert.ok(n>=(provider==='DeepSeek'?2:3),provider);
});
test('a switch never raises the list price',()=>{
 for(const model of models){const r=calculateLine({...line,modelId:model.id,inputTokens:1000,quality:'cheapest',batchable:100});assert.ok(r.savings.downgrade>=0&&r.optimized<=r.currentCost+1e-9,model.id);}
});

test('share image draws its text as paths, so it needs no system fonts',()=>{
 const svg=ogSvg('$79,811');
 assert.ok(!svg.includes('<text'));
 assert.equal(svg.match(/<path /g)?.length,4);
});

test('the Cloudflare address is trusted only on Render',()=>{
 assert.equal(clientIp('1.1.1.1','2.2.2.2',true),'1.1.1.1');
 assert.equal(clientIp('1.1.1.1','2.2.2.2',false),'2.2.2.2');
 assert.equal(clientIp(undefined,'2.2.2.2',true),'2.2.2.2');
});
test('intake rejects a reply in which every field was guessed',async t=>{
 const line={modelId:'gpt-6-luna',requests:10000,inputTokens:1000,outputTokens:250,task:'chat',quality:'balanced',repeatedPrefix:0,batchable:0};
 const reply=(inferred:string[])=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({lines:[{line,inferred}]})}]}}]}));
 let inferred=Object.keys(line);
 t.mock.method(globalThis,'fetch',async()=>reply(inferred));
 await assert.rejects(extractWorkload('banana purple','key'));
 inferred=inferred.filter(field=>field!=='requests');
 assert.equal((await extractWorkload('10000 requests','key')).lines.length,1);
});
test('intake retries one brief provider failure and no more',async t=>{
 const line={modelId:'gpt-6-luna',requests:10000,inputTokens:1000,outputTokens:250,task:'chat',quality:'balanced',repeatedPrefix:0,batchable:0};
 let calls=0,failures=1;
 t.mock.method(console,'error',()=>{});
 t.mock.method(globalThis,'fetch',async()=>++calls<=failures?new Response('',{status:503}):new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({lines:[{line,inferred:[]}]})}]}}]})));
 assert.equal((await extractWorkload('10000 chats','key')).lines.length,1);
 assert.equal(calls,2);
 calls=0;failures=9;
 await assert.rejects(extractWorkload('10000 chats','key'));
 assert.equal(calls,2);
});
