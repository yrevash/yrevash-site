/** Every group says where the skill was used. Links go to a project or an article on this site. */
export const skills: { name: string; proof: string; tools: string[]; links: { href: string; label: string }[] }[] = [
  {
    name: 'Language models and agents',
    proof: 'I built personal agents for 250,000 users at Qoneqt, and agents that remember past fixes or plan a week of food. I also teach this: my LangChain post builds an agent in about twenty-five lines.',
    tools: ['LangChain', 'LangGraph', 'RAG', 'MCP', 'Ollama', 'vLLM', 'GPT-4o', 'Qwen3-VL', 'Mistral'],
    links: [
      { href: '/projects#qoneqt-agents', label: 'Agents at Qoneqt' },
      { href: '/blog/langchain-clearly-explained', label: 'Read the LangChain post' },
    ],
  },
  {
    name: 'Training models',
    proof: 'I trained Forge-S1, a 2.6 million parameter model that builds CAD parts, and released its code, weights and data. I also fine-tuned Mistral-7B on more than 10,000 examples to write app tests.',
    tools: ['PyTorch', 'TensorFlow', 'scikit-learn', 'Transformers', 'LoRA fine-tuning'],
    links: [
      { href: '/projects#forge-s1', label: 'Forge-S1' },
      { href: '/blog/machine-learning-clearly-explained', label: 'Read the machine learning post' },
    ],
  },
  {
    name: 'Computer vision',
    proof: 'I took Aadhaar checks from 48% to 95% accuracy with a vision model and face matching, and made object detection run at more than 30 frames a second on a Raspberry Pi.',
    tools: ['OpenCV', 'YOLO', 'DeepFace', 'Faster R-CNN', 'PaddleOCR'],
    links: [
      { href: '/projects#identity-checks', label: 'Identity checks' },
      { href: '/projects#raspberry-pi-vision', label: 'Vision on a Raspberry Pi' },
    ],
  },
  {
    name: 'Search and databases',
    proof: 'revvec searches documents with the internet unplugged. hyrev turns 38,600 files into a graph and refuses to answer when the answer is not there.',
    tools: ['PostgreSQL', 'pgvector', 'Qdrant', 'Redis', 'CockroachDB'],
    links: [
      { href: '/projects#revvec', label: 'revvec' },
      { href: '/projects#hyrev', label: 'hyrev' },
    ],
  },
  {
    name: 'Backend and servers',
    proof: 'My identity check service handles more than 20,000 checks a day, with answers in under a second. I like taking a model all the way from a notebook to real users.',
    tools: ['Python', 'FastAPI', 'Flask', 'Docker', 'Kafka', 'RabbitMQ', 'Nginx', 'AWS', 'Linux', 'Git'],
    links: [{ href: '/projects#identity-checks', label: 'How the checks work' }],
  },
  {
    name: 'C++, robots and small hardware',
    proof: 'I studied mechatronics, so I started with machines. I wrote gesture processors in C++ for Google Summer of Code, and led my college robotics club, where we built a navigation aid for visually impaired people.',
    tools: ['C++', 'C', 'Qt', 'ROS 2', 'Raspberry Pi', 'Arduino'],
    links: [{ href: '/projects#google-summer-of-code', label: 'Google Summer of Code' }],
  },
  {
    name: 'Web apps',
    proof: 'This site is Next.js, with a small 3D workshop on the home page. Mira, the food planner, is a Next.js app too.',
    tools: ['TypeScript', 'React', 'Next.js', 'three.js'],
    links: [
      { href: '/projects#mira', label: 'Mira' },
      { href: '/#forge', label: 'The 3D part' },
    ],
  },
]
