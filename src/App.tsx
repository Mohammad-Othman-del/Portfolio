import { useCallback, useState } from 'react'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { Hero } from './components/Hero'
import { Intro } from './components/Intro'
import { Projects } from './components/Projects'
import type { ProjectFilter } from './components/Projects'
import { Skills } from './components/Skills'
import { TopBar } from './components/TopBar'
import { PROFILE } from './config'
import { useReducedMotion } from './hooks/useMediaQuery'
import { useTheme } from './hooks/useTheme'

const YEAR = new Date().getFullYear()

export default function App() {
  const { theme, toggle } = useTheme()
  const reduceMotion = useReducedMotion()
  const [filter, setFilter] = useState<ProjectFilter>({ cat: 'all', skill: null })
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set())
  const [liveMessage, setLiveMessage] = useState('')

  /** Read a message out to screen-reader users. */
  const announce = useCallback((message: string) => {
    setLiveMessage('')
    window.setTimeout(() => setLiveMessage(message), 30)
  }, [])

  const toggleOpen = (id: string) =>
    setOpenIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const openProject = (id: string) => setOpenIds(prev => new Set(prev).add(id))

  const pickSkill = (skill: string) => {
    setFilter({ cat: 'all', skill })
    document.getElementById('projects')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <TopBar theme={theme} onToggleTheme={toggle} />
      <main id="main">
        <Hero theme={theme} announce={announce} />
        <div className="sr-only" aria-live="polite">{liveMessage}</div>
        <Intro />
        <Projects filter={filter} onFilterChange={setFilter} openIds={openIds} onToggleOpen={toggleOpen} />
        <Skills onPickSkill={pickSkill} />
        <Education onOpenProject={openProject} />
        <Contact />
      </main>
      <footer>
        <div className="wrap">© {YEAR} {PROFILE.name}</div>
      </footer>
    </>
  )
}
