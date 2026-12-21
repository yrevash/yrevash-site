/**
 * The projects with a page of their own, at /projects/<id>. The id matches the one in lib/projects.ts.
 * Every number here comes from the project's own readme or model card.
 */
export type Answer = { question: string; answer: string }

export type ProjectPage = {
  id: string
  color: 'yellow' | 'green' | 'orange' | 'mint'
  star: string
  metaTitle: string
  metaDescription: string
  /** What it is, in two or three sentences. Shown at the top. */
  intro: string
  sections: {
    title: string
    text: string[]
    table?: { head?: string[]; rows: string[][] }
  }[]
  answers: Answer[]
  license: string
  links: { href: string; label: string }[]
}

export const projectPages: ProjectPage[] = [
  {
    id: 'forge-s1',
    color: 'yellow',
    star: 'var(--blue)',
    metaTitle: 'Forge-S1: A Small Open Model That Builds CAD Parts',
    metaDescription: 'Forge-S1 by Yash Tiwari is an open model with 2.6 million parameters that builds CAD parts in FreeCAD from a plan. How it works, test results and limits.',
    intro: 'Forge-S1 is a small open model that builds CAD parts inside FreeCAD, one command at a time, from a written plan. It has 2.6 million parameters and runs on a laptop CPU.',
    sections: [
      {
        title: 'How it works',
        text: [
          'You give it a plan: a list of shapes with their sizes, such as a block of 320 by 320 by 30 mm with 20 mm rounded corners. You can write the plan yourself, or ask any language model to write it.',
          'At every step Forge-S1 reads the plan and what is in FreeCAD right now. It picks the next command, says which line of the plan it is working on and where each number comes from, undoes a step that went wrong, and says when the part is done.',
        ],
      },
      {
        title: 'How I trained it',
        text: [
          'From scratch, by copying a script that already knew how to build the parts. The training data is about 144,000 recorded FreeCAD sessions, which makes 12.4 million steps.',
          'I put wrong steps into the recordings on purpose, so the model also saw what a mistake looks like and how to undo it.',
        ],
      },
      {
        title: 'How well it does',
        text: ['A part counts only if the finished solid is equal to the correct one. Each number is out of 300 parts the model had never seen. These are my own tests, and nobody else has checked them yet.'],
        table: {
          head: ['Parts', 'Clean start', 'Messy start, with mistakes added'],
          rows: [
            ['Like the training parts', '300', '295'],
            ['New combinations of features', '300', '297'],
            ['Plans longer than any in training', '299', '271'],
            ['Sizes outside the training range', '281', '278'],
          ],
        },
      },
      {
        title: 'What it can’t do',
        text: [
          'It builds single parts, with features on the top face only. It follows the plan in the order given, and it doesn’t write the plan itself.',
          'When it makes a wrong choice of its own, it often doesn’t recover.',
        ],
      },
    ],
    answers: [
      { question: 'Can Forge-S1 turn text into CAD?', answer: 'Not on its own. A language model can turn your words into a plan, and Forge-S1 then builds that plan in FreeCAD.' },
      { question: 'What do you get at the end?', answer: 'An ordinary FreeCAD model with its full feature history, so you can open it and change it. It is not a mesh.' },
      { question: 'Does it need a graphics card?', answer: 'No. It has 2,619,801 parameters and runs on a laptop CPU.' },
      { question: 'Is Forge-S1 free to use?', answer: 'Yes, also for commercial work. The code and model are under Apache 2.0 and the data is under CC BY 4.0. Please credit “Forge-S1 by Yash Tiwari (yrevash)”.' },
    ],
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    links: [
      { href: 'https://github.com/yrevash/forge', label: 'Code on GitHub' },
      { href: 'https://huggingface.co/yrevash/forge-s1', label: 'Model on Hugging Face' },
      { href: 'https://huggingface.co/datasets/yrevash/forge-d1', label: 'Training data' },
      { href: '/blog/how-a-tiny-ai-model-builds-cad-parts', label: 'Read the article' },
    ],
  },
  {
    id: 'hyrev',
    color: 'mint',
    star: 'var(--orange)',
    metaTitle: 'hyrev: Company Search That Can Say “Not in Here”',
    metaDescription: 'hyrev by Yash Tiwari links 38,600 company documents in a graph, answers questions over them and refuses when the answer is missing. Design and results.',
    intro: 'hyrev answers questions about a company from 38,600 scattered documents. It links them in a graph, follows the links to the evidence, and refuses when the answer isn’t there.',
    sections: [
      {
        title: 'The problem',
        text: [
          'I tested it on HERB, a public set of 1,514 questions from Salesforce. Half of the questions with an answer need 52 or more documents as evidence, so finding the top ten matches is not enough.',
          'Keyword search with 500 documents per question still found only 55% of the evidence.',
        ],
      },
      {
        title: 'How it works',
        text: [
          'Every question names a product. hyrev starts at that product and walks the links between people, messages and documents, all inside a graph database called HydraDB.',
          'On my 200 test questions that walk reached all of the evidence. It also brings back many documents that don’t matter, so a second step narrows them down.',
        ],
      },
      {
        title: 'Saying no',
        text: [
          '699 of the 1,514 questions have no answer in the files. hyrev refuses when the kind of link it needs does not exist, instead of guessing from a score.',
          'In one group of 30 questions, only 10 could be answered. It answered those 10 and refused the other 20.',
        ],
      },
      {
        title: 'What still needs work',
        text: ['Picking the right evidence is still the weak part. These are scores from 0 to 1 for questions whose answer is a list, such as names or links.'],
        table: {
          rows: [
            ['hyrev on its own', '0.33'],
            ['hyrev when handed the right evidence', '0.70'],
          ],
        },
      },
    ],
    answers: [
      { question: 'Why use a graph and not vector search?', answer: 'Vector search always returns something, even when nothing fits. A graph can show that a link doesn’t exist, which is a real reason to say no.' },
      { question: 'Does hyrev use a language model?', answer: 'Not for questions whose answer is a list. Written answers use a small model on the same computer, so there is no API cost.' },
      { question: 'Why was it built?', answer: 'For the Hack Hydra hackathon. The code is open under the MIT licence.' },
    ],
    license: 'https://opensource.org/license/mit',
    links: [{ href: 'https://github.com/yrevash/hyrev', label: 'Code on GitHub' }],
  },
  {
    id: 'postmortem',
    color: 'orange',
    star: 'var(--yellow)',
    metaTitle: 'Postmortem: An On-Call AI Agent That Remembers the Fix',
    metaDescription: 'Postmortem by Yash Tiwari is an open on-call agent. It recalls the fix that worked last time, applies it and records the result. Design, tests and limits.',
    intro: 'Postmortem is an on-call agent that remembers. When a system breaks the same way twice, it finds the fix that worked last time, applies it and writes down what happened.',
    sections: [
      {
        title: 'Why memory matters',
        text: ['Most on-call agents start every incident from zero, and what a team learned last time is lost in old notes. Postmortem looks for a similar past incident first, then decides what to do.'],
      },
      {
        title: 'How it works',
        text: [
          'Its memory and the data it acts on live in one CockroachDB database. The fix and the note about it are saved in the same step, so the two can never disagree.',
          'A background job turns old incidents into short guides that the agent can use again.',
        ],
      },
      {
        title: 'What we tested',
        text: ['We ran a cluster of nine database nodes, set up to act like several regions, and shut a whole region down while it was working.'],
        table: {
          rows: [
            ['Data lost', 'None'],
            ['Time to recover', '3.1 to 4.9 seconds'],
            ['The right past incident came first', '85%'],
            ['The right past incident was in the top ten', '100%'],
          ],
        },
      },
      {
        title: 'What is not done',
        text: ['It runs on our own machines against a simulated system. It isn’t on AWS yet. We also haven’t measured whether it fixes incidents faster, so we don’t claim that it does.'],
      },
    ],
    answers: [
      { question: 'What is an on-call agent?', answer: 'A program that helps when a system breaks: it reads the alert, works out what is wrong and tries a fix, the way an engineer on duty would.' },
      { question: 'Who built Postmortem?', answer: 'Yash Tiwari and one teammate, for a CockroachDB and AWS hackathon.' },
      { question: 'Is the code open?', answer: 'Yes, under the MIT licence. You can run it on your own computer with Docker.' },
    ],
    license: 'https://opensource.org/license/mit',
    links: [{ href: 'https://github.com/yrevash/ckdb-aws', label: 'Code on GitHub' }],
  },
  {
    id: 'revvec',
    color: 'green',
    star: 'var(--pink)',
    metaTitle: 'revvec: Search Your Documents With AI, No Internet',
    metaDescription: 'revvec by Yash Tiwari answers questions about your documents on one Mac with no internet, and links every answer to its page. How it works and how fast.',
    intro: 'revvec answers questions about your documents on one Mac, with no internet. Every answer links to the page it came from.',
    sections: [
      {
        title: 'Who it is for',
        text: ['Factories, labs and defence teams often can’t send their files to a cloud AI. With revvec, the models and the files stay on one computer. Pull the network cable out and it still answers.'],
      },
      {
        title: 'How it works',
        text: [
          'It reads PDFs, images, sensor data and voice, and keeps them all in one local database, Actian VectorAI DB.',
          'A small language model, Qwen3-4B, writes the answer and marks its sources. Click a source and the PDF opens at that page.',
        ],
      },
      {
        title: 'How fast it is',
        text: ['Measured on a Mac, with public NASA documents about the Mars 2020 mission.'],
        table: {
          rows: [
            ['Finding the right pages, 95 times out of 100', 'within 68 milliseconds'],
            ['A question it has seen before', 'within 9 milliseconds'],
          ],
        },
      },
      {
        title: 'What is missing',
        text: ['It runs on Macs only for now, because the language model uses Apple’s MLX. The admin functions have no login yet, so it isn’t ready for a shared computer.'],
      },
    ],
    answers: [
      { question: 'Does revvec send anything to the cloud?', answer: 'No. Every model runs on your Mac and no cloud service is used while it works.' },
      { question: 'Why was it built?', answer: 'For the Actian VectorAI DB Build Challenge in April 2026.' },
      { question: 'Can I try it?', answer: 'Yes. The code is on GitHub, and there is a three-minute demo video.' },
    ],
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    links: [
      { href: 'https://github.com/yrevash/revvec', label: 'Code on GitHub' },
      { href: 'https://youtu.be/h3Z-lNdBV6o', label: 'Watch the demo' },
      { href: 'https://revvec.vercel.app/', label: 'See revvec' },
    ],
  },
]

export const getProjectPage = (id: string) => projectPages.find((p) => p.id === id)
