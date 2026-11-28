import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'

/**
 * A small imitation, in the browser, of what my C shell supports:
 * && and || chaining, background jobs with &, the jobs command and 2> redirection.
 * The real one runs programs with fork and exec; this one fakes a few commands.
 */
interface Line { kind: 'in' | 'out' | 'err'; text: string }
interface Job { id: number; cmd: string; until: number }

const FILES = ['README.md', 'ex2.c', 'main.c', 'run_me.sh']
const EXAMPLES = ['ls && echo it worked', 'false || echo plan B', 'sleep 8 &', 'jobs', 'ls secret 2> err.txt', 'cat err.txt']
const HELP = 'Commands: echo, ls, cat, pwd, whoami, true, false, sleep, jobs, clear. Chain with && and ||, end with & to run in the background, add 2> file to send errors to a file.'

export function ShellDemo() {
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: 'Type help, or try one of the examples below.' }])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histPos, setHistPos] = useState(-1)
  const jobs = useRef<Job[]>([])
  const nextJob = useRef(1)
  const files = useRef(new Map<string, string>())
  const screen = useRef<HTMLDivElement>(null)

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight })
  }, [lines])

  // report background jobs as they finish, like a real shell does
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now()
      const done = jobs.current.filter(j => j.until <= now)
      if (!done.length) return
      jobs.current = jobs.current.filter(j => j.until > now)
      setLines(l => [...l, ...done.map(j => ({ kind: 'out' as const, text: `[${j.id}]  Done      ${j.cmd}` }))])
    }, 500)
    return () => window.clearInterval(timer)
  }, [])

  /** Runs one simple command. Returns its exit status and output. */
  const runOne = (raw: string): { status: number; out: Line[] } => {
    let cmd = raw.trim()
    let errFile: string | null = null
    const redirect = cmd.match(/\s2>\s*(\S+)$/)
    if (redirect) {
      errFile = redirect[1]
      cmd = cmd.slice(0, redirect.index).trim()
    }
    const background = cmd.endsWith('&')
    if (background) cmd = cmd.slice(0, -1).trim()
    const [name, ...args] = cmd.split(/\s+/)

    if (background) {
      const secs = name === 'sleep' ? Math.min(Number(args[0]) || 5, 60) : 1
      const job = { id: nextJob.current++, cmd, until: Date.now() + secs * 1000 }
      jobs.current = [...jobs.current, job]
      return { status: 0, out: [{ kind: 'out', text: `[${job.id}] ${1000 + job.id * 37}` }] }
    }

    let status = 0
    let out: Line[] = []
    const err = (text: string, code: number) => { status = code; out = [{ kind: 'err', text }] }
    switch (name) {
      case '': break
      case 'help': out = [{ kind: 'out', text: HELP }]; break
      case 'echo': out = [{ kind: 'out', text: args.join(' ') }]; break
      case 'pwd': out = [{ kind: 'out', text: '/home/mohammad/shell' }]; break
      case 'whoami': out = [{ kind: 'out', text: 'mohammad' }]; break
      case 'true': break
      case 'false': status = 1; break
      case 'sleep': out = [{ kind: 'out', text: `(slept ${Number(args[0]) || 0}s)` }]; break
      case 'jobs':
        out = jobs.current.map(j => ({ kind: 'out', text: `[${j.id}]  Running   ${j.cmd} &` }))
        break
      case 'ls': {
        const missing = args.find(a => !FILES.includes(a) && !files.current.has(a))
        if (missing) err(`ls: cannot access '${missing}': No such file or directory`, 2)
        else out = [{ kind: 'out', text: (args.length ? args : [...FILES, ...files.current.keys()]).join('  ') }]
        break
      }
      case 'cat': {
        const f = args[0]
        if (f && files.current.has(f)) out = [{ kind: 'out', text: files.current.get(f) ?? '' }]
        else if (f && FILES.includes(f)) out = [{ kind: 'out', text: `(contents of ${f})` }]
        else err(`cat: ${f ?? ''}: No such file or directory`, 1)
        break
      }
      default: err(`${name}: command not found`, 127)
    }

    // 2> sends error output to a file instead of the screen
    if (errFile) {
      const errors = out.filter(l => l.kind === 'err').map(l => l.text).join('\n')
      files.current.set(errFile, errors)
      out = out.filter(l => l.kind !== 'err')
    }
    return { status, out }
  }

  /** Splits a line on && and ||, then runs each part depending on the last status. */
  const run = (line: string) => {
    const trimmed = line.trim()
    if (trimmed === 'clear') { setLines([]); return }
    const parts = trimmed.split(/(&&|\|\|)/)
    const out: Line[] = [{ kind: 'in', text: trimmed }]
    let status = 0
    let op = ''
    for (const part of parts) {
      if (part === '&&' || part === '||') { op = part; continue }
      const skip = (op === '&&' && status !== 0) || (op === '||' && status === 0)
      if (skip) continue
      const r = runOne(part)
      status = r.status
      out.push(...r.out)
    }
    setLines(l => [...l, ...out].slice(-80))
    if (trimmed) setHistory(h => [...h, trimmed])
    setHistPos(-1)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(input)
    setInput('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    if (!history.length) return
    const pos = e.key === 'ArrowUp'
      ? (histPos === -1 ? history.length - 1 : Math.max(0, histPos - 1))
      : (histPos === -1 ? -1 : histPos + 1)
    if (pos === -1 || pos >= history.length) { setHistPos(-1); setInput(''); return }
    setHistPos(pos)
    setInput(history[pos])
  }

  return (
    <div className="demo">
      <h4>Try the shell</h4>
      <p className="note">A browser imitation of the features my C shell supports. Press ↑ for earlier commands.</p>
      <div className="term" ref={screen} onClick={() => screen.current?.querySelector('input')?.focus()}>
        {lines.map((l, i) => (
          <div key={i} className={`term-line ${l.kind}`}>{l.kind === 'in' ? <><span className="prompt">$</span> {l.text}</> : l.text}</div>
        ))}
        <form onSubmit={submit} className="term-input">
          <label className="prompt" htmlFor="shell-input">$</label>
          <input
            id="shell-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Shell command"
          />
        </form>
      </div>
      <div className="examples" role="group" aria-label="Example commands">
        {EXAMPLES.map(ex => (
          <button key={ex} type="button" className="chip chip-small" onClick={() => run(ex)}>{ex}</button>
        ))}
      </div>
    </div>
  )
}
