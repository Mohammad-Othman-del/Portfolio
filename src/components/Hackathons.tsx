import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { hackathons } from '../data/hackathons'
import type { Hackathon } from '../data/hackathons'
import { SignHeading } from './Construction'
import { GitHubIcon } from './Icons'

const photoUrl = (file: string) => import.meta.env.BASE_URL + 'hackathon/' + encodeURIComponent(file)

/** Each hackathon as a construction-site information board, with its photos taped beside it. */
export function Hackathons() {
  if (!hackathons.length) return null
  return (
    <section className="block" id="hackathons" aria-labelledby="hackathons-h">
      <div className="wrap">
        <SignHeading id="hackathons-h" note="Built against the clock.">Hackathon</SignHeading>
        {hackathons.map(h => <HackathonBoard key={h.name} h={h} />)}
      </div>
    </section>
  )
}

function HackathonBoard({ h }: { h: Hackathon }) {
  const [shown, setShown] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (shown !== null && !d.open) d.showModal()
    if (shown === null && d.open) d.close()
  }, [shown])

  const facts = [
    { label: 'Event', value: h.name },
    { label: 'Date', value: h.when },
    h.where && { label: 'Location', value: h.where },
    h.team && { label: 'Team', value: h.team },
    h.result && { label: 'Result', value: h.result },
  ].filter(Boolean) as { label: string; value: string }[]

  return (
    <article className="hk">
      <div className="hk-board">
        <div className="hk-board-head">
          <span className="hk-board-label">Project</span>
          <h3>{h.project.title}</h3>
        </div>
        <dl className="hk-facts">
          {facts.map(f => (
            <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
          ))}
        </dl>
        <p className="hk-summary">{h.project.summary}</p>
        <ul className="built">{h.project.built.map(b => <li key={b}>{b}</li>)}</ul>
        <ul className="tags">{h.project.tags.map(t => <li key={t}>{t}</li>)}</ul>
        {h.project.link && (
          <a className="btn btn-small btn-primary" href={h.project.link.href} target="_blank" rel="noopener">
            {h.project.link.href.includes('github.com') && <GitHubIcon />}
            {h.project.link.label}
          </a>
        )}
      </div>

      <div className="hk-photos">
        {h.photos.map((p, i) => (
          <button key={p.file} type="button" className="hk-photo" style={{ '--tilt': `${[-2.5, 1.8, -1.2, 2.4][i % 4]}deg` } as CSSProperties} onClick={() => setShown(i)} aria-label={`Enlarge photo: ${p.alt}`}>
            <img src={photoUrl(p.file)} alt={p.alt} loading="lazy" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo"
        onClose={() => setShown(null)}
        onClick={e => { if (e.target === e.currentTarget) setShown(null) }}
      >
        {shown !== null && (
          <>
            <img src={photoUrl(h.photos[shown].file)} alt={h.photos[shown].alt} />
            <div className="lb-bar">
              <span>{h.photos[shown].alt}</span>
              <button className="btn btn-small" type="button" onClick={() => setShown(null)}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </article>
  )
}
