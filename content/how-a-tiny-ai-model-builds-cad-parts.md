---
title: This Tiny AI Builds CAD Parts on Your Laptop, No Graphics Card Needed
description: How Forge-S1, a model with 2.6 million parameters, builds CAD parts in FreeCAD one command at a time, and where it still fails.
topic: Small models
date: 2026-12-21
medium: 5ca0035f3019
coverAlt: How a tiny AI model builds CAD parts, beside a machine control panel it built in FreeCAD
metaTitle: How a Tiny AI Model Builds CAD Parts in FreeCAD
metaDescription: Forge-S1 is an open AI model with 2.6 million parameters that builds CAD parts in FreeCAD. How it picks each command, learns from mistakes, and fails.
intro: I trained a small model that builds parts in a CAD program. Here is how it picks each command, why I trained it on mistakes, and where it still fails.
madeWith: Forge-S1, FreeCAD 1.1.
nextText: Want to see a model use tools in another way? Build an AI agent in Python, one step at a time.
short: Forge-S1 is an open AI model with 2.6 million parameters that builds CAD parts in FreeCAD from a list of shapes. It picks one command at a time and points at each number in the list, so it never makes up a size.
---

## What Forge-S1 does

Picture a square block of metal, 320 mm on each side and 30 mm thick, with its four corners rounded off. You could describe it to a friend in one breath.

Now build it in a CAD program. You open a new document, pick a flat plane to draw on, and draw a rectangle. You type its length, then its width, then pin it to the centre. You close the drawing and pull it up into a block. Then you select the four upright edges and round them. That's thirteen commands for a block with round corners, and if one of them is wrong, everything after it is built on the mistake.

I trained a small model to do that part. It's called **Forge-S1**. You hand it a list of what to build, and it works inside FreeCAD, a free CAD program, one command at a time until the part is finished. When a step goes wrong it can undo it, and it decides by itself when it's done.

By small I mean 2.6 million **parameters**, the numbers a model learns in training. Another project of mine uses a language model with 4 billion of them, about 1,500 times as many, and people call that one small too. Forge-S1 runs on a laptop with no graphics card.

It gets away with being that small because it can't chat. It doesn't read English at all. It sees two things: the list, and what is in the FreeCAD document right now.

![The plan goes into Forge-S1, which sends one command to FreeCAD. FreeCAD sends back what is there now, and the loop repeats.](fig01.png)
*You give it the plan once. After that it goes round: one command, look at the result, next command.*

This post covers four things:

1. the plan, which is the list you give it
2. how it picks one command, and where it gets each number from
3. why I put wrong steps into its training on purpose
4. how I tested it, and where it still fails

## The plan is a list of shapes

A block with round corners is a bit boring, so let's take a real part: a control panel for a machine, with a screen, a big red stop button and a few smaller ones. This is how its plan starts:

```json
{"name": "Machine control panel",
 "plan": [
  {"kind": "block", "slots": {"length": 300, "width": 200, "height": 30}},
  {"kind": "corner_radius", "slots": {"radius": 8}},
  {"kind": "pocket", "slots": {"length": 150, "width": 100, "depth": 5, "x": -55, "y": 25}},
  {"kind": "boss", "slots": {"diameter": 50, "height": 22, "x": 95, "y": 55}},
```

Every line is one thing to build, in order. It has a kind, and then the sizes that kind needs, in millimetres. A **pocket** is a shallow hollow cut into the top, so line 3 is the space for the screen. A **boss** is a round bump, and line 4 is the stop button. The `x` and `y` say how far the shape sits from the middle of the block.

There are 20 kinds: four base shapes, four ways to treat the edges, and twelve things you can put on top, such as holes, slots and bumps. This panel has 15 lines. The longest plan it takes is 16.

You can write a plan by hand, or ask any chatbot to write it for you (the prompt for that is in the project's readme). So the work is split in two. The **planner** has to know what a control panel looks like and how big a button should be. The **executor** only has to build what the list says. Forge-S1 is the executor, and that is a big part of why it can stay so small.

![Three stages of a control panel in FreeCAD: a plain orange block at command 11, a screen and a red stop button at command 38, and the nearly finished panel with all its buttons at command 119 of 123.](fig02.png)
*The same panel at commands 11, 38 and 119. The whole build takes 123.*

## How it picks one command

Line 5 of the plan is a small round knob, 24 mm wide and 12 mm high:

```json
{"kind": "boss", "slots": {"diameter": 24, "height": 12, "x": 70, "y": -5}}
```

FreeCAD has no "knob" command, so that one line turns into eight commands:

```text
select_plane        XY
new_sketch          30
sketch_circle
constrain_diameter  24
constrain_y         -5
constrain_x         70
leave_sketch
pad                 12
```

A **sketch** is a flat drawing, and to **pad** it is to pull it up into a solid. The 30 is the height of the block, because the knob stands on top of it.

Before each command, Forge-S1 looks at the plan and at what is in the FreeCAD document, and it gets a list of the commands FreeCAD would accept right now. Then it gives three answers. Which command comes next? Which line of the plan is it for? And where does each number come from?

That last question is the part I like most. When it's time to set the width of the circle, Forge-S1 doesn't write 24. It says "the diameter on line 5", and a few lines of ordinary code look the number up. This is called a **pointer**: the model points at a value and never has to write it.

![Which command? Set the width. Which line? Line 5. Which number? Its diameter. An arrow points from that answer to "diameter 24" in line 5 of the plan.](fig03.png)
*One step. The model gives three answers, and the number itself is looked up in the plan.*

In fact it never even sees the 24. I only show it a rough size, and which numbers in the drawing match which numbers in the plan. There are 40 places it's allowed to point at, and that's the whole list.

So it can't make up a size, the way a chatbot might. What it can do is point at the wrong one, and take the width where it needed the length. Then the drawing has a number in it that doesn't belong there, and somebody has to notice.

## Why I trained it on mistakes

Forge-S1 learned by copying. I wrote a script that always knows the right next command, let it build parts in FreeCAD, and recorded every step. Learning from recordings of someone who can already do the job is called **imitation learning**.

There's a catch. A script that never slips makes recordings with no slips in them. The first time the model gets something wrong, it's looking at a drawing it has never seen anything like, and it has no idea what to do.

So I broke the recordings on purpose. Here is a real one, from the data I published. The part is a small block with a pocket in the middle, 14 mm long and 13 mm wide, so both `x` and `y` should be 0:

```text
what was done          what the script says is right
constrain_x       0    fine
constrain_y      13    should have been 0
constrain_length 14    undo
undo                   undo
undo                   undo
constrain_length 14    fine
constrain_y       0    fine
```

The wrong 13 is the width of the pocket, put where the position should go. The next command, the length, is a perfectly good number, but it's now sitting on top of a mistake. So the right answer there is already undo, and it takes two of them to get back to safe ground.

![The block from above, twice. With y = 13 the pocket hangs over the edge; with y = 0 it sits in the middle.](fig04.png)
*The block from above. With 13 in the wrong place, the pocket hangs over the edge.*

The wrong command is never what the model is told to copy. It only ever copies the right-hand column, so what it learns is what a mistake looks like and how to get out of it.

In about two out of five recordings I add no mistakes at all. In the others, any step can go wrong, with a chance of 10, 20 or 30 percent. Altogether it learned from about 144,000 recordings, which is 12.4 million steps, and it went through them three times.

## How well it does, and where it fails

The obvious way to test it is to count how many steps it gets right. That number is a trap. A simple rule that never reads the plan already gets about 68% of the steps right, because so many of them just follow from the one before.

So I count finished parts. Forge-S1 builds a part it has never seen, on its own, and the part counts only if the solid is equal to the correct one. One hole in the wrong place and it's a fail.

| Parts | Clean start | Messy start |
| --- | --- | --- |
| Like the ones it trained on | 300 of 300 | 295 of 300 |
| New combinations of shapes | 300 of 300 | 297 of 300 |
| Plans of 14 to 16 lines, longer than any in training | 299 of 300 | 271 of 300 |
| Sizes outside the range it trained on | 281 of 300 | 278 of 300 |

A messy start means the document already has something wrong in it, and I throw in more wrong commands along the way.

The two weak spots are easy to see. Long plans go wrong more often when the start is messy, and unusual sizes trip it up even when everything is clean.

There's a third one that the table doesn't show. When Forge-S1 makes a wrong choice of its own, it often doesn't recover. It gets out of most of the mistakes I throw at it, and then it can get stuck in one it made itself.

It's also limited by design. It builds one part at a time, it only adds things to the top face, and it follows your list in the order you wrote it. And these are my own tests; nobody else has checked them yet.

## Run it yourself

Everything is open: the code, the model and the training data. You need Python 3.12, uv (a tool that installs Python projects) and FreeCAD 1.1.4, and all three are free. Then:

```bash
git clone https://github.com/yrevash/forge.git
cd forge
uv sync
uvx --from huggingface_hub hf download yrevash/forge-s1 forge-s1.pt --local-dir .
uv run python -m forge.s1.third.probe --checkpoint forge-s1.pt --arguments model examples/control_panel.json
```

The last line builds the control panel from this post. FreeCAD runs without a window, and at the end you're told whether the part came out right, whether the model said it was done, and how many steps it took.

For a part of your own, copy one of the files in `examples/` and change the numbers. Start with a base, keep every shape inside it, and don't let two of them overlap.

What you get is an ordinary FreeCAD model with every step still in it, so you can open it, change the size of a hole, and the rest follows.

The words from this post, in one place:

- **parameters**: the numbers a model learns in training
- **planner**: writes the list of what to build
- **executor**: builds what the list says
- **sketch**: a flat drawing in a CAD program
- **pad**: pull a sketch up into a solid
- **pocket**: a hollow cut into a solid
- **boss**: a round bump on a surface
- **pointer**: naming where a value is, without writing the value
- **imitation learning**: learning from recordings of someone who can already do the job

If you build something with it, send it to me. I'd love to see it.

## Quick answers

**Can AI make CAD models?**

Yes, for simple parts. Forge-S1 builds single parts in FreeCAD from a list of shapes and sizes. A chatbot can write that list from your description.

**What is Forge-S1?**

An open AI model by Yash Tiwari that builds CAD parts in FreeCAD, one command at a time. It has 2.6 million parameters and runs on a laptop with no graphics card.

**Can you edit the part afterwards?**

Yes. The result is an ordinary FreeCAD model with its full history of steps, so you can open it and change any size.

**How accurate is Forge-S1?**

In my own tests it built 300 out of 300 parts like the ones it trained on. With long plans and a messy start it built 271 out of 300.

**Is Forge-S1 free to use?**

Yes, also for commercial work. The code and model are under Apache 2.0 and the data is under CC BY 4.0. Please credit “Forge-S1 by Yash Tiwari (yrevash)”.
