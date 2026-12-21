import express from 'express';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {models} from './catalog.ts';
import {calculateReport} from './engine.ts';
import {leadSchema} from './schema.ts';
import {extractWorkload,MAX_DESCRIPTION,RESERVATION_CENTS} from './intake.ts';
import {Store} from './store.ts';
const app=express();
const store=new Store();
const publicOrigin=process.env.PUBLIC_ORIGIN??'http://localhost:3000';
if(process.env.TRUST_PROXY==='1') app.set('trust proxy',1);
app.disable('x-powered-by');
app.use((req,res,next)=>{
 res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"});
 if(req.method==='POST'&&req.get('origin')&&req.get('origin')!==publicOrigin){res.status(403).json({error:'Invalid origin'});return;}
 next();
});
app.use(express.json({limit:'32kb'}));
const html=readFileSync('public/index.html','utf8');
const money=(n:number)=>Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const ip=(req:express.Request)=>req.ip??'unknown';
const uuid=/^[0-9a-f-]{36}$/i;
app.get('/api/models',(_req,res)=>res.json(models));
app.post('/api/intake',async(req,res)=>{
 const description=req.body?.description;
 if(typeof description!=='string'||!description.trim()||description.length>MAX_DESCRIPTION){res.status(400).json({error:'Enter a description of 1–1800 characters.'});return;}
 if(!process.env.GEMINI_API_KEY){res.status(503).json({error:'AI intake is unavailable. Enter your workload manually below.'});return;}
 if(!await store.limit(ip(req),'intake',4)){res.status(429).json({error:'Intake limit reached. Continue manually.'});return;}
 const today=new Date().toISOString().slice(0,10);
 if(!await store.reserve('intake-budget:'+today,RESERVATION_CENTS,500)){res.status(429).json({error:'Daily AI budget reached. Continue manually.'});return;}
 try{res.json(await extractWorkload(description,process.env.GEMINI_API_KEY));}
 catch{res.status(502).json({error:'AI could not reliably read this workload. Continue manually.'});}
});
app.post('/api/reports',async(req,res)=>{
 if(!await store.limit(ip(req),'report',30)){res.status(429).json({error:'Report limit reached. Try later.'});return;}
 let report;try{report=calculateReport(req.body?.lines);}catch{res.status(400).json({error:'Check your workload: valid model, token limits, and numeric ranges are required.'});return;}
 const id=randomUUID();await store.saveReport(id,report);res.status(201).json({id,report});
});
app.get('/api/reports/:id',async(req,res)=>{
 const report=uuid.test(req.params.id)?await store.getReport(req.params.id):null;
 if(!report){res.status(404).json({error:'Report not found.'});return;}res.json(report);
});
app.post('/api/leads',async(req,res)=>{
 if(!await store.limit(ip(req),'lead',5)){res.status(429).json({error:'Too many requests. Try later.'});return;}
 const parsed=leadSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:'Enter a valid email and contact details.'});return;}
 const lead=parsed.data;
 if(!await store.getReport(lead.reportId)){res.status(404).json({error:'Report not found.'});return;}
 await store.saveLead(lead);
 let sent=false;
 if(process.env.RESEND_API_KEY&&process.env.EMAIL_FROM){
  try{const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.EMAIL_FROM,to:[lead.email],subject:'Your Trimline cost report',text:'View your report: '+publicOrigin+'/r/'+lead.reportId}),signal:AbortSignal.timeout(10000)});sent=result.ok;}catch{/* Saved lead remains usable. */}
 }
 res.json({saved:true,sent});
});
app.get('/r/:id/og.png',async(req,res)=>{
 const report=uuid.test(req.params.id)?await store.getReport(req.params.id):null;if(!report){res.sendStatus(404);return;}
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102b29"/><rect x="60" y="60" width="1080" height="510" rx="26" fill="#183d38"/><g fill="#c9f36b" font-family="sans-serif"><text x="108" y="155" font-size="42" font-weight="bold">trimline.</text><text x="108" y="340" font-size="108" font-weight="bold">'+money(report.annual)+'</text></g><g fill="#ecf9f0" font-family="sans-serif"><text x="110" y="395" font-size="36">potential annual LLM savings</text><text x="110" y="505" font-size="27">A free cost report by Meterline</text></g></svg>';
 res.type('png').set('Cache-Control','public,max-age=86400').send(await sharp(Buffer.from(svg)).png().toBuffer());
});
app.get('/r/:id',async(req,res)=>{
 const report=uuid.test(req.params.id)?await store.getReport(req.params.id):null;if(!report){res.status(404).send('Report not found');return;}
 const url=publicOrigin+'/r/'+req.params.id;
 const meta='<meta property="og:title" content="'+money(report.annual)+' potential annual LLM savings"><meta property="og:description" content="See the model and pricing changes in this Trimline report."><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+url+'/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Trimline cost report"><meta name="twitter:image" content="'+url+'/og.png">';
 res.type('html').send(html.replace('<!-- social -->',meta));
});
app.use(express.static('public'));
app.get('/',(_req,res)=>res.type('html').send(html));
app.use((err:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{
 console.error('Request failed',err instanceof Error?err.name:'unknown');
 res.status(500).json({error:'Something went wrong. Please try again.'});
});
app.listen(Number(process.env.PORT??3000),()=>console.log('Trimline running on port '+(process.env.PORT??3000)));

