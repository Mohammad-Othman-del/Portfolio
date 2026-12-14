import { robotStore, useRobotState } from '../../game/store'
import type { RobotStateName } from '../../game/types'
import { useReducedMotion } from '../../hooks/useMediaQuery'

const NODES: { name: RobotStateName; x: number; y: number }[] = [
  { name: 'Idle', x: 20, y: 32 },
  { name: 'Run', x: 20, y: 146 },
  { name: 'Jump', x: 152, y: 32 },
  { name: 'Fall', x: 152, y: 146 },
  { name: 'Dash', x: 288, y: 32 },
  { name: 'Swing', x: 288, y: 146 },
]

const EDGES: { d: string; both?: boolean }[] = [
  { d: 'M58 68 V146', both: true }, // Idle ↔ Run
  { d: 'M96 50 H150' }, // Idle → Jump
  { d: 'M96 156 L152 70' }, // Run → Jump
  { d: 'M190 68 V146' }, // Jump → Fall
  { d: 'M152 172 H98' }, // Fall → Run
  { d: 'M152 156 L96 70' }, // Fall → Idle
  { d: 'M228 50 H286' }, // Jump → Dash
  { d: 'M290 68 L226 150' }, // Dash → Fall
  { d: 'M286 172 H230', both: true }, // Fall ↔ Swing
]

/** Diagram of the robot's states. The live state lights up while the level is played. */
export function StateMachineDemo() {
  const state = useRobotState()
  const reduceMotion = useReducedMotion()

  const playLevel = () => {
    // the game section is hidden until asked for: open it, and it starts once it has loaded
    if (!robotStore.isOpen()) return robotStore.openGame(true)
    document.getElementById('game')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    window.setTimeout(() => robotStore.startLevel(), reduceMotion ? 0 : 450)
  }

  return (
    <div className="demo">
      <h4>State machine, live</h4>
      <p className="note">
        This site has a small game whose robot runs on a TypeScript version of the same idea, now with a swing attack. Press Play the level to open it; the robot's current state lights up here while you play.
      </p>
      <svg className="sm" viewBox="0 0 400 236" role="img" aria-label="State diagram with six states: Idle, Run, Jump, Fall, Dash and Swing, and the transitions between them. Swing can start from any state.">
        <defs>
          <marker id="sm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" />
          </marker>
        </defs>
        {EDGES.map(e => (
          <path key={e.d} className="edge" d={e.d} markerEnd="url(#sm-arrow)" markerStart={e.both ? 'url(#sm-arrow)' : undefined} />
        ))}
        {NODES.map(n => (
          <g key={n.name} className={state === n.name ? 'node on' : 'node'}>
            <rect x={n.x} y={n.y} width="76" height="36" rx="8" />
            <text x={n.x + 38} y={n.y + 23} textAnchor="middle">{n.name}</text>
          </g>
        ))}
        <text x="326" y="204" textAnchor="middle" style={{ fill: 'var(--muted)', font: '600 11px Archivo, system-ui, sans-serif' }}>
          from any state
        </text>
      </svg>
      <button className="btn btn-small" type="button" onClick={playLevel}>Play the level</button>
    </div>
  )
}
