import { roundRect, setFont } from './canvasUtils'
import { laserEnd } from './ai'
import { CHARGE_TIME, MAX_HP, RED, TOTAL_ENEMIES } from './constants'
import type { Game } from './Game'
import type { Enemy } from './types'

/** Draws one frame: world first (scrolled by the camera), then the HUD on top. */
export function draw(g: Game) {
  const { ctx, level: L, colors, dpr } = g
  const { W, H, U, groundY } = L
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = colors.surface
  ctx.fillRect(0, 0, W, H)
  const cam = Math.round(g.camX * dpr) / dpr

  // faint editor grid that scrolls with the world
  const grid = Math.max(12, Math.round(U / 2))
  ctx.strokeStyle = colors.grid
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = (((-cam % grid) + grid) % grid) + 0.5; x < W; x += grid) { ctx.moveTo(x, 0); ctx.lineTo(x, groundY) }
  for (let y = groundY - grid + 0.5; y > 0; y -= grid) { ctx.moveTo(0, y); ctx.lineTo(W, y) }
  ctx.stroke()

  ctx.save()
  ctx.translate(-cam, 0)
  const v0 = cam - 40
  const v1 = cam + W + 40
  const seen = (x: number, w: number) => x + w > v0 && x < v1

  if (cam < W) {
    ctx.fillStyle = colors.ink
    L.words.forEach(wd => { setFont(ctx, wd.size); ctx.fillText(wd.text, wd.x, wd.base) })
  }
  for (const b of L.blocks) {
    if (!seen(b.x, b.w)) continue
    ctx.fillStyle = colors.ink
    ctx.fillRect(b.x, b.y, b.w, b.h)
    ctx.fillStyle = g.stripe
    ctx.fillRect(b.x, b.y, b.w, Math.max(4, U * 0.08))
  }
  for (const l of L.ledges) {
    if (!seen(l.x, l.w)) continue
    ctx.fillStyle = g.stripe
    ctx.fillRect(l.x, l.y, l.w, l.h)
  }
  ctx.fillStyle = colors.dark ? colors.bg : colors.ink
  ctx.fillRect(v0, groundY, v1 - v0, H - groundY)
  ctx.fillStyle = g.stripe
  ctx.fillRect(v0, groundY, v1 - v0, Math.max(6, U * 0.09))
  if (seen(L.WW - 10, 10)) {
    const t = Math.max(6, U * 0.1)
    ctx.fillRect(L.WW - t, 0, t, groundY)
  }

  L.checkpointXs.forEach((x, i) => {
    if (!seen(x - 20, 60)) return
    const ph = U * 1.05
    const pw = Math.max(2, U * 0.05)
    ctx.fillStyle = colors.muted
    ctx.fillRect(x, groundY - ph, pw, ph)
    ctx.beginPath()
    ctx.moveTo(x + pw, groundY - ph)
    ctx.lineTo(x + pw + U * 0.42, groundY - ph + U * 0.14)
    ctx.lineTo(x + pw, groundY - ph + U * 0.28)
    ctx.closePath()
    ctx.fillStyle = i <= g.cpIndex ? colors.hazard : colors.line
    ctx.fill()
    ctx.strokeStyle = colors.ink
    ctx.lineWidth = Math.max(1, U * 0.02)
    ctx.stroke()
  })

  for (const e of g.enemies) {
    if (e.dead || !seen(e.x, e.w)) continue
    if (e.type === 'gunner') drawGunner(g, e)
    else drawWalker(g, e)
    drawMark(g, e)
  }

  for (const b of g.bolts) {
    const c = b.friendly ? colors.hazard : RED
    ctx.strokeStyle = c
    ctx.lineWidth = b.r
    ctx.lineCap = 'round'
    ctx.globalAlpha = 0.35
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05); ctx.stroke()
    ctx.globalAlpha = 1
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
    ctx.strokeStyle = b.friendly ? '#17202B' : colors.surface
    ctx.lineWidth = Math.max(1, b.r * 0.35)
    ctx.stroke()
  }

  drawRobot(g)

  for (const p of g.parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max) * (p.dust ? 0.6 : 1)
    ctx.fillStyle = p.color
    if (p.angle !== undefined) {
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.angle)
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66)
      ctx.restore()
    } else if (p.dust) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.4 - p.life / p.max * 0.6), 0, Math.PI * 2); ctx.fill()
    } else ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
  }
  ctx.globalAlpha = 1
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 2)
    setFont(ctx, Math.max(12, Math.round(U * 0.24)), 800, 'normal')
    ctx.textAlign = 'center'
    ctx.lineWidth = 3
    ctx.strokeStyle = colors.surface
    ctx.strokeText(f.text, f.x, f.y)
    ctx.fillStyle = colors.ink
    ctx.fillText(f.text, f.x, f.y)
    ctx.textAlign = 'start'
  }
  ctx.globalAlpha = 1
  ctx.restore()

  drawHud(g, cam)
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const easeOut = (p: number) => 1 - (1 - p) ** 3

/**
 * The player robot, drawn around its feet so it can lean and squash naturally:
 * legs that stride, a body that bobs, a blinking eye that looks ahead, a springy
 * antenna and an energy blade that swings in a full arc.
 */
function drawRobot(g: Game) {
  const { ctx, robot: r, colors, level: L } = g
  const a = r.anim
  for (const p of r.trail) {
    ctx.globalAlpha = p.a * 0.35
    ctx.fillStyle = colors.hazard
    roundRect(ctx, p.x, p.y, r.w, r.h, r.w * 0.22)
    ctx.fill()
  }
  const { w, h } = r
  const running = r.grounded && Math.abs(r.vx) > L.P.run * 0.12
  let sx = 1
  let sy = 1
  if (!r.grounded && r.dash <= 0) {
    const k = clamp(Math.abs(r.vy) / L.P.jumpV, 0, 1)
    sx = 1 - 0.1 * k
    sy = 1 + 0.12 * k
  }
  if (r.squash > 0) { sx = 1 + r.squash * 0.25; sy = 1 - r.squash * 0.25 }
  if (r.dash > 0) { sx = 1.18; sy = 0.86 }
  const bob = running ? Math.abs(Math.sin(r.walk * 2)) * h * 0.07 : r.grounded ? Math.sin(g.t * 2.6) * h * 0.015 : 0
  const hurtFlash = r.inv > 0.75

  ctx.save()
  ctx.globalAlpha = r.inv > 0 && Math.floor(g.t * 16) % 2 === 0 ? 0.35 : 1
  ctx.translate(r.x + w / 2, r.y + h)
  ctx.rotate(a.lean)
  ctx.scale(sx, sy)

  const leg = h * 0.22
  const lw = Math.max(2, w * 0.22)
  const stride = running ? Math.sin(r.walk * 2) : 0
  ctx.fillStyle = colors.ink
  for (const [side, phase] of [[-1, stride], [1, -stride]] as const) {
    const lift = (r.grounded ? Math.max(0, phase) * 0.5 : 0.35) * leg
    const kick = phase * w * 0.14 * r.face
    roundRect(ctx, side * w * 0.2 - lw / 2 + kick, -leg - bob * 0.3, lw, leg - lift + bob * 0.3, lw * 0.35)
    ctx.fill()
  }

  const bodyTop = -h - bob
  const bodyH = h - leg * 0.8
  // at rest the blade hangs behind the body; mid-swing it comes over the top
  if (r.swing <= 0) drawBlade(g, bodyTop + bodyH * 0.58)
  // antenna: drawn first so the body overlaps its base
  ctx.save()
  ctx.translate(0, bodyTop + 1)
  ctx.rotate(a.antenna)
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.08)
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h * 0.3); ctx.stroke()
  ctx.beginPath(); ctx.arc(0, -h * 0.3, Math.max(2, w * 0.1), 0, Math.PI * 2)
  ctx.fillStyle = hurtFlash ? RED : colors.hazard
  ctx.fill(); ctx.stroke()
  ctx.restore()

  // body
  ctx.fillStyle = colors.hazard
  ctx.strokeStyle = hurtFlash ? RED : colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.1)
  roundRect(ctx, -w / 2, bodyTop, w, bodyH, w * 0.24)
  ctx.fill(); ctx.stroke()
  // visor and eye: the eye slides toward where it's going and blinks now and then
  const vw = w * 0.66, vh = bodyH * 0.3
  const vx = -vw / 2, vy = bodyTop + bodyH * 0.2
  ctx.fillStyle = colors.ink
  roundRect(ctx, vx, vy, vw, vh, vh * 0.35)
  ctx.fill()
  const look = clamp(r.vx / L.P.run, -1, 1) * 0.12 + r.face * 0.18
  const eh = a.blink > 0 ? vh * 0.12 : vh * 0.5
  ctx.fillStyle = hurtFlash ? RED : colors.hazard
  ctx.fillRect(vw * look - vw * 0.15, vy + (vh - eh) / 2, vw * 0.3, eh)

  if (r.swing > 0) drawBlade(g, bodyTop + bodyH * 0.58)
  ctx.restore()
}

/** The energy blade: held low behind the robot, swung over the top in an arc. */
function drawBlade(g: Game, shoulderY: number) {
  const { ctx, robot: r, colors, level: L } = g
  const w = r.w
  const armLen = w * 0.38
  const bladeLen = L.P.reach * 0.58
  let angle = Math.PI * 0.95 + Math.sin(g.t * 2.6) * 0.04 // resting: held low behind, clear of the floor
  let swinging = false
  if (r.swing > 0) {
    const p = 1 - r.swing / L.P.swingT
    swinging = true
    angle = -Math.PI * 0.75 + Math.PI * 1.1 * easeOut(Math.min(1, p / 0.6))
  }
  ctx.save()
  ctx.scale(r.face, 1)
  ctx.translate(swinging ? w * 0.1 : -w * 0.2, shoulderY)
  if (swinging) {
    // motion arc that follows the blade tip
    const p = 1 - r.swing / L.P.swingT
    const tip = armLen + bladeLen
    const start = Math.max(-Math.PI * 0.75, angle - Math.PI * 0.7)
    ctx.globalAlpha = (p < 0.6 ? 0.9 : Math.max(0, 1 - (p - 0.6) / 0.4)) * ctx.globalAlpha
    ctx.lineCap = 'round'
    ctx.strokeStyle = colors.hazard
    ctx.lineWidth = Math.max(3, L.U * 0.12)
    ctx.beginPath(); ctx.arc(0, 0, tip * 0.92, start, angle); ctx.stroke()
    ctx.globalAlpha = 1
  }
  ctx.rotate(angle)
  ctx.lineCap = 'round'
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(2, w * 0.16)
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(armLen, 0); ctx.stroke()
  // blade: dark edge with a bright core
  ctx.lineWidth = Math.max(3, w * 0.2)
  ctx.beginPath(); ctx.moveTo(armLen, 0); ctx.lineTo(armLen + bladeLen, 0); ctx.stroke()
  ctx.strokeStyle = swinging ? '#FFFFFF' : colors.hazard
  ctx.lineWidth = Math.max(1.5, w * 0.09)
  ctx.beginPath(); ctx.moveTo(armLen + 2, 0); ctx.lineTo(armLen + bladeLen - 1, 0); ctx.stroke()
  ctx.restore()
}

function drawGunner(g: Game, e: Enemy) {
  const { ctx, colors, level: L } = g
  const { x, y, w, h } = e
  // treads
  ctx.fillStyle = colors.ink
  roundRect(ctx, x + w * 0.08, y + h * 0.78, w * 0.84, h * 0.22, h * 0.1)
  ctx.fill()
  ctx.fillStyle = colors.surface
  for (let i = 0; i < 3; i++) {
    const tx = x + w * (0.22 + 0.28 * i) + ((e.roll * 0.5) % (w * 0.28))
    if (tx < x + w * 0.86) ctx.fillRect(tx, y + h * 0.86, Math.max(1.5, w * 0.06), h * 0.06)
  }
  // body
  roundRect(ctx, x, y, w, h * 0.8, w * 0.2)
  ctx.fillStyle = e.flash > 0 ? '#FFFFFF' : colors.ink
  ctx.fill()
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.07)
  ctx.stroke()
  // eye: dim while scanning, bright once it has seen you
  const awake = e.state !== 'idle'
  ctx.fillStyle = RED
  ctx.globalAlpha = awake ? 1 : 0.55
  ctx.fillRect(e.face > 0 ? x + w * 0.5 : x + w * 0.14, y + h * 0.12, w * 0.36, Math.max(2, h * (awake ? 0.15 : 0.1)))
  ctx.globalAlpha = 1
  // turret barrel, pointing where it aims, kicking back when it fires
  const px = x + w / 2
  const py = y + h * 0.37
  ctx.save()
  ctx.translate(px, py)
  ctx.rotate(e.aim)
  const len = w * 0.85
  const back = e.recoil * w * 0.18
  ctx.fillStyle = colors.ink
  ctx.fillRect(-back, -Math.max(2, h * 0.08), len, Math.max(4, h * 0.16))
  ctx.beginPath(); ctx.arc(0, 0, w * 0.16, 0, Math.PI * 2); ctx.fill()
  ctx.restore()

  if (e.state === 'aim') {
    // laser sight: tracks the player, then locks and brightens just before the shot
    const t = e.stateT / CHARGE_TIME
    const locked = e.stateT > CHARGE_TIME - 0.18
    const mx = px + Math.cos(e.aim) * len
    const my = py + Math.sin(e.aim) * len
    const end = laserEnd(L, mx, my, e.aim, L.U * 9)
    ctx.save()
    ctx.strokeStyle = RED
    ctx.globalAlpha = locked ? 0.95 : 0.2 + 0.45 * t
    ctx.lineWidth = locked ? Math.max(2, L.U * 0.04) : Math.max(1, L.U * 0.018)
    ctx.setLineDash(locked ? [] : [L.U * 0.12, L.U * 0.08])
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(end.x, end.y); ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
    ctx.fillStyle = RED
    ctx.beginPath(); ctx.arc(mx, my, L.U * (0.04 + 0.05 * t), 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  }
  hpPips(g, e)
}

function drawWalker(g: Game, e: Enemy) {
  const { ctx, colors, level: L } = g
  const { x, y, w, h } = e
  const U = L.U
  let sx = 1
  let sy = 1
  let lean = 0
  if (e.state === 'windup') { const k = Math.min(1, e.stateT / 0.4); sx = 1 + 0.15 * k; sy = 1 - 0.2 * k; lean = -e.face * 0.18 * k }
  if (e.state === 'lunge') { sx = 1.2; sy = 0.88; lean = e.face * 0.12 }
  if (e.vy < 0) { sx = 0.92; sy = 1.1 }

  ctx.save()
  ctx.translate(x + w / 2, y + h)
  ctx.rotate(lean)
  ctx.scale(sx, sy)
  // wheels, turning with the distance travelled
  const wr = h * 0.2
  for (const wx of [-w * 0.26, w * 0.26]) {
    ctx.beginPath(); ctx.arc(wx, -wr, wr, 0, Math.PI * 2)
    ctx.fillStyle = colors.ink
    ctx.fill()
    const ang = e.roll / wr
    ctx.strokeStyle = colors.surface
    ctx.lineWidth = Math.max(1, wr * 0.3)
    ctx.beginPath(); ctx.moveTo(wx, -wr); ctx.lineTo(wx + Math.cos(ang) * wr * 0.8, -wr + Math.sin(ang) * wr * 0.8); ctx.stroke()
  }
  // spikes
  ctx.fillStyle = colors.ink
  for (let i = 0; i < 3; i++) {
    const spx = -w / 2 + w * (0.22 + i * 0.28)
    ctx.beginPath(); ctx.moveTo(spx - w * 0.08, -h * 0.84); ctx.lineTo(spx, -h); ctx.lineTo(spx + w * 0.08, -h * 0.84); ctx.closePath(); ctx.fill()
  }
  // body
  roundRect(ctx, -w / 2, -h * 0.86, w, h * 0.58, h * 0.16)
  ctx.fillStyle = e.flash > 0 ? '#FFFFFF' : colors.ink
  ctx.fill()
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.06)
  ctx.stroke()
  // eye: wider when hunting, flashing during the wind-up
  const hunting = e.state !== 'patrol'
  const flashing = e.state === 'windup' && Math.floor(e.stateT * 14) % 2 === 0
  const ew = w * (hunting ? 0.4 : 0.3)
  ctx.fillStyle = flashing ? '#FFFFFF' : RED
  ctx.fillRect(e.face > 0 ? w * 0.06 : -w * 0.06 - ew, -h * 0.7, ew, Math.max(2, h * (hunting ? 0.16 : 0.12)))
  ctx.restore()

  if (e.state === 'lunge') {
    // speed lines behind it
    ctx.strokeStyle = colors.muted
    ctx.lineWidth = Math.max(1, U * 0.025)
    for (let i = 0; i < 3; i++) {
      const ly = y + h * (0.3 + i * 0.22)
      const lx = e.face > 0 ? x - U * 0.1 : x + w + U * 0.1
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - e.face * U * (0.3 + i * 0.1), ly); ctx.stroke()
    }
  }
  if (e.state === 'recover') {
    // dizzy: little stars circling its head
    for (let i = 0; i < 3; i++) {
      const a = g.t * 6 + (i * Math.PI * 2) / 3
      ctx.fillStyle = colors.hazard
      ctx.beginPath(); ctx.arc(x + w / 2 + Math.cos(a) * w * 0.45, y - U * 0.12 + Math.sin(a) * U * 0.06, Math.max(1.5, U * 0.04), 0, Math.PI * 2); ctx.fill()
    }
  }
  hpPips(g, e)
}

/** "!" when an enemy spots you, "?" when it gives up looking. Pops in, then fades. */
function drawMark(g: Game, e: Enemy) {
  if (!e.mark) return
  const { ctx, colors, level: L } = g
  const U = L.U
  const age = 1 - e.markT
  const pop = age < 0.15 ? easeOut(age / 0.15) * 1.15 : 1
  const fade = e.markT < 0.25 ? e.markT / 0.25 : 1
  const size = Math.max(14, U * 0.3) * pop
  const cx = e.x + e.w / 2
  const cy = e.y - U * 0.35 - (e.hp < 2 ? U * 0.12 : 0)
  ctx.save()
  ctx.globalAlpha = fade
  ctx.fillStyle = e.mark === '!' ? colors.hazard : colors.bg
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, U * 0.03)
  roundRect(ctx, cx - size / 2, cy - size / 2, size, size, size * 0.3)
  ctx.fill(); ctx.stroke()
  setFont(ctx, Math.round(size * 0.72), 900, 'normal')
  ctx.fillStyle = e.mark === '!' ? '#17202B' : colors.ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(e.mark, cx, cy + 1)
  ctx.restore()
  ctx.textAlign = 'start'
  ctx.textBaseline = 'alphabetic'
}

/** Two small squares above a damaged enemy: one filled per remaining hit. */
function hpPips(g: Game, e: Enemy) {
  if (e.hp >= 2) return
  const { ctx, colors, level: L } = g
  const s = Math.max(3, L.U * 0.07)
  ctx.fillStyle = RED
  ctx.fillRect(e.x + e.w / 2 - s - 1, e.y - s * 2, s, s)
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = 1
  ctx.strokeRect(e.x + e.w / 2 + 1, e.y - s * 2, s, s)
}

function drawHud(g: Game, cam: number) {
  const { ctx, colors, level: L, robot: r } = g
  const { W, U, groundY } = L
  const pad = Math.max(8, Math.round(U * 0.12))
  const cs = Math.max(8, Math.round(U * 0.15))
  const fs = Math.max(11, Math.round(U * 0.19))

  // energy cells and the robot counter
  setFont(ctx, fs, 700, 'normal')
  const label = g.won ? 'Factory cleared' : `Robots ${g.kills}/${TOTAL_ENEMIES}`
  const tw = ctx.measureText(label).width
  const pw = MAX_HP * (cs + 3) + pad * 3 + tw
  const ph = Math.max(cs, fs) + pad * 1.2
  ctx.globalAlpha = 0.92
  ctx.fillStyle = colors.bg
  roundRect(ctx, pad, pad, pw, ph, 6)
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = colors.line
  ctx.lineWidth = 1
  ctx.stroke()
  for (let i = 0; i < MAX_HP; i++) {
    const cx = pad * 2 + i * (cs + 3)
    const cy = pad + (ph - cs) / 2
    if (i < r.hp) { ctx.fillStyle = colors.hazard; ctx.fillRect(cx, cy, cs, cs) }
    ctx.strokeStyle = i < r.hp ? colors.ink : colors.muted
    ctx.strokeRect(cx + 0.5, cy + 0.5, cs - 1, cs - 1)
  }
  ctx.fillStyle = colors.ink
  ctx.textBaseline = 'middle'
  ctx.fillText(label, pad * 2 + MAX_HP * (cs + 3) + pad * 0.5, pad + ph / 2 + 1)
  ctx.textBaseline = 'alphabetic'

  // arrows toward robots that are off screen
  let right = 0
  let left = 0
  for (const e of g.enemies) {
    if (e.dead) continue
    if (e.x > cam + W) right++
    else if (e.x + e.w < cam) left++
  }
  const pulse = g.reduceMotion.matches ? 1 : 0.6 + 0.4 * Math.sin(g.t * 5)
  const ay = groundY - U * 2.25
  const as = Math.max(8, U * 0.17)
  const arrow = (x: number, d: number) => {
    ctx.globalAlpha = pulse
    ctx.fillStyle = colors.ink
    for (let i = 0; i < 2; i++) {
      const ox = x + d * i * as * 0.9
      ctx.beginPath(); ctx.moveTo(ox, ay - as); ctx.lineTo(ox + d * as, ay); ctx.lineTo(ox, ay + as); ctx.lineTo(ox + d * as * 0.35, ay); ctx.closePath(); ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  if (right && !g.won) arrow(W - pad - as * 2, 1)
  if (left && !g.won) arrow(pad + as * 2, -1)

  if (g.banner) {
    setFont(ctx, fs, 700, 'normal')
    const bw = ctx.measureText(g.banner.text).width + pad * 3
    const bh = fs + pad * 1.4
    const bx = (W - bw) / 2
    ctx.globalAlpha = Math.min(1, g.banner.life * 3)
    ctx.fillStyle = colors.ink
    roundRect(ctx, bx, pad, bw, bh, 6)
    ctx.fill()
    ctx.fillStyle = colors.bg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(g.banner.text, W / 2, pad + bh / 2 + 1)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'
    ctx.globalAlpha = 1
  }
}
