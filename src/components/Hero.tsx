import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { TOTAL_ENEMIES } from '../game/constants'
import { Game } from '../game/Game'
import { robotStore, useRobotState } from '../game/store'
import type { KeyName } from '../game/types'
import type { Theme } from '../hooks/useTheme'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { formatTime } from '../utils/format'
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
}

/** The playable level at the top of the page, plus its controls and win panel. */
export function Hero({ theme, announce }: HeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playRef = useRef<HTMLButtonElement>(null)
  const gameRef = useRef<Game | null>(null)
  const announceRef = useRef(announce)
  const [playing, setPlaying] = useState(false)
  const [winSeconds, setWinSeconds] = useState<number | null>(null)
  const touch = useMediaQuery('(pointer: coarse)')
  const robotState = useRobotState()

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
    void game.init()
    return () => {
      game.destroy()
      robotStore.setStarter(null)
      gameRef.current = null
    }
  }, [])

  useEffect(() => {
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
    <>
      <div id="top" className="stage" role="region" aria-label="Mini game">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label={`Playable mini game. A small robot starts on the letters of the name Mohammad Othman and fights ${TOTAL_ENEMIES} enemy robots in a factory. Arrow keys or A and D move, Space jumps, J swings, Shift dashes, Escape stops.`}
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
              <span>
                <kbd>←</kbd> <kbd>→</kbd> move &nbsp; <kbd>Space</kbd> jump &nbsp; <kbd>J</kbd> or click to swing &nbsp;{' '}
                <kbd>Shift</kbd> dash &nbsp; <kbd>↓</kbd> drop &nbsp; <kbd>Esc</kbd> stop
              </span>
            )}
            {playing && touch && <span>Use the buttons below.</span>}
          </div>
          <span className="state-readout" aria-hidden="true">Robot state: <b>{robotState}</b></span>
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
    </>
  )
}
