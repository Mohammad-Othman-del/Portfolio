import { CHARGE_TIME, RED } from './constants'
import { solidAt } from './collision'
import type { Game } from './Game'
import type { Enemy, GunnerState, Level, WalkerState } from './types'

/*
 * Enemy brains. Each enemy runs a small state machine:
 *
 *   Gunner:  idle (scanning) → alert ("!") → ready ⇄ aim → fire → ready …
 *            loses sight for a while → idle ("?")
 *
 *   Walker:  patrol → alert ("!") → chase → windup → lunge → recover → chase …
 *            loses sight → search (walks to where it last saw you) → patrol ("?")
 *
 * Enemies only react to what they can actually see: a line-of-sight check stops
 * them noticing or shooting through letters and crates.
 */

const SIGHT_GUNNER = 8 // in units (letter heights)
const SIGHT_WALKER = 6.5
const GIVE_UP_AFTER = 2.4 // seconds without seeing the player
const AIM_LOCK = 0.18 // the laser freezes this long before the shot, so it can be dodged
const MIN_GAP_BETWEEN_AIMS = 0.45 // gunners take turns instead of firing all at once

/** Is the straight line between two points free of solid cells? */
export function lineOfSight(L: Level, x0: number, y0: number, x1: number, y1: number): boolean {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / L.cell)
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    if (solidAt(L, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false
  }
  return true
}

/** Where a laser fired along an angle hits a wall (or gives up at max length). */
export function laserEnd(L: Level, x: number, y: number, angle: number, max: number) {
  const dx = Math.cos(angle) * L.cell
  const dy = Math.sin(angle) * L.cell
  const steps = Math.ceil(max / L.cell)
  for (let i = 1; i <= steps; i++) {
    if (solidAt(L, x + dx * i, y + dy * i)) return { x: x + dx * i, y: y + dy * i }
  }
  return { x: x + dx * steps, y: y + dy * steps }
}

function canSee(g: Game, e: Enemy, range: number): boolean {
  const r = g.robot
  const U = g.level.U
  const ex = e.x + e.w / 2
  const ey = e.y + e.h * 0.35
  const rx = r.x + r.w / 2
  const ry = r.y + r.h / 2
  const dx = rx - ex
  if (Math.abs(dx) > range * U || Math.abs(ry - ey) > U * 3.2) return false
  // a patrolling walker only looks ahead, but hears you when you're right behind it
  if (e.type === 'walker' && e.state === 'patrol' && Math.sign(dx) !== e.face && Math.abs(dx) > U * 1.4) return false
  return lineOfSight(g.level, ex, ey, rx, ry)
}

function setState(e: Enemy, state: WalkerState | GunnerState) {
  e.state = state
  e.stateT = 0
}

function mark(e: Enemy, m: '!' | '?') {
  e.mark = m
  e.markT = 1
}

/** Smallest signed difference between two angles. */
const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b))

/** Keep the turret within 65° of horizontal, on whichever side it faces. */
function clampAim(a: number) {
  const base = Math.cos(a) >= 0 ? 0 : Math.PI
  const d = Math.max(-1.13, Math.min(1.13, angleDiff(a, base)))
  return base + d
}

export function updateEnemyAI(g: Game, e: Enemy, dt: number) {
  e.stateT += dt
  e.markT = Math.max(0, e.markT - dt)
  if (e.markT === 0) e.mark = null
  e.flash = Math.max(0, e.flash - dt)
  if (e.type === 'gunner') updateGunner(g, e, dt)
  else updateWalker(g, e, dt)
}

/* ── Gunner ─────────────────────────────────── */

function updateGunner(g: Game, e: Enemy, dt: number) {
  const r = g.robot
  const sees = canSee(g, e, SIGHT_GUNNER)
  const rx = r.x + r.w / 2
  const ry = r.y + r.h / 2
  if (sees) { e.sawT = 0; e.lastSeenX = rx } else e.sawT += dt

  const mx = e.x + e.w / 2
  const my = e.y + e.h * 0.37
  // aim where the player will be a moment from now, not where they are
  const lead = Math.min(0.45, Math.hypot(rx - mx, ry - my) / g.level.P.boltV)
  const tx = rx + r.vx * lead * 0.7
  const ty = ry + (r.grounded ? 0 : r.vy * lead * 0.3)
  const want = clampAim(Math.atan2(ty - my, tx - mx))
  const turn = (speed: number) => { e.aim += angleDiff(want, e.aim) * Math.min(1, dt * speed) }

  e.recoil = Math.max(0, e.recoil - dt * 6)
  e.roll += Math.abs(e.kx) * dt

  if (e.stun > 0) {
    e.stun -= dt
  } else {
    switch (e.state as GunnerState) {
      case 'idle':
        // slowly sweep the turret, looking for the player
        e.aim = (e.face > 0 ? 0 : Math.PI) + Math.sin(g.t * 1.2 + e.i) * 0.3 * e.face
        if (sees) { setState(e, 'alert'); mark(e, '!'); e.face = rx > mx ? 1 : -1 }
        break
      case 'alert':
        turn(7)
        if (e.stateT > 0.4) { setState(e, 'ready'); e.wait = 0.15 }
        break
      case 'ready':
        if (sees) turn(4)
        keepDistance(g, e, dt, sees)
        if (!sees && e.sawT > GIVE_UP_AFTER) { setState(e, 'idle'); mark(e, '?') }
        else if (sees && e.stateT > e.wait && g.t - g.lastAimStart > MIN_GAP_BETWEEN_AIMS) {
          setState(e, 'aim')
          g.lastAimStart = g.t
        }
        break
      case 'aim':
        // track the player, then hold still for the last moment: the warning
        if (e.stateT < CHARGE_TIME - AIM_LOCK) turn(6)
        if (e.stateT >= CHARGE_TIME) {
          fire(g, e)
          e.burstLeft = e.burst ? 2 : 0
          e.burstT = 0.14
          setState(e, 'ready')
          e.wait = 1.3 + Math.random() * 0.6 + (e.burst ? 0.5 : 0)
        }
        break
    }
  }
  if (e.burstLeft > 0) {
    e.burstT -= dt
    if (e.burstT <= 0) { fire(g, e); e.burstLeft--; e.burstT = 0.14 }
  }
  e.face = Math.cos(e.aim) >= 0 ? 1 : -1
}

/** Back away along the platform when the player gets too close. */
function keepDistance(g: Game, e: Enemy, dt: number, sees: boolean) {
  const U = g.level.U
  const dx = g.robot.x + g.robot.w / 2 - (e.x + e.w / 2)
  e.kx = 0
  if (!sees || Math.abs(dx) > U * 2.4) return
  const nx = e.x - Math.sign(dx) * U * 1.3 * dt
  const clamped = Math.max(e.min, Math.min(e.max - e.w, nx))
  e.kx = (clamped - e.x) / Math.max(dt, 1e-6)
  e.x = clamped
}

function fire(g: Game, e: Enemy) {
  const L = g.level
  const dirX = Math.cos(e.aim)
  const dirY = Math.sin(e.aim)
  const mx = e.x + e.w / 2 + dirX * e.w * 0.85
  const my = e.y + e.h * 0.37 + dirY * e.w * 0.85
  g.bolts.push({ x: mx, y: my, vx: dirX * L.P.boltV, vy: dirY * L.P.boltV, r: Math.max(3, L.U * 0.09), friendly: false, owner: e, life: 4 })
  e.recoil = 1
  g.burst(mx, my, 3, RED, 0.35)
}

/* ── Walker ─────────────────────────────────── */

function updateWalker(g: Game, e: Enemy, dt: number) {
  const r = g.robot
  const L = g.level
  const U = L.U
  const P = L.P
  const sees = canSee(g, e, SIGHT_WALKER)
  const ex = e.x + e.w / 2
  const rx = r.x + r.w / 2
  const dx = rx - ex
  const dy = r.y + r.h - (e.y + e.h) // negative: the player stands higher
  if (sees) { e.sawT = 0; e.lastSeenX = rx } else e.sawT += dt
  e.dodgeCd = Math.max(0, e.dodgeCd - dt)

  // hops: simple gravity back down to its floor
  if (e.y + e.h < e.groundY || e.vy < 0) {
    e.vy += P.g * dt
    e.y += e.vy * dt
    if (e.y + e.h >= e.groundY) {
      e.y = e.groundY - e.h
      e.vy = 0
      g.dust(e.x + e.w / 2, e.groundY, 4)
    }
  }
  const grounded = e.y + e.h >= e.groundY - 0.5 && e.vy >= 0

  let move = 0
  if (e.stun > 0) {
    e.stun -= dt
  } else {
    switch (e.state as WalkerState) {
      case 'patrol':
        if (e.pause > 0) {
          e.pause -= dt
          if (e.pause < 0.35 && e.pause + dt >= 0.35) e.face *= -1 // look back over its shoulder
        } else {
          move = e.face * U * 1.2
          if ((e.face < 0 && e.x <= e.min + 1) || (e.face > 0 && e.x + e.w >= e.max - 1)) { e.pause = 0.8 }
        }
        if (sees) {
          setState(e, 'alert')
          mark(e, '!')
          e.face = dx > 0 ? 1 : -1
          if (grounded) e.vy = -P.jumpV * 0.28 // startled hop
        }
        break
      case 'alert':
        if (e.stateT > 0.45) setState(e, 'chase')
        break
      case 'chase': {
        const target = sees ? rx : e.lastSeenX
        const gap = target - ex
        e.face = gap > 0 ? 1 : -1
        if (Math.abs(gap) > U * 0.3) move = e.face * U * 2.7
        // only lunge if the player stands where this walker can actually reach;
        // otherwise it waits at the edge of its patrol area, facing them
        const reachable = rx > e.min - U * 0.3 && rx < e.max + U * 0.3
        if (sees && grounded && reachable && Math.abs(dx) < U * 1.8 && dy > -U * 0.6) {
          setState(e, 'windup')
        } else if (sees && grounded && dy < -U * 0.5 && dy > -U * 2.1 && Math.abs(dx) < U * 1.7) {
          // the player is standing just above: jump at them
          e.vy = -Math.min(P.jumpV * 0.95, Math.sqrt(2 * P.g * (-dy + U * 0.35)))
        }
        if (!sees && e.sawT > 0.8) setState(e, 'search')
        break
      }
      case 'search': {
        const gap = e.lastSeenX - ex
        if (Math.abs(gap) > U * 0.4 && e.stateT < 2) {
          e.face = gap > 0 ? 1 : -1
          move = e.face * U * 1.8
        } else if (Math.floor(e.stateT * 2.2) % 2 === 0) e.face = 1
        else e.face = -1
        if (sees) { setState(e, 'chase'); mark(e, '!') }
        else if (e.stateT > 3.2) { setState(e, 'patrol'); mark(e, '?'); e.pause = 0.6 }
        break
      }
      case 'windup':
        // crouch and glow: the tell before a lunge
        if (e.stateT > 0.4) setState(e, 'lunge')
        break
      case 'lunge':
        move = e.face * U * 7.5
        if (e.stateT > 0.24) setState(e, 'recover')
        break
      case 'recover':
        // dizzy for a moment: the best time to hit it
        if (e.stateT > 0.65) setState(e, 'chase')
        break
    }
  }

  // sometimes hop back out of the way of a swing that's just starting
  const swingStarted = r.swing > 0 && P.swingT - r.swing < dt * 1.5
  const facingMe = Math.sign(dx) === -r.face
  if (swingStarted && facingMe && Math.abs(dx) < U * 1.4 && grounded && e.dodgeCd === 0 && e.stun <= 0 &&
      (e.state === 'chase' || e.state === 'alert' || e.state === 'patrol') && Math.random() < 0.4) {
    e.vy = -P.jumpV * 0.42
    e.kx = -Math.sign(dx) * U * 4.5
    e.dodgeCd = 2.5
  }

  e.kx *= Math.max(0, 1 - dt * 7)
  const nx = e.x + (move + e.kx) * dt
  e.x = Math.max(e.min, Math.min(e.max - e.w, nx))
  e.roll += (move + e.kx) * dt
}

/** Can this enemy hurt the player by touching them right now? */
export function isDangerous(e: Enemy) {
  return e.stun <= 0 && e.state !== 'recover'
}
