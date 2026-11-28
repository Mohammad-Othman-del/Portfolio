import { roundRect, setFont } from './canvasUtils'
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
    ctx.globalAlpha = Math.max(0, p.life / p.max)
    ctx.fillStyle = p.color
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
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

function drawRobot(g: Game) {
  const { ctx, robot: r, colors, level: L } = g
  for (const p of r.trail) {
    ctx.globalAlpha = p.a * 0.35
    ctx.fillStyle = colors.hazard
    roundRect(ctx, p.x, p.y, r.w, r.h, r.w * 0.22)
    ctx.fill()
  }
  // blink while invulnerable after a hit
  ctx.globalAlpha = r.inv > 0 && Math.floor(g.t * 16) % 2 === 0 ? 0.3 : 1
  const { x, y, w, h } = r
  const sq = r.squash * 0.22
  const dw = w * (1 + sq)
  const dh = h * (1 - sq)
  const dx = x - (dw - w) / 2
  const dy = y + (h - dh)
  const leg = Math.max(2, h * 0.16)
  const lw = Math.max(2, w * 0.24)
  ctx.fillStyle = colors.ink
  const stride = r.grounded && Math.abs(r.vx) > 1 ? Math.sin(r.walk * 2) * leg * 0.6 : 0
  ctx.fillRect(dx + dw * 0.2, dy + dh - leg + Math.max(0, stride), lw, leg - Math.max(0, stride))
  ctx.fillRect(dx + dw * 0.8 - lw, dy + dh - leg + Math.max(0, -stride), lw, leg - Math.max(0, -stride))
  ctx.fillStyle = colors.hazard
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.1)
  roundRect(ctx, dx, dy, dw, dh - leg * 0.8, dw * 0.22)
  ctx.fill()
  ctx.stroke()
  const vx = dx + dw * 0.18, vy = dy + dh * 0.2, vw = dw * 0.64, vh = dh * 0.24
  ctx.fillStyle = colors.ink
  roundRect(ctx, vx, vy, vw, vh, vh * 0.3)
  ctx.fill()
  ctx.fillStyle = colors.hazard
  ctx.fillRect(r.face > 0 ? vx + vw * 0.58 : vx + vw * 0.12, vy + vh * 0.25, vw * 0.3, vh * 0.5)
  ctx.globalAlpha = 1

  if (r.swing > 0) {
    const p = 1 - r.swing / L.P.swingT
    const rad = L.P.reach * 0.9
    const a0 = -Math.PI * 0.72
    const end = a0 + Math.PI * 1.05 * Math.min(1, p * 1.7)
    const start = Math.max(a0, end - Math.PI * 0.65)
    ctx.save()
    ctx.translate(x + w / 2, y + h * 0.45)
    ctx.scale(r.face, 1)
    ctx.globalAlpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4)
    ctx.lineCap = 'round'
    ctx.strokeStyle = colors.ink
    ctx.lineWidth = Math.max(4, L.U * 0.15)
    ctx.beginPath(); ctx.arc(0, 0, rad, start, end); ctx.stroke()
    ctx.strokeStyle = colors.hazard
    ctx.lineWidth = Math.max(2.5, L.U * 0.09)
    ctx.beginPath(); ctx.arc(0, 0, rad, start, end); ctx.stroke()
    ctx.restore()
  }
}

function drawGunner(g: Game, e: Enemy) {
  const { ctx, colors, level: L } = g
  const { x, y, w, h } = e
  ctx.fillStyle = colors.ink
  ctx.fillRect(x + w * 0.18, y + h * 0.8, w * 0.64, h * 0.2)
  roundRect(ctx, x, y, w, h * 0.82, w * 0.2)
  ctx.fillStyle = e.flash > 0 ? colors.surface : colors.ink
  ctx.fill()
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.07)
  ctx.stroke()
  const bw = w * 0.42, bh = Math.max(3, h * 0.15), by = y + h * 0.3
  ctx.fillStyle = colors.ink
  ctx.fillRect(e.face > 0 ? x + w - 1 : x - bw + 1, by, bw, bh)
  ctx.fillStyle = RED
  ctx.fillRect(e.face > 0 ? x + w * 0.5 : x + w * 0.14, y + h * 0.13, w * 0.36, Math.max(2, h * 0.13))
  if (e.charge > 0) {
    // shrinking ring at the barrel: the warning before a shot
    const p = 1 - e.charge / CHARGE_TIME
    const mx = x + w / 2 + e.face * w * 0.75
    const my = y + h * 0.37
    ctx.globalAlpha = 0.35 + 0.65 * p
    ctx.strokeStyle = RED
    ctx.lineWidth = Math.max(1.5, L.U * 0.035)
    ctx.beginPath(); ctx.arc(mx, my, L.U * (0.05 + 0.16 * (1 - p)), 0, Math.PI * 2); ctx.stroke()
    ctx.globalAlpha = 1
  }
  hpPips(g, e)
}

function drawWalker(g: Game, e: Enemy) {
  const { ctx, colors } = g
  const { x, y, w, h } = e
  const wr = h * 0.2
  for (const wx of [x + w * 0.24, x + w * 0.76]) {
    ctx.beginPath(); ctx.arc(wx, y + h - wr, wr, 0, Math.PI * 2)
    ctx.fillStyle = colors.ink
    ctx.fill()
    const a = e.x / wr
    ctx.strokeStyle = colors.surface
    ctx.lineWidth = Math.max(1, wr * 0.3)
    ctx.beginPath(); ctx.moveTo(wx, y + h - wr); ctx.lineTo(wx + Math.cos(a) * wr * 0.8, y + h - wr + Math.sin(a) * wr * 0.8); ctx.stroke()
  }
  ctx.fillStyle = colors.ink
  for (let i = 0; i < 3; i++) {
    const sx = x + w * (0.22 + i * 0.28)
    ctx.beginPath(); ctx.moveTo(sx - w * 0.08, y + h * 0.16); ctx.lineTo(sx, y); ctx.lineTo(sx + w * 0.08, y + h * 0.16); ctx.closePath(); ctx.fill()
  }
  roundRect(ctx, x, y + h * 0.14, w, h * 0.58, h * 0.16)
  ctx.fillStyle = e.flash > 0 ? colors.surface : colors.ink
  ctx.fill()
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = Math.max(1.5, w * 0.06)
  ctx.stroke()
  ctx.fillStyle = RED
  ctx.fillRect(e.face > 0 ? x + w * 0.56 : x + w * 0.12, y + h * 0.3, w * 0.32, Math.max(2, h * 0.14))
  hpPips(g, e)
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
