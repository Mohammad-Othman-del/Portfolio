import { useLayoutEffect } from 'react'

const SHOWN_FOR = 1600 // ms: long enough for the slowest reveal to finish

/**
 * Reveals every section, and each part of it, as it scrolls into view.
 *
 * Uses a data attribute rather than a class so React never wipes it on re-render,
 * and removes it once the reveal is over so the page's own styles take over again.
 * Runs before paint, so nothing flashes in and out. Off when `enabled` is false.
 * `rescan` is anything that adds or removes sections (the game section).
 */
export function useScrollReveal(enabled: boolean, rescan: unknown) {
  useLayoutEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return

    const targets = [...document.querySelectorAll<HTMLElement>('main > section.block')]
      .flatMap(section => [section, ...section.querySelectorAll<HTMLElement>(':scope > .wrap > *')])
      .filter(el => el.dataset.reveal !== 'shown' && !el.dataset.revealed)
    targets.forEach(el => { el.dataset.reveal = 'hidden' })

    const timers: number[] = []
    const io = new IntersectionObserver(entries => {
      // reveal the parts that came into view together top to bottom, one after another
      const hits = entries
        .filter(e => e.isIntersecting)
        .map(e => e.target as HTMLElement)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      let step = 0
      for (const el of hits) {
        io.unobserve(el)
        if (el.tagName !== 'SECTION') el.style.setProperty('--reveal-delay', `${Math.min(step++, 5) * 90}ms`)
        el.dataset.reveal = 'shown'
        timers.push(window.setTimeout(() => {
          delete el.dataset.reveal
          el.dataset.revealed = ''
          el.style.removeProperty('--reveal-delay')
        }, SHOWN_FOR))
      }
    }, { rootMargin: '0px 0px -12% 0px' })
    targets.forEach(el => io.observe(el))

    return () => {
      io.disconnect()
      timers.forEach(t => window.clearTimeout(t))
      // anything not revealed yet goes back to plain visible; a re-run hides it again before paint
      document.querySelectorAll<HTMLElement>('[data-reveal="hidden"]').forEach(el => { delete el.dataset.reveal })
    }
  }, [enabled, rescan])
}
