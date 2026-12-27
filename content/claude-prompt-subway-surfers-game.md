---
title: 6 Lines to Add to Any Claude Prompt When You Want a Real Game
description: One prompt, two 3D games like Subway Surfers on a Mumbai local train. The six lines you can reuse, the full prompt, and which AI model made the better game.
topic: AI models
date: 2026-12-26
medium: c775a28f6f59
coverAlt: I made my own runner like Subway Surfers with 1 prompt, 6 lines to copy, beside two cartoon ticket checkers chasing students
metaTitle: 6 Claude Prompt Lines to Make a Subway Surfers Style Game
metaDescription: Make a game like Subway Surfers with one AI prompt. Six lines to copy, the full prompt, and Claude Opus 5.6 vs GPT-6.3 Astra: play both games.
intro: One prompt, two 3D runners on a Mumbai local train, and the six lines you can reuse for your own game.
madeWith: Claude Opus 5.6, GPT-6.3 Astra, Claude Code, Codex, Three.js.
short: To make a game like Subway Surfers with one AI prompt, name a game everyone knows, pick one star, make losing the funniest part, list what matters most in order, ask for a way through every time, and tell the model to test its own work.
---

I typed one prompt and got a full 3D game like Subway Surfers, set on a Mumbai local train line. You're a college student without a ticket. The ticket checker has seen you. Run.

I gave the same prompt to two models, Claude Opus 5.6 and GPT-6.3 Astra, so I have two games. Each had one message and no second try. Nobody fixed the code by hand.

![A student runs from a ticket checker past a market with red buses, trips and runs beside a train](clip-opus.mp4)
*One of the two games. A bot is pressing the keys here.*

You can play both now, on a laptop or a phone: [Patil's game](https://www.yrevash.com/without-ticket/patil) and [Chhedi Lal's game](https://www.yrevash.com/without-ticket/chhedi-lal). I'll tell you which model made which at the end, so pick your favourite first. I played them without knowing.

Below are the six lines from my prompt that you can reuse for any game, and what each model did with them. The full prompt is at the bottom.

## 1. Start with a game everyone already knows

```prompt
Build a complete 3D endless runner for the browser, in the style of Subway Surfers, set on a Mumbai local train line.
```

The first idea on the table was something original, and I said no. If people don't know the game, you have to explain it. Everyone knows this one: Subway Surfers has more than a billion installs on Google Play.

Take the game they know, then move it somewhere you know. Mine has Dadar and Churchgate, red buses and chai.

![A student runs from a ticket checker past Mumbai station signs, collects coins and crosses the sea](clip-astra.mp4)
*The other game, with the same bot.*

**Change it to:** Temple Run in your college. Hill Climb Racing on the ghat road to your village.

## 2. Pick one star

```prompt
The ticket checker is the star of the game. Give him a real personality.
```

I didn't give him a name, a face or a single joke. This is who came back.

![Two cartoon ticket checkers with big moustaches: Inspector Patil in glasses and Shri Chhedi Lal in a red tie](fig-stars.png)
*Same line, two ticket checkers.*

Inspector Patil runs right behind you. Pick up the coin magnet and he says "Save some for the fare!"

Shri Chhedi Lal is older and not very fit. *Chhed* means hole, like the one he punches in your ticket. When you get away from him he shouts "Why did I eat that samosa!"

**Change it to:** the security guard, the hostel warden, the aunty from the second floor. One person, not five.

## 3. Make losing the best part

```prompt
Catching you should be the funniest moment in the game, one people want to screenshot and share.
```

You lose every single run in a game like this. So the moment you lose is the one you see most, and most of us forget to ask for it.

![Two end screens. Patil says "Full marks in PT. Zero in fare." Chhedi Lal gives a fine receipt for 372 rupees](fig-caught.png)
*What you get when you're caught.*

Patil takes you by the shoulder and says "Full marks in PT. Zero in fare."

Chhedi Lal takes a selfie with you, makes you do sit-ups, or wraps you in ticket roll like a parcel. Then he writes a fine, with your photo and your excuse on it. One excuse is "My friend has it. I have no friends." The fine includes ₹12 for his cold chai.

I never asked for a receipt. I only asked for a moment people want to share.

## 4. Say what matters most, in order

```prompt
What matters most, in this order: 1. The best controls you can make. When I crash, it is my mistake. 2. It is fun in the first 5 seconds. 3. The best graphics you can make. 4. It runs at 60 frames a second on a normal laptop and works well on a phone.
```

That's a short version; the full one is below. "Make it amazing" tells the model nothing. A list in order tells it what to protect when it can't have everything.

Graphics are third on purpose. A pretty game with bad controls gets closed in ten seconds. Both games still came out good looking, and both ran at about 60 frames a second on my Mac.

![Four phone screens from the two games, with the ticket checker chasing the student and a fine receipt](fig-phone.png)
*Both at phone size.*

**Change it to:** your own top four, in order. If everything is number one, nothing is.

## 5. Ask for the thing players will hate if it's missing

```prompt
Always at least one way through.
```

Six words. In a game that builds the track while you run, it can put three trains side by side and kill you for nothing.

Claude Opus 5.6 took that line seriously. It wrote a second program that searched 240 km of track for a place with no way out, and found none. GPT-6.3 Astra sent a test runner down twelve tracks, each more than 4.7 km long.

**Change it to:** the one unfair thing you hate in the game you're copying the feel of.

## 6. Don't let it stop at the first version

```prompt
Play and test it yourself, look at your own screenshots, fix what you find, and keep going until you would be proud to release it.
```

Without this, a model often stops when the code runs. With it, both opened their game in a real browser, looked at pictures of it and went back to fix things. In Patil's game, sliding used to push the student's head below the tracks. The model saw it in its own screenshot and fixed it before I ever played.

This is also where the two went very different ways. One worked for 16 minutes. The other worked for 68.

**Watch out:** a longer run uses more of your plan's limit, so start it when you don't need the model for anything else.

## So which one won?

Chhedi Lal. The animation was good, the characters were good, and it was more fun to play in every part.

**Claude Opus 5.6 made that one.** GPT-6.3 Astra made Inspector Patil.

| | Claude Opus 5.6 | GPT-6.3 Astra |
|---|---|---|
| Time | 68 minutes | 16 minutes |
| Game code | 303 KB | 60 KB |
| My messages | 1 | 1 |

But look at the time. Astra had a good-looking game ready in 16 minutes. If you only want to see if an idea is fun, start there. When you know it is, give it to Opus and go eat.

It's one game, one try each, and one player, so don't call it a final score. Opus ran in Claude Code and Astra in Codex, which are different apps. I also use Claude a lot, and used it to run this test, which is why I played without the names. We tested in Chrome on a Mac, not on a real phone.

## When not to do it this way

If you don't know yet what the game is, don't start with a long prompt. Ask for three ideas first, or a 10-second moving test. One big prompt works when you can already see the game in your head.

And if you only copy one line today, copy number 3. Both games got their funniest scene from it.

## The full prompt

Change the story, the place and the star. If your folder is empty, take out the lines about vendor/three and tools, and let the model get them.

```prompt
Build a complete 3D endless runner for the browser, in the style of Subway Surfers, set on a Mumbai local train line. The game is called "Without Ticket".

You play a college student who got caught without a ticket. The ticket checker is chasing you. Run down three railway tracks, switch lanes, jump, slide, and run along the roofs of parked trains. Collect coins. It gets faster until you crash and the ticket checker catches you.

The ticket checker is the star of the game. Give him a real personality. You should see him, hear him and feel him getting closer when you make a mistake. Catching you should be the funniest moment in the game, one people want to screenshot and share. Think of your own ways to use him.

What matters most, in this order:
1. The best controls you can make. They feel instant and fair. When I crash, it is my mistake.
2. It is fun in the first 5 seconds and makes me want one more run.
3. The best graphics you can make. It looks like a finished, released game: a bright, colourful Mumbai, beautiful light, moving trains, detailed characters with real running, jumping and sliding animation.
4. It runs smoothly, at 60 frames a second on a normal laptop, and works well on a phone.

It must have:
- Arrow keys on a laptop, swipes on a phone held upright.
- Three power-ups: cutting chai (speed and can't crash), a coin magnet, and an umbrella (float over everything).
- Score, coins, best score, and an end screen with a play again button.
- Sound and music, with a mute button.
- Always at least one way through.

Rules:
- Make your own characters, art, music and logo. Do not copy any from Subway Surfers or any real brand. No curse words.
- Make every model, texture and sound in code. No downloads, no internet, no AI image, video, 3D or sound generators.
- Three.js 0.188 with all its add-ons is in vendor/three. Use only that copy.
- It must open and play from index.html on a simple local server, on any free port above 5000.
- To test, use the puppeteer-core copy in tools/node_modules with the Google Chrome installed on this Mac, headless, with its own temporary profile. Never touch the Chrome windows that are already open. Stop every server and browser you start.
- Do all the work yourself. No other agents, skills, plugins or connectors, and install nothing.
- Work only in this folder, and don't look at files outside it: [your folder]
- Publish nothing.

Don't ask me questions; make the choices yourself. Play and test it yourself, look at your own screenshots, fix what you find, and keep going until you would be proud to release it. You get this one message and no feedback, so finish it fully. At the end, tell me in a few lines what you built, how you tested it, and what you know is still not perfect.
```

## Your turn

Play [Patil's game](https://www.yrevash.com/without-ticket/patil), then [Chhedi Lal's](https://www.yrevash.com/without-ticket/chhedi-lal), and send me your fine receipt.

And which game should I bring to India next?

*Please buy a ticket. Running on tracks and train roofs is only for the game.*

## Quick answers

**Can AI make a game like Subway Surfers from one prompt?**

Yes. On 26 December 2026, Claude Opus 5.6 and GPT-6.3 Astra each made a working 3D endless runner from one message, with three tracks, coins, power-ups, sound and an end screen.

**Which is better for making a game, Claude Opus 5.6 or GPT-6.3 Astra?**

In one blind test with the same prompt, I found the Claude Opus 5.6 game more fun. GPT-6.3 Astra finished about four times faster, in 16 minutes against 68. It was one try each.

**Do the games use anything from Subway Surfers?**

The prompt told both models to make their own characters, art, music and logo, and to copy nothing from Subway Surfers or any real brand.
