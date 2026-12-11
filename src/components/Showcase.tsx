import { CATEGORY_LABELS } from '../data/projects'
import type { Project, ProjectCategory } from '../data/projects'
import { tagMatches } from '../utils/format'
import { ProjectDemo } from './demos/ProjectDemo'
import { UnderConstruction } from './demos/UnderConstruction'
import { ChevronIcon, GitHubIcon, LockIcon } from './Icons'
import { Carousel } from './Carousel'

interface ShowcaseProps {
  projects: Project[]
  activeId: string | null
  expanded: boolean
  onChange: (id: string, expanded: boolean) => void
  highlightSkill: string | null
}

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
 * The projects, one at a time, in the shared carousel frame: the live demo on the
 * stage, and the project's facts and "What I built" in a drawer behind "Show more".
 */
export function Showcase({ projects, activeId, expanded, onChange, highlightSkill }: ShowcaseProps) {
  const found = projects.findIndex(p => p.id === activeId)
  const index = found >= 0 ? found : 0
  const project = projects[index]
  if (!project) return null

  const when = project.facts.find(f => f.label === 'When')?.value
  const code = project.links.find(l => l.href.includes('github.com'))
  const panelId = `sc-details-${project.id}`

  return (
    <Carousel
      label="Projects"
      noun="project"
      sideLabel="Project"
      items={projects.map(p => ({ id: p.id, title: p.title, glyph: <CategoryGlyph cat={p.category} /> }))}
      index={index}
      onSelect={i => onChange(projects[i].id, false)}
      meta={<><span className="sc-tag">{CATEGORY_LABELS[project.category]}</span>{when && <span>{when}</span>}</>}
      kicker={project.kicker}
      stage={enter => (
        <>
          {/* the project's live demo, or a construction sign when it has none */}
          <div className={`sc-demo${enter}`} key={`demo-${project.id}`}>
            {project.demo ? <ProjectDemo kind={project.demo} /> : <UnderConstruction project={project} />}
          </div>
          <div className={`sc-about${enter}`} key={`about-${project.id}`}>
            <div className="sc-actions">
              {code ? (
                <a className="sc-code" href={code.href} target="_blank" rel="noopener">
                  <GitHubIcon />
                  <span>View code<span className="lbl-long"> on GitHub</span></span>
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
        </>
      )}
    >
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
    </Carousel>
  )
}
