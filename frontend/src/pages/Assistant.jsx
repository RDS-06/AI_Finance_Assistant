import { useRef, useState } from 'react'
import { askAssistant } from '../services/ai'

const SUGGESTED_QUESTIONS = [
  'Where am I spending the most?',
  'How did I spend this month?',
  'Compare this month with last month',
  'Give me 3 ways to save money',
  'What was my biggest expense?',
]

export default function Assistant() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendQuestion = async (questionText) => {
    const question = questionText.trim()
    if (!question || loading) return

    setError('')
    setLoading(true)
    setMessages((current) => [...current, { role: 'user', content: question }])
    setInput('')

    try {
      const response = await askAssistant(question)
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: response.answer },
      ])
    } catch (err) {
      setError(err.message)
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: 'Sorry, I could not analyze your finances right now. Please try again.',
        },
      ])
    } finally {
      setLoading(false)
      setTimeout(scrollToBottom, 50)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    sendQuestion(input)
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-4xl flex-col lg:h-[calc(100vh-4rem)]">
      <div className="mb-4">
        <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
          AI Finance Assistant
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Ask about your finances</h1>
        <p className="mt-2 text-sm text-slate-400">
          Answers are based only on your recorded transactions in this app.
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 && !loading && (
            <div className="space-y-4">
              <p className="text-sm text-slate-400">
                Ask a question about your spending, income, or savings opportunities.
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => sendQuestion(question)}
                    className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-800 bg-slate-950 text-slate-200'
                }`}
              >
                <p className="mb-1 text-xs font-medium uppercase tracking-wide opacity-70">
                  {message.role === 'user' ? 'You' : 'AI'}
                </p>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-300">
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-emerald-400">
                  AI
                </p>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Analyzing your finances…
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800 p-4 sm:flex sm:items-end sm:gap-3"
        >
          <div className="flex-1">
            <label htmlFor="assistant-input" className="sr-only">
              Ask something
            </label>
            <textarea
              id="assistant-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={loading}
              rows={2}
              placeholder="Ask something…"
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="mt-3 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 sm:mt-0 sm:w-auto"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
