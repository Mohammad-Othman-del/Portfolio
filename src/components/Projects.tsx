import { CATEGORY_LABELS, projects } from '../data/projects'
import type { ProjectCategory } from '../data/projects'
import { SignHeading } from './Construction'
import { Showcase } from './Showcase'

export interface ProjectFilter {
  cat: ProjectCategory | 'all'
  skill: string | null
}

/** Which project the showcase shows, and whether its details are open. */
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
        <SignHeading id="projects-h" note="Try each demo on the stage. Use the arrows, the thumbnails or a swipe to change project.">
          Projects
        </SignHeading>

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
      </div>

      {visible.length > 0 ? (
        <div className="wrap wrap-wide">
          <Showcase
            projects={visible}
            activeId={deck.id}
            expanded={deck.expanded}
            onChange={(id, expanded) => onDeckChange({ id, expanded })}
            highlightSkill={filter.skill}
          />
        </div>
      ) : (
        <div className="wrap">
          <p className="empty">
            None of my {CATEGORY_LABELS[filter.cat].toLowerCase()} projects use {filter.skill}. Clear the skill filter to see them.
          </p>
        </div>
      )}
    </section>
  )
}
