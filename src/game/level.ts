import { setFont } from './canvasUtils'
import type { EnemyDef, Level, Physics, Rect, Word } from './types'

/**
 * Builds the level for a canvas of the given width.
 *
 * Stretch one is my name: OTHMAN sits on the ground, MOHAMMAD floats above it,
 * and two ledges on the right lead up to it. The letters are solid: their collision
 * comes from a pixel mask of the rendered text, so any font or screen size works.
 *
 * Stretch two is a 40-unit factory floor with crates, a pillar, a staircase of
 * ledges, checkpoints and the 10 enemies.
 */
export function buildLevel(width: number): Level {
  const W = Math.max(280, Math.round(width))
  const m = document.createElement('canvas').getContext('2d')!
  setFont(m, 100)
  const wTop = m.measureText('MOHAMMAD').width / 100
  const capR = (m.measureText('H').actualBoundingBoxAscent || 72) / 100
  const side = Math.max(16, W * 0.04)
  const ledgeCol = Math.max(0.16 * W, 70)
  const em = Math.min((W - side * 2 - ledgeCol) / wTop, 170)
  const U = em * capR
  const cell = Math.max(2, Math.round(U / 24))
  const strip = Math.max(22, U * 0.32)
  const H = Math.round(U * 3.75 + strip)
  const groundY = Math.round((H - strip) / cell) * cell

  const P = physicsFor(U)
  const robotW = Math.max(9, Math.round(U * 0.34))
  const robotH = Math.max(12, Math.round(U * 0.46))

  // ── Stretch one: the name ──
  const x0 = side
  const gapV = Math.max(robotH * 1.25, U * 0.6)
  const topBase = groundY - U - gapV
  const words: Word[] = [
    { text: 'MOHAMMAD', x: x0, base: topBase, size: em },
    { text: 'OTHMAN', x: x0, base: groundY, size: em },
  ]
  const lx = x0 + wTop * em + Math.max(U * 0.28, 10)
  const lw = Math.min(W - side * 0.5 - lx, U * 1.6)
  const thick = Math.max(5, U * 0.11)
  const topSurface = topBase - U
  const ledges: Rect[] = [
    { x: lx, y: groundY - (groundY - topSurface) * 0.36, w: lw, h: thick },
    { x: lx, y: groundY - (groundY - topSurface) * 0.7, w: lw, h: thick },
  ]
  const startX = lx + lw / 2 - robotW / 2

  // ── Stretch two: the factory floor ──
  const S = W + U * 0.5
  const WW = Math.round(S + U * 40)
  const fy = (h: number) => groundY - h * U
  const L = (a: number, h: number, w: number): Rect => ({ x: S + a * U, y: fy(h), w: w * U, h: thick })
  ledges.push(L(5.5, 1.35, 2.6), L(21.4, 0.9, 2.2), L(24.1, 1.75, 2.3), L(26.9, 2.55, 2.4), L(34.4, 1.5, 2.4))
  const snap = (v: number) => Math.round(v / cell) * cell
  const B = (a: number, h: number, w: number): Rect => {
    const x = snap(S + a * U)
    const y = snap(fy(h))
    return { x, y, w: snap(S + (a + w) * U) - x, h: groundY - y }
  }
  const blocks = [B(3, 0.9, 1), B(12, 1.5, 0.9), B(31.4, 0.8, 1.4)]
  const checkpointXs = [10, 20.2, 30].map(a => S + a * U)

  // a gunner may shuffle along the surface it stands on
  const onLedge = (a: number, l: Rect, burst = false): EnemyDef => ({ type: 'gunner', cx: S + a * U, sy: l.y, min: l.x, max: l.x + l.w, burst })
  const onFloor = (a: number, from: number, to: number, burst = false): EnemyDef => ({ type: 'gunner', cx: S + a * U, sy: groundY, min: S + from * U, max: S + to * U, burst })
  const Wk = (a: number, b: number): EnemyDef => ({ type: 'walker', min: S + a * U, max: S + b * U, sy: groundY })
  const enemyDefs: EnemyDef[] = [
    Wk(4.3, 9.6), onLedge(6.9, ledges[2]), onLedge(12.45, blocks[1]), Wk(13.3, 18.6), onFloor(19.2, 18.7, 20.1, true),
    Wk(20.6, 30.8), onLedge(25.5, ledges[4]), onLedge(28.6, ledges[5], true), onLedge(32.1, blocks[2], true), Wk(33.2, 39.6),
  ]

  const cols = Math.ceil(WW / cell)
  const rows = Math.ceil(H / cell)
  const mask = buildMask({ W, H, cell, cols, rows, groundY, words, blocks, closeRadius: Math.ceil((robotW * 1.15) / cell) })

  return { W, H, WW, U, cell, cols, rows, mask, groundY, words, ledges, blocks, checkpointXs, startX, P, robotW, robotH, enemyDefs }
}

function physicsFor(U: number): Physics {
  const reach = U * 1.78
  const tApex = 0.36
  const jumpV = (2 * reach) / tApex
  const run = U * 4.4
  return {
    jumpV,
    g: jumpV / tApex,
    run,
    accel: run / 0.07,
    airAccel: run / 0.14,
    friction: run / 0.06,
    fallMax: jumpV * 1.35,
    dashV: U * 10,
    dashT: 0.14,
    step: U * 0.2,
    swingT: 0.24,
    swingCd: 0.3,
    reach: U * 0.9,
    boltV: U * 5,
    range: U * 7.5,
  }
}

interface MaskInput {
  W: number
  H: number
  cell: number
  cols: number
  rows: number
  groundY: number
  words: Word[]
  blocks: Rect[]
  closeRadius: number
}

function buildMask({ W, H, cell, cols, rows, groundY, words, blocks, closeRadius }: MaskInput): Uint8Array {
  // Render the letters off screen and read back which pixels they cover.
  const off = document.createElement('canvas')
  off.width = W
  off.height = H
  const o = off.getContext('2d', { willReadFrequently: true })!
  o.fillStyle = '#000'
  words.forEach(wd => {
    setFont(o, wd.size)
    o.fillText(wd.text, wd.x, wd.base)
  })
  const data = o.getImageData(0, 0, W, H).data

  const mask = new Uint8Array(cols * rows)
  const nameCols = Math.ceil(W / cell)
  const groundRow = Math.round(groundY / cell)
  const samples = [[0.5, 0.5], [0.2, 0.2], [0.8, 0.8]]
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      let solid = cy >= groundRow
      if (!solid && cx < nameCols) {
        for (const [fx, fy] of samples) {
          const px = Math.min(W - 1, Math.floor(cx * cell + fx * cell))
          const py = Math.min(H - 1, Math.floor(cy * cell + fy * cell))
          if (data[(py * W + px) * 4 + 3] > 110) { solid = true; break }
        }
      }
      mask[cy * cols + cx] = solid ? 1 : 0
    }
  }

  // Close narrow gaps between letters (and inside H, M, N) so the robot walks
  // across the tops instead of getting wedged in the notches.
  const r = closeRadius
  const dilated = new Uint8Array(nameCols)
  for (let cy = 0; cy < groundRow; cy++) {
    const row = cy * cols
    for (let cx = 0; cx < nameCols; cx++) {
      let d = 0
      for (let k = Math.max(0, cx - r); k <= Math.min(nameCols - 1, cx + r); k++) if (mask[row + k]) { d = 1; break }
      dilated[cx] = d
    }
    for (let cx = 0; cx < nameCols; cx++) {
      if (mask[row + cx]) continue
      let all = 1
      for (let k = cx - r; k <= cx + r; k++) if (k < 0 || k >= nameCols || !dilated[k]) { all = 0; break }
      if (all) mask[row + cx] = 1
    }
  }

  for (const b of blocks) {
    for (let cy = Math.round(b.y / cell); cy < Math.round((b.y + b.h) / cell); cy++) {
      for (let cx = Math.round(b.x / cell); cx < Math.round((b.x + b.w) / cell); cx++) mask[cy * cols + cx] = 1
    }
  }
  return mask
}
