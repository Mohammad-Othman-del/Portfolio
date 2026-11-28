import { FONT_FAMILY } from './constants'

type Ctx = CanvasRenderingContext2D

export function setFont(c: Ctx, size: number, weight = 800, stretch: CanvasFontStretch = 'expanded') {
  try {
    c.fontStretch = stretch
  } catch {
    /* older browsers: the normal width is fine */
  }
  c.font = `${weight} ${size}px ${FONT_FAMILY}`
}

export function roundRect(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  if (c.roundRect) c.roundRect(x, y, w, h, r)
  else c.rect(x, y, w, h)
}

/** Yellow and black hazard stripes as a repeating pattern. */
export function makeStripePattern(target: Ctx, unit: number, dpr: number, hazard: string): CanvasPattern | string {
  const T = Math.max(10, Math.round(unit * 0.2))
  const c = document.createElement('canvas')
  c.width = c.height = Math.round(T * dpr)
  const s = c.getContext('2d')
  if (!s) return hazard
  s.scale(dpr, dpr)
  s.fillStyle = hazard
  s.fillRect(0, 0, T, T)
  s.fillStyle = '#17202B'
  s.beginPath(); s.moveTo(0, T / 2); s.lineTo(T / 2, 0); s.lineTo(T, 0); s.lineTo(0, T); s.closePath(); s.fill()
  s.beginPath(); s.moveTo(T, T / 2); s.lineTo(T, T); s.lineTo(T / 2, T); s.closePath(); s.fill()
  const pattern = target.createPattern(c, 'repeat')
  if (!pattern) return hazard
  pattern.setTransform(new DOMMatrix().scale(1 / dpr))
  return pattern
}
