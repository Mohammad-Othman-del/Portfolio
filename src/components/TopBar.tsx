import type { Theme } from '../hooks/useTheme'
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
  return (
    <header className="top">
      <div className="wrap">
        <nav className="nav-links" aria-label="Sections">
          {SECTIONS.map(s => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </nav>
        <button
          className="icon-btn"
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
    </header>
  )
}
