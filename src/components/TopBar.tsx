import { useEffect, useState } from 'react'
import type { Theme } from '../hooks/useTheme'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { DownloadIcon, MoonIcon, SunIcon } from './Icons'
import { ResumeLink } from './ResumeLink'
import { hackathons, HACKATHONS_HEADING } from '../data/hackathons'

const SECTIONS = [
  { id: 'projects', label: 'Projects' },
  ...(hackathons.length ? [{ id: 'hackathons', label: HACKATHONS_HEADING }] : []),
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
  { id: 'game', label: 'Game' },
]

export function TopBar({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: (origin: { x: number; y: number }) => void }) {
  // on phones the section links live in a drop-down menu
  const narrow = useMediaQuery('(max-width: 760px)')
  const [menuOpen, setMenuOpen] = useState(false)
  const open = narrow && menuOpen

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="top">
      <div className="wrap">
        <button
          className="icon-btn menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          <span>Menu</span>
        </button>
        <nav className="nav-links" aria-label="Sections">
          {SECTIONS.map(s => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </nav>
        <button
          className="icon-btn theme-btn"
          type="button"
          onClick={e => {
            // the new theme grows out of the button's centre
            const r = e.currentTarget.getBoundingClientRect()
            onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
          }}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <MoonIcon className="icon-moon" />
          <SunIcon className="icon-sun" />
        </button>
        <ResumeLink className="btn btn-primary btn-small">
          <DownloadIcon />
          <span>Resume<span className="btn-label-long"> (PDF)</span></span>
        </ResumeLink>
      </div>
      {open && (
        <nav className="menu" id="menu" aria-label="Sections">
          <ul className="wrap">
            {SECTIONS.map(s => (
              <li key={s.id}><a href={`#${s.id}`} onClick={() => setMenuOpen(false)}>{s.label}</a></li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
