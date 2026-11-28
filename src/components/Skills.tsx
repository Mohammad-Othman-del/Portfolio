import { projects } from '../data/projects'
import { skillGroups } from '../data/skills'

/** How many projects use each skill. Computed from the project data, so it never goes stale. */
const usage = new Map<string, number>()
for (const p of projects) for (const s of p.skills) usage.set(s, (usage.get(s) ?? 0) + 1)

export function Skills({ onPickSkill }: { onPickSkill: (skill: string) => void }) {
  return (
    <section className="block" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <h2 id="skills-h">Skills</h2>
        <p className="section-intro">The number shows how many of my projects use each skill. Pick one to filter the project list.</p>
        <div className="skill-groups">
          {skillGroups.map(group => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul className="skill-list">
                {group.skills.map(skill => {
                  const count = usage.get(skill) ?? 0
                  return (
                    <li key={skill}>
                      {count ? (
                        <button
                          className="skill"
                          type="button"
                          onClick={() => onPickSkill(skill)}
                          aria-label={`${skill}, used in ${count} project${count > 1 ? 's' : ''}. Show them.`}
                        >
                          <span>{skill}</span>
                          <span className="n" aria-hidden="true">{count}</span>
                        </button>
                      ) : (
                        <span className="skill">{skill}</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="skills-foot">Skills without a number come from coursework rather than the projects here.</p>
      </div>
    </section>
  )
}
