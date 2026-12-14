import type { ReactNode } from 'react'

/** The yellow signs used as section headings. */

export function SignHeading({ id, children, note }: { id: string; children: ReactNode; note?: string }) {
  return (
    <div className="sign-row">
      <h2 id={id} className="sign">{children}</h2>
      {note && <p className="sign-note">{note}</p>}
    </div>
  )
}
