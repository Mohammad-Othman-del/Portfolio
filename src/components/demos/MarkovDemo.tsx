import { useMemo, useState } from 'react'

/**
 * The same idea as my C tweet generator, in the browser: learn which words follow
 * which from a small text, then walk the chain at random. Click a word to see
 * what the chain can pick next, and how likely each choice is.
 */
const CORPUS = `I just shipped a new level and the robots are angry. The robots want more coffee. I want more coffee too.
Debugging at night feels like a boss fight. The boss fight took three hours and one missing semicolon.
My code works and I do not know why. My code broke and I know exactly why. Every bug is a level you have to beat.
The best level is the one you finish. Coffee is the real game engine. The game engine crashed again so I made more coffee.
Just ship it and fix it tomorrow. Tomorrow I will write the tests. The tests will find the bug before the players do.
The players always find the bug first. I love it when the tests pass on the first try. The first try never works.`

type Chain = Map<string, Map<string, number>>

function buildChain(text: string): { chain: Chain; starts: string[] } {
  const words = text.split(/\s+/).filter(Boolean)
  const chain: Chain = new Map()
  const starts: string[] = []
  words.forEach((w, i) => {
    if (i === 0 || words[i - 1].endsWith('.')) starts.push(w)
    if (w.endsWith('.') || i === words.length - 1) return
    const next = chain.get(w) ?? new Map<string, number>()
    next.set(words[i + 1], (next.get(words[i + 1]) ?? 0) + 1)
    chain.set(w, next)
  })
  return { chain, starts }
}

function pickWeighted(options: Map<string, number>): string {
  const total = [...options.values()].reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (const [word, n] of options) {
    r -= n
    if (r < 0) return word
  }
  return [...options.keys()][0]
}

function generate(chain: Chain, starts: string[], maxWords: number): string[] {
  const out = [starts[Math.floor(Math.random() * starts.length)]]
  while (out.length < maxWords) {
    const last = out[out.length - 1]
    const options = chain.get(last)
    if (last.endsWith('.') || !options) break
    out.push(pickWeighted(options))
  }
  return out
}

const { chain, starts } = buildChain(CORPUS)

export function MarkovDemo() {
  const [maxWords, setMaxWords] = useState(14)
  const [tweets, setTweets] = useState<string[][]>([])
  const [picked, setPicked] = useState<string | null>(null)

  const followers = useMemo(() => {
    if (!picked) return []
    const options = chain.get(picked)
    if (!options) return []
    const total = [...options.values()].reduce((a, b) => a + b, 0)
    return [...options.entries()].sort((a, b) => b[1] - a[1]).map(([word, n]) => ({ word, pct: Math.round((n / total) * 100) }))
  }, [picked])

  const regenerate = () => {
    setTweets(Array.from({ length: 3 }, () => generate(chain, starts, maxWords)))
    setPicked(null)
  }

  return (
    <div className="demo">
      <h4>Generate tweets</h4>
      <p className="note">The chain here learns from a short text I wrote. Generate a few tweets, then click any word to see what could come next.</p>
      <div className="ctrl">
        <label htmlFor="mk-max">Max words</label>
        <input type="range" id="mk-max" min={4} max={25} value={maxWords} onChange={e => setMaxWords(Number(e.target.value))} />
        <output htmlFor="mk-max">{maxWords}</output>
      </div>
      <button className="btn btn-small btn-primary" type="button" onClick={regenerate}>
        {tweets.length ? 'Generate again' : 'Generate tweets'}
      </button>
      {tweets.length > 0 && (
        <ol className="tweets" aria-live="polite">
          {tweets.map((t, i) => (
            <li key={i}>
              {t.map((w, j) => (
                <span key={j}>
                  <button type="button" className={picked === w ? 'word on' : 'word'} onClick={() => setPicked(w)}>{w}</button>{' '}
                </span>
              ))}
            </li>
          ))}
        </ol>
      )}
      {picked && (
        <div className="follow" aria-live="polite">
          {followers.length ? (
            <>
              <p>After <b>{picked}</b> the chain can pick:</p>
              <ul>
                {followers.map(f => (
                  <li key={f.word}><span>{f.word}</span><span className="bar"><i style={{ width: `${f.pct}%` }} /></span><span className="pct">{f.pct}%</span></li>
                ))}
              </ul>
            </>
          ) : (
            <p><b>{picked}</b> ends a sentence, so the tweet stops here.</p>
          )}
        </div>
      )}
    </div>
  )
}
