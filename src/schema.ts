import { z } from 'zod';
import {modelById, models,tasks,qualities} from './catalog.ts';
export const lineSchema=z.strictObject({
 modelId:z.string().refine(id=>modelById.has(id),'Unknown model'),
 requests:z.number().int().min(1).max(1000000000),
 inputTokens:z.number().int().min(1).max(1000000),
 outputTokens:z.number().int().min(0).max(1000000),
 task:z.enum(tasks), quality:z.enum(qualities),
 repeatedPrefix:z.number().min(0).max(100), batchable:z.number().min(0).max(100)
}).superRefine((line,ctx)=>{
 const model=modelById.get(line.modelId);
 if(model && (line.inputTokens+line.outputTokens>model.context || line.outputTokens>model.maxOutput))
   ctx.addIssue({code:'custom',message:'Token counts exceed this model’s supported context/output',path:['inputTokens']});
});
export const workloadSchema=z.array(lineSchema).min(1).max(8);
export type Workload=z.infer<typeof lineSchema>;
export const inferredFields=['modelId','requests','inputTokens','outputTokens','task','quality','repeatedPrefix','batchable'] as const;
export const intakeSchema=z.strictObject({lines:z.array(z.strictObject({line:lineSchema,inferred:z.array(z.enum(inferredFields))})).min(1).max(8)});
export const intakeJsonSchema={type:'object',additionalProperties:false,required:['lines'],properties:{lines:{type:'array',minItems:1,maxItems:8,items:{type:'object',additionalProperties:false,required:['line','inferred'],properties:{line:{type:'object',additionalProperties:false,required:inferredFields,properties:{modelId:{type:'string',enum:models.map(m=>m.id)},requests:{type:'integer'},inputTokens:{type:'integer'},outputTokens:{type:'integer'},task:{type:'string',enum:tasks},quality:{type:'string',enum:qualities},repeatedPrefix:{type:'number'},batchable:{type:'number'}}},inferred:{type:'array',items:{type:'string',enum:inferredFields}}}}}}};
export const leadSchema=z.strictObject({reportId:z.uuid(),email:z.email().max(254),company:z.string().max(100).optional(),role:z.string().max(100).optional(),spend:z.string().max(40).optional(),interest:z.enum(['report','alerts','call']),website:z.string().max(0).optional()});

