import { useSyncExternalStore } from 'react'
import type { RobotStateName } from './types'

/**
 * A tiny shared store so parts of the page outside the hero (the state machine
 * diagram in the Metroidvania project) can follow the robot and start the level.
 */
let state: RobotStateName = 'Idle'
const listeners = new Set<() => void>()
let starter: (() => void) | null = null
// the game section stays hidden until someone asks to play
let open = false
let pendingStart = false
const openListeners = new Set<() => void>()
const setOpen = (next: boolean) => { if (next !== open) { open = next; openListeners.forEach(l => l()) } }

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
  isOpen: () => open,
  subscribeOpen(listener: () => void) {
    openListeners.add(listener)
    return () => { openListeners.delete(listener) }
  },
  /** Show the game section; with `start`, the section scrolls into view and starts the level once it has loaded. */
  openGame(start = false) {
    pendingStart = pendingStart || start
    setOpen(true)
  },
  closeGame() {
    pendingStart = false
    setOpen(false)
  },
  /** The game section asks once, after loading, whether it should start straight away. */
  takePendingStart() {
    const p = pendingStart
    pendingStart = false
    return p
  },
}

export function useGameOpen() {
  return useSyncExternalStore(robotStore.subscribeOpen, robotStore.isOpen)
}

export function useRobotState() {
  return useSyncExternalStore(robotStore.subscribe, robotStore.get)
}
