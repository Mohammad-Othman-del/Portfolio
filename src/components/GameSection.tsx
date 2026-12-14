import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { TOTAL_ENEMIES } from '../game/constants'
import { Game } from '../game/Game'
import { robotStore } from '../game/store'
import type { KeyName } from '../game/types'
import type { Theme } from '../hooks/useTheme'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { formatTime } from '../utils/format'
import { SignHeading } from './Construction'
import { PlayIcon } from './Icons'
import { ResumeLink } from './ResumeLink'

const PAD_BUTTONS: { key: KeyName; label: string }[] = [
  { key: 'left', label: 'Left' },
  { key: 'right', label: 'Right' },
  { key: 'dash', label: 'Dash' },
  { key: 'swing', label: 'Swing' },
  { key: 'jump', label: 'Jump' },
]

interface HeroProps {
  theme: Theme
  announce: (message: string) => void
  onClose: () => void
}

/** The playable level at the bottom of the page, plus its controls and win panel. */
export function GameSection({ theme, announce, onClose }: HeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playRef = useRef<HTMLButtonElement>(null)
  const gameRef = useRef<Game | null>(null)
  const announceRef = useRef(announce)
  const [playing, setPlaying] = useState(false)
  const [winSeconds, setWinSeconds] = useState<number | null>(null)
  const touch = useMediaQuery('(pointer: coarse)')

  useEffect(() => {
    announceRef.current = announce
  }, [announce])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const game = new Game(canvas, {
      onPlayingChange: on => {
        setPlaying(on)
        // after Esc or clicking away, give keyboard focus back to the Play button
        if (!on && !game.coarsePointer.matches) {
          requestAnimationFrame(() => {
            if (document.activeElement === document.body) playRef.current?.focus({ preventScroll: true })
          })
        }
      },
      onStateChange: state => robotStore.set(state),
      onWin: seconds => {
        setWinSeconds(seconds)
        announceRef.current(`You defeated all ${TOTAL_ENEMIES} robots in ${formatTime(seconds)}. A download link for my resume appeared.`)
      },
      onAnnounce: message => announceRef.current(message),
    })
    gameRef.current = game
    robotStore.setStarter(() => game.startLevel())
    void game.init().then(() => {
      // opened by "Play the level": bring the section into view, then start
      if (gameRef.current !== game || !robotStore.takePendingStart()) return
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById('game')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      window.setTimeout(() => { if (gameRef.current === game) game.startLevel() }, reduce ? 0 : 450)
    })
    return () => {
      game.destroy()
      robotStore.setStarter(null)
      gameRef.current = null
    }
  }, [])

  // layout effect: the canvas must redraw before the theme transition takes its snapshot
  useLayoutEffect(() => {
    gameRef.current?.setTheme()
  }, [theme])

  const onPlayClick = () => {
    const game = gameRef.current
    if (!game) return
    if (touch && playing) game.stop()
    else game.startLevel()
  }

  const playAgain = () => {
    const game = gameRef.current
    if (!game) return
    game.resetGame()
    setWinSeconds(null)
    game.startLevel()
  }

  const padDown = (key: KeyName) => (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.currentTarget.classList.add('hold')
    e.currentTarget.setPointerCapture(e.pointerId)
    gameRef.current?.press(key)
  }
  const padUp = (key: KeyName) => (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.classList.remove('hold')
    gameRef.current?.release(key)
  }

  const showPlayButton = !playing || touch
  const stopLabel = touch && playing

  return (
    <section className="block game-block" id="game" aria-labelledby="game-h">
      <div className="wrap">
        <div className="game-head">
          <SignHeading id="game-h" note="A small level built for this site. My name is the first stretch of ground; the factory beyond it holds 10 robots.">
            Testing ground
          </SignHeading>
          <button className="btn btn-small game-close" type="button" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            Close the game
          </button>
        </div>
      </div>
      <div className="stage" role="region" aria-label="Mini game">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label={`Playable mini game. A small robot starts on the letters of the name Mohammad Othman and fights ${TOTAL_ENEMIES} enemy robots in a factory. A and D move, W jumps, a mouse click swings and Shift dashes. Click outside the level to stop.`}
        />
        {winSeconds !== null && (
          <div className="prize">
            <p>All {TOTAL_ENEMIES} robots down in {formatTime(winSeconds)}. My resume is one click away.</p>
            <div className="btn-row">
              <ResumeLink className="btn btn-primary btn-small">Download resume</ResumeLink>
              <button className="btn btn-small" type="button" onClick={playAgain}>Play again</button>
            </div>
          </div>
        )}
      </div>

      <div className="wrap">
        <div className="hud">
          <div className="hud-left">
            {showPlayButton && (
              <button ref={playRef} className="btn btn-primary btn-small" type="button" onClick={onPlayClick}>
                {!stopLabel && <PlayIcon />}
                {stopLabel ? 'Stop playing' : 'Play the level'}
              </button>
            )}
            {!playing && <span>My name is where the level starts. Defeat all {TOTAL_ENEMIES} robots in the factory to finish.</span>}
            {playing && !touch && (
              <span className="keys">
                <span><kbd>A</kbd> <kbd>D</kbd> move</span>
                <span><kbd>W</kbd> jump</span>
                <span><kbd>Click</kbd> swing</span>
                <span><kbd>Shift</kbd> dash</span>
              </span>
            )}
            {playing && touch && <span>Use the buttons below.</span>}
          </div>
        </div>
        {playing && touch && (
          <div className="pad on" aria-hidden="true">
            {PAD_BUTTONS.map(b => (
              <button
                key={b.key}
                type="button"
                tabIndex={-1}
                onPointerDown={padDown(b.key)}
                onPointerUp={padUp(b.key)}
                onPointerCancel={padUp(b.key)}
                onLostPointerCapture={padUp(b.key)}
              >
                {b.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
