import { education } from '../data/education'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { SignHeading } from './Construction'

export function Education({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const { yearsDone, yearsTotal } = education
  // on phones the course groups fold up, so the section isn't two screens of lists
  const compact = useMediaQuery('(max-width: 640px)')
  return (
    <section className="block" id="education" aria-labelledby="edu-h">
      <div className="wrap">
        <SignHeading id="edu-h">Education</SignHeading>
        <div className="edu">
          <div>
            <p className="school">{education.school}</p>
            <p className="degree">{education.degree}</p>
            <div className="years" role="img" aria-label={`Year ${yearsDone + 1} of a ${yearsTotal}-year degree, final year in progress`}>
              {Array.from({ length: yearsTotal }, (_, i) => (
                <span key={i} className={i < yearsDone ? 'done' : i === yearsDone ? 'now' : undefined} />
              ))}
            </div>
            <div className="years-legend"><span>{education.start}</span><span>Final year</span><span>{education.end}</span></div>
            <p className="muted" style={{ marginTop: '1.25rem' }}>
              Final project: the{' '}
              <a href="#projects" onClick={e => { e.preventDefault(); onOpenProject('metroidvania') }}>online co-op Metroidvania game</a>.
            </p>
          </div>
          {compact ? (
            <div className="courses-folded">
              {education.courseGroups.map(g => (
                <details key={g.title}>
                  <summary>
                    <span>{g.title}</span>
                    <span className="count">{g.courses.length} course{g.courses.length > 1 ? 's' : ''}</span>
                  </summary>
                  <ul>{g.courses.map(c => <li key={c}>{c}</li>)}</ul>
                </details>
              ))}
            </div>
          ) : (
            <div className="courses">
              {education.courseGroups.map(g => (
                <div key={g.title}>
                  <h3>{g.title}</h3>
                  <ul>{g.courses.map(c => <li key={c}>{c}</li>)}</ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
