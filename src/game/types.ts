export type RobotStateName = 'Idle' | 'Run' | 'Jump' | 'Fall' | 'Dash' | 'Swing'
export type KeyName = 'left' | 'right' | 'jump' | 'dash' | 'swing'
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

/** Gunners can shuffle along their platform (min to max); burst gunners fire three shots. */
export type EnemyDef =
  | { type: 'gunner'; cx: number; sy: number; min: number; max: number; burst: boolean }
  | { type: 'walker'; min: number; max: number; sy: number }

/** What a walker is doing: see ai.ts for how it moves between these. */
export type WalkerState = 'patrol' | 'alert' | 'chase' | 'search' | 'windup' | 'lunge' | 'recover'
/** What a gunner is doing: see ai.ts. */
export type GunnerState = 'idle' | 'alert' | 'ready' | 'aim'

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
  /** animation-only values (they never affect physics) */
  anim: RobotAnim
  hp: number
  inv: number
  swing: number
  swingCd: number
  swingBuf: number
  swingHits: Set<Enemy>
}

export interface RobotAnim {
  lean: number
  antenna: number
  antennaV: number
  blink: number
  nextBlink: number
  stepDust: number
}

export interface Enemy extends Rect {
  i: number
  type: 'gunner' | 'walker'
  hp: number
  dead: boolean
  face: number
  flash: number
  /** knocked back and unable to act */
  stun: number
  /** knockback or dodge velocity, decays over time */
  kx: number
  vy: number
  /** the floor or platform it stands on */
  groundY: number
  /** how far it may move along its floor or platform */
  min: number
  max: number
  state: WalkerState | GunnerState
  stateT: number
  /** seconds since it last saw the player, and where */
  sawT: number
  lastSeenX: number
  /** "!" when it spots you, "?" when it gives up looking */
  mark: '!' | '?' | null
  markT: number
  /** gunner: turret angle in radians, wait before the next shot, burst shots left */
  aim: number
  wait: number
  burst: boolean
  burstLeft: number
  burstT: number
  recoil: number
  /** walker: pause at patrol ends, and cooldown for dodging a swing */
  pause: number
  dodgeCd: number
  /** running counter for wheel and tread animation */
  roll: number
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
  /** debris chunks spin; dust floats instead of falling */
  spin?: number
  angle?: number
  dust?: boolean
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
