import { MAX_HP, RED, TOTAL_ENEMIES } from './constants'
import { isDangerous, updateEnemyAI } from './ai'
import { circleRect, overlap, solidAt } from './collision'
import type { Game } from './Game'
import type { Bolt, Enemy, Level, Rect } from './types'

export function makeEnemies(L: Level, defeated: boolean[]): Enemy[] {
  const U = L.U
  return L.enemyDefs.map((d, i): Enemy => {
    const base = {
      i, hp: 2, dead: defeated[i], flash: 0, stun: 0, kx: 0, vy: 0, groundY: d.sy,
      stateT: 0, sawT: 99, lastSeenX: 0, mark: null, markT: 0,
      wait: 0.3 + (i % 3) * 0.3, burstLeft: 0, burstT: 0, recoil: 0, pause: 0, dodgeCd: 0, roll: 0,
    }
    if (d.type === 'gunner') {
      const w = U * 0.5, h = U * 0.58
      return { ...base, type: 'gunner', w, h, x: d.cx - w / 2, y: d.sy - h, face: -1, aim: Math.PI, min: d.min, max: d.max, burst: d.burst, state: 'idle' }
    }
    const w = U * 0.62, h = U * 0.44
    const face = i % 2 ? 1 : -1
    return { ...base, type: 'walker', w, h, x: (d.min + d.max) / 2 - w / 2, y: d.sy - h, face, aim: 0, min: d.min, max: d.max, burst: false, state: 'patrol' }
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
  // a walker that's dizzy after a lunge takes double damage
  if (e.type === 'walker' && e.state === 'recover') amount *= 2
  e.hp -= amount
  e.flash = 0.14
  e.stun = e.type === 'walker' ? 0.4 : 0.25
  e.kx = dir * g.level.U * (e.type === 'walker' ? 5 : 2)
  g.burst(e.x + e.w / 2, e.y + e.h / 2, 6, '#FFFFFF', 0.7)
  // getting hit always gets an enemy's attention
  if (e.type === 'gunner') { e.state = 'ready'; e.stateT = 0; e.wait = 0.7; e.burstLeft = 0 }
  else if (e.state !== 'recover') { e.state = 'chase'; e.stateT = 0 }
  e.sawT = 0
  e.lastSeenX = g.robot.x + g.robot.w / 2
  if (e.hp <= 0) kill(g, e)
}

export function kill(g: Game, e: Enemy) {
  e.dead = true
  g.defeated[e.i] = true
  g.kills++
  g.debris(e)
  g.burst(e.x + e.w / 2, e.y + e.h / 2, 14, g.colors.hazard, 1.2)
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
  r.anim.lean = dir * -0.5
  g.burst(r.x + r.w / 2, r.y + r.h / 2, 8, RED, 0.8)
  if (r.hp <= 0) {
    g.say('Out of energy. Back to the start')
    g.announce('Out of energy. Back to the start. Robots you destroyed stay destroyed.')
    g.clearBolts = true
    g.enemies.forEach(en => {
      if (en.dead) return
      en.hp = 2
      en.stun = 0
      en.state = en.type === 'gunner' ? 'idle' : 'patrol'
      en.stateT = 0
      en.sawT = 99
      en.burstLeft = 0
    })
    g.respawn()
    r.hp = MAX_HP
    r.inv = 1.5
  }
}

export function updateEnemies(g: Game, dt: number) {
  const r = g.robot
  const U = g.level.U
  const P = g.level.P
  const rcx = r.x + r.w / 2
  for (const e of g.enemies) {
    if (e.dead) continue
    updateEnemyAI(g, e, dt)
    // touching an enemy: landing on top hurts it, anything else hurts you
    if (overlap(r, e)) {
      if (r.vy > 0 && r.y + r.h - e.y < U * 0.3) {
        damage(g, e, 1, r.face)
        r.vy = -P.jumpV * 0.62
        r.cut = true
      } else if (isDangerous(e)) hurt(g, rcx < e.x + e.w / 2 ? -1 : 1)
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
