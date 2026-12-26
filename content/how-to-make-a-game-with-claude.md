---
title: A Rickshaw Game Has 50 Million Downloads. I Made Mine in 74 Minutes With Claude Opus 5.6.
description: How I made two 3D browser games in one day with Claude Opus 5.6, with six prompts you can copy, and what ads in games like these can pay.
topic: AI agents
date: 2026-12-23
updated: 2026-12-26
coverAlt: 2 games in 1 day with Claude Opus 5.6, beside a glowing sea monster over a fishing boat and an auto rickshaw in mid-air
metaTitle: How to Make a 3D Game with Claude Opus 5.6 (Prompts)
metaDescription: Two 3D browser games in one day with Claude Opus 5.6. The six steps, six prompts you can copy, and what ads in games like these can pay.
intro: Two 3D games in one day, six prompts to copy, and what ads in games like these can pay.
madeWith: Claude Opus 5.6, Claude Code, Three.js, ElevenLabs.
short: To make a 3D browser game with Claude Opus 5.6, ask for ideas first, get one short moving test before the full game, have a second agent and a bot play it, ask for numbers and not "is it fixed", then play it yourself with the sound on.
---

I made two 3D games in one day with Claude Opus 5.6. Claude wrote the code. I played each version and said what was wrong.

The first is a boat game. You're in a small fishing boat at night, picking up stranded people in a storm while a sea monster comes after you.

The second is a rickshaw game. You drive an auto through Mumbai in the rain and earn as much as you can before your shift ends. I asked for it at 1:08 in the afternoon, and the first full version was running in my browser at 2:22. That's the 74 minutes in the title. I spent the rest of the afternoon fixing it.

![A yellow and black auto rickshaw jumps off a ramp and drives through a wet Mumbai street](clip-a.mp4)
*Monsoon Meter, the rickshaw game. A bot is driving in this clip.*

You can play both now, free and without an account: [Monsoon Meter](https://www.yrevash.com/rickshaw) and [Small Boat, Bad Night](https://www.yrevash.com/boat).

![A small fishing boat in a storm under a huge glowing sea monster with its mouth open](fig01.png)
*Small Boat, Bad Night, the boat game.*

Below are the six steps I'd follow again, with prompts you can copy. At the end I look at how many downloads games like these get on the Play Store, and what the ads can pay.

## What you need

- **Claude Code**, set to Opus 5.6. It isn't in the free plan. The cheapest plan with it is Pro, at $20 a month, and it has usage limits.
- **Three.js**, a free library for drawing 3D in the browser. You don't have to know it. Claude does.

Make an empty folder, start [Claude Code](https://code.claude.com/docs/en/quickstart) inside it, and paste the prompts there. When you want to see the game, ask Claude to open it in your browser.

My real messages were short and full of typos. The one for the rickshaw said "ok make riskha game good one", and it still worked. The prompts below are cleaned up, with the things I learned that day added in.

## 1. Let Claude pitch the ideas

For the first game I didn't have an idea, so I asked for some. Claude came back with three: a boat in a storm with a monster, a glowing ray flying through the sky, and surfing on sand dunes.

It picked the boat, and the reason was useful. Water, rain, lightning and light all look good when they're made with code. A walking person usually looks fake.

```prompt
I want to make a small 3D browser game. Suggest three ideas. For each one, tell me why it would be fun and which parts are easy or hard to make look good with code alone. Pick your favourite and tell me why. Don't build anything yet.
```

If you already have an idea, ask which part of it will look bad.

## 2. Ask for one moving test first

For the rickshaw I didn't get a game first. I got a 12-second clip of a rickshaw driving down a wet street, about half an hour after I asked. I said "looks good as of now", and only then did Claude build the rest.

![The first test of the rickshaw on a hazy street next to the finished game in daylight](fig02.png)
*The first test was hazy. The finished one has a sky, and a rickshaw that leans.*

If I had hated the look, I'd have lost half an hour and not the whole afternoon.

It also shows you if the thing *moves* right. Claude built the rickshaw as a **rigid body**, which means the game treats it as one solid object with weight, sitting on three wheels with springs. Nobody drew the leaning. It leans because the weight shifts.

At first the rickshaw fell over at 22 km/h from normal steering, so Claude had to hold the steering back.

```prompt
Build [your idea] with Three.js, in one HTML file, with no image or 3D model files. Before you make the full game, show me a short moving test: one street, one vehicle, real physics with weight and springs. Stop there and wait for my yes.
```

If you like what you see:

```prompt
Yes, build the full game now. Give it a goal, a score, a way to lose, a start screen and a restart button. Make it work with a keyboard and with touch. Then open it in my browser.
```

## 3. Get something else to play it

The first playable boat game took 16 minutes. It looked finished.

Then a second Claude agent played it for about 24 minutes. It found a white flash every few seconds and a start button that was partly covered on phones. Simple bots showed that a beginner would sink in about 80 seconds, so the monster's first attack got softer.

Bots also found a traffic jam in the rickshaw game. The longer they drove, the slower the traffic got. Cows were standing in the road, and the cars couldn't drive around them. Other cars got stuck in the crossings. Once both were fixed, the traffic went from 2 metres a second to between 4 and 5.

```prompt
Start a new agent that hasn't seen the code. Its only job is to break the game, at laptop size and at phone size. Then write a bot that plays 10 full games. Tell me how long they last and what slowly gets worse the longer the game runs.
```

## 4. Ask for a number, not "is it fixed?"

The second agent missed the biggest bug in the boat game. You could sail straight through the monster.

![The fishing boat touching the sea monster's open jaws](fig03.png)
*The monster's head going into the boat, with nothing to stop it.*

In 3D games the shape you see and the shape you can hit are two separate things, and the second one is called a **collider**. The monster could hurt you, but nothing made its body solid.

"Is it fixed?" gets you a yes. So the bug got counted instead: in how many frames is the boat inside the monster? Before the fix it was up to 34 in one game. After it, zero, across six games of 150 seconds each.

```prompt
Count how many frames any two solid things overlap during a full game. Show me the number before you fix anything. Fix it, run six full games, and show me the number again.
```

## 5. Make it fast, and measure first

For a game to feel smooth at 60 pictures a second, each picture has to be ready in 16.7 milliseconds. That's the **frame time**.

The boat took 16.4. That's under the limit on my MacBook, but not on the weak laptop we simulated. The rickshaw took about 17.

![Bar chart of frame time. Boat from 16.4 to 6.2 milliseconds, rickshaw from about 17 to about 10](fig04.png)
*Lower is better. Anything past the dashed line can't reach 60 pictures a second.*

In the rickshaw game, Claude found it was drawing things behind the camera and tiny details at the far end of the street. Nobody can see either. Cutting them took the scene from 3.2 million triangles to 0.66 million.

```prompt
Measure how many milliseconds one frame takes and which part costs the most, before you change anything. Get it well under 16.7 ms without changing how it looks. Show me before and after, and test it on a slowed-down laptop too.
```

## 6. Now play it yourself, with the sound on

No bot told me that legs were poking through the floor of the rickshaw. I saw that one myself.

I also asked for people to shout at you when you hit them. The first try used my Mac's built-in Hindi voice, and it was bad. Claude had no way to know, because it can't hear. We changed it to ten short recordings made with ElevenLabs, an AI voice tool, and now a shopkeeper might yell "Arre, meri dukaan!" (hey, my shop!) when you drive into it.

So this step has no prompt. Play your game, write down everything that annoys you, and send the whole list in one message.

## Putting it online

Claude built each game as one HTML file of about 1 MB or less. A file like that can go on any website host.

Scores are the one thing to be careful with. Mine are in the share link, so anyone can try typing a bigger number into it. That's why the server signs each score, and a changed number doesn't work. That part needs a small server, so ask Claude for it before you share the link.

Both run at 60 pictures a second on my Mac, at laptop and phone sizes, but they haven't been tested properly on a real phone, or in Safari or Firefox.

## What if I put them on the Play Store?

I looked up the closest games I could find there.

![Google Play pages of four games: Hungry Shark Evolution with 500M+ downloads, Raft Survival with 100M+, Tuk Tuk Auto Rickshaw Game with 50M+ and Sea Monster City with 5M+](fig05.png)
*Google Play on 23 December 2026. None of these are mine.*

[Tuk Tuk Auto Rickshaw Game](https://play.google.com/store/apps/details?id=com.gf.autotaxi.passengerdriving.rickshawdriver) has more than 50 million downloads. For sea games it goes higher: Raft Survival has over 100 million and Hungry Shark Evolution has over 500 million. All four show ads.

So what do ads pay? [One 2026 calculator](https://www.appadrevenue.com/guides/how-much-do-mobile-ads-pay) puts a casual Android game at about $483 a month for every 1,000 people who play daily, if they're mostly in Asia, Africa and Latin America. If they're mostly in the US, UK, Canada and Australia, it's about $3,870. With 10,000 daily players, that's roughly $4,800 to $38,700 a month.

Those are estimates, and they count on each player seeing 29 ads a day. Downloads aren't daily players either, and my games have earned nothing. The same search also showed me rickshaw games stuck at 50 downloads, and mine could easily end up there.

Trying is cheap, though. A Google Play developer account is [$25, paid once](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). A new personal account also needs [12 people testing the game for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) before it can go public. My two are web pages right now, so they'd have to become Android apps first.

## Your turn

Copy the first prompt, change nothing, and see which three ideas you get.

Or just play mine. [Drive the rickshaw](https://www.yrevash.com/rickshaw), [survive the monster](https://www.yrevash.com/boat), and tell me your score.

I made a third one a few days later: [a runner like Subway Surfers on a Mumbai local train, from one prompt](https://www.yrevash.com/blog/claude-prompt-subway-surfers-game). Then came the big one: [a 3D run from Borivali to Churchgate, with the seven prompts behind it](https://www.yrevash.com/blog/claude-3d-game-prompts).

## Quick answers

**Can Claude Opus 5.6 make a full 3D game?**

Yes, a small one. Claude Opus 5.6 wrote the code for two 3D browser games on 22 December 2026. The first playable version of the boat game took 16 minutes, and the first full version of the rickshaw game took about 1 hour 14 minutes.

**Do I need to know how to code to make a game with Claude?**

No, but you do have to choose the idea, look at each version, say what is wrong, and ask for numbers that show a bug is really gone.

**What does it cost to make a game with Claude Code?**

Claude Code isn't in Claude's free plan. The cheapest plan that includes it is Pro, at $20 a month or $17 a month when paid yearly (checked 23 December 2026). Three.js, which draws the 3D, is free.
