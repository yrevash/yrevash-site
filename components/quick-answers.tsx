/** Short questions and answers in plain text, so a person or a search tool can quote one on its own. */
export function QuickAnswers({ title = 'Quick answers', items }: { title?: string; items: { question: string; answer: React.ReactNode }[] }) {
  return (
    <section className="answers" aria-labelledby="quick-answers">
      <div className="wrap">
        <h2 id="quick-answers" className="h2">{title}</h2>
        <div className="answers-list">
          {items.map(({ question, answer }) => (
            <div key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
