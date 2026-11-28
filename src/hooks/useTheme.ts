import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'light' | 'dark'

/** The inline script in index.html picks the first theme, so React just reads it. */
const readTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121923' : '#E4E8EC')
  }, [theme])

  /**
   * Switch theme. With an origin point (the toggle button), the new theme grows
   * out of it as a circle, using the View Transitions API. Browsers without it,
   * and visitors who prefer reduced motion, get an instant switch.
   */
  const toggle = (origin?: { x: number; y: number }) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('mo-theme', next)
    } catch {
      /* private mode: the choice just isn't remembered */
    }

    const apply = () => {
      document.documentElement.dataset.theme = next
      // flushSync makes React (and the game canvas) redraw before the "after" snapshot
      flushSync(() => setTheme(next))
    }

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduceMotion || !origin) {
      apply()
      return
    }

    const { x, y } = origin
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const transition = document.startViewTransition(apply)
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
      .catch(() => {
        /* transition skipped: the theme is already applied */
      })
  }

  return { theme, toggle }
}
