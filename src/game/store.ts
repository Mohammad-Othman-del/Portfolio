import { useSyncExternalStore } from 'react'
import type { RobotStateName } from './types'

/**
 * A tiny shared store so parts of the page outside the hero (the state machine
 * diagram in the Metroidvania project) can follow the robot and start the level.
 */
let state: RobotStateName = 'Idle'
const listeners = new Set<() => void>()
let starter: (() => void) | null = null

export const robotStore = {
  set(next: RobotStateName) {
    if (next === state) return
    state = next
    listeners.forEach(l => l())
  },
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  },
  /** The hero registers how to start the level. */
  setStarter(fn: (() => void) | null) {
    starter = fn
  },
  startLevel() {
    starter?.()
  },
}

export function useRobotState() {
  return useSyncExternalStore(robotStore.subscribe, robotStore.get)
}
