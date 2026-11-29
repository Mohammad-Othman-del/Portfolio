import { makeStripePattern } from './canvasUtils'
import { MAX_HP, TOTAL_ENEMIES } from './constants'
import { hits } from './collision'
import { makeEnemies, updateBolts, updateEnemies } from './combat'
import { buildLevel } from './level'
import { draw } from './render'
import { createRobot, stepRobot } from './robot'
import type { Bolt, Colors, Enemy, Floater, HeldKey, KeyName, Level, Particle, RobotStateName } from './types'

export interface GameCallbacks {
  /** The player started or stopped controlling the robot. */
  onPlayingChange: (playing: boolean) => void
  /** The robot's state changed (Idle, Run, Jump, Fall, Dash, Swing). */
  onStateChange: (state: RobotStateName) => void
  /** All robots defeated. */
  onWin: (seconds: number) => void
  /** A message for screen readers. */
  onAnnounce: (message: string) => void
}

const KEYMAP: Record<string, KeyName> = {
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'jump',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
}

/**
 * The mini game in the hero. Owns the canvas, the game loop and the input.
 * React talks to it through the public methods and the callbacks.
 */
export class Game {
  readonly canvas: HTMLCanvasElement
  readonly ctx: CanvasRenderingContext2D
  readonly reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  readonly coarsePointer = matchMedia('(pointer: coarse)')

  level!: Level
  dpr = 1
  colors!: Colors
  stripe: CanvasPattern | string = '#F2B400'

  robot = createRobot()
  enemies: Enemy[] = []
  bolts: Bolt[] = []
  parts: Particle[] = []
  floaters: Floater[] = []
  banner: { text: string; life: number } | null = null
  keys: Record<HeldKey, boolean> = { left: false, right: false, jump: false, dash: false }

  camX = 0
  t = 0
  started = false
  playing = false
  won = false
  kills = 0
  runTime = 0
  cpIndex = -1
  defeated: boolean[] = new Array(TOTAL_ENEMIES).fill(false)
  /** When a gunner last started aiming, so they take turns. */
  lastAimStart = -10
  /** Set during a bolt update to wipe all bolts once the update finishes. */
  clearBolts = false

  private cb: GameCallbacks
  private raf = 0
  private last = 0
  private visible = true
  private lastWidth = 0
  private resizeTimer = 0
  private cleanup: (() => void)[] = []
  private destroyed = false

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.cb = callbacks
    this.attachInput()
    this.attachLifecycle()
    if (import.meta.env.MODE === 'test') (window as unknown as { __game: Game }).__game = this
  }

  /* ── Setup ─────────────────────────────── */

  /** Load the font, then build the level. Safe to call more than once. */
  async init() {
    const fontReady = document.fonts?.load('800 100px Archivo') ?? Promise.resolve()
    await Promise.race([fontReady.catch(() => undefined), new Promise(r => setTimeout(r, 1500))])
    this.rebuild()
    // if the web font arrives after the timeout, rebuild once with it
    document.fonts?.ready.then(() => this.rebuild())
  }

  private rebuild() {
    const parent = this.canvas.parentElement
    if (!parent || this.destroyed) return
    this.lastWidth = Math.round(parent.clientWidth)
    this.readColors()
    this.level = buildLevel(parent.clientWidth)
    const L = this.level
    this.canvas.style.height = L.H + 'px'
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(L.W * this.dpr)
    this.canvas.height = Math.round(L.H * this.dpr)
    this.robot.w = L.robotW
    this.robot.h = L.robotH
    this.stripe = makeStripePattern(this.ctx, L.U, this.dpr, this.colors.hazard)
    this.enemies = makeEnemies(L, this.defeated)
    this.kills = this.defeated.filter(Boolean).length
    this.bolts = []
    this.parts = []
    this.floaters = []
    this.respawn()
    if (!this.started) this.camX = 0
    this.camX = Math.max(0, Math.min(L.WW - L.W, this.camX))
    draw(this)
    this.startLoop()
  }

  private readColors() {
    const cs = getComputedStyle(document.documentElement)
    const v = (n: string) => cs.getPropertyValue(n).trim()
    this.colors = {
      bg: v('--bg'), surface: v('--surface'), ink: v('--ink'), line: v('--line'),
      hazard: v('--hazard'), grid: v('--grid'), muted: v('--muted'),
      dark: document.documentElement.dataset.theme === 'dark',
    }
  }

  /** Call after the page theme changes. */
  setTheme() {
    if (!this.level) return
    this.readColors()
    this.stripe = makeStripePattern(this.ctx, this.level.U, this.dpr, this.colors.hazard)
    draw(this)
  }

  /* ── Game flow ─────────────────────────── */

  respawn() {
    const r = this.robot
    const L = this.level
    r.vx = r.vy = 0
    r.dash = 0
    r.swing = 0
    r.trail.length = 0
    r.x = this.cpIndex >= 0 ? L.checkpointXs[this.cpIndex] + L.U * 0.3 : L.startX
    r.y = L.groundY - r.h
    let guard = 0
    while (hits(L, r.x, r.y, r.w, r.h) && guard++ < 500) r.x += L.cell
    r.face = this.cpIndex >= 0 ? 1 : -1
  }

  resetGame() {
    this.defeated.fill(false)
    this.cpIndex = -1
    this.kills = 0
    this.runTime = 0
    this.won = false
    this.robot.hp = MAX_HP
    this.robot.inv = 0
    this.bolts = []
    this.parts = []
    this.floaters = []
    this.banner = null
    this.lastAimStart = -10
    this.enemies = makeEnemies(this.level, this.defeated)
    this.respawn()
    this.camX = 0
  }

  win() {
    this.won = true
    this.clearBolts = true
    this.say('Factory cleared', 2.5)
    this.cb.onWin(this.runTime)
  }

  announce(message: string) {
    this.cb.onAnnounce(message)
  }

  say(text: string, seconds = 1.6) {
    this.banner = { text, life: seconds }
  }

  burst(x: number, y: number, n: number, color: string, speed = 1) {
    const U = this.level.U
    if (this.reduceMotion.matches) n = Math.ceil(n / 3)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const s = U * (1.5 + Math.random() * 3) * speed
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - U * 1.5, life: 0.5 + Math.random() * 0.3, max: 0.8, size: U * (0.05 + Math.random() * 0.06), color })
    }
  }

  /** Little puffs that drift up from the ground: footsteps, jumps, landings. */
  dust(x: number, y: number, n: number) {
    const U = this.level.U
    for (let i = 0; i < n; i++) {
      const dir = n === 1 ? (Math.random() - 0.5) : (i % 2 ? 1 : -1) * (0.4 + Math.random())
      this.parts.push({ x, y: y - 1, vx: dir * U * 1.6, vy: -U * (0.2 + Math.random() * 0.4), life: 0.35 + Math.random() * 0.2, max: 0.55, size: U * (0.06 + Math.random() * 0.05), color: this.colors.muted, dust: true })
    }
  }

  /** A destroyed enemy breaks into spinning pieces. */
  debris(e: Enemy) {
    const U = this.level.U
    const n = this.reduceMotion.matches ? 3 : 8
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2
      const s = U * (2.5 + Math.random() * 3)
      this.parts.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.9 + Math.random() * 0.4, max: 1.3, size: U * (0.08 + Math.random() * 0.1), color: this.colors.ink, spin: (Math.random() - 0.5) * 18, angle: 0 })
    }
  }

  floater(x: number, y: number, text: string) {
    this.floaters.push({ x, y, text, life: 1.1 })
  }

  private step(dt: number) {
    this.t += dt
    stepRobot(this, dt)

    // enemies and bolts freeze while nobody is playing, so reading the page is safe
    if (this.playing && !this.won) {
      this.runTime += dt
      updateEnemies(this, dt)
      updateBolts(this, dt)
      const L = this.level
      for (let i = this.cpIndex + 1; i < L.checkpointXs.length; i++) {
        if (this.robot.x > L.checkpointXs[i]) {
          this.cpIndex = i
          this.robot.hp = MAX_HP
          this.say('Checkpoint. Energy refilled')
        }
      }
    }

    const g = this.level.P.g
    this.parts.forEach(p => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.dust) { p.vx *= 1 - dt * 5; p.vy *= 1 - dt * 3 } else p.vy += g * (p.spin ? 1 : 0.5) * dt
      if (p.spin) p.angle = (p.angle ?? 0) + p.spin * dt
      p.life -= dt
    })
    this.parts = this.parts.filter(p => p.life > 0)
    this.floaters.forEach(f => { f.y -= this.level.U * 0.7 * dt; f.life -= dt })
    this.floaters = this.floaters.filter(f => f.life > 0)
    if (this.banner) {
      this.banner.life -= dt
      if (this.banner.life <= 0) this.banner = null
    }

    this.updateCamera(dt)
    this.updateState()
  }

  /** The camera has a dead zone, so it only moves when the robot nears an edge. */
  private updateCamera(dt: number) {
    if (!this.started) return
    const L = this.level
    const r = this.robot
    const sx = r.x + r.w / 2 - this.camX
    let target = this.camX
    if (sx > L.W * 0.6) target = r.x + r.w / 2 - L.W * 0.6
    else if (sx < L.W * 0.32) target = r.x + r.w / 2 - L.W * 0.32
    target = Math.max(0, Math.min(L.WW - L.W, target))
    this.camX += (target - this.camX) * Math.min(1, dt * 8)
  }

  private updateState() {
    const r = this.robot
    const P = this.level.P
    const state: RobotStateName =
      r.dash > 0 ? 'Dash'
        : r.swing > 0 ? 'Swing'
          : r.grounded ? (Math.abs(r.vx) > P.run * 0.12 ? 'Run' : 'Idle')
            : r.vy < 0 ? 'Jump' : 'Fall'
    if (state !== r.state) {
      r.state = state
      this.cb.onStateChange(state)
    }
  }

  /* ── Loop ──────────────────────────────── */

  private frame = (now: number) => {
    this.raf = 0
    const dt = Math.min(1 / 30, (now - this.last) / 1000 || 0)
    this.last = now
    this.step(dt)
    draw(this)
    if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame)
  }

  private startLoop = () => {
    if (!this.raf && this.visible && !document.hidden && this.level) {
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  /* ── Playing and input ─────────────────── */

  startLevel() {
    this.started = true
    this.setPlaying(true)
    if (!this.coarsePointer.matches) this.canvas.focus({ preventScroll: true })
  }

  stop() {
    this.setPlaying(false)
  }

  private setPlaying(on: boolean) {
    if (this.playing === on) return
    this.playing = on
    if (!on) (Object.keys(this.keys) as HeldKey[]).forEach(k => { this.keys[k] = false })
    this.cb.onPlayingChange(on)
    this.startLoop()
  }

  /** Press a control: from the keyboard or the on-screen buttons. */
  press(k: KeyName) {
    const r = this.robot
    if (k === 'swing') { r.swingBuf = 0.12; return }
    if (k === 'jump' && !this.keys.jump) r.buffer = 0.12
    this.keys[k] = true
  }

  release(k: KeyName) {
    // swing and dash are taps, handled on press
    if (k !== 'swing' && k !== 'dash') this.keys[k] = false
  }

  private attachInput() {
    const c = this.canvas
    const onKeyDown = (e: KeyboardEvent) => {
      // Space and the arrow keys aren't controls, but they would scroll the page mid-game
      if (e.code === 'Space' || e.code.startsWith('Arrow')) { e.preventDefault(); return }
      const k = KEYMAP[e.code]
      if (!k) return
      e.preventDefault()
      if (e.repeat && k === 'dash') return
      this.press(k)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const k = KEYMAP[e.code]
      if (k) { e.preventDefault(); this.release(k) }
    }
    const onFocus = () => { if (!this.playing) { this.started = true; this.setPlaying(true) } }
    const onBlur = () => { if (!this.coarsePointer.matches) this.setPlaying(false) }
    const onPointerDown = (e: PointerEvent) => {
      if (!this.playing) { this.startLevel(); return }
      if (e.pointerType === 'mouse' && e.button === 0) this.robot.swingBuf = 0.12
    }
    c.addEventListener('keydown', onKeyDown)
    c.addEventListener('keyup', onKeyUp)
    c.addEventListener('focus', onFocus)
    c.addEventListener('blur', onBlur)
    c.addEventListener('pointerdown', onPointerDown)
    this.cleanup.push(() => {
      c.removeEventListener('keydown', onKeyDown)
      c.removeEventListener('keyup', onKeyUp)
      c.removeEventListener('focus', onFocus)
      c.removeEventListener('blur', onBlur)
      c.removeEventListener('pointerdown', onPointerDown)
    })
  }

  private attachLifecycle() {
    // pause when the level scrolls out of view or the tab is hidden
    const io = new IntersectionObserver(entries => {
      this.visible = entries[0].isIntersecting
      if (this.visible) this.startLoop()
    })
    io.observe(this.canvas)
    document.addEventListener('visibilitychange', this.startLoop)

    const ro = new ResizeObserver(() => {
      window.clearTimeout(this.resizeTimer)
      this.resizeTimer = window.setTimeout(() => {
        const w = Math.round(this.canvas.parentElement?.clientWidth ?? 0)
        if (this.level && w && w !== this.lastWidth) this.rebuild()
      }, 150)
    })
    if (this.canvas.parentElement) ro.observe(this.canvas.parentElement)

    this.cleanup.push(() => {
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', this.startLoop)
      window.clearTimeout(this.resizeTimer)
    })
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.cleanup.forEach(fn => fn())
    this.cleanup = []
  }
}
