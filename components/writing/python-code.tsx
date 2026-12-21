const pattern = /("""[\s\S]*?"""|[frb]?"(?:\\.|[^"\\\n])*"|[frb]?'(?:\\.|[^'\\\n])*')|(#.*)|(@\w+)|(\b\d[\d_.]*\b)|([A-Za-z_]\w*)/g
const keywords = new Set(['from', 'import', 'as', 'def', 'class', 'return', 'for', 'in', 'if', 'else', 'while', 'with', 'None', 'True', 'False'])

/** Light colouring for the short Python samples in the articles. Runs on the server. */
export function PythonCode({ code }: { code: string }) {
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of code.matchAll(pattern)) {
    const [text, string, comment, decorator, number, word] = m
    const end = m.index + text.length
    const kind =
      string ? 'str'
      : comment ? 'com'
      : decorator || keywords.has(word) ? 'key'
      : number ? 'num'
      : code[end] === '(' ? 'fn'
      : ''
    if (!kind) continue
    out.push(code.slice(last, m.index), <span key={m.index} className={`py-${kind}`}>{text}</span>)
    last = end
  }
  out.push(code.slice(last))
  return <code>{out}</code>
}
