---
title: 5 Videos You Can Make With Claude Opus 5.6, No Editing App Needed (Copy the Prompts)
description: Five prompts to make animated videos with Claude Opus 5.6: a cartoon, an explainer, a moving chart, a website ad and a game trailer. Watch all five.
topic: AI agents
date: 2026-12-27
medium: 7ab43df334c2
coverAlt: 5 videos with Claude, 38 minutes, no editing app, 5 prompts to copy, beside a yellow auto rickshaw smiling at a puppy in its mirror
metaTitle: How to Make Animation Videos With Claude Opus 5.6: 5 Prompts
metaDescription: Make animated videos with Claude Opus 5.6 and no editing app. Five prompts to copy, five finished videos to watch, how long each took and what broke.
intro: A cartoon, an explainer, a moving chart, a website ad and a game trailer. Watch all five and copy the prompts.
madeWith: Claude Opus 5.6, Claude Code, Chrome, ffmpeg.
short: Claude Opus 5.6 can make animated videos by writing a web page that draws any moment, saving every frame and joining them into an MP4 with sound. Say the story, the length and the one thing to remember, then ask it to look at one picture per second and fix what is wrong.
---

I made five animated videos with Claude Opus 5.6: a cartoon, an explainer, a moving chart, an ad for a website and a game trailer. All five were done 38 minutes after I sent the first prompt, and I never opened a video editor. Below are the five prompts to copy, and what came out of each one.

This is the cartoon. Nobody drew it.

![A small yellow auto rickshaw with headlight eyes waits in the Mumbai rain until a wet street puppy climbs in](cartoon-sound.mp4)
*Thirty seconds, no words. Turn the sound on for the rain.*

Claude can't film anything and it has no video model inside. **It writes a web page that can draw any moment of your video, then takes a photo of that page 900 times.** Thirty photos a second for thirty seconds is a video.

That has one big advantage. Claude can look at the photos, see what's wrong and fix it, before you see anything.

So every prompt below ends with the same lines. Paste them under each one:

```prompt
Make it one HTML page that can draw any moment of the video from the time alone, so second 7 always looks the same. Then save it frame by frame as an MP4, 1920 x 1080, 30 frames a second. Draw all the art and make all the sound in code. When it's done, make one sheet with a picture of every second. Look at it like a stranger on a phone. Fix anything that is cut off, overlapping, too small to read or gone too fast, and save it again.
```

Here's what those last two sentences did. Same moment, first version and final version:

![Left, a chart where a line runs through two prices and a name overlaps a number. Right, the same chart with every label clear and larger](fig-before-after.png)
*Left: a line runs through $1.58 and $3.37. Claude found it on its own sheet. I didn't say a word.*

I ran each prompt in a new Claude Code agent on my Mac, with a few extra lines, like which folder to use.

## 1. A cartoon with no words

```prompt
Make a 30 second cartoon with no words in it. The story: it's night in Mumbai and it's raining. A small auto rickshaw with headlights for eyes is waiting for one last passenger. People run past with umbrellas and nobody gets in. A wet street puppy climbs into the back seat. The rickshaw looks in its mirror, and drives home happy. Make it look like a painted picture book, with warm street lights on a wet road. Six shots at most, one feeling in each. Show the feelings with the eyes, the wiper and the way the body squashes and bounces. Make the rain, the engine and a small tune.
```

That's the video at the top.

Claude gave each shot one feeling: hope, let down, lonely, surprise, love, joy. It hung a lemon and chillies on the front of the rickshaw for good luck, like the real ones here. I never asked for that.

It also got the most important moment wrong at first. When the rickshaw sees the puppy in its mirror, it should look happy. It looked like it was planning something.

![Left, the first rickshaw with half closed eyes that look smug. Right, the final rickshaw with curved smiling eyes](fig-eyes.png)
*Claude's own note after checking its sheet: the "happy" eyes looked smug.*

It still isn't perfect. The puppy jumps in a bit too fast, and turns to face you in a single frame.

**Change it to:** your own street, your own lonely thing, and one friend who turns up. Keep "one feeling in each shot". That line stops Claude from trying to show everything at once.

## 2. An explainer that people finish

```prompt
Make a 30 second explainer video: what does an AI agent do? It's for someone who has only used ChatGPT. Follow one job from start to end: "Find me the cheapest train from Mumbai to Pune on Friday." Show the loop as something that moves: it thinks, uses a tool, reads the answer, and goes round again until the job is done. One idea on screen at a time, eight words of text at most. Flat shapes, thick outlines, three strong colours. No robots and no glowing brains. Soft clicks and pops for sound, with a light tune under them.
```

![A round courier in a blue cap runs around a wheel marked Think, Use a tool and Read until it finds the cheapest train](explainer-sound.mp4)
*The prices are made up, and I asked Claude to say so on screen. Please don't look for a ₹111 train.*

I never asked for the little courier in the cap. Claude came up with it, and it carries the whole video.

In the first version the words "loops until" touched the edge of the screen, and a train was parked on top of the word "Friday". Claude fixed both. Then it checked all 900 frames to make sure there were never more than eight words on screen.

**Change it to:** one thing your customers always ask you. The two parts to keep are "follow one job from start to end" and "eight words of text at most". If you want to know more about agents, I wrote about [building your first one](https://www.yrevash.com/blog/langchain-clearly-explained).

## 3. A table that moves

```prompt
Turn this table into a 20 second video.

Model and effort | Score | Cost per task
Opus 5.6, max | 65 | $11.37
Opus 5.6, xhigh | 62 | $3.35
Opus 5.6, high | 61 | $2.12
Opus 5.6, medium | 59 | $1.58
GPT-6.3 Astra, max | 61 | $8.06
GPT-6.3 Astra, xhigh | 59 | $3.37

The one thing people must remember: Opus 5.6 on high gets the same score as GPT-6.3 Astra on max, for about a quarter of the money. Put score going up and cost going across. Bring the points in one at a time, then move in on the two that matter. Keep the source at the bottom the whole time: "Artificial Analysis Intelligence Index v5.1, read 22 December 2026". Don't change, round or add a number.
```

![Six points land on a chart one by one, then the view moves in on Opus 5.6 at $2.12 and GPT-6.3 Astra at $8.06 with the same score of 61](chart-sound.mp4)
*Twenty seconds, six points, one thing to remember.*

The table is from my [Opus 5.6 and GPT-6.3 Astra comparison](https://www.yrevash.com/blog/claude-opus-5-6-vs-gpt-6-3-astra). This was the fastest video of the five: seven minutes. It's also the most useful one if you have a job with slides.

Every number was checked against the table, and all of them are right. You should check yours too. A wrong number that moves nicely is still wrong.

**One warning:** the score line starts near 59, not at zero, and the video doesn't say so. If the gaps matter in your chart, add "start both lines at zero, or say on screen that you didn't".

**Change it to:** any table you've ever pasted into a slide. Always write the one thing people must remember. Without it, you get a chart that moves and says nothing.

## 4. An ad for your website

```prompt
Make a 20 second launch video for this website: https://www.yrevash.com. Open it first and take your own screenshots. Use its real colours, letters and pictures. Show the real pages moving, not drawings of them. Say only things the website says. The first two seconds must make someone stop scrolling, and the last three must show the address.
```

![The pages of yrevash.com scroll past with short captions and end on the address](launch-sound.mp4)
*Every page you see is the real site, recorded one frame at a time.*

I gave it a link and nothing else. It picked the opening line from my own games page: "You have no ticket, and Gawde sahab has seen you." That's a better hook than my name.

The first version had a funny mistake. A black band covered the bottom of my name, so the "y" lost its tail and yrevash became "vrevash". Claude caught that too.

It took 30 minutes, because it kept finding small things to fix.

**Change it to:** your link. Keep "say only things the website says", or it may promise your customers something you don't sell.

## 5. A game trailer from your own recordings

```prompt
Make a 30 second trailer for my three browser games from the recordings in the "footage" folder: Without Ticket, Monsoon Meter, and Small Boat, Bad Night. Everything on screen must be real gameplay. Start with the biggest moment, not a logo. Cut on the beat of a drum track you make in code, and let the games' own sound come through when something big happens. Show each game's name once. End with "All free. Play in your browser." and yrevash.com/games.
```

![A sea monster leaps over a small boat, a student runs over train roofs and an auto rickshaw flies through the air, all cut to drums](trailer-sound.mp4)
*All real gameplay, from my own three games.*

I made these games with Claude earlier this week, and you can [play all three free](https://www.yrevash.com/games). This time Claude had to edit, not draw. I gave it five recordings, about half a minute in total, and told it one file had two games mixed together.

It looked through them, picked the best moments, wrote a drum track and cut the pictures to it. It even noticed that a phone speaker can't play deep drums, and gave them more slap.

It also left one Hindi line out, because my recording stopped halfway through it. And it told me the rickshaw recording had no sound of its own, so it made the engine and the landing in code.

**Change it to:** a birthday, a trip, a product demo. Put the clips in a folder, name the files clearly, and say which moment is the biggest if you know.

## What it took

| Video | Time |
|---|---|
| Moving chart | 7 minutes |
| Explainer | 11 minutes |
| Game trailer | 26 minutes |
| Website ad | 30 minutes |
| Cartoon | 37 minutes |

They ran at the same time, so I waited for the slowest one, not for all five. None of them needed a second message from me.

You need Claude Code, Chrome and a free tool called ffmpeg. Claude will tell you if something is missing. Files can also be made in the normal Claude chat, [on every plan](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), but I haven't tried these prompts there. If your company has a Team or Enterprise plan, look at [Claude Motion](https://support.claude.com/en/articles/17454997-get-started-with-claude-motion), Anthropic's own tool for this.

For Reels, I sent one more line to the explainer: "Now make the same video tall for Reels, 1080 x 1920. Move things around so they fill the screen, don't just crop it. Check it the same way." It took under four minutes.

![The same ticket scene twice, wide with the ticket beside the courier, and tall with the ticket above him](fig-tall.png)
*Same second, same words. Claude redrew the ticket standing up.*

## When not to do this

- **You need real people or real places.** This makes drawings, charts and moving pages. It can't film your shop.
- **The sound matters most.** Claude can measure how loud a sound is, but it can't listen to it. Play every video once with the sound on before you post it.
- **You want to change one small thing by hand.** There's no timeline to drag. You ask, and then you wait for a new video.

## Which one to start with

Start with number 3. You already have a table somewhere, it takes minutes, and you can check if it's right.

Then come back and make the cartoon, because it's the most fun. **Who would be waiting in the rain in yours?**

## Quick answers

**Can Claude Opus 5.6 make videos?**

Yes, animated ones. It writes a web page that draws each moment, saves every frame and joins them into an MP4 with sound. It can't make real camera footage.

**How long does it take to make an animation video with Claude?**

Mine took between 7 minutes for a 20 second chart and 37 minutes for a 30 second cartoon, on 27 December 2026 with Claude Opus 5.6 in Claude Code.

**Do I need a video editor or coding skills?**

No. I didn't open an editing app or write code. You need Claude Code, Chrome and ffmpeg, which is free.

**Can I use the videos on Instagram or YouTube?**

Yes. Ask for 1920 x 1080 for YouTube, or 1080 x 1920 for Reels and Shorts. If you want both, ask Claude to move things around for the tall one, not crop it.
