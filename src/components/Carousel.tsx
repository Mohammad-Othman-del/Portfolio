import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { useReducedMotion } from '../hooks/useMediaQuery'

const pad2 = (n: number) => String(n).padStart(2, '0')

export interface CarouselItem {
  id: string
  title: string
  /** shorter name for the thumbnail, if not the title */
  label?: string
  /** a small icon for the thumbnail */
  glyph?: ReactNode
  /** or a photo URL, shown behind the thumbnail's number and title */
  photo?: string
}

interface CarouselProps {
  /** region name for screen readers, e.g. "Projects" */
  label: string
  /** singular noun for the buttons, e.g. "project" */
  noun: string
  /** big word on the yellow panel, e.g. "Project" */
  sideLabel: string
  items: CarouselItem[]
  index: number
  onSelect: (index: number) => void
  /** what goes on the stage; put `enter` on keyed children so they slide in */
  stage: (enter: string) => ReactNode
  /** the small line above the title: a tag, a date */
  meta: ReactNode
  kicker?: ReactNode
  /** anything under the frame, e.g. a details drawer */
  children?: ReactNode
}

/**
 * The frame shared by the Projects and Hackathon sections, borrowed from game sites:
 * a slanted stage, a title bar with arrows and a thumbnail strip, a yellow panel with
 * a big number, a counter tab on the edge and a steel girder underneath. Arrows,
 * thumbnails, arrow keys and swipes all change the item; the controls only show
 * when there is more than one.
 */
export function Carousel({ label, noun, sideLabel, items, index, onSelect, stage, meta, kicker, children }: CarouselProps) {
  const reduceMotion = useReducedMotion()
  const count = items.length
  const item = items[index]
  const [dir, setDir] = useState(1)
  const strip = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null)

  // keep the current thumbnail in view, scrolling only the strip (never the page)
  useEffect(() => {
    const s = strip.current
    const thumb = s?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!s || !thumb) return
    const sr = s.getBoundingClientRect()
    const tr = thumb.getBoundingClientRect()
    s.scrollTo({ left: s.scrollLeft + (tr.left - sr.left) - (sr.width - tr.width) / 2, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [index, reduceMotion])

  if (!item) return null

  const go = (d: number, target?: number) => {
    if (count < 2) return
    setDir(d)
    onSelect(target ?? (index + d + count) % count)
  }

  // swipe on the title bar or the yellow panel (the stage is left alone for demos and photos)
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const s = swipe.current
    swipe.current = null
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1)
  }
  const swipeProps = { onPointerDown, onPointerUp, onPointerCancel: () => { swipe.current = null } }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('input, textarea, .term, dialog')) return
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }

  const enter = reduceMotion ? '' : dir > 0 ? ' enter-next' : ' enter-prev'

  return (
    <div className="sc" onKeyDown={onKeyDown} role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="sc-frame">
        <div className="sc-main">
          <div className="sc-stage">{stage(enter)}</div>

          {/* title bar with the thumbnail strip */}
          <div className="sc-bar" {...swipeProps}>
            <div className={`sc-title${enter}`} key={item.id} aria-live="polite">
              <p className="sc-meta">{meta}</p>
              <h3>{item.title}</h3>
              {kicker && <p className="sc-kicker">{kicker}</p>}
            </div>
            {count > 1 && (
              <div className="sc-nav">
                <button className="sc-arrow" type="button" onClick={() => go(-1)} aria-label={`Previous ${noun}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                </button>
                <div className="sc-thumbs" ref={strip} role="group" aria-label={`Choose a ${noun}`}>
                  {items.map((it, i) => (
                    <button
                      key={it.id}
                      type="button"
                      className={it.photo ? 'sc-thumb sc-thumb-photo' : 'sc-thumb'}
                      // absolute URL: a relative url() inside a CSS variable resolves against the stylesheet, not the page
                      style={it.photo ? ({ '--thumb': `url("${new URL(it.photo, document.baseURI).href}")` } as CSSProperties) : undefined}
                      aria-current={i === index ? 'true' : undefined}
                      aria-label={it.label ?? it.title}
                      onClick={() => i !== index && go(i > index ? 1 : -1, i)}
                    >
                      {it.glyph ?? <span />}
                      <span className="sc-thumb-n">{pad2(i + 1)}</span>
                      <span className="sc-thumb-t">{it.label ?? it.title}</span>
                    </button>
                  ))}
                </div>
                <button className="sc-arrow" type="button" onClick={() => go(1)} aria-label={`Next ${noun}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* the yellow panel with the big number */}
        <div className="sc-side" {...swipeProps} aria-hidden="true">
          <span className="sc-side-label">{sideLabel}</span>
          <span className={`sc-number${enter}`} key={item.id}>{pad2(index + 1)}</span>
          <span className="sc-side-of">of {pad2(count)}</span>
        </div>

        {/* vertical counter tab on the edge */}
        {count > 1 && (
          <div className="sc-tab">
            <button type="button" onClick={() => go(-1)} aria-label={`Previous ${noun}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="m6 15 6-6 6 6M6 4h12" /></svg>
            </button>
            <span className="sc-tab-now">{pad2(index + 1)}</span>
            <button type="button" onClick={() => go(1)} aria-label={`Next ${noun}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="m6 9 6 6 6-6M6 20h12" /></svg>
            </button>
            <span className="sc-tab-next">{pad2(((index + 1) % count) + 1)}</span>
          </div>
        )}
      </div>

      {/* a steel girder under the frame, its holes standing in for a film strip */}
      <div className="sc-girder" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <span key={i} />)}
      </div>

      {children}
    </div>
  )
}
