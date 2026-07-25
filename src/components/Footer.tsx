import { useEffect, useRef, useState } from 'react'
import { wedding } from '../data/wedding'
import Countdown from './Countdown'

const CLIPS = wedding.footer.videos
const poster = (src: string) => src.replace('.mp4', '-poster.jpg')

// The closing panel: every clip in the folder crossfades into the next, played at 1× (normal speed),
// with the "together since…" clock layered over it.
export default function Footer() {
  const [active, setActive] = useState(0)
  const videoEls = useRef<(HTMLVideoElement | null)[]>([])
  const footerRef = useRef<HTMLElement | null>(null)

  // when a clip finishes, advance to the next (wraps → loops forever, never freezes)
  const next = () => setActive((i) => (i + 1) % CLIPS.length)

  // force-play the current clip (used by the interval + click fallback)
  const playActive = () => {
    const v = videoEls.current[active]
    if (!v) return
    v.muted = true
    v.playbackRate = 1.5
    v.play().catch(() => {})
  }

  // play the active clip from the start at 1× (normal speed); pause the rest but let them HOLD their last
  // frame (no rewind here) so the outgoing clip doesn't flash back to frame 0 mid-crossfade
  useEffect(() => {
    videoEls.current.forEach((v, i) => {
      if (!v) return
      if (i === active) {
        v.currentTime = 0
        v.playbackRate = 1.5
        v.play().catch(() => {})
      } else {
        v.pause()
      }
    })
  }, [active])

  // The ending lives in a horizontally-scrolled, sticky-pinned track where IntersectionObserver
  // + off-screen autoplay are unreliable. So drive playback straight off scrolling: on every
  // scroll (which is a user gesture → satisfies autoplay policy), if the ending is on-screen
  // and the active clip is paused, play it at 1× (normal speed). This is the robust fix for "video frozen".
  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    const scroller = el.closest('.hstory') as HTMLElement | null
    let raf = 0
    const check = () => {
      const r = el.getBoundingClientRect()
      // both axes: side by side on desktop (horizontal track), stacked on mobile
      const onScreen =
        r.left < window.innerWidth * 0.85 &&
        r.right > window.innerWidth * 0.15 &&
        r.top < window.innerHeight * 0.85 &&
        r.bottom > window.innerHeight * 0.15
      if (!onScreen) return
      const v = videoEls.current[active]
      if (v && v.paused) {
        v.playbackRate = 1.5
        v.play().catch(() => {})
      }
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(check)
    }
    scroller?.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    check()
    return () => {
      scroller?.removeEventListener('scroll', onScroll)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [active])

  // Safety net: while the ending is visible, keep nudging the active clip to play. Plain
  // Chromium always allows MUTED play(), so this covers autoplay being skipped/paused. (If a
  // blocker EXTENSION is intercepting autoplay, only the click handler below can beat it.)
  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    // An IntersectionObserver keeps `visible` current for free. The interval used to call
    // getBoundingClientRect() every 400ms forever — a forced synchronous layout on every
    // tick, for the entire life of the page, even with the ending far off-screen.
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
    io.observe(el)
    const id = window.setInterval(() => {
      if (!visible) return
      const v = videoEls.current[active]
      if (v && v.paused) playActive()
    }, 400)
    return () => {
      io.disconnect()
      window.clearInterval(id)
    }
  }, [active])

  return (
    <footer className="footer" ref={footerRef} onPointerDown={playActive}>
      <div className="footer-videos" aria-hidden="true">
        {CLIPS.map((src, i) => (
          <video
            key={src}
            ref={(el) => {
              // React's `muted` ATTRIBUTE doesn't reliably set the muted PROPERTY, so the
              // browser sees an unmuted video and blocks autoplay. Set it directly. THIS is
              // the real fix for "video won't play".
              if (el) el.muted = true
              videoEls.current[i] = el
            }}
            className={`footer-video${i === active ? ' is-active' : ''}`}
            src={src}
            poster={poster(src)}
            muted
            autoPlay={i === active}
            playsInline
            preload={i === active || i === (active + 1) % CLIPS.length ? 'auto' : 'metadata'}
            onEnded={next}
          />
        ))}
      </div>
      <div className="footer-inner">
        <Countdown />
      </div>
    </footer>
  )
}
