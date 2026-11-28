import { PROFILE } from '../config'
import type { Theme } from '../hooks/useTheme'
import { DownloadIcon, MoonIcon, SunIcon } from './Icons'
import { ResumeLink } from './ResumeLink'

const SECTIONS = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export function TopBar({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  return (
    <header className="top">
      <div className="wrap">
        <a className="brand" href="#top">{PROFILE.name}</a>
        <nav className="nav-links" aria-label="Sections">
          {SECTIONS.map(s => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </nav>
        <button
          className="icon-btn"
          type="button"
          onClick={onToggleTheme}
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
