import { PROFILE } from '../config'
import { DownloadIcon, GitHubIcon } from './Icons'
import { ResumeLink } from './ResumeLink'

export function Intro() {
  return (
    <section className="intro">
      <div className="wrap">
        <h1 className="sr-only">{PROFILE.name}, software engineering student</h1>
        <p className="lede">
          I'm a fourth-year software engineering student at Azrieli College in Jerusalem. I build online multiplayer games in Unity and full-stack web apps in React.
        </p>
        <p className="sub">
          I'm looking for a student or junior software engineer position. Below are my projects, from a final-year co-op game and a web app a real elderly home uses, to a web server and a computer built from logic gates.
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
