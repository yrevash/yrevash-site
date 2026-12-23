---
title: I Made Two 3D Games in One Day With Claude Opus 5.6. Here Are the Prompts.
description: How I made two 3D browser games in one day with Claude Opus 5.6: the six steps, what broke, and five prompts you can copy.
topic: AI agents
date: 2026-12-23
coverAlt: 2 games in 1 day with Claude Opus 5.6, beside a glowing sea monster over a fishing boat and an auto rickshaw in mid-air
metaTitle: How to Make a 3D Game with Claude Opus 5.6 (Prompts)
metaDescription: Two 3D browser games in one day with Claude Opus 5.6. The six steps I used, what broke, the numbers before and after, and five prompts you can copy.
intro: Claude Opus 5.6 wrote both of these games in one day. Here are the six steps, what broke on the way, and the prompts I would use again.
madeWith: Claude Opus 5.6, Claude Code, Three.js, ElevenLabs.
short: To make a 3D browser game with Claude Opus 5.6, ask for ideas first, get one short moving test before the full game, have a second agent and a bot play it, ask for numbers and not "is it fixed", then play it yourself with the sound on.
---

At 1:08 in the afternoon I asked Claude for a rickshaw game. By 2:22 there was a small rainy Mumbai running in my browser, with traffic, shops, and an auto rickshaw that goes up on two wheels if you turn too hard.

It was the second game that day. The first one, about a fishing boat and a very large sea monster, had gone online before sunrise. Claude Opus 5.6 wrote the code for both, and it also helped me write this article from the notes it kept while building.

![A yellow and black auto rickshaw jumps off a ramp and drives through a wet Mumbai street](clip-a.mp4)
*Monsoon Meter. A bot is driving here, which is why it's this good.*

You can play them now, free and without an account: [Monsoon Meter](https://www.yrevash.com/rickshaw) and [Small Boat, Bad Night](https://www.yrevash.com/boat).

![A small fishing boat in a storm under a huge glowing sea monster with its mouth open](fig01.png)
*Small Boat, Bad Night. You're the one in the small boat.*

Both also broke in some strange ways, and most of the useful prompts came from that. So this has the breaks in it as well.

## What you need

- **Claude Code**, set to Opus 5.6. It isn't in the free plan. The cheapest plan with it is Pro, $20 a month, or $17 a month if you pay for the year. Pro has usage limits, so a long build may have to stop and carry on later.
- **A browser.** I used Chrome.
- **Three.js**, a free library for drawing 3D in the browser. You don't have to know it. Claude does.

My real messages were short and full of typos. The one for the rickshaw said "ok make riskha game good one", and it still worked. The prompts below are cleaned up, with the things I learned that day added in.

## 1. Let Claude pitch the ideas

For the first game I didn't have an idea, so I asked for some. Claude came back with three: a boat in a storm with a monster, a glowing ray flying through the sky, and surfing on sand dunes.

It picked the boat, and the reason was useful. Water, rain, lightning and light all look good when they're made with code. A walking person usually looks fake. So a boat at night hides the hard part and shows off the easy part.

```prompt
I want to make a small 3D browser game. Suggest three ideas. For each one, tell me why it would be fun and which parts are easy or hard to make look good with code alone. Pick your favourite and tell me why. Don't build anything yet.
```

If you already have an idea, ask the second half anyway. Ask which part of it will look bad.

## 2. Ask for one moving test first

For the rickshaw I didn't get a game first. I got a 12-second clip of a rickshaw driving down a wet street, about half an hour after I asked. I said "looks good as of now", and only then did Claude build the rest.

![The first test of the rickshaw on a grey street next to the finished game in daylight](fig02.png)
*The first test was dim. The finished one has a sky, and a rickshaw that leans.*

If I had hated the look, I'd have lost half an hour and not the whole afternoon.

The test is also where you find out if it *moves* right. Claude built the rickshaw as a **rigid body**, which means the game treats it as one solid object with weight, sitting on three wheels with springs. Nobody drew the leaning. It leans because the weight shifts.

It worked a bit too well at first. The rickshaw fell over at 22 km/h from normal steering, so Claude had to hold the steering back.

```prompt
Build [your idea] with Three.js, in one HTML file, with no image or 3D model files. Before you make the full game, show me a short moving test: one street, one vehicle, real physics with weight and springs. Stop there and wait for my yes.
```

## 3. Get something else to play it

The first playable boat game took 16 minutes. It looked finished.

Then a second Claude agent, one that hadn't written the code, played it for about 24 minutes. It found a white flash every few seconds and a start button that was partly covered on phones. Simple bots played full games too, and showed that a beginner would sink in about 80 seconds. So the monster's first attack got softer.

The rickshaw had a stranger problem. Bots drove full shifts, and the traffic around them got slower and slower until 59% of the vehicles were standing still.

There were two reasons. Cars were driving into crossings they couldn't get out of. And cows were parked in the lane, and no driver knew how to go around a cow.

That jam may be the most realistic thing in the game, but we fixed it. Traffic went from 2 metres a second to between 4 and 5.

```prompt
Start a new agent that hasn't seen the code. Its only job is to break the game, at laptop size and at phone size. Then write a bot that plays 10 full games. Tell me how long they last and what slowly gets worse the longer the game runs.
```

## 4. Ask for a number, not "is it fixed?"

The second agent missed the biggest bug in the boat game. You could sail straight through the monster.

![The fishing boat sitting inside the sea monster's body](fig03.png)
*The boat, inside the monster.*

It looked solid, but nothing in the code said it was. In 3D games the shape you see and the shape you can hit are two separate things, and the second one is called a **collider**. The monster didn't have one.

"Is it fixed?" gets you a yes. So the bug got counted instead: in how many frames is the boat inside the monster? Before the fix it was up to 34 in one game. After it, zero, across six games of 150 seconds each.

```prompt
Count how many frames any two solid things overlap during a full game. Show me the number before you fix anything. Fix it, run six full games, and show me the number again.
```

## 5. Make it fast, and measure first

For a game to feel smooth at 60 pictures a second, each picture has to be ready in 16.7 milliseconds. That's the **frame time**, and it's the only speed number I'd ask about.

The boat took 16.4. That's under the limit on my MacBook, and far over it on a weaker laptop. The rickshaw took about 17.

![Bar chart of frame time. Boat from 16.4 to 6.2 milliseconds, rickshaw from about 17 to about 10](fig04.png)
*Lower is better. Anything past the dashed line can't reach 60 pictures a second.*

In the rickshaw game, Claude found it was drawing things behind the camera and tiny details at the far end of the street. Nobody can see either. Cutting them took the scene from 3.2 million triangles to 0.66 million.

```prompt
Measure how many milliseconds one frame takes and which part costs the most, before you change anything. Get it well under 16.7 ms without changing how it looks. Show me before and after, and test it on a slowed-down laptop too.
```

## 6. Now play it yourself, with the sound on

No bot told me that legs were poking through the floor of the rickshaw. I saw that one myself.

I also asked for people to shout at you when you hit them. The first version used my Mac's built-in Hindi voice, and it was bad. Claude had no way to know, because it can't hear. We changed it to ten short recordings made with ElevenLabs, an AI voice tool, and now a shopkeeper might yell "Arre, meri dukaan!" (hey, my shop!) when you drive into it.

So this step has no prompt. Play your game, write down everything that annoys you, and send the whole list in one message.

## Putting it online

Each game is one HTML file of about 1 MB or less. Any website host can serve that, so if you have a site, you put the file there and share the link.

Scores are the one thing to be careful with. Mine are in the share link, so anyone can try typing a bigger number into it. That's why the server signs each score, and a changed number doesn't work. Ask for that before you share, not after.

I should also say what I haven't tested. Both run at 60 pictures a second on my Mac, at laptop and phone sizes, but they haven't been tested properly on a real phone, or in Safari or Firefox. If it breaks on yours, tell me which phone.

## Your turn

Copy the first prompt, change nothing, and see which three ideas you get. That takes a few minutes, and you'll know by the end if you want to build one.

Or just play mine. [Drive the rickshaw](https://www.yrevash.com/rickshaw), [survive the monster](https://www.yrevash.com/boat), and tell me your score.

I want to make a third one. What should it be?

## Quick answers

**Can Claude Opus 5.6 make a full 3D game?**

Yes, a small one. Claude Opus 5.6 wrote the code for two 3D browser games on 22 December 2026. The first playable version of the boat game took 16 minutes, and the finished rickshaw game took about 1 hour 14 minutes. Both still needed testing and a person to play them.

**Do I need to know how to code to make a game with Claude?**

You don't have to write the code yourself. You do have to choose the idea, look at each version, say what is wrong, and ask for numbers that show a bug is really gone.

**What does it cost to make a game with Claude Code?**

Claude Code isn't in Claude's free plan. The cheapest plan that includes it is Pro, at $20 a month or $17 a month when paid yearly (checked 23 December 2026). Three.js, which draws the 3D, is free.
