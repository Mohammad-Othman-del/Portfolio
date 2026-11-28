import type { Level, Rect } from './types'

/** Does a box overlap any solid cell? Outside the world counts as solid. */
export function hits(L: Level, x: number, y: number, w: number, h: number): boolean {
  const x0 = Math.floor(x / L.cell)
  const x1 = Math.floor((x + w - 0.01) / L.cell)
  const y0 = Math.floor(y / L.cell)
  const y1 = Math.floor((y + h - 0.01) / L.cell)
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      if (cx < 0 || cx >= L.cols || cy < 0 || cy >= L.rows) return true
      if (L.mask[cy * L.cols + cx]) return true
    }
  }
  return false
}

/** Is a single point inside a solid cell? Above the screen is open air. */
export function solidAt(L: Level, x: number, y: number): boolean {
  const cx = Math.floor(x / L.cell)
  const cy = Math.floor(y / L.cell)
  if (cx < 0 || cx >= L.cols || cy >= L.rows) return true
  if (cy < 0) return false
  return L.mask[cy * L.cols + cx] === 1
}

/** The one-way ledge a falling box would land on between two bottom positions, if any. */
export function ledgeUnder(L: Level, x: number, w: number, fromBottom: number, toBottom: number): Rect | null {
  for (const l of L.ledges) {
    if (x + w > l.x && x < l.x + l.w && fromBottom <= l.y + 0.5 && toBottom >= l.y) return l
  }
  return null
}

export const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

export function circleRect(cx: number, cy: number, r: number, b: Rect): boolean {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w))
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h))
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r
}
