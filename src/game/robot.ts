import { MAX_HP } from './constants'
import { hits, ledgeUnder } from './collision'
import type { Game } from './Game'
import type { Robot } from './types'

export function createRobot(): Robot {
  return {
    x: 0, y: 0, w: 20, h: 28, vx: 0, vy: 0, face: 1, grounded: false, state: 'Idle',
    coyote: 0, buffer: 0, dash: 0, dashCd: 0, airDash: true, cut: false, drop: 0, squash: 0, walk: 0, trail: [],
    anim: { lean: 0, antenna: 0, antennaV: 0, blink: 0, nextBlink: 2, stepDust: 0 },
    hp: MAX_HP, inv: 0, swing: 0, swingCd: 0, swingBuf: 0, swingHits: new Set(),
  }
}

/** One physics tick for the player: timers, swing, dash, run, jump, gravity and collision. */
export function stepRobot(g: Game, dt: number) {
  const r = g.robot
  const P = g.level.P
  const keys = g.keys
  const wasGrounded = r.grounded
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
  if (dir && r.dash <= 0) r.face = dir

  r.coyote = r.grounded ? 0.1 : Math.max(0, r.coyote - dt) // short grace period to jump after leaving a ledge
  r.buffer = Math.max(0, r.buffer - dt) // a jump pressed just before landing still counts
  r.dashCd = Math.max(0, r.dashCd - dt)
  r.drop = Math.max(0, r.drop - dt)
  r.squash = Math.max(0, r.squash - dt * 6)
  r.inv = Math.max(0, r.inv - dt)
  r.swingCd = Math.max(0, r.swingCd - dt)
  r.swingBuf = Math.max(0, r.swingBuf - dt)
  r.swing = Math.max(0, r.swing - dt)
  if (r.swingBuf > 0 && r.swingCd === 0 && r.dash <= 0) {
    r.swing = P.swingT
    r.swingCd = P.swingCd
    r.swingBuf = 0
    r.swingHits = new Set()
  }

  // dash is a tap: one press, one dash (a quick tap still counts even if released before this frame)
  if (keys.dash) {
    keys.dash = false
    if (r.dashCd === 0 && (r.grounded || r.airDash)) {
      r.dash = P.dashT
      r.dashCd = 0.45
      if (!r.grounded) r.airDash = false
      r.vx = r.face * P.dashV
      r.vy = 0
    }
  }

  if (r.dash > 0) {
    r.dash -= dt
    r.trail.push({ x: r.x, y: r.y, a: 1 })
    if (r.dash <= 0) r.vx = r.face * P.run
  } else {
    const target = dir * P.run
    const a = r.grounded ? (dir ? P.accel : P.friction) : P.airAccel
    if (r.vx < target) r.vx = Math.min(target, r.vx + a * dt)
    else if (r.vx > target) r.vx = Math.max(target, r.vx - a * dt)
    if (r.buffer > 0 && r.coyote > 0) {
      g.dust(r.x + r.w / 2, r.y + r.h, 3)
      r.vy = -P.jumpV
      r.buffer = 0
      r.coyote = 0
      r.cut = false
      r.grounded = false
    }
    // releasing jump early cuts the jump short
    if (!keys.jump && r.vy < 0 && !r.cut) { r.vy *= 0.5; r.cut = true }
    r.vy = Math.min(P.fallMax, r.vy + P.g * dt)
  }
  r.trail.forEach(p => { p.a -= dt * 6 })
  r.trail = r.trail.filter(p => p.a > 0)

  moveX(g, r.vx * dt)
  moveY(g, r.vy * dt)

  r.grounded = r.vy >= 0 && onGround(g)
  // stay glued to the ground when walking down the curved tops of letters
  if (wasGrounded && !r.grounded && r.vy >= 0 && r.dash <= 0) {
    for (let d = 1; d <= P.step; d++) {
      if (hits(g.level, r.x, r.y + d, r.w, r.h) || landingLedge(g, r.y + r.h, r.y + r.h + d)) {
        r.y += d - 1
        r.grounded = true
        break
      }
    }
  }
  if (r.grounded) r.airDash = true
  if (r.y > g.level.H) g.respawn()
  r.walk += (Math.abs(r.vx) * dt) / Math.max(1, g.level.U * 0.35)
  animate(g, dt)
}

/** Animation-only values: lean, a springy antenna, blinking and running dust. */
function animate(g: Game, dt: number) {
  const r = g.robot
  const a = r.anim
  const P = g.level.P
  const targetLean = r.dash > 0 ? r.face * 0.3 : (r.vx / P.run) * 0.16
  a.lean += (targetLean - a.lean) * Math.min(1, dt * 12)
  // the antenna is a damped spring that trails behind the robot's motion
  const target = -a.lean * 2.2 + Math.max(-1, Math.min(1, r.vy / P.jumpV)) * 0.5
  a.antennaV += ((target - a.antenna) * 170 - a.antennaV * 9) * dt
  a.antenna += a.antennaV * dt
  a.nextBlink -= dt
  if (a.nextBlink <= 0) { a.blink = 0.12; a.nextBlink = 2 + Math.random() * 3 }
  a.blink = Math.max(0, a.blink - dt)
  if (r.grounded && Math.abs(r.vx) > P.run * 0.6) {
    a.stepDust -= dt
    if (a.stepDust <= 0) { g.dust(r.x + r.w / 2 - r.face * r.w * 0.3, r.y + r.h, 1); a.stepDust = 0.16 }
  }
}

function landingLedge(g: Game, fromBottom: number, toBottom: number) {
  if (g.robot.drop > 0) return null
  return ledgeUnder(g.level, g.robot.x, g.robot.w, fromBottom, toBottom)
}

function onGround(g: Game) {
  const r = g.robot
  const b = r.y + r.h
  return hits(g.level, r.x, r.y + 1, r.w, r.h) || !!landingLedge(g, b, b + 1)
}

/** Move sideways in small steps, stepping up small bumps such as round letter tops. */
function moveX(g: Game, dx: number) {
  const r = g.robot
  const L = g.level
  const n = Math.max(1, Math.ceil(Math.abs(dx) / (L.cell * 0.5)))
  const s = dx / n
  for (let i = 0; i < n; i++) {
    const nx = r.x + s
    if (!hits(L, nx, r.y, r.w, r.h)) { r.x = nx; continue }
    let stepped = false
    if (r.grounded) {
      for (let up = 1; up <= L.P.step; up += 1) {
        if (!hits(L, nx, r.y - up, r.w, r.h)) { r.x = nx; r.y -= up; stepped = true; break }
      }
    }
    if (!stepped) {
      r.vx = 0
      if (r.dash > 0) r.dash = 0
      break
    }
  }
}

function moveY(g: Game, dy: number) {
  const r = g.robot
  const L = g.level
  const n = Math.max(1, Math.ceil(Math.abs(dy) / (L.cell * 0.5)))
  const s = dy / n
  for (let i = 0; i < n; i++) {
    const ny = r.y + s
    if (s > 0) {
      const l = landingLedge(g, r.y + r.h, ny + r.h)
      if (l) { r.y = l.y - r.h; land(g); return }
    }
    if (!hits(L, r.x, ny, r.w, r.h)) { r.y = ny; continue }
    if (s > 0) land(g)
    else r.vy = 0
    return
  }
}

function land(g: Game) {
  const r = g.robot
  if (r.vy > g.level.P.jumpV * 0.55) {
    r.squash = 1
    g.dust(r.x + r.w / 2, r.y + r.h, 6)
  }
  r.vy = 0
}
