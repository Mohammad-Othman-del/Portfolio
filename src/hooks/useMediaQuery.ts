import { useSyncExternalStore } from 'react'

/** Live result of a CSS media query, e.g. '(pointer: coarse)'. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    listener => {
      const mq = matchMedia(query)
      mq.addEventListener('change', listener)
      return () => mq.removeEventListener('change', listener)
    },
    () => matchMedia(query).matches,
  )
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
