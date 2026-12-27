# Customer conversations

I talked to three people who tried the live tool, and each also answered the same ten questions in writing. The quotes come from their written answers. People are identified by initials or first name.

## Conversation 1

- **Name:** R.P.
- **Role and stage:** Software developer and third-year B.Tech student, building a personal project called Trenches
- **Approximate monthly LLM spend:** $0. Runs Qwen3.5 4B locally on Ollama and has used Groq's free tier, so R.P. is a possible future customer and not a current one.

**In their words**

- "The maths, yes: the Claude price checked out. But the big 99% saving depends on switching to much cheaper models, so I'd test their quality first."
- "'Claude Haiku 5.5 to Claude Haiku 5.5' looks like a bug."
- "I'd let people change the cache hit rate, and warn them before calculating that report links are public."
- "The 'describe it in your own words' box is really nice, it filled in my numbers correctly."

**Most surprising:** Price did not drive R.P.'s one switch. They left Groq "because the free limit was too small, not because of price", and their model "had to fit on a 6 GB graphics card".

**What it changed:** When the best choice is the current model, the report now says "Keep Claude Haiku 5.5". R.P. also noticed that the report called their model below the quality level and their setup fine at the same time. It now explains that no cheaper model meets the chosen level, and that moving up would cost more. A notice beside the Calculate button says that anyone with the link can see the report. An adjustable cache hit rate is not built yet.

## Conversation 2

- **Name:** Atharva
- **Role and stage:** Builds production agent systems at an early-stage startup, plus some freelance work
- **Approximate monthly LLM spend:** Not given. Uses Claude and OpenAI, mostly for coding agents and LLM features.

**In their words**

- "As a rough ceiling, not as a forecast."
- "A cheaper model that needs retries or manual fixes isn't cheaper."
- "I entered 60% and 30% repeated prefix, and prompt caching still shows $0. Explain why."
- "I wouldn't change a production model on it alone."

**Most surprising:** Atharva believed the arithmetic and still did not trust the headline, because almost all of the 99% saving "comes from swapping to a much cheaper model that nobody has tested on my task".

**What it changed:** This produced the biggest change. The report now separates what you save by keeping your models from what you save by switching, and marks the second as needing a test. In the example that is $5,489.60 against $20,108.50 a month. A $0 caching line now gives its reason, such as a prefix shorter than the model's minimum. Routing no longer suggests the model that is already recommended. The notes now say that the estimate assumes no existing caching or batch use, and equal token counts across models. Checking against a usage export and testing on real prompts are the next features to build.

## Conversation 3

- **Name:** Sanidhya
- **Role and stage:** Co-founder of Aperture, an early-stage automation agency building AI voice agents
- **Approximate monthly LLM spend:** Low today, mostly free tiers. Estimates about ₹50,000 a month for all AI APIs at full volume, of which the LLM is about ₹7,500.

**In their words**

- "Speed first, because a slow reply ruins a call, then accuracy and cost."
- "Limits have caught me out more than bills."
- "No speech pricing, which is most of my cost."
- "'Request a call' comes before the savings breakdown, so it feels like a sales pitch."

**Most surprising:** For a voice product the LLM is a small part of the AI bill, and most of it is speech. A tool that prices only LLM tokens misses the larger number. Sanidhya's best saving is also not on our list: pre-recording fixed script lines, "so we don't pay to generate the same audio on every call".

**What it changed:** The Meterline offer now comes after the workload breakdown, so people see the evidence before the pitch. Sanidhya also asked why caching showed $0, as Atharva did, and all three wanted the public link mentioned before calculating, so both were fixed first. Speech pricing and Groq-hosted models are not covered yet. Adding speech would mean a different unit, minutes and not tokens, so it is a product decision for later. Sanidhya also asked to paste a prompt or upload usage, because their average token counts are not something they know offhand.

## What all three agreed on

All three trusted the maths and doubted the 99% headline, because it depends on moving to an untested model. All three would use the tool for a quick estimate and share it, and two said they would not switch models on it alone.
