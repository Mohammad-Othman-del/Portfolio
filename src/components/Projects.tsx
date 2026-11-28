import { CATEGORY_LABELS, projects } from '../data/projects'
import type { ProjectCategory } from '../data/projects'
import { ProjectCard } from './ProjectCard'

export interface ProjectFilter {
  cat: ProjectCategory | 'all'
  skill: string | null
}

interface ProjectsProps {
  filter: ProjectFilter
  onFilterChange: (filter: ProjectFilter) => void
  openIds: Set<string>
  onToggleOpen: (id: string) => void
}

const CATEGORIES = Object.keys(CATEGORY_LABELS) as (ProjectCategory | 'all')[]

export function Projects({ filter, onFilterChange, openIds, onToggleOpen }: ProjectsProps) {
  const visible = projects.filter(
    p => (filter.cat === 'all' || p.category === filter.cat) && (!filter.skill || p.skills.includes(filter.skill)),
  )

  const featured = visible.filter(p => p.featured)
  const more = visible.filter(p => !p.featured)

  let status = visible.length === projects.length
    ? `Showing all ${projects.length} projects`
    : `Showing ${visible.length === 1 ? '1 project' : `${visible.length} projects`}`
  if (filter.skill) status += ` that use ${filter.skill}`
  if (filter.cat !== 'all') status += ` in ${CATEGORY_LABELS[filter.cat]}`

  return (
    <section className="block" id="projects" aria-labelledby="projects-h">
      <div className="wrap">
        <h2 id="projects-h">Projects</h2>
        <p className="section-intro">
          Open a project for what I built and a small interactive demo. Filter by area, or pick a skill further down to see where I used it.
        </p>

        <div className="filters" role="group" aria-label="Filter projects by area">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className="chip"
              type="button"
              aria-pressed={filter.cat === cat}
              onClick={() => onFilterChange({ ...filter, cat })}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
        <div className="filter-status" aria-live="polite">
          <span>{status}</span>
          {filter.skill && (
            <button className="clear" type="button" onClick={() => onFilterChange({ ...filter, skill: null })}>
              Clear skill filter
            </button>
          )}
        </div>

        <div className="proj-list">
          {featured.map(p => (
            <ProjectCard key={p.id} project={p} open={openIds.has(p.id)} onToggle={() => onToggleOpen(p.id)} highlightSkill={filter.skill} />
          ))}
        </div>

        {more.length > 0 && (
          <>
            <h3 className="more-h">More projects</h3>
            <p className="section-intro">Coursework and side projects: servers, a shell and a computer built from logic gates, among others. Open one to see more.</p>
            <div className="more-grid">
              {more.map(p => (
                <ProjectCard key={p.id} compact project={p} open={openIds.has(p.id)} onToggle={() => onToggleOpen(p.id)} highlightSkill={filter.skill} />
              ))}
            </div>
          </>
        )}

        {visible.length === 0 && (
          <p className="empty">
            None of my {CATEGORY_LABELS[filter.cat].toLowerCase()} projects use {filter.skill}. Clear the skill filter to see them.
          </p>
        )}
      </div>
    </section>
  )
}
