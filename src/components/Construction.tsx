import type { ReactNode } from 'react'

/**
 * Building blocks for the construction-site look: caution tape and the yellow
 * signs used as section headings. All purely decorative apart from the heading text.
 */

export function CautionTape({ text = 'Under construction', className = '' }: { text?: string; className?: string }) {
  // the text is repeated twice so the scrolling loop has no gap
  const run = Array.from({ length: 8 }, (_, i) => <span key={i}>{text}</span>)
  return (
    <div className={`tape ${className}`} aria-hidden="true">
      <div className="tape-track">{run}{run}</div>
    </div>
  )
}

export function SignHeading({ id, children, note }: { id: string; children: ReactNode; note?: string }) {
  return (
    <div className="sign-row">
      <h2 id={id} className="sign">{children}</h2>
      {note && <p className="sign-note">{note}</p>}
    </div>
  )
}
