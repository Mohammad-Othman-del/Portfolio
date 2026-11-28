import { useState } from 'react'

type Leaf = 'LL' | 'LR' | 'RL' | 'RR'

const LEAF_LABEL: Record<Leaf, string> = { LL: 'Extrovert', LR: 'Ambivert', RL: 'Introvert', RR: 'Ambivert' }

const SLIDERS = [
  { key: 'social', label: 'Social energy' },
  { key: 'alone', label: 'Time alone' },
  { key: 'talk', label: 'Talkativeness' },
] as const
type Traits = Record<(typeof SLIDERS)[number]['key'], number>

const QUESTIONS = [
  { id: 'root', x: 122, y: 14, w: 156, h: 32, text: 'Social energy above 6?' },
  { id: 'L', x: 30, y: 104, w: 148, h: 30, text: 'Talkativeness above 5?' },
  { id: 'R', x: 226, y: 104, w: 140, h: 30, text: 'Time alone above 6?' },
]
const LEAVES: { id: Leaf; x: number }[] = [
  { id: 'LL', x: 8 }, { id: 'LR', x: 108 }, { id: 'RL', x: 204 }, { id: 'RR', x: 304 },
]
const EDGES = [
  { id: 'root-L', d: 'M200 46 L104 104' },
  { id: 'root-R', d: 'M200 46 L296 104' },
  { id: 'L-LL', d: 'M104 132 L52 186' },
  { id: 'L-LR', d: 'M104 132 L152 186' },
  { id: 'R-RL', d: 'M296 132 L248 186' },
  { id: 'R-RR', d: 'M296 132 L348 186' },
]
const EDGE_LABELS = [
  { x: 136, y: 70, t: 'yes' }, { x: 250, y: 70, t: 'no' },
  { x: 56, y: 160, t: 'yes' }, { x: 134, y: 160, t: 'no' },
  { x: 250, y: 160, t: 'yes' }, { x: 328, y: 160, t: 'no' },
]

/** A hand-written three-question tree, so visitors can watch a prediction take its path. */
export function DecisionTreeDemo() {
  const [traits, setTraits] = useState<Traits>({ social: 7, alone: 4, talk: 8 })

  const branch = traits.social > 6 ? 'L' : 'R'
  const leaf: Leaf = branch === 'L' ? (traits.talk > 5 ? 'LL' : 'LR') : (traits.alone > 6 ? 'RL' : 'RR')
  const path = new Set(['root', branch, leaf, `root-${branch}`, `${branch}-${leaf}`])

  return (
    <div className="demo">
      <h4>Follow a decision tree</h4>
      <p className="note">A hand-written three-question tree for illustration. The real models learn their splits from the data.</p>
      {SLIDERS.map(s => (
        <div className="ctrl" key={s.key}>
          <label htmlFor={`t-${s.key}`}>{s.label}</label>
          <input
            type="range"
            id={`t-${s.key}`}
            min={0}
            max={10}
            value={traits[s.key]}
            onChange={e => setTraits({ ...traits, [s.key]: Number(e.target.value) })}
          />
          <output htmlFor={`t-${s.key}`}>{traits[s.key]}</output>
        </div>
      ))}
      <svg className="tree" viewBox="0 0 400 230" role="img" aria-labelledby="tree-verdict">
        {EDGES.map(e => <path key={e.id} className={path.has(e.id) ? 'edge on' : 'edge'} d={e.d} />)}
        {EDGE_LABELS.map(l => <text key={`${l.x}-${l.y}`} className="lbl" x={l.x} y={l.y}>{l.t}</text>)}
        {QUESTIONS.map(q => (
          <g key={q.id} className={path.has(q.id) ? 'node on' : 'node'}>
            <rect x={q.x} y={q.y} width={q.w} height={q.h} rx="7" />
            <text x={q.x + q.w / 2} y={q.y + (q.h === 32 ? 21 : 20)} textAnchor="middle">{q.text}</text>
          </g>
        ))}
        {LEAVES.map(l => (
          <g key={l.id} className={path.has(l.id) ? 'node leaf on' : 'node leaf'}>
            <rect x={l.x} y="186" width="88" height="30" rx="7" />
            <text x={l.x + 44} y="206" textAnchor="middle">{LEAF_LABEL[l.id]}</text>
          </g>
        ))}
      </svg>
      <p className="verdict" id="tree-verdict">Prediction: <b>{LEAF_LABEL[leaf]}</b></p>
    </div>
  )
}
