---
title: Claude Opus 5.6 or GPT-6.3 Astra: Which One Should You Use?
description: Every Claude Opus 5.6 benchmark next to GPT-6.3 Astra and Gemini 4 Neon, the price per task, and what it refuses to do.
topic: AI models
date: 2026-12-22
updated: 2026-12-27
medium: 8c17ded57d6b
coverAlt: Claude Opus 5.6 vs GPT-6.3 Astra and Gemini 4 Neon, with FrontierCode scores of 57.6%, 44.1% and 46.2%
metaTitle: Claude Opus 5.6 vs GPT-6.3 Astra: Benchmarks and Price
metaDescription: Claude Opus 5.6 benchmarks against GPT-6.3 Astra and Gemini 4 Neon, exactly as published, plus price, cost per task, safeguards and independent tests.
intro: Opus 5.6 came out on 21 December 2026. Here is every published score next to GPT-6.3 Astra and Gemini 4 Neon, what a task really costs, and where independent testers disagree.
short: Claude Opus 5.6 beats GPT-6.3 Astra on all eight benchmarks they share in Anthropic's table, at half the price per token. Independent tests are closer: Artificial Analysis ranks Opus 5.6 first, and Vals AI ranks GPT-6.3 Astra first.
---

## Claude Opus 5.6 is out

Anthropic released Claude Opus 5.6 on 21 December 2026, together with the smaller Claude Sonnet 5.6. It costs the same as Opus 5.5, and in Anthropic's own table it beats GPT-6.3 Astra on all eight benchmarks where both have a score.

Gemini 4 Neon beats it on one, and there are a few kinds of work it now hands to an older model. Here are the numbers exactly as they were published, then the price, the limits, and what people outside Anthropic measured.

## Opus 5.6 vs GPT-6.3 Astra: every benchmark

These are all the scores in Anthropic's announcement for these five models. I changed nothing and left nothing out.

| Benchmark | Opus 5.6 | Opus 5.5 | Fable 5.2 | GPT-6.3 Astra | Gemini 4 Neon |
|---|---|---|---|---|---|
| FrontierCode 2.0 Main | 57.6%* | 47.3% | 50.2%* | 44.1% | 46.2%† |
| Terminal-Bench 4.1 | 73.0% | 69.2% | 68.0% | 67.3% | 65.2% |
| Terminal-Bench-Science 0.1 | 79.3% | 58.7% | 74.6% | 78.9% | 70.5% |
| Harvey LAB 2.0 (Elo) | 2219 | 2031 | 2132 | 1996 | 1719 |
| AA Intelligence Index v5.1 | 65 | 55 | 62 | 61 | 59 |
| AutomationBench 1.5 | 63.0% | 27.0% | 45.0% | 45.0% | 71.0% |
| HealthBench Professional | 76.7% | 71.4% | 71.1% | 72.0% | 75.1% |
| BenchCAD 2.1 (with tools) | 91.4% | 65.3% | 83.5% | – | – |
| RoboDojo Sim | 82.2% | 39.4% | 64.9% | 75.5% | 44.2% |
| CVE Rediscovery | 91.2% | 81.2% | 91.0%‡ | – | – |
| Computational materials science | 56.6 | 46.3 | 54.1 | – | – |

Source: [Anthropic, "Introducing Claude Opus 5.6 and Claude Sonnet 5.6"](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6). In its words, "scores are at each model's highest effort setting where reported". The marks mean: * Xhigh effort, † High effort, ‡ Claude Mythos 5.2 instead of Fable 5.2. A dash means no score was given.

![Bar chart of six benchmarks. Opus 5.6 leads GPT-6.3 Astra on all six. Gemini 4 Neon leads on business workflows with 71.0% against 63.0% for Opus 5.6.](fig01.png)
*The six percentage scores that all three companies' models have. Gemini 4 Neon wins one of them.*

Three things I'd keep in mind while reading that table:

- **Anthropic made it.** It ran the RoboDojo tests itself, for every model. CVE Rediscovery and the materials science test are its own internal tests, and CVE Rediscovery ran with the safety filters off, so you won't get that version.
- **Some gaps are tiny.** On Terminal-Bench-Science it's 79.3% against 78.9%. I wouldn't pick a model over that.
- **The scores use top effort, and you start on medium.** Medium still does well: on FrontierCode it scores 56%, where Opus 5.5 on medium got 31%.

## Claude Opus 5.6 price vs GPT-6.3 Astra

| | Opus 5.6 | GPT-6.3 Astra | Gemini 4 Neon |
|---|---|---|---|
| Input, per 1M tokens | $4 | $8 | $3 |
| Output, per 1M tokens | $20 | $40 | $15 |
| Context window | 1M tokens | 1.05M tokens | 1.05M tokens |
| Max output | 128K tokens | 128K tokens | 65K tokens |
| Released | 21 Dec 2026 | 11 Dec 2026 | November 2026 |

Sources: [Anthropic](https://platform.claude.com/docs/en/models/opus-5-6/overview), [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [Google](https://ai.google.dev/gemini-api/docs/models/gemini-4-neon). GPT-6.3 Astra goes up to $16 and $60 when a request has more than 272,000 input tokens.

So Opus 5.6 is half the price of GPT-6.3 Astra per token. That doesn't mean half the bill, because a model that thinks longer uses more tokens. Artificial Analysis measured what one task in its test costs at each effort level:

| Model and effort | Score | Cost per task |
|---|---|---|
| Opus 5.6, max | 65 | $11.37 |
| Opus 5.6, xhigh | 62 | $3.35 |
| Opus 5.6, high | 61 | $2.12 |
| Opus 5.6, medium | 59 | $1.58 |
| GPT-6.3 Astra, max | 61 | $8.06 |
| GPT-6.3 Astra, xhigh | 59 | $3.37 |

Source: [Artificial Analysis comparison](https://artificialanalysis.ai/models/comparisons/claude-opus-5-6-vs-gpt-6-3-astra), Intelligence Index v5.1, read on 22 December 2026.

This is the table I'd look at before choosing. On max, Opus 5.6 costs more per task than GPT-6.3 Astra. On high it gets the same 61 for about a quarter of the money. I also turned this table into [a 20 second video with one prompt](https://www.yrevash.com/blog/claude-animation-video-prompts).

## What Opus 5.6 won't do

Some requests get passed to an older model. The Claude apps do this by themselves and tell you; in the API you have to turn it on. Anthropic lists four areas:

- **Cybersecurity:** most security work, like penetration testing and malware analysis. Writing secure software should work as usual.
- **Biology:** some advanced research, such as virology and toxicology.
- **Cryptography and some maths:** most research in cryptography, number theory, complexity theory and quantum algorithms.
- **LLM pretraining:** research on training data, tokenizers, architectures, optimizers and scaling. Fine-tuning and normal machine learning are meant to be fine.

Anthropic says each of these touches under 0.5% of sessions, and that the filters are strict on purpose: it "would rather start too strict" and loosen them later.

If you call the API, check your code before you switch. Your account needs 30-day data retention unless it has been approved for zero retention. Thinking is always on, so a request with `thinking: {"type": "disabled"}` returns a 400 error, and sending `temperature`, `top_p` or `top_k` can return one too. Opus 5.5 has some of these rules already, so moving from Opus 5 or older is the bigger jump. The [migration guide](https://platform.claude.com/docs/en/models/opus-5-6/migration-guide) lists everything.

## What independent tests say

Outside Anthropic's own page, the picture is closer.

- **Vals AI puts it third.** On the [Vals Index](https://www.vals.ai/benchmarks/vals_index), GPT-6.3 Astra has 71.74%, Claude Fable 5.2 has 70.35% and Opus 5.6 has 70.03%. Opus 5.6 was run on high effort there, and its margin of error is 1.22 points, so the three are very close.
- **It's cheaper in that test.** [Vals](https://www.vals.ai/models/anthropic_claude-opus-5-6) lists $10.98 per test for Opus 5.6 and $19.70 for GPT-6.3 Astra.
- **One result flips.** Anthropic has Opus 5.6 just ahead on Terminal-Bench-Science, 79.3% to 78.9%. Artificial Analysis ran the same benchmark and has GPT-6.3 Astra ahead, 82.9% to 77.6%.

That's normal. Different testers use different settings, and it's a good reason not to trust one table, including the one at the top of this post.

## Which one should you use?

Going only by these numbers:

- **Coding:** Opus 5.6. Its lead on FrontierCode is the biggest gap over GPT-6.3 Astra among the coding tests.
- **Business workflows:** try Gemini 4 Neon first. It wins AutomationBench and costs the least per token.
- **Security, cryptography or LLM pretraining work:** check the limits above first, because Opus 5.6 may hand your request to an older model.
- **Already on Opus 5.5:** the price is the same and every score in the table went up. Test your API calls before you switch.

**My own test, 26 December 2026:** I gave both models one prompt for [a game like Subway Surfers](https://www.yrevash.com/blog/claude-prompt-subway-surfers-game) and played the results without knowing which was which. I liked the Opus 5.6 game more, but GPT-6.3 Astra finished in 16 minutes and Opus took 68. It's one game and one try each.

One more thing you should know: I used Claude to help research and write this post, and Claude is made by Anthropic. That's why every number links to where it came from.

## Quick answers

**When was Claude Opus 5.6 released?**

On 21 December 2026, together with Claude Sonnet 5.6.

**How much does Claude Opus 5.6 cost?**

$4 per million input tokens and $20 per million output tokens, the same as Opus 5.5. In the Claude apps it comes with the paid plans. Free users get Sonnet 5.6.

**Is Claude Opus 5.6 better than GPT-6.3 Astra?**

In Anthropic's table, yes, on all eight benchmarks they share. Independent tests are mixed: Artificial Analysis puts Opus 5.6 first with 65 against 61, and Vals AI puts GPT-6.3 Astra first with 71.74% against 70.03%.

**What is the context window of Claude Opus 5.6?**

1 million tokens, with up to 128,000 tokens of output.

**What is the API name of Claude Opus 5.6?**

`claude-opus-5-6`. It is also on Amazon Web Services, Google Cloud and Microsoft Foundry.
