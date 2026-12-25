# Model tiers

1 Economy / 2 Balanced / 3 Frontier. These are judgment-based task-specific screening tiers, not equivalent accuracy guarantees. Task columns follow the engine order. Provider model documentation and benchmark pages are linked for each placement. Checked 2026-12-25.

| Model | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic | Evidence |
|---|---:|---:|---:|---:|---:|---:|---|
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | [Provider documentation](https://developers.openai.com/api/docs/models/compare?model=gpt-6-luna) |
| GPT-6.2 Sol | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://developers.openai.com/api/docs/models/compare?model=gpt-6-luna) |
| GPT-6 Luna | 1 | 2 | 1 | 1 | 1 | 1 | [Provider documentation](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | [Provider documentation](https://platform.claude.com/docs/en/models/overview) |
| Claude Opus 5.6 | 3 | 3 | 3 | 3 | 3 | 3 | [Provider documentation](https://platform.claude.com/docs/en/models/overview) |
| Claude Sonnet 5.6 | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://platform.claude.com/docs/en/models/overview) |
| Claude Sonnet 5.5 | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://platform.claude.com/docs/en/models/overview) |
| Claude Haiku 5.5 | 1 | 2 | 1 | 1 | 1 | 1 | [Provider documentation](https://platform.claude.com/docs/en/models/overview) |
| Gemini Carbon | 3 | 3 | 3 | 3 | 3 | 3 | [Provider documentation](https://aistudio.google.com/docs/models/gemini-4-carbon) |
| Gemini Hydrogen | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://aistudio.google.com/docs/models/gemini-4-hydrogen) |
| Gemini 3.1 Flash-Lite | 1 | 2 | 1 | 1 | 1 | 1 | [Provider documentation](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) |
| Mistral Large 4 | 2 | 3 | 2 | 3 | 2 | 3 | [Provider documentation](https://docs.mistral.ai/models/mistral-large-4-0) |
| Mistral Small 4 | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://docs.mistral.ai/models/mistral-small-4-0-26-03) |
| Ministral 3B | 1 | 1 | 1 | 1 | 1 | 1 | [Provider documentation](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek V4 Pro | 2 | 3 | 2 | 3 | 2 | 3 | [Provider documentation](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek V4.1 Flash | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://api-docs.deepseek.com/quick_start/pricing/) |
| Kimi K3 | 2 | 3 | 2 | 3 | 2 | 3 | [Provider documentation](https://www.together.ai/models/kimi-k3) |
| GLM 5.3 Flash | 2 | 3 | 2 | 2 | 2 | 2 | [Provider documentation](https://www.together.ai/models/glm-5-3-flash) |
| Qwen3.5 9B | 1 | 2 | 1 | 1 | 1 | 1 | [Provider documentation](https://www.together.ai/models/qwen3-5-9b) |

## Placement reasoning

- OpenAI Astra is the flagship for demanding work; Sol is positioned for coding and everyday agentic workflows; Luna is for focused high-volume tasks. Assign Sol higher confidence on simple structured extraction and Luna a balanced classification tier, screening it conservatively on long or complex tasks.
- Anthropic recommends Opus 5.6 as the starting point for most workloads, so it sits at frontier; Sonnet 5.6 takes the same balanced placement as Sonnet 5.5.
- Anthropic Fable is positioned for challenging reasoning and long-horizon work, Sonnet for the balance of speed and capability, Haiku for classification, extraction and routing. This supports balanced classification for Haiku and conservative economy grades elsewhere.
- Google Carbon is documented for complex engineering, accuracy and multi-step agents, Hydrogen for everyday work, Flash-Lite for simple data processing. The corresponding capability grades reflect these intended uses.
- Mistral Large is positioned for agentic coding and offers structured outputs, Small combines instruction and reasoning, and Ministral 3B is a compact edge model. Grant Large frontier placement only for documented agentic/code strengths and structured tasks; Small gets balanced general tiers. The 3B model remains economy across tasks.
- DeepSeek Pro and Flash support reasoning, JSON and tool calls. Pro is rated higher for demanding coding and agentic work based on flagship positioning; Flash stays balanced. Direct API publishes two models only.
- Together Kimi K3, GLM 5.3 Flash and Qwen3.5 9B have vendor documentation and benchmark pages. Kimi is rated higher for coding and agents, GLM serves routine use, and Qwen 9B is a small model; the tier values are conservative judgments before task-specific evaluation.

The classification tier is deliberately higher for many mid-range models because simple label extraction typically requires less reasoning than sustained agentic work. Requiring frontier filters to tier 3; balanced requires at least tier 2; cheapest accepts tier 1. Models must fit token limits. Routing applies to an assumed 20% of easy classification/chat/summarisation traffic when the current model meets the user’s quality need, and is excluded for frontier-only workloads. This is a hypothesis to validate with representative prompts, not an asserted benchmark score.
