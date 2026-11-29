import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import type { Project } from '../data/projects'
import { useReducedMotion } from '../hooks/useMediaQuery'
import { ProjectCard } from './ProjectCard'

interface ProjectDeckProps {
  projects: Project[]
  activeId: string | null
  expanded: boolean
  onChange: (id: string, expanded: boolean) => void
  highlightSkill: string | null
}

type Phase = 'idle' | 'dragging' | 'leaving' | 'entering'

/** How far (px) or how fast (px/ms) a drag must go to change card. */
const SWIPE_DISTANCE = 90
const SWIPE_SPEED = 0.5
const LEAVE_MS = 220

/**
 * One floating project card at a time. Drag it with the mouse or swipe it on a
 * phone to move to the next or previous project; arrow buttons, the dots and the
 * keyboard's arrow keys do the same.
 */
export function ProjectDeck({ projects, activeId, expanded, onChange, highlightSkill }: ProjectDeckProps) {
  const reduceMotion = useReducedMotion()
  const found = projects.findIndex(p => p.id === activeId)
  const index = found >= 0 ? found : 0
  const project = projects[index]
  const count = projects.length

  const [dx, setDx] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [enterFrom, setEnterFrom] = useState(0)
  const drag = useRef<{ x: number; y: number; t: number; id: number; horizontal: boolean | null } | null>(null)
  const timer = useRef(0)

  if (!project) return null

  /** Fly the current card out in direction dir (+1 = next), then bring the new one in. */
  const go = (dir: number, target?: number) => {
    if (count < 2 || phase === 'leaving') return
    const next = target ?? (index + dir + count) % count
    if (reduceMotion) {
      setDx(0)
      setPhase('idle')
      onChange(projects[next].id, false)
      return
    }
    window.clearTimeout(timer.current)
    setPhase('leaving')
    setDx(-dir * (window.innerWidth * 0.9))
    timer.current = window.setTimeout(() => {
      onChange(projects[next].id, false)
      setEnterFrom(dir)
      setPhase('entering')
      setDx(0)
      // let the browser paint the starting position before animating in
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase('idle')))
    }, LEAVE_MS)
  }

  /* Dragging: ignore presses on buttons, links, form fields and the open details,
     so demos and links keep working inside the card. */
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || phase !== 'idle' || e.button !== 0) return
    if ((e.target as HTMLElement).closest('button, a, input, label, textarea, select, .details')) return
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, horizontal: null }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const mx = e.clientX - d.x
    const my = e.clientY - d.y
    // decide once whether this is a sideways drag or a page scroll
    if (d.horizontal === null && Math.hypot(mx, my) > 6) {
      d.horizontal = Math.abs(mx) > Math.abs(my)
      if (d.horizontal) { e.currentTarget.setPointerCapture(e.pointerId); setPhase('dragging') }
      else drag.current = null
    }
    if (d.horizontal) setDx(mx)
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d || !d.horizontal) return
    const mx = e.clientX - d.x
    const speed = Math.abs(mx) / Math.max(1, performance.now() - d.t)
    if (Math.abs(mx) > SWIPE_DISTANCE || (speed > SWIPE_SPEED && Math.abs(mx) > 20)) go(mx < 0 ? 1 : -1)
    else { setPhase('idle'); setDx(0) }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('input, textarea, .term')) return
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }

  const tilt = Math.max(-12, Math.min(12, dx * 0.035))
  const style =
    phase === 'entering'
      ? { transform: `translateX(${enterFrom * 60}px) scale(0.96)`, opacity: 0, transition: 'none' }
      : { transform: `translateX(${dx}px) rotate(${tilt}deg)`, opacity: phase === 'leaving' ? 0 : 1 }

  return (
    <div className="deck" onKeyDown={onKeyDown} role="region" aria-roledescription="carousel" aria-label="Projects">
      <div className="deck-stage">
        {/* the cards waiting underneath, for depth */}
        {count > 1 && <div className="deck-ghost deck-ghost-2" aria-hidden="true" />}
        {count > 1 && <div className="deck-ghost deck-ghost-1" aria-hidden="true" />}
        <div
          className={`deck-card deck-${phase}`}
          style={style}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${count}: ${project.title}`}
        >
          <ProjectCard
            key={project.id}
            project={project}
            open={expanded}
            onToggle={() => onChange(project.id, !expanded)}
            highlightSkill={highlightSkill}
          />
        </div>
      </div>

      {count > 1 && (
        <div className="deck-nav">
          <button className="icon-btn deck-arrow" type="button" onClick={() => go(-1)} aria-label="Previous project">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <div className="deck-dots" role="group" aria-label="Choose a project">
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={i === index ? 'dot on' : 'dot'}
                aria-label={p.title}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => i !== index && go(i > index ? 1 : -1, i)}
              />
            ))}
          </div>
          <span className="deck-count" aria-live="polite">{index + 1} / {count}</span>
          <button className="icon-btn deck-arrow" type="button" onClick={() => go(1)} aria-label="Next project">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
      )}
    </div>
  )
}
