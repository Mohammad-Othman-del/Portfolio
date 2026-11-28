import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

/** The inline script in index.html picks the first theme, so React just reads it. */
const readTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121923' : '#E4E8EC')
  }, [theme])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('mo-theme', next)
    } catch {
      /* private mode: the choice just isn't remembered */
    }
    // switch the CSS right away, so components reacting to the change read the new colours
    document.documentElement.dataset.theme = next
    setTheme(next)
  }

  return { theme, toggle }
}
