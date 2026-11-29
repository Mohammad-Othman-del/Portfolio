import { CATEGORY_LABELS, projects } from '../data/projects'
import type { ProjectCategory } from '../data/projects'
import { ProjectDeck } from './ProjectDeck'

export interface ProjectFilter {
  cat: ProjectCategory | 'all'
  skill: string | null
}

/** Which project the deck shows, and whether its details are open. */
export interface DeckState {
  id: string | null
  expanded: boolean
}

interface ProjectsProps {
  filter: ProjectFilter
  onFilterChange: (filter: ProjectFilter) => void
  deck: DeckState
  onDeckChange: (deck: DeckState) => void
}

const CATEGORIES = Object.keys(CATEGORY_LABELS) as (ProjectCategory | 'all')[]
// featured projects first, then the rest, each in the order of the data file
const ORDERED = [...projects.filter(p => p.featured), ...projects.filter(p => !p.featured)]

export function Projects({ filter, onFilterChange, deck, onDeckChange }: ProjectsProps) {
  const visible = ORDERED.filter(
    p => (filter.cat === 'all' || p.category === filter.cat) && (!filter.skill || p.skills.includes(filter.skill)),
  )
  const changeFilter = (next: ProjectFilter) => {
    onFilterChange(next)
    onDeckChange({ id: null, expanded: false })
  }

  let status = visible.length === projects.length
    ? `All ${projects.length} projects`
    : `${visible.length === 1 ? '1 project' : `${visible.length} projects`}`
  if (filter.skill) status += ` that use ${filter.skill}`
  if (filter.cat !== 'all') status += ` in ${CATEGORY_LABELS[filter.cat]}`

  return (
    <section className="block" id="projects" aria-labelledby="projects-h">
      <div className="wrap">
        <h2 id="projects-h">Projects</h2>
        <p className="section-intro">
          Drag the card sideways, or swipe on a phone, to flip through my projects. Open one with Show more for details and a small interactive demo.
        </p>

        <div className="filters" role="group" aria-label="Filter projects by area">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className="chip"
              type="button"
              aria-pressed={filter.cat === cat}
              onClick={() => changeFilter({ ...filter, cat })}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
        <div className="filter-status" aria-live="polite">
          <span>{status}</span>
          {filter.skill && (
            <button className="clear" type="button" onClick={() => changeFilter({ ...filter, skill: null })}>
              Clear skill filter
            </button>
          )}
        </div>

        {visible.length > 0 ? (
          <ProjectDeck
            projects={visible}
            activeId={deck.id}
            expanded={deck.expanded}
            onChange={(id, expanded) => onDeckChange({ id, expanded })}
            highlightSkill={filter.skill}
          />
        ) : (
          <p className="empty">
            None of my {CATEGORY_LABELS[filter.cat].toLowerCase()} projects use {filter.skill}. Clear the skill filter to see them.
          </p>
        )}
      </div>
    </section>
  )
}
