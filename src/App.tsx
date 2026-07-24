import { useEffect, useState } from 'react'
import Hero from './components/Hero'
import Music from './components/Music'
import Decoy from './components/Decoy'

function App() {
  // The surprise cover: she first sees a fake "fried rice" YouTube video. The moment
  // she clicks it, the decoy fades away to reveal the real site (and that same click is
  // the gesture that unblocks the music + clips).
  const [revealed, setRevealed] = useState(false)

  // Some browsers (Arc, Safari low-power, extensions) block muted autoplay until
  // the user interacts. On the first gesture, kick every on-screen clip to life.
  useEffect(() => {
    const events = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll']
    let done = false
    const kick = () => {
      if (done) return
      done = true
      // the gesture activates the document; nudge every clip so on-screen ones
      // start immediately and the components' observers can play the rest
      document.querySelectorAll('video').forEach((v) => {
        v.muted = true
        v.play().catch(() => {})
      })
      events.forEach((e) => window.removeEventListener(e, kick))
    }
    events.forEach((e) => window.addEventListener(e, kick, { passive: true }))
    return () => events.forEach((e) => window.removeEventListener(e, kick))
  }, [])

  return (
    <>
      {/* landing crossfades into the sideways story (which lives inside the Hero stage) */}
      <Hero />
      <Music />
      {!revealed && <Decoy onDone={() => setRevealed(true)} />}
    </>
  )
}

export default App
