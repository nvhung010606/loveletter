import { useEffect, useRef, useState } from 'react'
import { asset } from '../asset'

// Background song for the whole site. Browsers block audio autoplay, so it starts on the
// first user gesture; a small corner button mutes/plays it. (The clips themselves are silent
// — this is the "song that plays" across the experience.)
export default function Music() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [on, setOn] = useState(true)

  useEffect(() => {
    const events = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll']
    const start = () => {
      const a = audioRef.current
      if (a) {
        a.volume = 0.4
        a.play().catch(() => {})
      }
    }
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }))
    return () => events.forEach((e) => window.removeEventListener(e, start))
  }, [])

  const toggle = () => {
    const a = audioRef.current
    if (!a) return
    const next = !on
    setOn(next)
    a.muted = !next
    if (next && a.paused) a.play().catch(() => {})
  }

  return (
    <>
      <audio ref={audioRef} src={asset('/music.mp3')} loop preload="auto" />
      <button className="music-toggle" onClick={toggle} aria-label={on ? 'mute music' : 'play music'}>
        {on ? (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a9 9 0 0 1 0 14" />
          </svg>
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="m23 9-6 6M17 9l6 6" />
          </svg>
        )}
      </button>
    </>
  )
}
