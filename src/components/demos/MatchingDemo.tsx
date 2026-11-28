import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useMediaQuery'

/** Sample data only: shows the idea behind the app's weighted matching rules. */
interface Person {
  name: string
  langs: string[]
  hobbies: string[]
  time: 'Mornings' | 'Afternoons'
}

const RESIDENTS: Person[] = [
  { name: 'Resident A', langs: ['Hebrew', 'Arabic'], hobbies: ['Music', 'Gardening'], time: 'Mornings' },
  { name: 'Resident B', langs: ['Hebrew', 'English'], hobbies: ['Art', 'Baking'], time: 'Afternoons' },
]

const VOLUNTEERS: Person[] = [
  { name: 'Noa', langs: ['Hebrew', 'English'], hobbies: ['Music', 'Art'], time: 'Afternoons' },
  { name: 'Yousef', langs: ['Arabic', 'Hebrew'], hobbies: ['Gardening', 'Baking'], time: 'Mornings' },
  { name: 'Dana', langs: ['English'], hobbies: ['Music', 'Gardening'], time: 'Mornings' },
  { name: 'Rami', langs: ['Arabic'], hobbies: ['Art', 'Baking'], time: 'Afternoons' },
  { name: 'Lior', langs: ['Hebrew'], hobbies: ['Crafts', 'Music'], time: 'Mornings' },
]

type Weights = { lang: number; time: number; hob: number }

const SLIDERS: { key: keyof Weights; label: string }[] = [
  { key: 'lang', label: 'Language' },
  { key: 'time', label: 'Availability' },
  { key: 'hob', label: 'Shared hobbies' },
]

function rank(resident: Person, w: Weights) {
  const max = w.lang + w.time + w.hob || 1
  return VOLUNTEERS.map(v => {
    const lang = v.langs.some(l => resident.langs.includes(l)) ? 1 : 0
    const time = v.time === resident.time ? 1 : 0
    const shared = v.hobbies.filter(h => resident.hobbies.includes(h))
    const hob = Math.min(shared.length / 2, 1)
    const score = (w.lang * lang + w.time * time + w.hob * hob) / max
    const why = [lang && 'shared language', time && resident.time.toLowerCase(), shared.length && shared.join(', ').toLowerCase()].filter(Boolean)
    return { name: v.name, score, why: why.length ? why.join(', ') : 'no overlap' }
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
}

export function MatchingDemo() {
  const [resident, setResident] = useState(0)
  const [weights, setWeights] = useState<Weights>({ lang: 4, time: 3, hob: 2 })
  const reduceMotion = useReducedMotion()
  const listRef = useRef<HTMLOListElement>(null)
  const before = useRef(new Map<string, number>())
  const ranked = useMemo(() => rank(RESIDENTS[resident], weights), [resident, weights])
  const r = RESIDENTS[resident]

  // Remember where each row was, so the re-ranked rows can slide from there (FLIP animation).
  const remember = () => {
    const m = new Map<string, number>()
    listRef.current?.querySelectorAll<HTMLLIElement>('li').forEach(li => m.set(li.dataset.name ?? '', li.getBoundingClientRect().top))
    before.current = m
  }

  useLayoutEffect(() => {
    const prev = before.current
    before.current = new Map()
    if (reduceMotion || !prev.size) return
    listRef.current?.querySelectorAll<HTMLLIElement>('li').forEach(li => {
      const old = prev.get(li.dataset.name ?? '')
      if (old === undefined) return
      const dy = old - li.getBoundingClientRect().top
      if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' })
    })
  }, [ranked, reduceMotion])

  return (
    <div className="demo">
      <h4>Try the matching idea</h4>
      <p className="note">Sample data. Choose a resident and decide what matters most. The volunteers re-rank as you go.</p>
      <div className="seg" role="group" aria-label="Resident">
        {RESIDENTS.map((res, i) => (
          <button key={res.name} type="button" aria-pressed={resident === i} onClick={() => { remember(); setResident(i) }}>
            {res.name}
          </button>
        ))}
      </div>
      <p className="who">
        Speaks {r.langs.join(' and ')}, enjoys {r.hobbies.join(' and ').toLowerCase()}, free in the {r.time.toLowerCase()}.
      </p>
      {SLIDERS.map(s => (
        <div className="ctrl" key={s.key}>
          <label htmlFor={`w-${s.key}`}>{s.label}</label>
          <input
            type="range"
            id={`w-${s.key}`}
            min={0}
            max={5}
            value={weights[s.key]}
            onChange={e => { remember(); setWeights({ ...weights, [s.key]: Number(e.target.value) }) }}
          />
          <output htmlFor={`w-${s.key}`}>{weights[s.key]}</output>
        </div>
      ))}
      <ol className="rank" ref={listRef} aria-live="polite">
        {ranked.map((v, i) => {
          const pct = Math.round(v.score * 100)
          return (
            <li key={v.name} data-name={v.name}>
              <span className="pos">{i + 1}</span>
              <span><span className="nm">{v.name}</span><span className="why">{v.why}</span></span>
              <span className="bar"><i style={{ width: `${pct}%` }} /></span>
              <span className="pct">{pct}%</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
