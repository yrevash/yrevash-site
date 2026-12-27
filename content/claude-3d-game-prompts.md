---
title: 7 Claude Prompts That Turn a Cool Demo Into a Real 3D Game (No Coding)
description: Seven prompts I would use to make a 3D browser game with Claude Opus 5.6, and the free Mumbai local train game they are from. Play it in your browser.
topic: AI agents
date: 2026-12-26
medium: 6dfd6f2bf3cc
coverAlt: My own 3D Subway Surfers, 50 minutes, no code, 7 prompts to copy, beside a ticket checker chasing a student on a train roof
metaTitle: 7 Claude Prompts to Make a Real 3D Game, No Coding
metaDescription: Seven prompts to copy for a 3D game with Claude Opus 5.6, from a free Mumbai train runner you can play now. What broke, what it cost, how it was fixed.
intro: Seven prompts to copy, from a free 3D game on a Mumbai local that you can play right now.
madeWith: Claude Opus 5.6, Claude Code, Three.js, Blender, ElevenLabs, Microsoft Rocketbox, Poly Haven.
short: To make a 3D browser game with Claude that other people can play, say exactly what the light, air and camera look like, fix all sizes on one page first, start from free characters, write voice lines for each moment, change the place every minute, have a bot finish it, and check that everything that can stop the player is really drawn.
---

I made my own 3D Subway Surfers with Claude Opus 5.6. You run on the roof of a Mumbai local train. It was running in 50 minutes, and I didn't write any code. It's called [Without Ticket](https://www.yrevash.com/without-ticket), it's free, and you can play it in your browser right now. Below are the seven prompts to copy for your own game.

This week [a post on X](https://x.com/Leo_Elory/status/2136176405067223504) showed another 3D train runner made with the same model. It has 8.4 million views, and it looks great. It has no link. The public note under the post says the same thing: nothing to play.

![A student runs over train roofs from a ticket checker, slides through a train coach and runs in heavy rain](clip-game.mp4)
*Real gameplay. A bot is pressing the keys here.*

You're a college student on a Mumbai local with no ticket. The ticket checker is behind you, shouting in Hindi. There are 22 stations, and on the way it rains, clears up and gets dark.

Mine has a link, so I had to make it work. After those 50 minutes I played it properly and died on an empty roof. There was nothing there.

That's the part a clip never shows. **Making a game look good is easy now. Making one that a stranger can play is the work.**

These are the seven prompts I'd give you for that second part. My own first message was two messy lines, with another train game as an example of the look I wanted. I've written these out cleanly from my messages and from the plan Claude made.

## 1. Say what "good graphics" means

```prompt
Low afternoon sun, dusty air, wet roofs when it rains, real-looking people, camera close behind the runner.
It must run at 60 frames a second on a laptop and stay smooth on a phone.
Make one picture first. Look at it yourself, tell me what is wrong with it, and fix that before you build the rest.
```

My [first try](https://www.yrevash.com/blog/claude-prompt-subway-surfers-game) said "the best graphics you can make". I got a cartoon. A nice one, but "best" doesn't tell anyone where the sun is.

![Left, the first cartoon version of the game. Right, the new version with a realistic train roof, low sun and Mumbai buildings](fig-before-after.png)
*Same idea, same model, better instructions.*

The last line matters most. Claude looked at its own first picture and said it had too much haze, not enough contrast and some broken pixels. It fixed all three before there was a game to break.

**Change it to:** one light, one kind of weather, one camera. Three clear choices beat ten nice words.

## 2. Fix the sizes before any code

```prompt
Before you write code, make one page called DESIGN.md that every part must follow.
Put in: the size of everything in metres, the places in the game in order, who the characters are, and what we never do.
If you use helper agents, make each one read it first.
```

A train roof is 4 metres high. A coach is 20 metres long. The tracks are 4 metres apart.

It's dull, and it's why the game took 50 minutes. One helper agent made the people and another made the sound, while Claude built the trains and the city. Nobody waited for anybody, because everyone had the same page.

**Change it to:** your own sizes. For a cricket game, start with the pitch.

## 3. Don't make people from nothing

```prompt
Don't build people in code. Find a free character library, and show me its licence and download size before you download anything.
Then change the clothes, hair and bags so they are ours.
Make the trains, buildings and everything else yourself in Blender.
```

People are the first thing a player looks at, and the hardest thing to make in code.

Mine started as free 3D people from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox). Claude repainted their clothes and gave them bags. You see them from behind for the whole game, so the backs got the most work.

![Five 3D characters from the back: Aarav with a teal backpack, Karan in a red jersey, Meera with a yellow dupatta, Zoya in a purple jacket and the ticket checker in a dark coat](fig-people.png)
*You pick one of the first four. The fifth one picks you.*

**Watch out:** free to download doesn't always mean free to use. Rocketbox has an MIT licence, and the skies and ground come from [Poly Haven](https://polyhaven.com/), which is CC0. Both are fine even if your game makes money.

## 4. Give the villain something to say

```prompt
The ticket checker talks during the whole run. Write 3 to 5 short lines for each moment: the start, a jump, a near miss, rain, a crowded coach, when he gets tired, when he catches me.
Make them funny because of what is happening right then. Write them in Hindi, the way people really talk, with English subtitles.
Show me every line before you make the audio.
```

"Stop!" is funny once. So he complains about whatever is going on.

In the rain, his new coat is soaked. In a packed coach, somebody stands on his foot. When you pick up coins, he shouts that you'll take money but you won't buy a ticket.

![Two moments with subtitles. In a coach: "Brother, my foot! My foot!" In the rain: "My new coat is soaked!"](fig-lines.png)
*He's having a worse day than you.*

There are 158 voice lines, made with ElevenLabs, and the students answer back.

**Watch out:** this is the part that costs money. All the sound together used about 45,000 ElevenLabs credits. Fix the lines while they're still text.

## 5. Change the place before they get bored

```prompt
Split the run into parts of about a minute. Each part needs its own light, its own weather and one thing to remember.
Start in golden afternoon sun, then heavy rain, then sunset, then night. End somewhere worth reaching.
```

A runner is three moves, again and again. If the street never changes, people leave.

So it's sunny at Borivali, it pours from Santacruz, the sky goes orange near Dadar, and it's night at Marine Lines. A full run to Churchgate takes about five and a half minutes.

![Four parts of the run: Malad in the afternoon, Santacruz in the rain, Matunga Road at sunset and Grant Road at night](fig-places.png)
*One run, four moods.*

**Change it to:** the road from your home to your college. You already know five places on it.

## 6. Check that people can see what kills them

```prompt
Write a bot that plays the game by itself. Run it on many different layouts and tell me how many runs reached the end.
Then check something the bot can't: everything that can stop the player must be drawn, in the same place where it is solid.
```

At first we only had the first half of this. The bot played 28 runs and reached the end every time. It looked finished.

Then I died on that empty roof. "You ran into the pantograph," said the game. That's the metal arm on top of a train that touches the wire, and there wasn't one.

There was, in the sky. Claude had drawn it four metres too high, while its invisible wall stayed on the roof. The bot never complained, because it reads a list of obstacles. It doesn't look at the screen.

So Claude wrote the second check, and it found another one: benches on the platforms that weren't drawn at all on the best graphics setting. Both are fixed.

**Watch out:** a bot proves your game can be finished. It doesn't prove it's fair.

## 7. Send a screenshot, and ask for a number

```prompt
Something is wrong here: [screenshot]
Play this moment again, frame by frame. Measure what changes when nothing should.
Fix it, measure again, and show me both numbers.
```

When the ticket checker caught me, the whole picture trembled. I sent a screenshot, which can't show trembling.

So Claude replayed those seconds and counted. Everyone was standing still, and 7% of the picture was changing on every frame. The camera was still shaking from the crash.

After the fix it was 0%.

![The ticket checker holds the student by the shoulder on a train roof at dusk and says: First buy me tea, then pay up!](fig-caught.png)
*The scene that used to shake. He wants tea first.*

**Watch out:** "I fixed it" isn't proof. Two numbers are.

## What it took

| | |
|---|---|
| First message to a game I could play | 50 minutes |
| My messages | 1, and answers to 2 questions |
| Bug reports after I played | 2 |
| Paid | Claude and ElevenLabs |
| Free | Three.js, Blender, Rocketbox, Poly Haven |

It runs at 60 frames a second on my Mac. I've tested the phone version only at phone size on a computer, so if it's slow on yours, tell me which phone.

## When not to do this

Not for your first game. You need Claude Code, Blender, an ElevenLabs account and a good part of your Claude limit. Start with [one prompt](https://www.yrevash.com/blog/claude-prompt-subway-surfers-game) and see if your idea is fun. Good graphics won't save a boring game. They'll only make it load slower.

## If you copy only one

Copy number 6, even if you never make a game. Ask it about your website: can every button be seen, and does it work where it's drawn? Your tests will say yes, for the same reason my bot did.

That roof is safe now. [Go and run on it](https://www.yrevash.com/without-ticket), with the sound on, and tell me: **which station did he catch you at?**

*Please buy a ticket. Riding on a train roof kills people. This is only a game.*

## Quick answers

**Can I play a realistic Subway Surfers style game made with Claude?**

Yes. Without Ticket is free at yrevash.com/without-ticket. It was made with Claude Opus 5.6 and runs in the browser, with 22 Mumbai stations, four runners and voices in Hindi.

**How long does it take to make a 3D game with Claude?**

Mine took 50 minutes from the first message to a version I could play, on 26 December 2026. Fixing the bugs I found came after that. It used free 3D characters and paid ElevenLabs voices.

**Do I need to know how to code?**

I didn't write any code for this game. You do need to install Claude Code and Blender, and you need to play the game yourself and say what's wrong.
