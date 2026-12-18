import { useCallback, useEffect, useState } from 'react'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { GameSection } from './components/GameSection'
import { SiteScene } from './components/SiteScene'
import { robotStore, useGameOpen } from './game/store'
import { Hackathons } from './components/Hackathons'
import { Masthead } from './components/Masthead'
import { Projects } from './components/Projects'
import type { DeckState, ProjectFilter } from './components/Projects'
import { Skills } from './components/Skills'
import { TopBar } from './components/TopBar'
import { PROFILE } from './config'
import { useReducedMotion } from './hooks/useMediaQuery'
import { useScrollReveal } from './hooks/useScrollReveal'
import { useTheme } from './hooks/useTheme'

const YEAR = new Date().getFullYear()
const BUILT = new Date(__BUILD_DATE__).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

export default function App() {
  const { theme, toggle } = useTheme()
  const reduceMotion = useReducedMotion()
  const [filter, setFilter] = useState<ProjectFilter>({ cat: 'all', skill: null })
  const [deck, setDeck] = useState<DeckState>({ id: null, expanded: false })
  const [liveMessage, setLiveMessage] = useState('')
  const gameOpen = useGameOpen()
  useScrollReveal(!reduceMotion, gameOpen)

  // a link straight to #game opens the (normally hidden) game section
  useEffect(() => {
    const check = () => { if (location.hash === '#game') robotStore.openGame() }
    check()
    addEventListener('hashchange', check)
    return () => removeEventListener('hashchange', check)
  }, [])
  useEffect(() => {
    if (gameOpen && location.hash === '#game') document.getElementById('game')?.scrollIntoView()
  }, [gameOpen])


  /** Read a message out to screen-reader users. */
  const announce = useCallback((message: string) => {
    setLiveMessage('')
    window.setTimeout(() => setLiveMessage(message), 30)
  }, [])

  const closeGame = () => {
    robotStore.closeGame()
    if (location.hash === '#game') history.replaceState(null, '', location.pathname + location.search)
    announce('The game is closed. Play the level in the first project opens it again.')
  }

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
        {gameOpen && <GameSection theme={theme} announce={announce} onClose={closeGame} />}
      </main>
      <SiteScene />
      <footer>
        <div className="wrap foot">
          <span>© {YEAR} {PROFILE.name}</span>
          <span>This site is never finished. Last rebuilt {BUILT}.</span>
        </div>
      </footer>
    </>
  )
}
