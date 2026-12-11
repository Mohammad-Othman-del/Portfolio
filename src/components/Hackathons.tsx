import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { hackathons, HACKATHONS_HEADING } from '../data/hackathons'
import type { Hackathon } from '../data/hackathons'
import { Carousel } from './Carousel'
import { SignHeading } from './Construction'
import { ChevronIcon, GitHubIcon } from './Icons'

const photoUrl = (file: string) => import.meta.env.BASE_URL + 'hackathon/' + encodeURIComponent(file)
/** The small copy made for thumbnails: name.webp -> name-sm.webp */
const thumbUrl = (file: string) => photoUrl(file.replace(/(\.\w+)$/, '-sm$1'))
const idOf = (h: Hackathon) => h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * The hackathons, one at a time, in the same carousel frame as the projects:
 * the photos on the stage, the facts beside them, and what was built behind "Show more".
 */
export function Hackathons() {
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [photo, setPhoto] = useState<number | null>(null)
  const h = hackathons[index]
  if (!h) return null

  const code = h.project.link
  const panelId = `hk-details-${idOf(h)}`
  const place = h.result?.split(',')[0]
  const facts = [
    { label: 'Event', value: h.name },
    { label: 'Date', value: h.when },
    h.where && { label: 'Location', value: h.where },
    h.team && { label: 'Team', value: h.team },
    h.result && { label: 'Result', value: h.result, badge: true },
  ].filter(Boolean) as { label: string; value: string; badge?: boolean }[]

  return (
    <section className="block" id="hackathons" aria-labelledby="hackathons-h">
      <div className="wrap">
        <SignHeading
          id="hackathons-h"
          note={hackathons.length > 1 ? 'Built against the clock. Use the arrows or the thumbnails to change event.' : 'Built against the clock.'}
        >
          {HACKATHONS_HEADING}
        </SignHeading>
      </div>

      <div className="wrap wrap-wide">
        <Carousel
          label={HACKATHONS_HEADING}
          noun="hackathon"
          sideLabel="Hackathon"
          items={hackathons.map(x => ({ id: idOf(x), title: x.project.title, label: x.name, photo: x.photos[0] && thumbUrl(x.photos[0].file) }))}
          index={index}
          onSelect={i => { setIndex(i); setExpanded(false) }}
          meta={<><span className="sc-tag">{place ?? 'Hackathon'}</span><span>{h.when}</span></>}
          kicker={h.name}
          stage={enter => (
            <>
              <div className={`sc-demo hk-stage-photos${enter}`} key={`photos-${idOf(h)}`}>
                <Gallery h={h} onOpen={setPhoto} />
              </div>
              <div className={`sc-about${enter}`} key={`about-${idOf(h)}`}>
                <div className="sc-actions">
                  {code && (
                    <a className="sc-code" href={code.href} target="_blank" rel="noopener">
                      {code.href.includes('github.com') && <GitHubIcon />}
                      <span>{code.label.endsWith(' on GitHub') ? <>{code.label.slice(0, -10)}<span className="lbl-long"> on GitHub</span></> : code.label}</span>
                    </a>
                  )}
                  {h.project.built.length > 0 && (
                    <button className="sc-more" type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded(!expanded)}>
                      {expanded ? 'Show less' : 'Show more'}
                      <ChevronIcon className="chev" />
                    </button>
                  )}
                </div>
                <p className="sc-summary">{h.project.summary}</p>
                <dl className="facts hk-facts">
                  {facts.map(f => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.badge ? <span className="badge">{f.value}</span> : f.value}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="tags">{h.project.tags.map(t => <li key={t}>{t}</li>)}</ul>
              </div>
            </>
          )}
        >
          <div className="sc-details" id={panelId} hidden={!expanded}>
            {expanded && (
              <div className="sc-sheet sc-sheet-single">
                <div>
                  <h4>What we built</h4>
                  <ul className="built">{h.project.built.map(b => <li key={b}>{b}</li>)}</ul>
                </div>
              </div>
            )}
          </div>
        </Carousel>
      </div>

      <Lightbox h={h} shown={photo} onShow={setPhoto} />
    </section>
  )
}

/** One big taped print, with the event's other photos in a strip to swap it. */
function Gallery({ h, onOpen }: { h: Hackathon; onOpen: (i: number) => void }) {
  const [main, setMain] = useState(0)
  const p = h.photos[main]
  if (!p) return null
  return (
    <div className="hk-gallery">
      <button type="button" className="hk-print" onClick={() => onOpen(main)} aria-label={`Enlarge photo: ${p.alt}`}>
        <img key={p.file} src={photoUrl(p.file)} alt={p.alt} decoding="async" style={p.pos ? { objectPosition: p.pos } : undefined} />
      </button>
      {h.photos.length > 1 && (
        <div className="hk-strip" role="group" aria-label="Photos">
          {h.photos.map((q, i) => (
            <button key={q.file} type="button" aria-pressed={i === main} aria-label={`Show photo: ${q.alt}`} onClick={() => setMain(i)}>
              <img src={thumbUrl(q.file)} alt="" loading="lazy" style={{ objectPosition: q.pos } as CSSProperties} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Full-size photo viewer, with arrows (and arrow keys) to step through the event's photos. */
function Lightbox({ h, shown, onShow }: { h: Hackathon; shown: number | null; onShow: (i: number | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const n = h.photos.length

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (shown !== null && !d.open) d.showModal()
    if (shown === null && d.open) d.close()
  }, [shown])

  const step = (d: number) => shown !== null && onShow((shown + d + n) % n)
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (n < 2) return
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }
  const p = shown !== null ? h.photos[shown] : null

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label="Photo"
      onClose={() => onShow(null)}
      onKeyDown={onKeyDown}
      onClick={e => { if (e.target === e.currentTarget) onShow(null) }}
    >
      {p && (
        <>
          <img src={photoUrl(p.file)} alt={p.alt} />
          <div className="lb-bar">
            {n > 1 && (
              <span className="lb-nav">
                <button className="btn btn-small" type="button" onClick={() => step(-1)} aria-label="Previous photo">‹</button>
                <span>{(shown ?? 0) + 1} / {n}</span>
                <button className="btn btn-small" type="button" onClick={() => step(1)} aria-label="Next photo">›</button>
              </span>
            )}
            <button className="btn btn-small" type="button" onClick={() => onShow(null)}>Close</button>
          </div>
        </>
      )}
    </dialog>
  )
}
