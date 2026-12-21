import { site } from '@/lib/site'

export type Project = {
  /** Its address on the projects page: /projects#id */
  id: string
  name: string
  /** One plain line. Also the title of its card on the home page. */
  headline: string
  text: string
  tools: string[]
  year: string
  link?: { href: string; label: string }
  /** Second link, for example a live demo */
  also?: { href: string; label: string }
}

const code = (repo: string) => ({ href: `${site.github}/${repo}`, label: 'Code on GitHub' })

/** Open code, newest first. */
export const openCode: Project[] = [
  {
    id: 'forge-s1',
    name: 'Forge-S1',
    headline: 'A small model that builds CAD parts',
    text: 'It reads a plan, then works in FreeCAD one command at a time, undoes steps that went wrong and says when the part is done. It has 2.6 million parameters and runs on a laptop CPU. Code, weights and data are open.',
    tools: ['Python', 'PyTorch', 'FreeCAD', 'CadQuery'],
    year: '2026',
    link: code('forge'),
    also: { href: 'https://huggingface.co/yrevash/forge-s1', label: 'Model on Hugging Face' },
  },
  {
    id: 'hyrev',
    name: 'hyrev',
    headline: 'Company search that can say “not in here”',
    text: 'Turns 38,600 scattered company documents into a graph and answers questions over it. 699 of the 1,514 test questions have no answer in the files, so it is built to refuse those. Made for the Hack Hydra hackathon.',
    tools: ['Python', 'HydraDB', 'Knowledge graphs'],
    year: '2026',
    link: code('hyrev'),
  },
  {
    id: 'postmortem',
    name: 'Postmortem',
    headline: 'An on-call agent that remembers the fix',
    text: 'When a system breaks the same way twice, it recalls the fix that worked last time, applies it and writes down what happened. In a test on nine database nodes, a whole region went down and no data was lost. Built with one teammate.',
    tools: ['Python', 'TypeScript', 'CockroachDB', 'Docker'],
    year: '2026',
    link: code('ckdb-aws'),
  },
  {
    id: 'revvec',
    name: 'revvec',
    headline: 'Document search with no internet',
    text: 'For factories and labs that can never send files to a cloud AI. Five embedding models and a language model run on one Mac, and every answer opens the page it came from. Made for the Actian VectorAI DB challenge.',
    tools: ['Python', 'MLX', 'Qwen3', 'FastAPI', 'Tauri'],
    year: '2026',
    link: code('revvec'),
    also: { href: 'https://revvec.vercel.app/', label: 'See revvec' },
  },
  {
    id: 'mira',
    name: 'Mira',
    headline: 'A chat agent that plans your week of food',
    text: 'Give it a budget and it plans the week across Swiggy’s groceries, delivery and table booking. It always asks before it spends anything. A prototype on Swiggy’s MCP servers, sent to the Swiggy Builders Club.',
    tools: ['TypeScript', 'Next.js', 'MCP', 'OpenRouter'],
    year: '2026',
    link: code('swiggyMCP'),
    also: { href: 'https://miramcp.vercel.app', label: 'See Mira' },
  },
  {
    id: 'haocr',
    name: 'haocr',
    headline: 'Reads faded stencils, fully offline',
    text: 'One half finds people and animals in video. The other reads worn, painted text on industrial boxes by looking at four cleaned-up versions of each photo. The person or animal check was right 98% of the time in validation.',
    tools: ['Python', 'Faster R-CNN', 'EfficientNet', 'PaddleOCR'],
    year: '2026',
    link: code('haocr'),
  },
]

/** Work for companies, programmes and hackathons, newest first. */
export const teamWork: Project[] = [
  {
    id: 'qoneqt-agents',
    name: 'Personal agents at Qoneqt',
    headline: 'Personal agents for 250,000 users',
    text: 'A chat agent for each user, a memory that searches their own past, and recommendations. A router sends each job to a cloud model or a local one, to keep cost and waiting time down.',
    tools: ['Python', 'FastAPI', 'GPT-4o', 'vLLM', 'Qwen3-VL', 'Qdrant', 'pgvector', 'Redis'],
    year: '2025 to 2026',
    link: { href: 'https://qoneqt.com', label: 'Visit Qoneqt' },
  },
  {
    id: 'identity-checks',
    name: 'Identity checks at Qoneqt',
    headline: '20,000 identity checks a day',
    text: 'I rebuilt the Aadhaar pipeline. A vision model reads the document and a face match compares the selfie. Accuracy went from 48% to 95%, manual review time fell by 80%, and it handles more than 20,000 checks a day.',
    tools: ['Python', 'FastAPI', 'Qwen3-VL', 'YOLO', 'DeepFace', 'Redis', 'Ollama'],
    year: '2025',
  },
  {
    id: 'testing-agent',
    name: 'App testing agent at Qoneqt',
    headline: 'App tests written in plain English',
    text: 'Describe a test in a sentence and get back a script that runs on the phone. I fine-tuned Mistral-7B on more than 10,000 pairs for it, and it found three times more critical bugs before release.',
    tools: ['Python', 'Mistral-7B', 'LoRA', 'Ollama', 'Maestro', 'Docker'],
    year: '2025',
  },
  {
    id: 'google-summer-of-code',
    name: 'Google Summer of Code',
    headline: 'Gestures for live music',
    text: 'With SAT Montreal I moved the Puara Gestures library to the Avendish runtime, so musicians can use gestures on stage. I also added 11 analysis processors to ossia score, from PCA to clustering. More than 15 pull requests were merged.',
    tools: ['C++', 'Avendish', 'Eigen', 'Boost', 'ossia score'],
    year: '2025',
    link: { href: 'https://sat-mtl.gitlab.io/collaborations/google-summer-of-code/posts/2025-contributions/work-product-2025-yashtiwari9182-puara-analysis-processors/', label: 'See the work' },
  },
  {
    id: 'racebrain',
    name: 'RaceBrain',
    headline: 'Race strategy for Le Mans',
    text: 'Agents that watch simulated race data, spot trouble such as a puncture or sudden rain, and suggest what the team should do. I led a team of five, and we were runner-up among 100+ teams at the ClearRoute Agentic AI Hackathon.',
    tools: ['Python', 'LangGraph', 'Groq', 'FastAPI', 'Streamlit'],
    year: '2025',
    link: code('Clear-Route-Hackathon-Yash'),
  },
  {
    id: 'raspberry-pi-vision',
    name: 'Vision on a Raspberry Pi at Stamp ’IT',
    headline: 'Object detection on a Raspberry Pi',
    text: 'I made a YOLO model run at more than 30 frames a second at 720p on a Raspberry Pi. I also built a desktop CAD tool with live camera calibration that cut set-up time in half.',
    tools: ['C++', 'Qt', 'YOLO', 'OpenCV', 'Raspberry Pi'],
    year: '2025',
  },
]

/** The three on the home page. The others already have their own place there. */
export const homeCode = ['postmortem', 'mira', 'haocr'].map((id) => openCode.find((p) => p.id === id)!)
