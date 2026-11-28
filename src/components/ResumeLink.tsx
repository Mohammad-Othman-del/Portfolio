import type { ReactNode } from 'react'
import { PROFILE, resumeUrl } from '../config'

/** A link that downloads the resume PDF from the public/ folder. */
export function ResumeLink({ className, children }: { className: string; children: ReactNode }) {
  return (
    <a className={className} href={resumeUrl} download={PROFILE.resumeDownloadName}>
      {children}
    </a>
  )
}
