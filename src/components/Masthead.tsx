import { PROFILE } from '../config'
import { DownloadIcon, GitHubIcon } from './Icons'
import { ResumeLink } from './ResumeLink'

const TOOLS = ['Unity', 'C#', 'React', 'TypeScript', 'Python', 'C']
const [FIRST, LAST] = PROFILE.name.toUpperCase().split(' ')

/**
 * The top of the page: the name as a huge outline that draws itself on load,
 * the role in solid letters across it, then the main facts and actions.
 */
export function Masthead() {
  return (
    <section className="masthead" aria-labelledby="name-h">
      <div className="wrap">
        <h1 id="name-h" className="intro">
          <span className="sr-only">{PROFILE.name}, </span>
          {/* textLength keeps each line to a set width whatever the font renders at */}
          <svg className="intro-name" viewBox="0 0 1000 340" aria-hidden="true">
            <text x="500" y="128" textAnchor="middle" textLength="960" lengthAdjust="spacingAndGlyphs">{FIRST}</text>
            <text x="500" y="312" textAnchor="middle" textLength="730" lengthAdjust="spacingAndGlyphs">{LAST}</text>
          </svg>
          <span className="intro-role">Software Engineer</span>
        </h1>
        <p className="intro-when">Graduating July 2027 · Azrieli College, Jerusalem</p>
        <ul className="intro-tools" aria-label="Main tools">
          {TOOLS.map(t => <li key={t}>{t}</li>)}
        </ul>
        <p className="intro-sub">
          I'm looking for a student or junior software engineer position. There's also a small game hidden in the first project.
        </p>
        <div className="btn-row">
          <ResumeLink className="btn btn-primary">
            <DownloadIcon />
            Download resume
          </ResumeLink>
          <a className="btn" href={PROFILE.github} target="_blank" rel="noopener">
            <GitHubIcon />
            GitHub profile
          </a>
        </div>
      </div>
    </section>
  )
}
