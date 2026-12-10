import { useEffect, useRef, useState } from 'react'
import { SignHeading } from './Construction'
import { PROFILE } from '../config'
import { DownloadIcon, MailIcon } from './Icons'
import { ResumeLink } from './ResumeLink'

export function Contact() {
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setToast('Email address copied')
    } catch {
      setToast(PROFILE.email)
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2200)
  }

  return (
    <section className="block contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <SignHeading id="contact-h">Let's talk</SignHeading>
        <p>I'm looking for a student or junior software engineer position. Email is the fastest way to reach me, and my resume has the full picture.</p>
        <div className="btn-row">
          <ResumeLink className="btn btn-primary">
            <DownloadIcon />
            Download resume
          </ResumeLink>
          {PROFILE.email && (
            <>
              <a className="btn" href={`mailto:${PROFILE.email}`}>
                <MailIcon />
                <span>{PROFILE.email}</span>
              </a>
              <button className="btn" type="button" onClick={copyEmail}>Copy email address</button>
            </>
          )}
          {PROFILE.linkedin && <a className="btn" href={PROFILE.linkedin} target="_blank" rel="noopener">LinkedIn</a>}
          <a className="btn" href={PROFILE.github} target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </section>
  )
}
