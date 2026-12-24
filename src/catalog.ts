export const tasks = ['chat','classification','summarisation','code','rag','agentic'] as const;
export const qualities = ['frontier','balanced','cheapest'] as const;
export type Task = typeof tasks[number];
export type Quality = typeof qualities[number];
export type Tier = 1 | 2 | 3;
export interface Model {
  id: string; name: string; provider: string; input: number; output: number;
  cache?: number; write?: number; minPrefix?: number; batch?: number;
  context: number; maxOutput: number; tiers: readonly Tier[]; source: string; evidence: string;
}
const openai='https://developers.openai.com/api/docs/pricing';
const claude='https://platform.claude.com/docs/en/about-claude/pricing';
const gemini='https://aistudio.google.com/docs/pricing';
const deepseek='https://api-docs.deepseek.com/quick_start/pricing/';
const together='https://www.together.ai/pricing';
const all=[3,3,3,3,3,3] as const;
const balanced=[2,3,2,2,2,2] as const;
const small=[1,2,1,1,1,1] as const;
export const models: Model[] = [
 {id:'gpt-6.3-astra',name:'GPT-6.3 Astra',provider:'OpenAI',input:8,output:40,cache:.4,write:10,minPrefix:1024,batch:.5,context:1050000,maxOutput:128000,tiers:all,source:openai,evidence:'https://developers.openai.com/api/docs/models/compare?model=gpt-6-luna'},
 {id:'gpt-6.2-sol',name:'GPT-6.2 Sol',provider:'OpenAI',input:2,output:10,cache:.1,write:2.5,minPrefix:1024,batch:.5,context:1050000,maxOutput:128000,tiers:balanced,source:openai,evidence:'https://developers.openai.com/api/docs/models/compare?model=gpt-6-luna'},
 {id:'gpt-6-luna',name:'GPT-6 Luna',provider:'OpenAI',input:.1,output:.5,cache:.01,write:.125,minPrefix:1024,batch:.5,context:1050000,maxOutput:128000,tiers:small,source:openai,evidence:'https://developers.openai.com/api/docs/models/gpt-6-luna'},
 {id:'claude-fable-5-2',name:'Claude Fable 5.2',provider:'Anthropic',input:8,output:40,cache:.2,write:10,minPrefix:512,batch:.5,context:1000000,maxOutput:128000,tiers:all,source:claude,evidence:'https://platform.claude.com/docs/en/models/overview'},
 {id:'claude-opus-5-6',name:'Claude Opus 5.6',provider:'Anthropic',input:4,output:20,cache:.2,write:5,minPrefix:512,batch:.5,context:1000000,maxOutput:128000,tiers:all,source:claude,evidence:'https://platform.claude.com/docs/en/models/overview'},
 {id:'claude-sonnet-5-6',name:'Claude Sonnet 5.6',provider:'Anthropic',input:2,output:10,cache:.1,write:2.5,minPrefix:512,batch:.5,context:1000000,maxOutput:128000,tiers:balanced,source:claude,evidence:'https://platform.claude.com/docs/en/models/overview'},
 {id:'claude-sonnet-5-5',name:'Claude Sonnet 5.5',provider:'Anthropic',input:2,output:10,cache:.1,write:2.5,minPrefix:512,batch:.5,context:1000000,maxOutput:128000,tiers:balanced,source:claude,evidence:'https://platform.claude.com/docs/en/models/overview'},
 {id:'claude-haiku-5-5',name:'Claude Haiku 5.5',provider:'Anthropic',input:.1,output:.5,cache:.01,write:.125,minPrefix:512,batch:.5,context:1000000,maxOutput:128000,tiers:small,source:claude,evidence:'https://platform.claude.com/docs/en/models/overview'},
 {id:'gemini-4-carbon',name:'Gemini Carbon',provider:'Google',input:4,output:20,cache:.2,minPrefix:2048,batch:.5,context:1000000,maxOutput:1000000,tiers:all,source:gemini,evidence:'https://aistudio.google.com/docs/models/gemini-4-carbon'},
 {id:'gemini-4-hydrogen',name:'Gemini Hydrogen',provider:'Google',input:1.5,output:7.5,cache:.075,minPrefix:2048,batch:.5,context:1000000,maxOutput:1000000,tiers:balanced,source:gemini,evidence:'https://aistudio.google.com/docs/models/gemini-4-hydrogen'},
 {id:'gemini-3.1-flash-lite',name:'Gemini 3.1 Flash-Lite',provider:'Google',input:.25,output:1.5,batch:.5,context:1000000,maxOutput:64000,tiers:small,source:gemini,evidence:'https://aistudio.google.com/docs/models/gemini-3.1-flash-lite'},
 {id:'mistral-large-4-0',name:'Mistral Large 4',provider:'Mistral',input:.7,output:2.1,cache:.07,minPrefix:1024,batch:.5,context:1000000,maxOutput:128000,tiers:[2,3,2,3,2,3],source:'https://docs.mistral.ai/models/mistral-large-4-0',evidence:'https://docs.mistral.ai/models/mistral-large-4-0'},
 {id:'mistral-small-2603',name:'Mistral Small 4',provider:'Mistral',input:.15,output:.6,batch:.5,context:256000,maxOutput:64000,tiers:balanced,source:'https://docs.mistral.ai/models/mistral-small-4-0-26-03',evidence:'https://docs.mistral.ai/models/mistral-small-4-0-26-03'},
 {id:'ministral-3b-2512',name:'Ministral 3B',provider:'Mistral',input:.1,output:.1,batch:.5,context:256000,maxOutput:32000,tiers:[1,1,1,1,1,1],source:'https://docs.mistral.ai/models/ministral-3-3b-25-12',evidence:'https://docs.mistral.ai/models/ministral-3-3b-25-12'},
 {id:'deepseek-v4-pro',name:'DeepSeek V4 Pro',provider:'DeepSeek',input:1.32,output:3.96,cache:.044,minPrefix:1024,context:1000000,maxOutput:384000,tiers:[2,3,2,3,2,3],source:deepseek,evidence:deepseek},
 {id:'deepseek-flash',name:'DeepSeek V4.1 Flash',provider:'DeepSeek',input:.3,output:1.2,cache:.006,minPrefix:1024,context:1000000,maxOutput:384000,tiers:balanced,source:deepseek,evidence:deepseek},
 {id:'together-kimi-k3',name:'Kimi K3',provider:'Together AI',input:3,output:15,cache:.3,minPrefix:2048,context:1000000,maxOutput:32000,tiers:[2,3,2,3,2,3],source:together,evidence:'https://www.together.ai/models/kimi-k3'},
 {id:'together-glm-5.3-flash',name:'GLM 5.3 Flash',provider:'Together AI',input:.15,output:.5,cache:.03,minPrefix:2048,context:1000000,maxOutput:32000,tiers:balanced,source:together,evidence:'https://www.together.ai/models/glm-5-3-flash'},
 {id:'together-qwen3.5-9b',name:'Qwen3.5 9B',provider:'Together AI',input:.17,output:.25,context:262144,maxOutput:32000,tiers:small,source:together,evidence:'https://www.together.ai/models/qwen3-5-9b'}
];
export const modelById = new Map(models.map(model=>[model.id,model]));
export function tier(model:Model, task:Task):Tier { return model.tiers[tasks.indexOf(task)]; }
export function rates(model:Model, inputTokens:number) {
  const inputMultiplier=model.provider==='OpenAI'&&inputTokens>272000?2:model.id==='claude-haiku-5-5'&&inputTokens>100000?5:1;
  const outputMultiplier=model.provider==='OpenAI'&&inputTokens>272000?1.5:inputMultiplier;
  return { input:model.input*inputMultiplier, output:model.output*outputMultiplier, cache:model.cache===undefined?undefined:model.cache*inputMultiplier, write:model.write===undefined?undefined:model.write*inputMultiplier };
}

