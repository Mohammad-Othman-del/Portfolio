export type RobotStateName = 'Idle' | 'Run' | 'Jump' | 'Fall' | 'Dash' | 'Swing'
export type KeyName = 'left' | 'right' | 'jump' | 'down' | 'dash' | 'swing'
export type HeldKey = Exclude<KeyName, 'swing'>

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Word {
  text: string
  x: number
  /** y of the text baseline */
  base: number
  size: number
}

/** Movement and combat tuning. Everything is in pixels and scales with the letter height. */
export interface Physics {
  jumpV: number
  g: number
  run: number
  accel: number
  airAccel: number
  friction: number
  fallMax: number
  dashV: number
  dashT: number
  step: number
  swingT: number
  swingCd: number
  reach: number
  boltV: number
  range: number
}

export type EnemyDef =
  | { type: 'gunner'; cx: number; sy: number }
  | { type: 'walker'; min: number; max: number; sy: number }

/** Static geometry of the level, rebuilt whenever the canvas width changes. */
export interface Level {
  /** visible width and height */
  W: number
  H: number
  /** width of the whole world */
  WW: number
  /** one unit = the height of a capital letter */
  U: number
  /** collision grid cell size in px */
  cell: number
  cols: number
  rows: number
  /** 1 = solid, row-major, cols × rows */
  mask: Uint8Array
  groundY: number
  words: Word[]
  /** one-way platforms you can jump up through */
  ledges: Rect[]
  /** solid crates and pillars */
  blocks: Rect[]
  checkpointXs: number[]
  startX: number
  P: Physics
  robotW: number
  robotH: number
  enemyDefs: EnemyDef[]
}

export interface Robot extends Rect {
  vx: number
  vy: number
  face: number
  grounded: boolean
  state: RobotStateName
  coyote: number
  buffer: number
  dash: number
  dashCd: number
  airDash: boolean
  cut: boolean
  drop: number
  squash: number
  walk: number
  trail: { x: number; y: number; a: number }[]
  hp: number
  inv: number
  swing: number
  swingCd: number
  swingBuf: number
  swingHits: Set<Enemy>
}

export interface Enemy extends Rect {
  i: number
  type: 'gunner' | 'walker'
  hp: number
  dead: boolean
  face: number
  flash: number
  stun: number
  vx: number
  cd: number
  charge: number
  /** patrol range (walkers) */
  min: number
  max: number
}

export interface Bolt {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  friendly: boolean
  owner: Enemy | null
  life: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
}

export interface Floater {
  x: number
  y: number
  text: string
  life: number
}

export interface Colors {
  bg: string
  surface: string
  ink: string
  line: string
  hazard: string
  grid: string
  muted: string
  dark: boolean
}
