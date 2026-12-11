import { useCallback, useState } from 'react'
import { Contact } from './components/Contact'
import { CautionTape } from './components/Construction'
import { Education } from './components/Education'
import { GameSection } from './components/GameSection'
import { SiteScene } from './components/SiteScene'
import { Hackathons } from './components/Hackathons'
import { Masthead } from './components/Masthead'
import { Projects } from './components/Projects'
import type { DeckState, ProjectFilter } from './components/Projects'
import { Skills } from './components/Skills'
import { TopBar } from './components/TopBar'
import { PROFILE } from './config'
import { useReducedMotion } from './hooks/useMediaQuery'
import { useTheme } from './hooks/useTheme'

const YEAR = new Date().getFullYear()
const BUILT = new Date(__BUILD_DATE__).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

export default function App() {
  const { theme, toggle } = useTheme()
  const reduceMotion = useReducedMotion()
  const [filter, setFilter] = useState<ProjectFilter>({ cat: 'all', skill: null })
  const [deck, setDeck] = useState<DeckState>({ id: null, expanded: false })
  const [liveMessage, setLiveMessage] = useState('')

  /** Read a message out to screen-reader users. */
  const announce = useCallback((message: string) => {
    setLiveMessage('')
    window.setTimeout(() => setLiveMessage(message), 30)
  }, [])

  /** Show one project in the deck with its details open (used by the Education link). */
  const openProject = (id: string) => {
    setFilter({ cat: 'all', skill: null })
    setDeck({ id, expanded: true })
    document.getElementById('projects')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const pickSkill = (skill: string) => {
    setFilter({ cat: 'all', skill })
    setDeck({ id: null, expanded: false })
    document.getElementById('projects')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <TopBar theme={theme} onToggleTheme={toggle} />
      <main id="main">
        <div className="sr-only" aria-live="polite">{liveMessage}</div>
        <Masthead />
        <Projects filter={filter} onFilterChange={setFilter} deck={deck} onDeckChange={setDeck} />
        <Hackathons />
        <Skills onPickSkill={pickSkill} />
        <Education onOpenProject={openProject} />
        <Contact />
        <GameSection theme={theme} announce={announce} />
      </main>
      <SiteScene />
      <footer>
        <CautionTape text="Work in progress" className="tape-slow" />
        <div className="wrap foot">
          <span>© {YEAR} {PROFILE.name}</span>
          <span>This site is never finished. Last rebuilt {BUILT}.</span>
        </div>
      </footer>
    </>
  )
}
