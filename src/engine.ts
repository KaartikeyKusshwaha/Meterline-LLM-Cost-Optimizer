import {models,modelById,rates,tier,type Model} from './catalog.ts';
import {workloadSchema,type Workload} from './schema.ts';
export const CACHE_HIT=.8;
export const COMMIT_DISCOUNT=.2;
export const ROUTING_SPLIT=.2;
export const pricingDate='2026-12-25';
export const leverNames=['downgrade','routing','caching','batch'] as const;
export type Lever=typeof leverNames[number];
const required={frontier:3,balanced:2,cheapest:1};
export function listCost(line:Workload,model:Model) {
 const r=rates(model,line.inputTokens);
 return line.requests*(line.inputTokens*r.input+line.outputTokens*r.output)/1e6;
}
function fits(line:Workload,model:Model) {
 return line.inputTokens+line.outputTokens<=model.context && line.outputTokens<=model.maxOutput;
}
export function scenario(line:Workload,model:Model) {
 const base=listCost(line,model);
 const r=rates(model,line.inputTokens);
 const prefix=line.inputTokens*line.repeatedPrefix/100;
 const extraWrite=r.write??r.input;
 const cacheDelta=r.cache!==undefined&&prefix>=(model.minPrefix??Infinity)
  ? Math.max(0,line.requests*prefix*(r.input-CACHE_HIT*r.cache-(1-CACHE_HIT)*extraWrite)/1e6):0;
 const afterCache=base-cacheDelta;
 // Only combine cache + batch where explicitly documented. Mistral/Together do not stack in the estimate.
 const eligibleBase=model.provider==='Mistral'?base:afterCache;
 const batchDelta=eligibleBase*line.batchable/100*(model.batch??0);
 const cacheSavings=model.provider==='Mistral'?cacheDelta*(1-line.batchable/100):cacheDelta;
 return {base,caching:cacheSavings,batch:batchDelta,total:Math.max(0,base-cacheSavings-batchDelta)};
}
export function calculateLine(line:Workload) {
 const current=modelById.get(line.modelId)!;
 const cost=listCost(line,current);
 const eligible=models.filter(m=>fits(line,m)&&tier(m,line.task)>=required[line.quality]);
 const ranked=eligible.map(model=>({model,...scenario(line,model),tier:tier(model,line.task)})).sort((a,b)=>a.total-b.total||a.base-b.base||models.indexOf(a.model)-models.indexOf(b.model));
 const currentScenario=scenario(line,current);
 // A switch must not raise the list price, so skip candidates that only win through discounts.
 const switchTo=ranked.find(x=>x.base<=cost);
 const best=switchTo && switchTo.total<currentScenario.total ? switchTo:{model:current,...currentScenario,tier:tier(current,line.task)};
 // Routing is an alternative to replacing the model. Keep at least 80% on the original,
 // apply only to easy classification/chat/summarisation and never relax a frontier requirement.
 const routingCandidate=line.quality!=='frontier'&&tier(current,line.task)>=required[line.quality]&&['chat','classification','summarisation'].includes(line.task)
 ? models.filter(m=>m.id!==current.id&&fits(line,m)&&tier(m,line.task)>=1).map(model=>({model,...scenario(line,model)})).filter(item=>item.base<cost).sort((a,b)=>a.total-b.total)[0]:undefined;
 const routedTotal=routingCandidate?currentScenario.total*(1-ROUTING_SPLIT)+routingCandidate.total*ROUTING_SPLIT:Infinity;
 // Use routing when current is otherwise the recommendation, or when the current model already satisfies quality
 // and the fully optimised routing scenario beats a full switch.
 const route=!!routingCandidate&&routedTotal<best.total;
 const chosen=route?current:best.model;
 const shares=route?[{model:current,weight:1-ROUTING_SPLIT},{model:routingCandidate!.model,weight:ROUTING_SPLIT}]:[{model:chosen,weight:1}];
 const sum=(key:'base'|'caching'|'batch'|'total')=>shares.reduce((s,p)=>s+scenario(line,p.model)[key]*p.weight,0);
 const downgrade=route?0:cost-best.base;
 const routing=route?cost-sum('base'):0;
 const savings={downgrade:Math.max(0,downgrade),routing:Math.max(0,routing),caching:sum('caching'),batch:sum('batch')};
 const optimized=sum('total');
 const options=ranked.slice(0,3).map(x=>({id:x.model.id,name:x.model.name,provider:x.model.provider,tier:x.tier,monthly:x.total,input:rates(x.model,line.inputTokens).input,output:rates(x.model,line.inputTokens).output,source:x.model.source}));
 return {line,current:current.name,recommended:route?current.name+' + '+routingCandidate!.model.name:chosen.name,routingAlternative:routingCandidate?{model:routingCandidate.model.name,split:ROUTING_SPLIT,monthlySavings:Math.max(0,currentScenario.total-routedTotal)}:null,reason:route?'Keep 80% on the current model and route 20% of demonstrably easy requests to a cheaper model after evaluation.':chosen.id!==current.id?'Lowest estimated cost among fitting models at the requested quality tier.':tier(current,line.task)<required[line.quality]?'Current model is below the selected quality tier; review the eligible alternatives before changing.':'Keep this model and use eligible pricing levers.',currentCost:cost,optimized,savings,options};
}
export function calculateReport(input:unknown) {
 const workloads=workloadSchema.parse(input);
 const lines=workloads.map(calculateLine);
 const current=lines.reduce((s,l)=>s+l.currentCost,0),optimized=lines.reduce((s,l)=>s+l.optimized,0);
 const savings=Object.fromEntries(leverNames.map(key=>[key,lines.reduce((s,l)=>s+l.savings[key],0)])) as Record<Lever,number>;
 return {lines,current,optimized,monthly:Math.max(0,current-optimized),annual:Math.max(0,current-optimized)*12,committed:optimized*COMMIT_DISCOUNT,savings,pricingDate};
}
export type Report=ReturnType<typeof calculateReport>;



