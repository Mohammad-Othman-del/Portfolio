import type { Project } from '../data/projects'
import { tagMatches } from '../utils/format'
import { ProjectDemo } from './demos/ProjectDemo'
import { ChevronIcon, LockIcon } from './Icons'

interface ProjectCardProps {
  project: Project
  open: boolean
  onToggle: () => void
  /** The active skill filter, if any. Matching tags get highlighted. */
  highlightSkill: string | null
}

export function ProjectCard({ project, open, onToggle, highlightSkill }: ProjectCardProps) {
  const panelId = `d-${project.id}`
  return (
    <article className="proj" id={`p-${project.id}`}>
      <div className="proj-head">
        <div>
          <h3>{project.title}</h3>
          <p className="kicker">{project.kicker}</p>
          {project.facts.length > 0 && (
            <dl className="facts">
              {project.facts.map(f => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.badge ? <span className="badge">{f.value}</span> : f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      <p className="summary">{project.summary}</p>
      <ul className="tags">
        {project.tags.map(t => (
          <li key={t} className={highlightSkill && tagMatches(t, highlightSkill) ? 'match' : undefined}>{t}</li>
        ))}
      </ul>
      <div className="proj-actions">
        {project.links.map(l => (
          <a key={l.href} className="btn btn-small" href={l.href} target="_blank" rel="noopener">{l.label}</a>
        ))}
        <button className="btn btn-small btn-primary toggle" type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <span>{open ? 'Show less' : 'Show more'}</span>
          <ChevronIcon className="chev" />
        </button>
        {project.privateRepo && (
          <span className="private-tag"><LockIcon />Private repo</span>
        )}
      </div>
      <div className={open ? 'details open' : 'details'} id={panelId} hidden={!open}>
        <div>
          <h4>{project.builtHeading}</h4>
          <ul className="built">
            {project.built.map(item => <li key={item}>{item}</li>)}
          </ul>
          {project.note && <p className="team-note">{project.note}</p>}
        </div>
        {open && project.demo && <ProjectDemo kind={project.demo} />}
      </div>
    </article>
  )
}
