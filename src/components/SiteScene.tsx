import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/**
 * The building site at the very bottom of the page. Plain SVG with CSS loops
 * (see "Building site" in styles.css): every moving part is a group drawn around
 * its own pivot at (0, 0) and placed with a translate, so a CSS rotate turns it
 * about that pivot. The loops have different lengths so the site never looks
 * synchronised; they pause while the scene is off screen and stay still for
 * reduced motion.
 */
export function SiteScene() {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => svg.toggleAttribute('data-paused', !e.isIntersecting))
    io.observe(svg)
    return () => io.disconnect()
  }, [])

  return (
    <div className="scene-wrap">
      <svg
        ref={ref}
        className="scene"
        viewBox="0 0 1600 340"
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label="A busy building site: an excavator loads a dump truck, a tower crane lowers a steel beam onto a two-storey frame, a cement mixer pours concrete, and workers weld, hammer, break concrete, survey, rake and push a wheelbarrow."
      >
        <defs>
          <radialGradient id="glow-fill">
            <stop offset="0" stopColor="#FFF6D2" stopOpacity="1" />
            <stop offset="0.35" stopColor="#FFC94D" stopOpacity="0.8" />
            <stop offset="1" stopColor="#FF9A1F" stopOpacity="0" />
          </radialGradient>
          <clipPath id="drum-clip">
            <path d={DRUM} />
          </clipPath>
        </defs>

        <Skyline />
        <Birds />

        {/* ground */}
        <rect className="ground" x="-20" y="310" width="1640" height="40" />

        <SiteOffice />
        <HardHatSign x={124} />
        <Surveyor x={146} />

        {/* excavator, its dirt pile and the dump truck it loads (shifted 10 right) */}
        <g transform="translate(10 0)">
          <DirtPile />
          <DumpTruck />
          <Excavator />
        </g>

        <Jackhammer x={556} />
        <Cone x={598} />

        <Frame />
        <Ladder />
        <Hammerer />

        <Signaller x={872} />
        <GlassRack />

        <Crane />

        <WeldingStation />
        <Wheelbarrow />
        <Raker x={1352} />
        <MixerTruck />
      </svg>
    </div>
  )
}

/* ───────────────────────── people ───────────────────────── */

const S = 'sleeve'

/** A standing worker, facing right, feet at (0, 0). Arms hang from the shoulders. */
function Person({ armBack, armFront, legs, children }: { armBack?: ReactNode; armFront?: ReactNode; legs?: ReactNode; children?: ReactNode }) {
  return (
    <>
      {legs ?? (
        <>
          <rect className="trousers" x="-6" y="-25" width="5" height="22" />
          <rect className="trousers" x="1" y="-25" width="5" height="22" />
          <rect className="boot" x="-7" y="-3.5" width="6.5" height="3.5" rx="1" />
          <rect className="boot" x="1" y="-3.5" width="7.5" height="3.5" rx="1" />
        </>
      )}
      <g transform="translate(-4 -40)">{armBack ?? <rect className={S} x="-2.2" y="0" width="4.5" height="17" rx="2" />}</g>
      <rect className="vest" x="-8" y="-43" width="16" height="19" rx="2" />
      <rect className="stripe" x="-8" y="-34" width="16" height="2.6" />
      <g transform="translate(4 -40)">{armFront ?? <rect className={S} x="-2.2" y="0" width="4.5" height="17" rx="2" />}</g>
      <circle className="skin" cx="1" cy="-48" r="5.5" />
      <path className="hat" d="M-5.5-49a6.5 6.5 0 0 1 13 0z" />
      <rect className="hat" x="-7" y="-50" width="16" height="2" rx="1" />
      {children}
    </>
  )
}

/** An arm at an angle (degrees: 0 hangs straight down, 90 points straight forward). */
const Arm = ({ a }: { a: number }) => (
  <g transform={`rotate(${-a})`}>
    <rect className={S} x="-2.2" y="0" width="4.5" height="17" rx="2" />
  </g>
)

/** A kneeling worker, facing right, knee on the ground at (0, 0); `arm` hangs from the shoulder. */
function Kneeler({ arm, mask }: { arm: ReactNode; mask?: boolean }) {
  return (
    <>
      <path className="trousers" d="M-14 0h10l2-5H-14zM-6-2l4-14h6l-2 14z" />
      <path className="trousers" d="M5 0h7V-15H0v6h5z" />
      <rect className="boot" x="5" y="-3" width="9" height="3" rx="1" />
      <path className="vest" d="M-2-16l3-19h11l2 19z" />
      <rect className="stripe" x="-1.5" y="-26" width="14" height="2.6" transform="rotate(4 5 -25)" />
      <g transform="translate(9 -31)">{arm}</g>
      <circle className="skin" cx="7" cy="-40" r="5.5" />
      {mask && <rect className="dark" x="9" y="-45.5" width="5" height="10" rx="1.5" />}
      <path className="hat" d="M0.5-41a6.5 6.5 0 0 1 13 0z" />
      <rect className="hat" x="-1" y="-42" width="15" height="2" rx="1" />
    </>
  )
}

function Surveyor({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 310)`}>
      {/* tripod and total station */}
      <path className="tripod" d="M26-40L16 0M26-40L36 0M26-40L28 0" />
      <rect className="instrument" x="19" y="-52" width="14" height="12" rx="2" />
      <rect className="dark" x="24" y="-50" width="12" height="5" rx="1" />
      <circle className="blink" cx="22" cy="-49" r="1.6" />
      <Person armFront={<Arm a={70} />} armBack={<Arm a={20} />}>
        <rect className="clipboard" x="-15" y="-26" width="8" height="11" rx="1" />
      </Person>
    </g>
  )
}

function Jackhammer({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 310)`}>
      <rect className="slab" x="-30" y="-6" width="58" height="6" />
      <path className="crack" d="M-4-6l3 3-2 3M10-6l-2 4 3 2" />
      {[0, 1, 2].map(i => <circle key={i} className="puff" cx={8 + i * 4} cy="-3" r="4" style={{ animationDelay: `${i * 0.25}s` }} />)}
      <g className="jack">
        <Person armFront={<Arm a={35} />} armBack={<Arm a={45} />}>
          <rect className="tool" x="4" y="-26" width="16" height="3.5" rx="1.5" />
          <rect className="tool" x="9" y="-24" width="6" height="18" rx="1" />
          <rect className="bit" x="11" y="-7" width="2" height="7" />
        </Person>
      </g>
    </g>
  )
}

function Signaller({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 310)`}>
      <Person
        armBack={<Arm a={10} />}
        armFront={
          <g transform="rotate(-150)">
            <g className="signal-arm">
              <rect className={S} x="-2.2" y="0" width="4.5" height="17" rx="2" />
              <path className="stick" d="M0 16v8" />
              <circle className="paddle" cx="0" cy="28" r="5.5" />
            </g>
          </g>
        }
      />
    </g>
  )
}

/** Kneeling on the frame's floor beam, hammering a bolt. */
function Hammerer() {
  return (
    <g transform="translate(772 236) scale(-1 1)">
      <Kneeler
        arm={
          <g className="hammer-arm">
            <rect className={S} x="-2.2" y="0" width="4.5" height="16" rx="2" />
            <path className="stick" d="M0 15l0 9" />
            <rect className="tool" x="-5" y="22" width="10" height="5" rx="1" />
          </g>
        }
      />
    </g>
  )
}

function Raker({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 310)`}>
      <g className="rake">
        <path className="stick" d="M13-33L44-3" />
        <path className="rake-head" d="M39-7l10 8" />
        <Person armFront={<Arm a={55} />} armBack={<Arm a={70} />} />
      </g>
    </g>
  )
}

/** A worker pushing a loaded wheelbarrow back and forth. */
function Wheelbarrow() {
  const leg = (cls: string) => (
    <g className={`leg ${cls}`}>
      <rect className="trousers" x="-2.5" y="0" width="5" height="22" />
      <rect className="boot" x="-3" y="21.5" width="7.5" height="3.5" rx="1" />
    </g>
  )
  return (
    <g transform="translate(1190 310)">
      <g className="walk">
        {/* the barrow, in front of the worker */}
        <path className="barrow-handle" d="M11-31L31-15M18-31L32-17" />
        <path className="barrow" d="M24-20h26l-6 12H30z" />
        <rect className="brick" x="29" y="-25" width="8" height="5" />
        <rect className="brick" x="38" y="-25" width="8" height="5" />
        <rect className="brick" x="33" y="-29" width="8" height="5" />
        <path className="barrow-leg" d="M32-8l-2 8" />
        <g transform="translate(44 -5)">
          <circle className="wheel" r="5" />
          <g className="spin-fast"><path className="spoke" d="M-4 0h8M0-4v8" /></g>
        </g>
        <Person
          armBack={<Arm a={60} />}
          armFront={<Arm a={60} />}
          legs={
            <>
              <g transform="translate(-3.5 -25)">{leg('leg-a')}</g>
              <g transform="translate(3.5 -25)">{leg('leg-b')}</g>
            </>
          }
        />
      </g>
    </g>
  )
}

/* ───────────────────────── machines ───────────────────────── */

function Excavator() {
  return (
    <g>
      {/* tracks */}
      <rect className="track" x="168" y="292" width="98" height="18" rx="9" />
      {[178, 194, 210, 226, 242, 256].map(x => <circle key={x} className="roller" cx={x} cy="301" r="5" />)}
      {/* house, exhaust */}
      <path className="machine" d="M172 292v-22q0-8 10-8h76v30z" />
      <rect className="dark" x="186" y="248" width="5" height="14" />
      {/* cab with operator */}
      <path className="machine" d="M222 264v-30h26l10 12v18z" />
      <path className="window" d="M227 258v-20h19l7 9v11z" />
      <circle className="dark" cx="238" cy="250" r="4.5" />
      <circle className="beacon" cx="235" cy="231" r="3" />
      {/* boom → stick → bucket, each turning about its own pivot */}
      <g transform="translate(250 270)">
        <g className="ex-boom">
          <path className="machine-arm" d="M-4-7Q48-17 98-4L98 4Q48-6-4 7Z" />
          <path className="ram" d="M10 5L52-6" />
          <g transform="translate(95 0)">
            <g className="ex-stick">
              <path className="machine-arm" d="M-4-4L68-3L68 3L-4 4Z" />
              <g transform="translate(65 0)">
                <g className="ex-bucket">
                  <path className="bucket" d="M-3-6L15-8Q24 4 13 15L0 9Z" />
                  <path className="teeth" d="M15-8l4 2M18 2l4 1M14 13l3 3" />
                  <g className="ex-dirt">
                    <circle className="dirt" cx="7" cy="1" r="5" />
                    <circle className="dirt" cx="12" cy="4" r="4" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
      {/* clods falling into the truck, and a puff of dust */}
      <g className="clods">
        <circle className="dirt" cx="383" cy="238" r="3" />
        <circle className="dirt" cx="389" cy="234" r="2.5" />
        <circle className="dirt" cx="380" cy="231" r="2" />
      </g>
      <circle className="dump-dust" cx="388" cy="246" r="10" />
    </g>
  )
}

function DirtPile() {
  return (
    <g>
      <path className="dirt" d="M268 310Q290 284 304 288Q318 282 338 310Z" />
      <path className="dirt-dark" d="M282 300l4-1M300 296l5 1M316 302l4-1M292 306l3-1" />
    </g>
  )
}

/**
 * A cab-over truck cab, facing right, drawn from its rear-bottom corner at
 * ground level (0, 0); its front wheel sits at x 34. `paint` is the body colour class.
 */
function Cab({ paint, beacon }: { paint: string; beacon?: ReactNode }) {
  return (
    <g>
      {/* exhaust stack behind the cab */}
      <rect className="exhaust" x="-6" y="-72" width="3.5" height="50" rx="1" />
      <rect className="dark" x="-7" y="-75" width="5.5" height="3.5" rx="1" />
      <path className={paint} d="M0-20V-58Q0-62 4-62H42Q47-62 49-58L57-41Q58-39 58-36V-20Z" />
      <rect className="shade" x="0" y="-31" width="58" height="11" />
      {/* side window with the driver, and the windscreen edge */}
      <path className="window" d="M7-57H40L47-44H7Z" />
      <circle className="dark" cx="27" cy="-48" r="4.5" />
      <path className="glare" d="M12-55l6 9M17-55l4 6" />
      <path className="window" d="M45-59h3l9 17h-3z" />
      <rect className="shade" x="2" y="-62" width="45" height="2.5" />
      {/* door, handle, steps */}
      <path className="panel-line" d="M5-57V-21H38V-42" />
      <rect className="dark" x="31" y="-39" width="5" height="1.6" rx="0.8" />
      <rect className="dark" x="12" y="-20" width="12" height="2.5" />
      <rect className="dark" x="14" y="-14.5" width="10" height="2" />
      {/* mirror, grille, headlight, bumper, roof marker lights */}
      <path className="mirror-arm" d="M47-50h6" />
      <rect className="dark" x="52" y="-57" width="3" height="11" rx="1" />
      <rect className="dark" x="52.5" y="-35" width="5.5" height="10" />
      <path className="grille" d="M53-32h5M53-29.5h5M53-27h5" />
      <rect className="headlight" x="54.5" y="-24.5" width="4" height="3.5" rx="0.8" />
      <rect className="bumper" x="47" y="-21" width="13" height="5" rx="1" />
      {[10, 19, 28].map(x => <rect key={x} className="marker" x={x} y="-64" width="4" height="2" rx="0.5" />)}
      {/* wheel arch */}
      <path className="arch" d="M19-15A15 15 0 0 1 49-15" />
      {beacon}
    </g>
  )
}

/** A truck wheel: tyre, tread ring, two-tone rim, lug nuts and hub. */
function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 299)`}>
      <circle className="tyre" r="11" />
      <circle className="tread" r="9.3" />
      <circle className="rim" r="6.4" />
      <circle className="rim-dark" r="4.3" />
      {[0, 72, 144, 216, 288].map(a => <circle key={a} className="lug" cx={3 * Math.cos((a * Math.PI) / 180)} cy={3 * Math.sin((a * Math.PI) / 180)} r="0.8" />)}
      <circle className="rim" r="1.5" />
    </g>
  )
}

function DumpTruck() {
  let ribs = ''
  for (let x = 362; x < 436; x += 18) ribs += `M${x} 251V283`
  return (
    <g>
      <ellipse className="shadow" cx="420" cy="311" rx="88" ry="4" />
      <rect className="dark" x="336" y="286" width="164" height="8" />
      {/* fuel tank, mudflap, rear underrun bar and light */}
      <rect className="tank" x="408" y="290" width="26" height="11" rx="4" />
      <path className="strap" d="M414 290v11M428 290v11" />
      <rect className="dark" x="349" y="291" width="3" height="15" rx="1" />
      <rect className="dark" x="334" y="294" width="20" height="3" />
      {/* the load, the tub and its top rail, ribs and tailgate hinge */}
      <path className="dirt" d="M346 247Q392 219 438 247Z" />
      <path className="truck" d="M340 247H440V252L436 284H354L340 268Z" />
      <path className="shade" d="M343 271L354 284H436L437.5 271Z" />
      <path className="truck-rib" d={ribs + 'M345 264H438'} />
      <rect className="truck-dark" x="336" y="244.5" width="107" height="5" rx="1" />
      <circle className="dark" cx="341" cy="252" r="2.3" />
      <rect className="tail-light" x="335" y="275" width="4" height="7" rx="1" />
      {/* lift ram between tub and cab, and the guard over the cab */}
      <rect className="ram-steel" x="440" y="256" width="4" height="30" />
      <path className="truck-dark" d="M436 243H490Q494 243 494 247H436Z" />
            <g transform="translate(444 310)">
        <Cab paint="truck" />
      </g>
      <circle className="beacon beacon-late" cx="480" cy="240" r="2.6" />
      {/* arches over the rear pair */}
      <path className="arch" d="M352 295A14 14 0 0 1 378 295M379 295A14 14 0 0 1 405 295" />
      {[365, 392, 478].map(x => <Wheel key={x} x={x} />)}
    </g>
  )
}

function MixerTruck() {
  let rungs = ''
  for (let y = 284; y > 246; y -= 7) rungs += `M1434 ${y}h8`
  return (
    <g>
      {/* formwork box being filled */}
      <rect className="formwork" x="1372" y="296" width="44" height="14" />
      <rect className="concrete" x="1374" y="298" width="40" height="5" />
      <ellipse className="shadow" cx="1505" cy="311" rx="92" ry="4" />
      <rect className="dark" x="1420" y="286" width="170" height="8" />
      <rect className="tank" x="1492" y="290" width="26" height="11" rx="4" />
      <path className="strap" d="M1498 290v11M1512 290v11" />
      <rect className="dark" x="1436" y="291" width="3" height="15" rx="1" />
      <rect className="tail-light" x="1418" y="279" width="4" height="7" rx="1" />
      {/* water tank and the stands that carry the drum */}
      <rect className="water-tank" x="1522" y="252" width="11" height="34" rx="4" />
      <path className="pedestal" d="M1424 286L1430 262H1446L1450 286ZM1500 286L1505 270H1520L1523 286Z" />
      {/* the drum: pear-shaped, rings, spiral stripes turning, opening at the back */}
      <g transform="translate(1474 258) rotate(8)">
        <path className="drum" d={DRUM} />
        <g clipPath="url(#drum-clip)">
          <g className="drum-stripes">
            {Array.from({ length: 10 }, (_, i) => <path key={i} className="drum-stripe" d={`M${-110 + i * 24} 32L${-90 + i * 24} -32`} />)}
          </g>
        </g>
        <path className="drum-ring" d="M-44-21Q-39 0-44 21M22-25Q28 0 22 25" />
        <path className="drum-rim" d={DRUM} />
        <ellipse className="dark" cx="-60" cy="0" rx="2.5" ry="7" />
      </g>
      {/* hopper, ladder and the segmented chute on its support arm */}
      <path className="hopper" d="M1402 234H1428L1421 247H1409Z" />
      <path className="rail" d={`M1434 288L1436 244M1442 288L1444 244${rungs}`} />
      <path className="chute" d="M1413 252L1396 292" />
      <path className="chute-inner" d="M1413 252L1396 292" />
      <path className="strap" d="M1409 262l5 2M1404 274l5 2M1400 284l5 2" />
      <path className="arm-rod" d="M1424 290L1404 276" />
      <path className="pour" d="M1396 292L1393 300" />
      <g transform="translate(1534 310)">
        <Cab paint="mixer-cab" />
      </g>
      <path className="arch" d="M1439 295A14 14 0 0 1 1465 295M1466 295A14 14 0 0 1 1492 295" />
      {[1452, 1478, 1568].map(x => <Wheel key={x} x={x} />)}
    </g>
  )
}

/** The mixer drum's outline, in its own frame (centre at 0, 0). */
const DRUM = 'M-60-7L-44-21Q-12-30 22-25L48-13Q55 0 48 13L22 25Q-12 30-44 21L-60 7Z'

function Crane() {
  // mast at x 1000–1026; jib out to x 590; the trolley runs between x 715 (over the frame) and 930
  let lattice = 'M1000 60V302M1026 60V302'
  for (let y = 60; y < 302; y += 26) lattice += `M1000 ${y}L1026 ${Math.min(y + 26, 302)}M1000 ${Math.min(y + 26, 302)}H1026`
  let web = ''
  for (let x = 1013; x > 620; x -= 16) web += `M${x} 60L${x - 8} 47L${x - 16} 60`
  return (
    <g>
      <rect className="ink" x="986" y="302" width="54" height="8" />
      <path className="ink-line" d={lattice} />
      <path className="ink-line" d="M1013 60V18M1013 18L1000 60M1013 18L1026 60M1013 18L640 47M1013 18L1140 60" />
      <path className="ink-line" d="M1013 60H590M1013 47H620L590 60" />
      <path className="ink-web" d={web} />
      <path className="ink-line" d="M1026 60H1145" />
      <rect className="ink" x="1100" y="60" width="42" height="28" />
      <rect className="ink" x="976" y="64" width="22" height="20" rx="2" />
      <rect className="cab-window" x="979" y="67" width="11" height="10" />
      <circle className="ink" cx="985" cy="74" r="3" />
      <circle className="beacon beacon-red" cx="1013" cy="15" r="3.5" />
      {/* trolley, cable and beam: drawn out over the frame, lowered */}
      <g className="trolley-run">
        <rect className="ink" x="707" y="60" width="16" height="7" />
        <g transform="translate(715 67)">
          <line className="cable" x1="0" y1="0" x2="0" y2="61" />
        </g>
        <g className="load">
          <g transform="translate(715 128)">
            <g className="sway">
              <rect className="ink" x="-4" y="0" width="8" height="8" rx="1" />
              <path className="sling" d="M0 8L-80 28M0 8L80 28" />
              <IBeam x={-100} y={28} w={200} />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/* ───────────────────────── structures and materials ───────────────────────── */

function Frame() {
  return (
    <g>
      <rect className="steel" x="615" y="170" width="10" height="140" />
      <rect className="steel" x="805" y="170" width="10" height="140" />
      <rect className="steel" x="710" y="236" width="10" height="74" />
      <IBeam x={625} y={236} w={180} />
      <path className="brace" d="M625 250L710 306M710 250L625 306M720 250L805 306M805 250L720 306" />
      {/* plates on the column tops, waiting for the beam */}
      <rect className="steel-dark" x="613" y="168" width="14" height="4" />
      <rect className="steel-dark" x="803" y="168" width="14" height="4" />
    </g>
  )
}

function Ladder() {
  let rungs = ''
  for (let i = 1; i < 8; i++) rungs += `M${838 - i * 2.6} ${310 - i * 9.6}h12`
  return <path className="ladder" d={`M838 310L818 236M850 310L830 236${rungs}`} />
}

function WeldingStation() {
  return (
    <g>
      <path className="trestle" d="M1050 310l8-16 8 16M1112 310l8-16 8 16" />
      <IBeam x={1040} y={286} w={96} />
      <g transform="translate(1160 310) scale(-1 1)">
        <Kneeler
          mask
          arm={
            <g className="welder-arm">
              <path className={S} d="M0 0l10 9-3 3-10-8z" />
              <path className="torch" d="M8 10l7 9" />
            </g>
          }
        />
      </g>
      <g className="weld">
        <circle className="weld-glow" cx="1136" cy="298" r="9" fill="url(#glow-fill)" />
        {[-150, -120, -95, -60, -30, 15, 40].map((a, i) => (
          <g key={a} transform="translate(1136 298)">
            <line className="spark" x1="0" y1="0" x2={9 * Math.cos((a * Math.PI) / 180)} y2={9 * Math.sin((a * Math.PI) / 180)} style={{ animationDelay: `${(i * 0.13) % 0.45}s` }} />
          </g>
        ))}
      </g>
    </g>
  )
}

function GlassRack() {
  return (
    <g>
      <path className="rack" d="M914 310l22-58 22 58M921 292h30" />
      <path className="glass" d="M904 308l20-52h9l-19 52zM895 308l20-52h9l-19 52zM968 308l-20-52h-9l19 52z" />
      <path className="glint" d="M914 292l8-20M906 296l6-16M958 292l-8-20" />
    </g>
  )
}

function SiteOffice() {
  let ribs = ''
  for (let x = 16; x < 112; x += 6) ribs += `M${x} 258v40`
  return (
    <g>
      <rect className="block-dark" x="14" y="302" width="12" height="8" />
      <rect className="block-dark" x="96" y="302" width="12" height="8" />
      <rect className="office" x="10" y="254" width="104" height="48" rx="2" />
      <path className="office-rib" d={ribs} />
      <rect className="office-sign" x="30" y="242" width="64" height="12" />
      <text className="office-text" x="62" y="251" textAnchor="middle">SITE OFFICE</text>
      <rect className="lit" x="20" y="266" width="24" height="16" />
      <rect className="lit lit-flicker" x="52" y="266" width="24" height="16" />
      <rect className="door" x="86" y="264" width="18" height="38" />
      <path className="steps" d="M84 302h22v4h4v4" />
    </g>
  )
}

function HardHatSign({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 310)`}>
      <path className="stick" d="M0 0v-30" />
      <rect className="sign-board" x="-11" y="-48" width="22" height="20" rx="2" />
      <path className="sign-hat" d="M-6-36a6 6 0 0 1 12 0zM-8-36h16v2h-16z" />
    </g>
  )
}

function Skyline() {
  const b = [
    [0, 230, 60], [64, 200, 44], [112, 250, 70], [190, 215, 40], [236, 240, 90], [330, 190, 46], [380, 235, 70],
    [456, 205, 52], [512, 245, 80], [596, 220, 40], [640, 196, 64], [708, 240, 60], [772, 212, 46], [822, 236, 80],
    [906, 200, 40], [950, 228, 70], [1024, 186, 50], [1078, 240, 76], [1158, 210, 44], [1206, 236, 70], [1280, 196, 56],
    [1340, 232, 80], [1424, 214, 46], [1474, 242, 60], [1538, 204, 62],
  ]
  return (
    <g className="skyline">
      {b.map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={310 - y} />)}
      {/* a far-off crane on another site */}
      <path className="skyline-crane" d="M1300 196V120M1294 196V120M1240 120H1340M1297 110L1240 120M1297 110L1340 120M1252 120v20" />
    </g>
  )
}

function Birds() {
  return (
    <g>
      <g className="bird"><path className="bird-wing" d="M-7 0q4-4 7 0q3-4 7 0" /></g>
      <g className="bird bird-2"><path className="bird-wing" d="M-6 0q3-3 6 0q3-3 6 0" /></g>
    </g>
  )
}

/** A steel I-beam seen from the side: two flanges and the web between. */
function IBeam({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <rect className="steel" x={x} y={y} width={w} height="3.5" />
      <rect className="steel-dark" x={x} y={y + 3.5} width={w} height="7" />
      <rect className="steel" x={x} y={y + 10.5} width={w} height="3.5" />
    </g>
  )
}

function Cone({ x }: { x: number }) {
  return (
    <g>
      <path className="cone" d={`M${x - 9} 310l7-24h4l7 24z`} />
      <path className="cone-band" d={`M${x - 5.4} 297.5h10.8l-1.2-4.5h-8.4z`} />
      <rect className="dark" x={x - 12} y="308" width="24" height="3" />
    </g>
  )
}
