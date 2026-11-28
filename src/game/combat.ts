import { CHARGE_TIME, MAX_HP, RED, TOTAL_ENEMIES } from './constants'
import { circleRect, overlap, solidAt } from './collision'
import type { Game } from './Game'
import type { Bolt, Enemy, Level, Rect } from './types'

export function makeEnemies(L: Level, defeated: boolean[]): Enemy[] {
  const U = L.U
  return L.enemyDefs.map((d, i): Enemy => {
    const base = { i, hp: 2, dead: defeated[i], flash: 0, stun: 0, vx: 0, cd: 0.6 + (i % 3) * 0.35, charge: 0 }
    if (d.type === 'gunner') {
      const w = U * 0.5, h = U * 0.58
      return { ...base, type: 'gunner', w, h, x: d.cx - w / 2, y: d.sy - h, face: -1, min: 0, max: 0 }
    }
    const w = U * 0.62, h = U * 0.44
    return { ...base, type: 'walker', w, h, x: (d.min + d.max) / 2 - w / 2, y: d.sy - h, face: i % 2 ? 1 : -1, min: d.min, max: d.max }
  })
}

/** The swing only hurts during its middle frames. */
export function swingActive(g: Game) {
  const r = g.robot
  const elapsed = g.level.P.swingT - r.swing
  return r.swing > 0 && elapsed >= 0.02 && elapsed <= 0.17
}

export function swingBox(g: Game): Rect {
  const r = g.robot
  const U = g.level.U
  const reach = g.level.P.reach
  return {
    x: r.face > 0 ? r.x + r.w * 0.4 : r.x + r.w * 0.6 - reach,
    y: r.y - U * 0.25,
    w: reach,
    h: r.h + U * 0.38,
  }
}

export function damage(g: Game, e: Enemy, amount: number, dir: number) {
  if (e.dead) return
  e.hp -= amount
  e.flash = 0.12
  g.burst(e.x + e.w / 2, e.y + e.h / 2, 5, g.colors.ink, 0.7)
  if (e.type === 'walker') { e.stun = 0.4; e.vx = dir * g.level.U * 5 }
  else { e.charge = 0; e.cd = Math.max(e.cd, 0.7) }
  if (e.hp <= 0) kill(g, e)
}

export function kill(g: Game, e: Enemy) {
  e.dead = true
  g.defeated[e.i] = true
  g.kills++
  g.burst(e.x + e.w / 2, e.y + e.h / 2, 16, g.colors.hazard, 1.2)
  g.burst(e.x + e.w / 2, e.y + e.h / 2, 8, g.colors.ink, 1)
  g.floater(e.x + e.w / 2, e.y - g.level.U * 0.1, `${g.kills}/${TOTAL_ENEMIES}`)
  if (g.kills >= TOTAL_ENEMIES) g.win()
}

export function hurt(g: Game, dir: number) {
  const r = g.robot
  if (r.inv > 0 || r.dash > 0 || g.won) return
  r.hp--
  r.inv = 1.0
  r.vx = dir * g.level.P.run
  r.vy = -g.level.P.jumpV * 0.4
  r.swing = 0
  g.burst(r.x + r.w / 2, r.y + r.h / 2, 8, RED, 0.8)
  if (r.hp <= 0) {
    g.say('Out of energy. Back to the checkpoint')
    g.announce('Out of energy. Back to the last checkpoint.')
    g.clearBolts = true
    g.enemies.forEach(en => { en.charge = 0; en.cd = 1.2; if (!en.dead) en.hp = 2 })
    g.respawn()
    r.hp = MAX_HP
    r.inv = 1.5
  }
}

function fire(g: Game, e: Enemy) {
  const r = g.robot
  const mx = e.x + e.w / 2 + e.face * e.w * 0.75
  const my = e.y + e.h * 0.37
  let dx = r.x + r.w / 2 - mx
  let dy = r.y + r.h * 0.45 - my
  const len = Math.hypot(dx, dy) || 1
  dx /= len
  dy /= len
  // keep shots fairly flat so they can be jumped over
  if (Math.abs(dy) > 0.6) { dy = Math.sign(dy) * 0.6; dx = Math.sign(dx || e.face) * 0.8 }
  const v = g.level.P.boltV
  g.bolts.push({ x: mx, y: my, vx: dx * v, vy: dy * v, r: Math.max(3, g.level.U * 0.09), friendly: false, owner: e, life: 4 })
}

export function updateEnemies(g: Game, dt: number) {
  const r = g.robot
  const U = g.level.U
  const P = g.level.P
  const rcx = r.x + r.w / 2
  const rcy = r.y + r.h / 2
  for (const e of g.enemies) {
    if (e.dead) continue
    e.flash = Math.max(0, e.flash - dt)
    const dx = rcx - (e.x + e.w / 2)
    const dy = rcy - (e.y + e.h / 2)
    if (e.type === 'gunner') {
      // turn to face the player, glow for a moment, then fire
      e.face = dx > 0 ? 1 : -1
      e.cd -= dt
      if (e.charge > 0) {
        e.charge -= dt
        if (e.charge <= 0) { fire(g, e); e.cd = 1.7 + Math.random() * 0.7 }
      } else if (e.cd <= 0 && Math.abs(dx) < P.range && Math.abs(dy) < U * 3) e.charge = CHARGE_TIME
    } else {
      // patrol, and charge when the player is close and on the same level
      if (e.stun > 0) {
        e.stun -= dt
        e.x += e.vx * dt
        e.vx *= Math.max(0, 1 - dt * 8)
      } else {
        const near = Math.abs(dx) < U * 5 && Math.abs(dy) < U * 1.1
        if (near) e.face = dx > 0 ? 1 : -1
        e.x += e.face * (near ? U * 2.6 : U * 1.4) * dt
      }
      if (e.x < e.min) { e.x = e.min; e.face = 1 }
      if (e.x + e.w > e.max) { e.x = e.max - e.w; e.face = -1 }
    }
    // touching an enemy: landing on top hurts it, anything else hurts you
    if (overlap(r, e)) {
      if (r.vy > 0 && r.y + r.h - e.y < U * 0.28) {
        damage(g, e, 1, r.face)
        r.vy = -P.jumpV * 0.62
        r.cut = true
      } else hurt(g, rcx < e.x + e.w / 2 ? -1 : 1)
    }
  }
  if (swingActive(g)) {
    const box = swingBox(g)
    for (const e of g.enemies) {
      if (e.dead || r.swingHits.has(e)) continue
      if (overlap(box, e)) { r.swingHits.add(e); damage(g, e, 1, r.face) }
    }
  }
}

export function updateBolts(g: Game, dt: number) {
  const r = g.robot
  const box = swingActive(g) ? swingBox(g) : null
  g.bolts = g.bolts.filter((b: Bolt) => {
    b.x += b.vx * dt
    b.y += b.vy * dt
    b.life -= dt
    if (b.life <= 0 || solidAt(g.level, b.x, b.y)) {
      g.burst(b.x, b.y, 4, b.friendly ? g.colors.hazard : RED, 0.5)
      return false
    }
    if (!b.friendly) {
      if (box && circleRect(b.x, b.y, b.r * 1.6, box)) {
        deflect(g, b)
        return true
      }
      if (circleRect(b.x, b.y, b.r, r)) {
        if (r.dash > 0) return true // dashing passes straight through
        hurt(g, b.vx > 0 ? 1 : -1)
        return false
      }
      return true
    }
    for (const e of g.enemies) {
      if (!e.dead && circleRect(b.x, b.y, b.r, e)) { damage(g, e, 2, Math.sign(b.vx)); return false }
    }
    return true
  })
  if (g.clearBolts) { g.bolts = []; g.clearBolts = false }
}

/** Send a bolt back at whoever fired it, faster, and make it hurt enemies instead. */
function deflect(g: Game, b: Bolt) {
  b.friendly = true
  b.life = 3
  const speed = g.level.P.boltV * 1.6
  const target = b.owner && !b.owner.dead ? b.owner : null
  if (target) {
    const dx = target.x + target.w / 2 - b.x
    const dy = target.y + target.h * 0.45 - b.y
    const l = Math.hypot(dx, dy) || 1
    b.vx = (dx / l) * speed
    b.vy = (dy / l) * speed
  } else {
    b.vx = g.robot.face * speed
    b.vy = 0
  }
  g.burst(b.x, b.y, 6, g.colors.hazard, 0.6)
  g.floater(b.x, b.y - g.level.U * 0.2, 'Deflected')
}
