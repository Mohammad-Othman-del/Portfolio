import { useEffect, useRef, useState } from 'react'
import { PlayIcon } from '../Icons'

const VIDEO_ID = '-eIDERGnmZ0'
/** Screenshots live in the game's own repo (stored with Git LFS). */
const MEDIA = 'https://media.githubusercontent.com/media/Mohammad-Othman-del/Vault-And-Vault/main/Media/'
const SHOTS = [
  { file: 'Parkour.png', alt: 'Wall-running' },
  { file: 'Chasing%201.png', alt: 'The pursuer bot' },
  { file: 'Gameplay%201.png', alt: 'A vault level' },
  { file: 'LevelCompleteRank.png', alt: 'Level complete, rank S' },
]
type Shot = (typeof SHOTS)[number]

/** The gameplay video (loaded only when asked) and a strip of screenshots with a lightbox. */
export function VaultMedia() {
  const [videoOn, setVideoOn] = useState(false)
  const [thumbOk, setThumbOk] = useState(true)
  const [broken, setBroken] = useState<string[]>([])
  const [shown, setShown] = useState<Shot | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const shots = SHOTS.filter(s => !broken.includes(s.file))

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (shown && !d.open) d.showModal()
    if (!shown && d.open) d.close()
  }, [shown])

  return (
    <div className="demo">
      <h4>Gameplay</h4>
      <div className="video">
        {videoOn ? (
          <iframe
            ref={el => el?.focus()}
            src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
            title="VAULT & VAULT gameplay video"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" aria-label="Play the VAULT & VAULT gameplay video" onClick={() => setVideoOn(true)}>
            {thumbOk && <img src={`https://img.youtube.com/vi/${VIDEO_ID}/hqdefault.jpg`} alt="" loading="lazy" onError={() => setThumbOk(false)} />}
            <span className="play"><PlayIcon />Play video</span>
          </button>
        )}
      </div>

      {shots.length > 0 && (
        <div className="shots">
          {shots.map(s => (
            <button key={s.file} type="button" aria-label={`Enlarge screenshot: ${s.alt.toLowerCase()}`} onClick={() => setShown(s)}>
              <img loading="lazy" alt={s.alt} src={MEDIA + s.file} onError={() => setBroken(b => [...b, s.file])} />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Screenshot"
        onClose={() => setShown(null)}
        onClick={e => { if (e.target === e.currentTarget) setShown(null) }}
      >
        {shown && (
          <>
            <img src={MEDIA + shown.file} alt={shown.alt} />
            <div className="lb-bar">
              <span>{shown.alt}</span>
              <button className="btn btn-small" type="button" onClick={() => setShown(null)}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}
