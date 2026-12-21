export const topics = ['AI agents', 'Machine learning', 'Small models', 'Building a startup'] as const
export type Topic = (typeof topics)[number]

export type Post = {
  slug: string
  title: string
  description: string
  topic: Topic
  /** ISO date */
  date: string
  /** ISO date of the last real change to the text */
  updated?: string
  /** 5:2 image in /public */
  cover: string
  coverAlt: string
}

export type Upcoming = { title: string; description: string; topic: Topic }

export const upcoming: Upcoming[] = [
  { title: 'LangChain, part 2: MCP, shared state and sub-agents', description: 'A trip planner from Mumbai to Goa, with tools that come from other servers.', topic: 'AI agents' },
  { title: 'How a 2.6M-parameter model builds CAD parts', description: 'What Forge-S1 learned, what it cannot do, and how to run it on a laptop.', topic: 'Small models' },
  { title: 'Document search that works with the cable pulled out', description: 'Local RAG on one Mac, with answers that open the page they came from.', topic: 'Small models' },
  { title: 'When an AI should say “I don’t know”', description: 'Refusing to answer by design, tested on 38,600 company documents.', topic: 'AI agents' },
  { title: 'Why a prayer app can never count a tap twice', description: 'Keeping a mala count exact when the phone goes offline halfway through.', topic: 'Building a startup' },
]

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(iso))
