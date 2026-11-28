import { useState } from 'react'

/**
 * A multiplexer wired the same way as my Mux.hdl: NOT, two ANDs and an OR.
 * Toggle the inputs and the wires carrying a 1 light up.
 */
type Inputs = { a: boolean; b: boolean; sel: boolean }

const AND = (x: number, y: number) => `M${x} ${y} h22 a18 18 0 0 1 0 36 h-22 z`
const OR = (x: number, y: number) => `M${x} ${y} q16 18 0 36 q30 0 48 -18 q-18 -18 -48 -18 z`

export function NandDemo() {
  const [inp, setInp] = useState<Inputs>({ a: true, b: false, sel: false })
  const notSel = !inp.sel
  const aSel = inp.a && notSel
  const bSel = inp.b && inp.sel
  const out = aSel || bSel
  const w = (on: boolean) => (on ? 'wire on' : 'wire')
  const toggle = (k: keyof Inputs) => setInp({ ...inp, [k]: !inp[k] })

  return (
    <div className="demo">
      <h4>Build a chip from gates</h4>
      <p className="note">A multiplexer, wired the way my HDL builds it. It picks a when sel is 0 and b when sel is 1. Flip the inputs and follow the signal.</p>
      <div className="bits" role="group" aria-label="Inputs">
        {(['a', 'b', 'sel'] as const).map(k => (
          <button key={k} type="button" className="bit" aria-pressed={inp[k]} onClick={() => toggle(k)}>
            <span>{k}</span>
            <b>{inp[k] ? 1 : 0}</b>
          </button>
        ))}
      </div>
      <svg className="circuit" viewBox="0 0 410 205" role="img" aria-label={`Multiplexer circuit. Output is ${out ? 1 : 0}.`}>
        {/* wires */}
        <path className={w(inp.a)} d="M28 45 H200" />
        <path className={w(inp.sel)} d="M28 105 H95" />
        <path className={w(inp.sel)} d="M70 105 V173 H200" />
        <path className={w(inp.b)} d="M28 153 H200" />
        <path className={w(notSel)} d="M136 105 H165 V65 H200" />
        <path className={w(aSel)} d="M244 55 H268 V100 H296" />
        <path className={w(bSel)} d="M244 163 H268 V118 H296" />
        <path className={w(out)} d="M338 109 H372" />
        <circle className={w(inp.sel)} cx="70" cy="105" r="3.5" />
        {/* gates */}
        <path className="gate" d="M95 90 l32 15 l-32 15 z" />
        <circle className="gate" cx="131" cy="105" r="4" />
        <path className="gate" d={AND(200, 37)} />
        <path className="gate" d={AND(200, 145)} />
        <path className="gate" d={OR(290, 91)} />
        <text className="glabel" x="102" y="134">NOT</text>
        <text className="glabel" x="206" y="30">AND</text>
        <text className="glabel" x="206" y="196">AND</text>
        <text className="glabel" x="300" y="84">OR</text>
        {/* inputs and output */}
        <text className="pin" x="4" y="49">a</text>
        <text className="pin" x="0" y="109">sel</text>
        <text className="pin" x="4" y="157">b</text>
        <circle className={out ? 'lamp on' : 'lamp'} cx="386" cy="109" r="12" />
      </svg>
      <p className="verdict">
        out = <b>{out ? 1 : 0}</b>
        <span className="muted"> (sel is {inp.sel ? 1 : 0}, so out follows {inp.sel ? 'b' : 'a'})</span>
      </p>
    </div>
  )
}
