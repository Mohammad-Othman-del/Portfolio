import { useEffect, useRef } from 'react'

/**
 * The building site at the very bottom of the page: a tower crane lowering a steel
 * beam onto a half-built frame, one worker welding, one directing the crane, and
 * materials on the ground. Plain SVG with CSS loops (see .scene in styles.css); the
 * loops pause while the scene is off screen and stay still for reduced motion.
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
        viewBox="0 0 1200 300"
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label="A building site: a tower crane lowers a steel beam onto a frame while one worker welds and another directs the crane."
      >
        {/* ── ground ── */}
        <rect className="scene-ground" x="-20" y="270" width="1240" height="40" />

        {/* ── steel I-beams stacked on timber bearers ── */}
        <g className="steel">
          <rect className="timber" x="36" y="262" width="10" height="8" />
          <rect className="timber" x="124" y="262" width="10" height="8" />
          <IBeam x={20} y={250} w={130} />
          <IBeam x={26} y={238} w={130} />
          <IBeam x={22} y={226} w={130} />
        </g>

        {/* ── concrete blocks ── */}
        <g className="blocks">
          {[0, 1, 2].map(i => <rect key={`a${i}`} x={176 + i * 25} y="256" width="23" height="13" />)}
          {[0, 1].map(i => <rect key={`b${i}`} x={188 + i * 25} y="242" width="23" height="13" />)}
          <rect x="200" y="228" width="23" height="13" />
        </g>

        {/* ── welding station: a beam on two trestles ── */}
        <g className="trestle">
          <path d="M300 270l8-16 8 16M362 270l8-16 8 16" />
        </g>
        <IBeam x={290} y={246} w={96} />

        {/* the welder, kneeling, facing the beam */}
        <g transform="translate(410 270) scale(-1 1)">
          <path className="trousers" d="M-14 0h10l2-5H-14zM-6-2l4-14h6l-2 14z" />
          <path className="trousers" d="M5 0h7V-15H0v6h5z" />
          <rect className="boot" x="5" y="-3" width="9" height="3" rx="1" />
          <path className="vest" d="M-2-16l3-19h11l2 19z" />
          <rect className="stripe" x="-1.5" y="-26" width="14" height="2.6" transform="rotate(4 5 -25)" />
          <g className="welder-arm">
            <path className="sleeve" d="M9-31l10 9-3 3-10-8z" />
            <path className="torch" d="M17-21l7 9" />
          </g>
          <circle className="skin" cx="7" cy="-40" r="5.5" />
          <rect className="mask" x="9" y="-45.5" width="5" height="10" rx="1.5" />
          <path className="hat" d="M0.5-41a6.5 6.5 0 0 1 13 0z" />
          <rect className="hat" x="-1" y="-42" width="15" height="2" rx="1" />
        </g>
        {/* sparks and glow at the torch tip (global 386, 258), at the end of the beam */}
        <defs>
          <radialGradient id="weld-glow-fill">
            <stop offset="0" stopColor="#FFF6D2" stopOpacity="1" />
            <stop offset="0.35" stopColor="#FFC94D" stopOpacity="0.8" />
            <stop offset="1" stopColor="#FF9A1F" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="weld">
          <circle className="weld-glow" cx="386" cy="258" r="9" fill="url(#weld-glow-fill)" />
          <g className="sparks">
            {/* sparks spray up and back from the joint and fall */}
            {[-150, -120, -95, -60, -30, 15, 40].map((a, i) => (
              <line key={a} x1="386" y1="258" x2={386 + 9 * Math.cos((a * Math.PI) / 180)} y2={258 + 9 * Math.sin((a * Math.PI) / 180)} style={{ animationDelay: `${(i * 0.13) % 0.45}s` }} />
            ))}
          </g>
        </g>

        {/* ── the frame being built ── */}
        <g className="frame">
          <rect x="440" y="180" width="10" height="90" />
          <rect x="580" y="180" width="10" height="90" />
          <IBeam x={450} y={222} w={130} />
          <path className="brace" d="M450 232L580 268M580 232L450 268" />
        </g>

        {/* ── the signaller, directing the crane with a paddle ── */}
        <g transform="translate(640 270)">
          <rect className="boot" x="-7" y="-3.5" width="6.5" height="3.5" rx="1" />
          <rect className="boot" x="1" y="-3.5" width="6.5" height="3.5" rx="1" />
          <rect className="trousers" x="-6" y="-25" width="5" height="22" />
          <rect className="trousers" x="1" y="-25" width="5" height="22" />
          <rect className="vest" x="-8" y="-43" width="16" height="19" rx="2" />
          <rect className="stripe" x="-8" y="-34" width="16" height="2.6" />
          <path className="sleeve" d="M-8-41l-4 15h4l3-12z" />
          <g className="signal-arm">
            <path className="sleeve" d="M5-41l11-12 3 3-11 12z" />
            <path className="paddle-stick" d="M17-52l5-6" />
            <circle className="paddle" cx="24" cy="-61" r="5.5" />
          </g>
          <circle className="skin" cx="0" cy="-48" r="5.5" />
          <path className="hat" d="M-6.5-49a6.5 6.5 0 0 1 13 0z" />
          <rect className="hat" x="-8" y="-50" width="16" height="2" rx="1" />
        </g>

        {/* ── glass panels on an A-frame rack ── */}
        <g className="rack">
          <path d="M690 270l22-58 22 58M697 252h30" />
        </g>
        <g className="glass">
          <path d="M680 268l20-52h9l-19 52z" />
          <path d="M671 268l20-52h9l-19 52z" />
          <path d="M744 268l-20-52h-9l19 52z" />
          <path className="glint" d="M690 252l8-20M682 256l6-16M734 252l-8-20" />
        </g>

        {/* ── tower crane ── */}
        <g className="crane">
          <rect className="crane-pad" x="786" y="262" width="54" height="8" />
          <Lattice x={800} y0={50} y1={262} w={26} />
          {/* apex and ties */}
          <path className="crane-line" d="M813 50V10M813 10L800 50M813 10L826 50M813 10L520 37M813 10L935 50" />
          {/* jib: bottom chord, top chord and webbing, out to x 470 */}
          <path className="crane-line" d="M813 50H470M813 37H500L470 50" />
          <path className="crane-web" d={jibWeb()} />
          {/* counter-jib and counterweight */}
          <path className="crane-line" d="M826 50H940" />
          <rect className="crane-solid" x="896" y="50" width="40" height="26" />
          {/* operator's cab */}
          <rect className="crane-solid" x="782" y="54" width="20" height="18" rx="2" />
          <rect className="cab-window" x="785" y="57" width="9" height="8" />
          <circle className="beacon" cx="813" cy="7" r="3.5" />

          {/* trolley, cable and load; drawn at the "out and lowered" position */}
          <g className="trolley-run">
            <rect className="crane-solid" x="507" y="50" width="16" height="7" />
            <line className="cable" x1="515" y1="57" x2="515" y2="138" />
            <g className="load">
              <g className="sway">
                <rect className="crane-solid" x="511" y="138" width="8" height="8" rx="1" />
                <path className="sling" d="M515 146L455 166M515 146L575 166" />
                <IBeam x={440} y={166} w={150} />
              </g>
            </g>
          </g>
        </g>

        {/* ── wood planks on a pallet ── */}
        <g className="pallet">
          <rect x="866" y="262" width="96" height="8" />
        </g>
        <g className="wood">
          {[0, 1, 2, 3, 4].map(i => <rect key={i} x={868 - (i % 2) * 4} y={254 - i * 8} width={96 - (i % 3) * 6} height="7" rx="1" />)}
        </g>

        {/* ── cones and a barrier ── */}
        <Cone x={1000} />
        <Cone x={1030} />
        <g className="barrier">
          <rect className="barrier-leg" x="1074" y="244" width="5" height="26" />
          <rect className="barrier-leg" x="1166" y="244" width="5" height="26" />
          <rect className="barrier-board" x="1066" y="238" width="112" height="14" />
          <path className="barrier-stripes" d={Array.from({ length: 7 }, (_, i) => `M${1072 + i * 16} 252l8-14h8l-8 14z`).join('')} />
        </g>
      </svg>
    </div>
  )
}

/** A steel I-beam seen from the side: two flanges and the web between. */
function IBeam({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g className="ibeam">
      <rect x={x} y={y} width={w} height="3.5" />
      <rect className="ibeam-web" x={x} y={y + 3.5} width={w} height="7" />
      <rect x={x} y={y + 10.5} width={w} height="3.5" />
    </g>
  )
}

function Lattice({ x, y0, y1, w }: { x: number; y0: number; y1: number; w: number }) {
  let d = `M${x} ${y0}V${y1}M${x + w} ${y0}V${y1}`
  for (let y = y0; y < y1; y += w) d += `M${x} ${y}L${x + w} ${Math.min(y + w, y1)}M${x} ${Math.min(y + w, y1)}H${x + w}`
  return <path className="crane-line" d={d} />
}

function jibWeb() {
  let d = ''
  for (let x = 813; x > 500; x -= 16) d += `M${x} 50L${x - 8} 37L${x - 16} 50`
  return d
}

function Cone({ x }: { x: number }) {
  return (
    <g className="cone">
      <path d={`M${x - 9} 270l7-24h4l7 24z`} />
      <path className="cone-band" d={`M${x - 5.4} 257.5h10.8l-1.2-4.5h-8.4z`} />
      <rect x={x - 12} y="268" width="24" height="3" />
    </g>
  )
}
