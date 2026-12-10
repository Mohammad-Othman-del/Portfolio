import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { CATEGORY_LABELS } from '../data/projects'
import type { Project, ProjectCategory } from '../data/projects'
import { useReducedMotion } from '../hooks/useMediaQuery'
import { tagMatches } from '../utils/format'
import { ProjectDemo } from './demos/ProjectDemo'
import { UnderConstruction } from './demos/UnderConstruction'
import { ChevronIcon, GitHubIcon, LockIcon } from './Icons'

interface ShowcaseProps {
  projects: Project[]
  activeId: string | null
  expanded: boolean
  onChange: (id: string, expanded: boolean) => void
  highlightSkill: string | null
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** Small pictures for the thumbnail strip, one per kind of project. */
function CategoryGlyph({ cat }: { cat: ProjectCategory }) {
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true } as const
  switch (cat) {
    case 'games':
      return <svg {...common}><rect x="2.5" y="7" width="19" height="11" rx="5.5" /><path d="M7.5 10.5v4M5.5 12.5h4" /><circle cx="15.5" cy="11.5" r="1" fill="currentColor" /><circle cx="17.5" cy="13.5" r="1" fill="currentColor" /></svg>
    case 'web':
      return <svg {...common}><rect x="2.5" y="4" width="19" height="16" rx="2" /><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01" /></svg>
    case 'mobile':
      return <svg {...common}><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg>
    case 'systems':
      return <svg {...common}><rect x="6" y="6" width="12" height="12" rx="1.5" /><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" /></svg>
    case 'ml':
      return <svg {...common}><circle cx="5" cy="12" r="2" /><circle cx="12" cy="5" r="2" /><circle cx="12" cy="19" r="2" /><circle cx="19" cy="12" r="2" /><path d="M6.6 10.8 10.4 6.2M6.6 13.2l3.8 4.6M13.6 6.2l3.8 4.6M13.6 17.8l3.8-4.6" /></svg>
  }
}

/**
 * The projects, one at a time, in a layout borrowed from game sites: the live demo
 * on a big stage, a yellow panel with the project number, a thumbnail strip to jump
 * around, and a details drawer behind "Show more".
 */
export function Showcase({ projects, activeId, expanded, onChange, highlightSkill }: ShowcaseProps) {
  const reduceMotion = useReducedMotion()
  const found = projects.findIndex(p => p.id === activeId)
  const index = found >= 0 ? found : 0
  const project = projects[index]
  const count = projects.length
  const [dir, setDir] = useState(1)
  const strip = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null)

  // keep the current thumbnail in view, scrolling only the strip (never the page)
  useEffect(() => {
    const s = strip.current
    const thumb = s?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!s || !thumb) return
    const sr = s.getBoundingClientRect()
    const tr = thumb.getBoundingClientRect()
    s.scrollTo({ left: s.scrollLeft + (tr.left - sr.left) - (sr.width - tr.width) / 2, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [index, reduceMotion])

  if (!project) return null

  const go = (d: number, target?: number) => {
    if (count < 2) return
    const next = target ?? (index + d + count) % count
    setDir(d)
    onChange(projects[next].id, false)
  }

  // swipe on the title bar or the yellow panel (the stage is left alone for the demos)
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const s = swipe.current
    swipe.current = null
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1)
  }
  const swipeProps = { onPointerDown, onPointerUp, onPointerCancel: () => { swipe.current = null } }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('input, textarea, .term')) return
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }

  const when = project.facts.find(f => f.label === 'When')?.value
  const code = project.links.find(l => l.href.includes('github.com'))
  const enter = reduceMotion ? '' : dir > 0 ? ' enter-next' : ' enter-prev'
  const panelId = `sc-details-${project.id}`

  return (
    <div className="sc" onKeyDown={onKeyDown} role="region" aria-roledescription="carousel" aria-label="Projects">
      <div className="sc-frame">
        <div className="sc-main">
          {/* the stage: the project's live demo, or a construction sign when it has none */}
          <div className="sc-stage">
            <div className={`sc-demo${enter}`} key={`demo-${project.id}`}>
              {project.demo ? <ProjectDemo kind={project.demo} /> : <UnderConstruction project={project} />}
            </div>
            <div className={`sc-about${enter}`} key={`about-${project.id}`}>
            <div className="sc-actions">
              {code ? (
                <a className="sc-code" href={code.href} target="_blank" rel="noopener">
                  <GitHubIcon />
                  <span>View code on GitHub</span>
                </a>
              ) : project.privateRepo ? (
                <span className="sc-private"><LockIcon />Private repo</span>
              ) : null}
              <button className="sc-more" type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => onChange(project.id, !expanded)}>
                {expanded ? 'Show less' : 'Show more'}
                <ChevronIcon className="chev" />
              </button>
            </div>
            <p className="sc-summary">{project.summary}</p>
            <ul className="tags">
              {project.tags.map(t => (
                <li key={t} className={highlightSkill && tagMatches(t, highlightSkill) ? 'match' : undefined}>{t}</li>
              ))}
            </ul>
            </div>
          </div>

          {/* title bar with the thumbnail strip */}
          <div className="sc-bar" {...swipeProps}>
            <div className={`sc-title${enter}`} key={project.id} aria-live="polite">
              <p className="sc-meta">
                <span className="sc-tag">{CATEGORY_LABELS[project.category]}</span>
                {when && <span>{when}</span>}
              </p>
              <h3>{project.title}</h3>
              <p className="sc-kicker">{project.kicker}</p>
            </div>
            {count > 1 && (
              <div className="sc-nav">
                <button className="sc-arrow" type="button" onClick={() => go(-1)} aria-label="Previous project">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                </button>
                <div className="sc-thumbs" ref={strip} role="group" aria-label="Choose a project">
                  {projects.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      className="sc-thumb"
                      aria-current={i === index ? 'true' : undefined}
                      aria-label={p.title}
                      onClick={() => i !== index && go(i > index ? 1 : -1, i)}
                    >
                      <CategoryGlyph cat={p.category} />
                      <span className="sc-thumb-n">{pad2(i + 1)}</span>
                      <span className="sc-thumb-t">{p.title}</span>
                    </button>
                  ))}
                </div>
                <button className="sc-arrow" type="button" onClick={() => go(1)} aria-label="Next project">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* the yellow panel with the big project number */}
        <div className="sc-side" {...swipeProps} aria-hidden="true">
          <span className="sc-side-label">Project</span>
          <span className={`sc-number${enter}`} key={project.id}>{pad2(index + 1)}</span>
          <span className="sc-side-of">of {pad2(count)}</span>
        </div>

        {/* vertical counter tab on the edge */}
        {count > 1 && (
          <div className="sc-tab">
            <button type="button" onClick={() => go(-1)} aria-label="Previous project">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="m6 15 6-6 6 6M6 4h12" /></svg>
            </button>
            <span className="sc-tab-now">{pad2(index + 1)}</span>
            <button type="button" onClick={() => go(1)} aria-label="Next project">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="m6 9 6 6 6-6M6 20h12" /></svg>
            </button>
            <span className="sc-tab-next">{pad2(((index + 1) % count) + 1)}</span>
          </div>
        )}
      </div>

      {/* a steel girder under the frame, its holes standing in for a film strip */}
      <div className="sc-girder" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <span key={i} />)}
      </div>

      {/* details drawer */}
      <div className="sc-details" id={panelId} hidden={!expanded}>
        {expanded && (
          <div className="sc-sheet">
            <div>
              <h4>Project facts</h4>
              <dl className="facts">
                {project.facts.map(f => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.badge ? <span className="badge">{f.value}</span> : f.value}</dd>
                  </div>
                ))}
              </dl>
              {project.note && <p className="team-note">{project.note}</p>}
            </div>
            <div>
              <h4>{project.builtHeading}</h4>
              <ul className="built">
                {project.built.map(item => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
