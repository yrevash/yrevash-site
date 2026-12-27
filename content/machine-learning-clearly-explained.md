---
title: Understand Machine Learning With One Spam Filter (No Maths)
description: How a computer learns from examples, told with one spam filter from start to finish. No maths.
topic: Machine learning
date: 2026-10-10
updated: 2026-12-21
medium: bea89f8930c6
coverAlt: What is machine learning, explained with one spam filter
metaTitle: Machine Learning Clearly Explained for Beginners, No Maths
metaDescription: What machine learning is, told with one spam filter: how a computer learns from examples, why it fails, how to test it, and where ChatGPT fits. No maths.
short: Machine learning is getting a computer to do a task better by showing it examples, instead of writing out the rules. A spam filter does this: it learns how much each clue counts from messages people have already marked, then uses that on new mail.
---

## Two ways to stop spam

Open your email and look in the spam folder. Go on, it's safe in there. Just don't click anything.

A parcel you never ordered is waiting on a small fee. Your bank account will be frozen tonight unless you act. A stranger will pay you well for an hour of easy work a day. There are dozens of them, and you never had to read a single one.

Something read them for you. It had never seen those exact messages before, and it still knew what they were.

How would you build that?

**The first way: write the rules.**

You'd start the obvious way. Spam loves the words "winner" and "free", so you write a rule for each: if a message contains "free", block it.

That holds for about a day. Then they write "fr€e", so you add a rule. They write "f r e e", so you add another. And somewhere along the way your rule quietly throws out a message from a friend: "are you free on Saturday?"

That is the trap. You are always fixing yesterday's trick, and the person on the other side has all day to invent tomorrow's.

![](clip-a.mp4)
*Every new spelling needs a new rule, and the first rule still throws out a friend.*

**The second way: show examples.**

So you stop writing rules. You take a huge pile of messages that people have already marked as spam, and another pile they haven't. You hand both to the computer and say: you work out the difference.

It picks up on things you would never think to write down. Not one word, but the mix: the hurry, the odd link, the sender nobody has heard from before. And when the spelling changes again, the new trick lands in the spam pile like everything else, and the computer learns it from there. Nobody writes a rule.

![On the left, a stack of hand-written rules: block "winner", block "free", block "fr€e", and 200 more. On the right, messages tagged as normal mail or spam go into a model, which finds the rules itself.](fig01.png)
*Left: you write the rules. Right: you hand over examples.*

That second way has a name: machine learning.

Give this fifteen minutes and you'll see how a computer learns from examples, why it sometimes gets things badly wrong, how anyone can tell whether it really works, and where ChatGPT fits into all of it. No maths, and mostly one spam filter from start to finish.

Keep one question in your pocket, because everything here comes back to it. The examples are yesterday's messages. Will it work on the one that arrives tomorrow?

## What machine learning is

Think of the last time you tapped "Report spam". You thought you were tidying your inbox. You were teaching.

Each tap says: this one is spam. Each message you open and answer says the opposite. Everyone else with an inbox is doing the same, and together you have written a giant answer key.

Now look at what that changes. A normal program is given rules and messages, and it gives back answers. Here it runs the other way. The computer is given messages and answers, and it gives back the rules.

![A normal program takes rules and messages and gives answers. Machine learning takes answers and messages and gives rules, which are the model.](fig02.png)
*Same pieces, one swap: the rules stop being what you put in and become what comes out.*

What do rules look like when a computer finds them? Less like your list of banned words, more like a scorecard.

You pick out clues it can count. How many links are in the message? How many pushy words, like "urgent" and "act now"? The computer keeps a score for each clue, which says how strongly that clue points to spam. Say each link is worth 3 points and each pushy word 2. When a message arrives it adds the points up, and over a certain line, say 15, the message goes to spam.

![A new message with 5 links scores 15 points and 4 pushy words score 8. The total is 23, and over 15 means spam.](fig03.png)
*One message, two clues, one total. 23 is over the line of 15, so it is spam.*

Where do those scores come from? On day one they are plain guesses. Say a link starts out worth 5 points. A friend sends you four links to holiday photos: 20 points, over the line, spam. The answer key says normal. So the computer nudges the link score down a little, from 5 to 4.5, and moves to the next message. Then the next, through the whole pile, again and again, until the scores settle.

![](clip-b.mp4)
*Three messages. Each wrong landing changes what a link or a pushy word counts for, until both settle: a link counts 3, a pushy word 2.*

That nudging is called **training**, and it is all "learning" means here. The proper name for the scores is **weights**.

Three words now have something to hang on:

- A **feature** is a clue turned into a number: 5 links, 4 pushy words.
- A **label** is the tag on an example: spam or not spam.
- A **model** is the learned set of scores. It is the thing that comes out.

So, in one sentence: machine learning is getting a computer to do a task better by showing it examples, instead of writing out the rules.

Real spam filters use far more clues than two, and some count the other way: a sender you have replied to before takes points off. The idea holds. And notice what never happened. The computer did not understand what a scam is. It understood nothing. It found scores that fit yesterday's messages.

Hold on to that.

## Where it is used, and when not to use it

The spam filter is only the one you noticed. Count how many of these you have used since you woke up.

| Where you meet it | What it learned from |
|---|---|
| Your spam folder | Messages people marked as spam, and messages they did not |
| "Recommended for you" on Netflix, YouTube or Spotify | What people watched or played, and what they picked next |
| Your phone grouping photos by face | Huge numbers of face photos, to tell when two show the same person |
| Google Translate | The same text written by people in two languages |
| The "Was this you?" message from your bank | Past card payments, honest ones and ones reported as fraud |
| Voice typing | Recordings of people speaking, with the words written out |

Nobody wrote the rules for any of these. The reasons why tell you when machine learning is worth it.

**The rules are too many.** Try writing down how to turn Hindi into English. You would still be writing next year.

**The rules are unknown.** You can spot your sister in a blurry photo in half a second. Now explain how you did it. You can't. Nobody can, so nobody can type it in.

**The rules keep changing.** Scammers and card thieves never stop changing their tricks. You saw at the start where chasing them by hand ends.

In all three, examples are easy to get and rules are not. That is the sign.

Now the other side. If you can say the rule in one sentence, write the rule. Sales tax is a fixed percentage of the bill. A password must have eight characters and a number. A model would only be right most of the time. One line of ordinary code is right every time.

If the rule fits in a sentence, write the sentence.

Look once more at the right-hand column. Those examples are not all the same kind. Some come with the answer attached, and some do not. That difference is next.

## Four kinds of examples

Take the pile of messages you handed over at the start. What can a computer learn from it? That depends on one thing: what each example comes with. There are four cases.

![Four small pictures. All the answers: circles and triangles split by a line. No answers: grey squares in two groups, with one left out. A few answers: mostly grey squares, one circle and one triangle. A reward: a move leads to a score and back again.](fig04.png)
*Four kinds of learning, one difference: what the examples come with.*

**All the answers.** This is our spam pile. Every message carries its label, so the computer can check each guess and nudge its scores. Then a new message turns up, the "?" in the picture, and the model says which side of the line it falls on.

The answer does not have to be a tag. Hand over homes that were sold, each with its size, its neighbourhood and the price it went for, and the same method learns to guess the price of a home nobody has sold yet. Guessing a tag is called **classification**. Guessing a number is called **regression**. Either way the deal is the same: every example arrives with its answer. This is **supervised learning**.

**No answers.** Now peel every label off. Is the pile useless? Not quite. The computer can still see which messages look alike, and sort them into piles: these look like receipts, these like newsletters, these like each other in a way nobody has named. It cannot tell you what a pile is. That part is your job. Sorting into piles like this is called **clustering**. It can also point at the one message that fits no pile, the odd one out, which is **anomaly detection**. This is **unsupervised learning**.

**A few answers.** Labels cost time, because a person has to sit and tag. So often you have a handful of tagged examples and a mountain of untagged ones. Your photo app shows the trick. It has already grouped the faces that look alike, with no help from you. Then you type a name on one face, once, and every photo in that group gets the name. One answer from you, spread across all of them. This is **semi-supervised learning**.

**A reward.** The last kind has no answer key at all, only a score. Sit a computer in front of a video game. Nobody tells it which button is right. It makes a move, watches the score, and tries again. Over a great many games it keeps what earned points and drops what lost them. That is a large part of how AlphaGo learned the board game Go well enough to beat a world champion. This is **reinforcement learning**.

So what separates the four kinds is not the computer. It is what the examples come with.

Names you will hear along the way: linear regression, decision trees, k-means, neural networks. Each is one way of doing the learning, and each gets its own article later.

Our spam filter is the first kind, so we stay there. All four kinds lean on the same thing: the examples. So what happens when the examples are bad?

## Why it fails: bad examples

A model only knows what its examples showed it. So the easiest way to break one is to hand it the wrong examples. People say it shorter: garbage in, garbage out. There are four ways to do it, and you can manage all four by accident.

**Too few.** Train your spam filter on four messages. Two are spam, and both happen to mention a parcel. Now every parcel is spam, including the one you are waiting for. Four messages cannot tell a pattern from a coincidence. The name for this is **insufficient data**.

**One-sided.** So collect more, and the problem goes away? Not always. In 1936 an American magazine, the Literary Digest, tried to call the presidential election by post. It sent ballots to about ten million people, and about 2.4 million came back. That pile said the challenger, Alf Landon, would win with about 57% of the two-man vote. The president, Franklin Roosevelt, won 46 of the 48 states.

The names came mostly from telephone books and car registration lists, which in the hard years of the 1930s leaned towards the better off. Worse, only about one person in four posted the ballot back, and the people who bothered to reply leaned against Roosevelt. The pile was enormous, and it leaned twice: in who was asked, and in who answered. That is **sampling bias**: the examples do not look like the crowd they are meant to stand for. The second lean has its own name, **non-response bias**. A bigger pile that leans the same way is no better. Teach a spam filter only from office email, where spam is rare, and it will be lost on the messages your grandmother gets.

**Wrong labels.** Labels are put on by people, and people slip. A real alert from your bank looks alarming, so some people tap "Report spam" on it. Every one of those taps is a label, and every one is wrong. The model cannot know that. It nudges its scores to agree, and starts treating real bank alerts as spam. Wrong labels in the pile are called **label noise**.

**A useless clue.** Give the model a feature that has nothing to do with the answer, say the day of the month each message arrived, and it will try to use it. If most of the spam in your pile happened to land on the 3rd, the 3rd gets a score. These are **irrelevant features**.

It happens far from spam too. An MIT professor has described a model that read chest X-rays for tuberculosis and seemed to beat the doctors. What it had picked up was which X-rays came from older machines, because older machines were more common in the places where the disease was.

![Too few: four messages shown, a longer mix tomorrow. One-sided: almost all normal mail shown, a mix tomorrow. Wrong labels: real mail tagged as spam. Useless clue: "sent on the 3rd" adds 5 points.](fig05.png)
*Four ways the examples can let a model down. Circles are normal mail, triangles are spam.*

Four different mistakes, one result: the examples stop looking like tomorrow's messages.

Now suppose you get all four right. Plenty of examples, a fair mix, correct labels, sensible features. The model can still fail, and this time the examples are not to blame.

## Why it fails: memorizing

Build three spam filters from the same 40 labelled messages, and decide which one you would trust.

**Filter A, too simple.** It looks at one clue only: how many links. Three or more, and it says spam. It ignores the words completely.

**Filter B, about right.** The scorecard from earlier: 3 points for each link, 2 for each pushy word, spam over 15.

**Filter C, the memorizer.** It keeps all 40 messages. When a new one arrives, it finds the stored message most like it and copies that label. No scores at all.

Now mark them twice. First on the same 40 messages they learned from. Then on 200 messages none of them has ever seen.

| Filter | Wrong on the 40 it learned from | Wrong on 200 new messages |
|---|---|---|
| A, too simple | 3 of 40 | 22 of 200 |
| B, about right | 1 of 40 | 6 of 200 |
| C, the memorizer | 0 of 40 | 17 of 200 |

Here is how to read the picture. Each mark is one of the 40 messages. Further right means more links. Higher up means more pushy words. Every filter splits the picture into a side it calls normal mail and a side it calls spam, and B's cut-off of 15 points is the straight line.

![](clip-c.mp4)
*Each link moves a message one step across and each pushy word one step up, so every message becomes a dot. The scorecard's line of 15 splits Inbox from Spam.*

![Three charts of links against pushy words. Filter A splits them with an upright line: 3 wrong on the 40 seen, 22 wrong on 200 new. Filter B uses a slanted line: 1 wrong, then 6. Filter C bends around single points: 0 wrong, then 17.](fig06.png)
*The same 40 messages, three filters. The shaded side is what each filter calls normal mail or spam; a yellow ring marks a message it gets wrong. Toy data.*

Read the first column and C wins with a perfect score. Read the second and it loses badly to B: nearly three times the mistakes. The filter with the perfect score is not the best filter.

![](clip-d.mp4)
*On the 40 messages it learned from, the memorizer is perfect. On 200 new ones it makes 17 mistakes to the scorecard's 6.*

Why? C cannot miss on its own 40, because the stored message most like each one is the message itself. But those 40 include one odd piece of spam that looks calm: three links and only a couple of pushy words. B takes that one mistake and moves on. C treats it as a rule, so every calm message that lands near it tomorrow gets called spam.

You have met this student. They get hold of the practice paper and learn it by heart: question 4 is B. Full marks on the practice paper. Then the exam asks the same things in different words.

That is **overfitting**: a model fits its examples so closely that it learns their accidents along with their pattern.

Filter A has the opposite problem. It is too simple to catch the pattern at all, so it is wrong on old messages and new ones alike. That is **underfitting**: the student who barely studied.

What we want has a name too. A model that does well on messages it has never seen is said to **generalize**. B generalizes. C only remembers.

The cure for overfitting is not clever. Use a simpler model, which has less room to chase accidents. Or collect more examples, so one odd message is crowded in by normal ones and has less ground to claim. There are also ways to hold a model back on purpose, called **regularization**, which can wait for a later article.

Notice what exposed the memorizer. It was not its score on the 40, which was perfect. It was the 200 messages it had never seen.

## How we know it works

A perfect score on yesterday's messages told us nothing about tomorrow's. So where do you get messages the model has never seen, when all you have is one pile?

You hide some.

Before the model learns anything, put part of the pile where it cannot look: for example, one message in five. It learns from the rest. Then you bring the hidden ones out, let it guess each one, and count the mistakes.

That count is the only score that matters. The model never saw those messages, so they are the closest thing you have to tomorrow.

Count the mistakes in two columns, because they do not cost the same. Real mail thrown into spam, like your friend's "are you free on Saturday?", is a **false positive**. Spam that reaches your inbox is a **false negative**. Move the line up from 15 and you lose less real mail but let more spam through. Move it down and you get the opposite. Where the line goes is a choice people make. The examples cannot make it for you.

![](clip-e.mp4)
*Move the line up and less real mail is lost, but more spam gets through. Move it down and it is the other way round.*

It is the exam again. No teacher hands out the real exam as the practice paper. The practice paper is for learning. The exam is for finding out. The part the model learns from is called the **training set**. The hidden part is the **test set**.

![Ten messages cut into two parts before learning starts. Eight are for learning, the practice paper. Two are hidden, the exam, and only that score counts.](fig07.png)
*Cut the pile before learning starts. The model studies one part and is marked on the other.*

There is a catch, and almost everyone walks into it.

The hidden score comes back poor. So you change a setting, say the line from 15 to 14, and check again. A little better. You change something else and check again. After twenty rounds the score looks great.

But for twenty rounds you kept whatever happened to suit those particular hidden messages. You have been studying the exam, one peek at a time. A student who sits the same exam twenty times will pass it in the end, and will know less than the mark says.

Once you tune to the hidden score, it is not hidden any more.

So careful people cut the pile three ways. The training set is for learning. A new part, the **validation set**, is for comparing models and trying changes, as many rounds as you like. The test set stays locked until the very end and is opened once.

Even that last score comes with small print. It is honest only if the pile looks like tomorrow's messages, which is where the bad examples from earlier come in.

That is a whole spam filter: how it learns, how it fails, how you check it. Which leaves one question. Where does a chatbot like ChatGPT fit in?

## Where ChatGPT fits

You have probably typed a question into one this week. It can feel like a different thing altogether from a spam filter. It is not.

Picture four circles, each one inside the one before.

![Four nested circles, from the widest in: artificial intelligence, machine learning, deep learning, and chatbots like ChatGPT, which guess the next word.](fig08.png)
*Four circles, each inside the one before: a chatbot sits in the smallest, so it is machine learning too.*

The widest is artificial intelligence: any way of getting a computer to do a job that looks smart. A long list of hand-written rules can count. Inside it is machine learning, where the rules come from examples. Inside that is deep learning, which uses a kind of model called a neural network: many scorecards stacked in layers, each feeding the next. That gets its own article later. And in the smallest circle sit chatbots like ChatGPT. The model inside one is called a **large language model**.

So a chatbot is a model. Weights, learned from examples. Just far more of them.

Where do its examples come from? Take a sentence and cover the last word: "Your parcel is waiting on a small ___." The model guesses. Then the word is uncovered, and a wrong guess nudges the scores.

![](clip-f.mp4)
*Cover a word, guess it, uncover it. A wrong guess changes what it thinks is likely, so the next guess is better.*

Nobody had to tag anything. The text is its own answer key. This is called **self-supervised learning**: a cousin of the first kind, with all the answers, except nobody had to write them.

Do that across an enormous pile of writing and you get a model that is very good at carrying a sentence on. In one common recipe, people then write out good replies for it to learn from, and rate the replies it gives. The details differ from one chatbot to the next.

All of this happens in advance. The scores are set before you ever open the app, and your chat does not nudge them as you type.

And it fails the way the spam filter fails. It learned to give a likely next word, and likely is not the same as true. So it can be fluent and wrong. When that happens it is called a **hallucination**.

Its examples were yesterday's writing. Your question is tomorrow's message.

## What to take with you

1. Write the rules yourself, or hand over examples and let the computer find them. The second way is machine learning.
2. What it finds is a model: a score for each clue, nudged every time it gets an example wrong.
3. Use it when the rules are too many, unknown, or keep changing. If the rule fits in a sentence, write the sentence.
4. Examples come with all the answers, no answers, a few answers, or a reward.
5. A model fails when its examples are bad, or when it memorizes them. The score that counts is the one on examples it has never seen.
6. A chatbot is the same idea at a far bigger size, and it can be fluent and wrong.

**Names you will meet next**

Linear regression, decision trees, k-means and neural networks. You heard all four on the way, and each gets its own article in this series.

**What comes next**

Article 2 takes one machine learning project from start to finish. If you want it when it is out, follow me here.

Until then, whenever someone shows you a model that works, take the question back out of your pocket. The examples are yesterday's messages. Will it work on the one that arrives tomorrow?

## Quick answers

**When should you not use machine learning?**

When you can say the rule in one sentence. Sales tax or a password check needs one line of ordinary code, which is right every time. A model is only right most of the time.

**What are the main types of machine learning?**

Supervised learning has examples with all the answers, unsupervised learning has none, and semi-supervised learning has a few. Reinforcement learning has no answers, only a score to improve.

**What is overfitting?**

A model that overfits has learned the accidents in its examples along with the pattern. It looks perfect on the examples it learned from and does worse on new ones.

**What are the training, validation and test sets for?**

The model learns from the training set. You compare models and try changes on the validation set. The test set stays locked until the end and is used once.

**Is ChatGPT machine learning?**

Yes. The model inside it learned from a huge pile of writing by guessing the next word. It gives a likely answer, and likely is not the same as true.

**What is the difference between AI and machine learning?**

AI is any way of getting a computer to do a job that looks smart, even with rules written by hand. Machine learning is the part of AI where the rules come from examples.
