import { PROFILE } from '../config'
import { CautionTape } from './Construction'
import { DownloadIcon, GitHubIcon } from './Icons'
import { ResumeLink } from './ResumeLink'

/** The top of the page: name, role and the two main actions, on a building site. */
export function Masthead() {
  return (
    <section className="masthead" aria-labelledby="name-h">
      <CautionTape />
      <div className="wrap">
        <p className="site-status">
          <span className="beacon" aria-hidden="true" />
          Site status: always under construction. It changes as I learn.
        </p>
        <h1 id="name-h" className="name">{PROFILE.name}</h1>
        <p className="role">Software Engineering Student</p>
        <p className="lede">
          Fourth-year software engineering student at Azrieli College in Jerusalem. I build online multiplayer games in Unity and full-stack web apps in React.
        </p>
        <p className="sub">
          I'm looking for a student or junior software engineer position. Below are my projects, a hackathon, and at the very bottom, a small game built for this site.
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
