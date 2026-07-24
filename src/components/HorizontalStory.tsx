import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { wedding } from '../data/wedding'
import { asset } from '../asset'
import Footer from './Footer'

// "N months ago" from the first date, rounded to whole months (live, not day-specific).
function monthsAgo(fromISO: string): string {
  const days = (Date.now() - new Date(fromISO).getTime()) / 86400000
  const n = Math.max(0, Math.round(days / 30.44))
  if (n === 0) return 'today'
  if (n % 12 === 0) {
    const years = n / 12
    return years === 1 ? 'a year ago' : `${years} years ago`
  }
  return `${n} months ago`
}

const BRANCH = asset('/blossoms/branch.png')
const BRANCH_AR = 1900 / 1036 // the photo's aspect ratio
// the branch inside the photo (measured from its alpha): it fills this fraction of the
// width, and its stem meets the left / right content edges at these heights (as fractions
// of the image height). Used to tile copies so the stem flows continuously into a wave.
const CONTENT_FRAC = 1744 / 1900
const STEM_L = 0.24
const STEM_R = 0.655

type Copy = { x: number; y: number; w: number; h: number; flipY: boolean }

// deterministic pseudo-random in [0,1) so the scatter is stable across renders
function rnd(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// A generated scatter for the "falling in love" memory wall — a loose grid (so the whole
// panel fills evenly however many photos there are) with per-card jitter, tilt, size +
// aspect variety, a fly-in direction, and its own gentle float speed/phase. Sorted left→
// right so photo[0] (oldest) lands leftmost and the wall reads chronologically across.
// A MASONRY wall: photos flow into columns of varied heights (like a gallery/Pinterest
// board), so it never reads as flat rows — yet, because each column stacks its photos with a
// gap and columns are separated, nothing ever overlaps. Each column is centred vertically.
// RATIO over-estimates photo heights (assumes a 16:9-ish viewport) so on taller Mac screens
// there's only ever extra gap, never collision.
function masonryLayout(n: number, panelW: number, cols: number) {
  const RATIO = 1.78
  const colW = panelW / cols // vw
  const gap = 3 // % between stacked photos
  const arList: [number, number][] = [
    [3, 4],
    [1, 1],
    [4, 3],
    [5, 4],
    [3, 4],
    [4, 5],
  ]
  const colItems: { i: number; w: number; aw: number; ah: number; hPct: number }[][] = Array.from(
    { length: cols },
    () => [],
  )
  const colH = new Array(cols).fill(0)
  for (let i = 0; i < n; i++) {
    // shortest column that still has room; else the shortest overall
    let col = 0
    for (let c = 1; c < cols; c++) if (colH[c] < colH[col]) col = c
    const w = colW * (0.6 + 0.28 * rnd(i * 3.3))
    const [aw, ah] = arList[Math.floor(rnd(i * 4.1) * arList.length)]
    const hPct = w * RATIO * (ah / aw)
    colItems[col].push({ i, w, aw, ah, hPct })
    colH[col] += hPct + gap
  }
  const list = new Array(n)
  for (let col = 0; col < cols; col++) {
    const items = colItems[col]
    const totalH = Math.max(0, colH[col] - gap)
    let y = Math.max(3, (100 - totalH) / 2) // centre the column vertically
    for (const it of items) {
      const jx = (rnd(it.i * 1.7) - 0.5) * (colW - it.w) * 0.35
      list[it.i] = {
        left: ((col * colW + (colW - it.w) / 2 + jx) / panelW) * 100, // %
        top: y, // %
        w: it.w, // vw
        ar: `${it.aw} / ${it.ah}`,
        rot: (rnd(it.i * 5.5) - 0.5) * 10, // ±5°
        z: 1 + Math.floor(rnd(it.i * 6.7) * 4),
        dur: 6 + rnd(it.i * 8.3) * 3,
        fdelay: rnd(it.i * 9.7) * 3,
      }
      y += it.hPct + gap
    }
  }
  return list
}
const FALL_COUNT = wedding.fallingInLove.photos.length
const COLLAGE_COLS = Math.max(5, Math.round(FALL_COUNT / 2.4)) // ~2.4 photos per column
const COLLAGE_W = COLLAGE_COLS * 21 // vw
const FALL = masonryLayout(FALL_COUNT, COLLAGE_W, COLLAGE_COLS)

// The sideways story. It lives INSIDE the landing's pinned stage and fades in as the
// moodboard fades out, so "our story" (panel 0) is the doorway: reach it, then the same
// forward scroll travels sideways — continuously, no per-panel snap. Touch swipes too.
//
// A real (photographic) cherry branch runs through the whole journey: tiled copies of one
// cutout, flipped to weave up and down, revealed left→right by a soft mask tied to scroll —
// so the blossoms fade in at the leading edge as you go, and nothing shows at "our story".
export default function HorizontalStory() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const branchRef = useRef<HTMLDivElement | null>(null)
  const [track, setTrack] = useState({ w: 0, h: 0 })
  const [copies, setCopies] = useState<Copy[]>([])
  const [dateAgo, setDateAgo] = useState(() => monthsAgo(wedding.story.firstDate))

  // ready = the crossfade is finished (page is at max scroll) → horizontal takes over
  const isReady = () =>
    window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 4

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const touch = window.matchMedia('(pointer: coarse)').matches
    const maxX = () => el.scrollWidth - el.clientWidth
    const clamp = (v: number) => Math.max(0, Math.min(maxX(), v))
    let target = el.scrollLeft
    let raf = 0
    let running = false

    const tick = () => {
      const diff = target - el.scrollLeft
      if (Math.abs(diff) < 0.5) {
        el.scrollLeft = target
        running = false
        return
      }
      el.scrollLeft += diff * 0.11 // ease — a long continuous glide
      raf = requestAnimationFrame(tick)
    }
    const run = () => {
      if (!running) {
        running = true
        raf = requestAnimationFrame(tick)
      }
    }

    // desktop: vertical wheel → smooth CONTINUOUS horizontal travel (no per-panel snap)
    const onWheel = (e: WheelEvent) => {
      if (touch || !isReady()) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (e.deltaY < 0 && target <= 0) return // release up → reverse the crossfade
      if (e.deltaY > 0 && target >= maxX() - 1) return
      e.preventDefault()
      target = clamp(target + e.deltaY * 1.3)
      run()
    }
    const onKey = (e: KeyboardEvent) => {
      if (!isReady()) return
      const step = window.innerWidth
      const here = Math.round(target / step)
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        target = clamp((here + 1) * step)
        run()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        target = clamp((here - 1) * step)
        run()
      }
    }
    const onTrackScroll = () => {
      if (touch || !running) target = el.scrollLeft
    }
    const onPageScroll = () => {
      el.classList.toggle('is-ready', isReady())
    }
    onPageScroll()

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onPageScroll, { passive: true })
    el.addEventListener('scroll', onTrackScroll, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onPageScroll)
      el.removeEventListener('scroll', onTrackScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // lay the branch photo end-to-end across the whole track as ONE continuous, waving branch.
  // Alternate copies are flipped vertically and nudged by `dip` so the stem of one flows
  // straight into the next (left-edge stem height ↔ right-edge stem height). Copies meet at
  // their content edges — only the transparent right margin overlaps, never the blossoms —
  // so there is no doubled / ghosted bloom.
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const build = () => {
      const w = el.scrollWidth
      const vh = window.innerHeight
      const h = vh * 0.3 // the flowering band's height (smaller = daintier)
      const cw = h * BRANCH_AR
      const step = cw * CONTENT_FRAC * 0.96 // content edge-to-edge, a hair of blend
      const dip = (STEM_R - (1 - STEM_L)) * h // shift flipped copies so the stem connects
      const mid = vh / 2 - ((STEM_L + STEM_R) / 2) * h // centre the wave vertically
      const n = Math.ceil(w / step) + 1
      const list: Copy[] = []
      for (let i = 0; i < n; i++) {
        const flipY = i % 2 === 1
        list.push({ x: i * step, y: flipY ? mid + dip : mid, w: cw, h, flipY })
      }
      setTrack({ w, h: vh })
      setCopies(list)
    }
    build()
    window.addEventListener('resize', build)
    return () => window.removeEventListener('resize', build)
  }, [])

  // reveal the branch left→right as you scroll: a soft mask edge trails just ahead of you,
  // so the bough grows and its blossoms fade in along the journey. Ramp the lead across
  // panel 0 so NOTHING is revealed at "our story" — it only starts as you scroll onward.
  useEffect(() => {
    const el = trackRef.current
    const layer = branchRef.current
    if (!el || !layer) return
    let ticking = false
    const paint = () => {
      ticking = false
      const cw = el.clientWidth
      // the reveal edge trails BEHIND the right of the screen (0.6 → ~40% of the view is
      // still un-drawn ahead of you), so the branch keeps emerging with a delay as you
      // scroll rather than the whole thing being visible at once. Lower = more delay.
      const lead = cw * 0.6 * Math.min(1, el.scrollLeft / cw)
      layer.style.setProperty('--rev', (el.scrollLeft + lead).toFixed(1) + 'px')
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(paint)
    }
    paint()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [copies])

  // keep the "N months ago" label current (it rolls over monthly)
  useEffect(() => {
    const id = window.setInterval(() => setDateAgo(monthsAgo(wedding.story.firstDate)), 3_600_000)
    return () => window.clearInterval(id)
  }, [])

  const s = wedding.story

  return (
    <div className="hstory" ref={trackRef}>
      {track.w > 0 && (
        <div
          className="branch-layer"
          ref={branchRef}
          style={{ width: `${track.w}px`, height: `${track.h}px` }}
          aria-hidden="true"
        >
          {copies.map((c, i) => (
            <img
              key={i}
              src={BRANCH}
              className="branch-img"
              draggable={false}
              style={{
                left: `${c.x}px`,
                top: `${c.y}px`,
                width: `${c.w}px`,
                height: `${c.h}px`,
                transform: `scaleY(${c.flipY ? -1 : 1})`,
              }}
            />
          ))}
        </div>
      )}

      {/* 0 — our story (the doorway out of the crossfade) */}
      <section className="hpanel hpanel-intro">
        <p className="reveal-moments-title">{wedding.revealTitle}</p>
      </section>

      {/* 1 — the first message */}
      <section className="hpanel">
        <div className="first-message">
          <figure className="first-message-shot">
            <img src={s.firstMessage} alt="our first message" />
          </figure>
          {s.firstMessageNote && <p className="first-message-note">{s.firstMessageNote}</p>}
        </div>
      </section>

      {/* 2 — our first date */}
      <section className="hpanel">
        <div className="hpanel-stack">
          <h2 className="story-title">{s.title}</h2>
          <figure className="chapter-solo">
            <img src={s.chapters[0].photos[0]} alt="" />
          </figure>
          <p className="first-date-label">{dateAgo}</p>
        </div>
      </section>

      {/* 3 — the day you said yes (the proposal) */}
      <section className="hpanel">
        <div className="say-yes">
          <h2 className="story-title">{wedding.proposal.title}</h2>
          <div className="say-yes-stage">
            <motion.figure
              className="say-yes-shot shot-a"
              initial={{ opacity: 0, y: 46, scale: 0.9, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, scale: 1, rotate: -5 }}
              whileHover={{ scale: 1.05, rotate: -1, y: -8, zIndex: 5 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <img src={wedding.proposal.shots[0]} alt="the day she said yes" />
            </motion.figure>
            <motion.figure
              className="say-yes-shot shot-b"
              initial={{ opacity: 0, y: 56, scale: 0.88, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 7 }}
              whileHover={{ scale: 1.06, rotate: 1, y: -8, zIndex: 5 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.9, delay: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <img src={wedding.proposal.shots[1]} alt="a gift from the most beautiful person" />
            </motion.figure>
          </div>
        </div>
      </section>

      {/* 4 — falling in love: a wide, scroll-through wall — the photos spread across its
             whole length (COLLAGE_W vw) rather than crammed into one screen */}
      <section className="hpanel hpanel-collage" style={{ flex: `0 0 ${COLLAGE_W}vw`, width: `${COLLAGE_W}vw` }}>
        <div className="fall">
          <h2 className="fall-title">{wedding.fallingInLove.title}</h2>
          {wedding.fallingInLove.photos.map((src, i) => {
            const c = FALL[i % FALL.length]
            return (
              <motion.div
                key={i}
                className="moment"
                style={{ left: `${c.left}%`, top: `${c.top}%`, width: `${c.w}vw`, aspectRatio: c.ar, zIndex: c.z }}
                initial={{ opacity: 0, scale: 0.3, rotate: c.rot }}
                whileInView={{ opacity: 1, scale: 1, rotate: c.rot }}
                whileHover={{ scale: 1.13, rotate: 0, zIndex: 30 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15, delay: Math.min(i * 0.02, 0.9) }}
              >
                <div
                  className="moment-float"
                  style={{ animationDuration: `${c.dur}s`, animationDelay: `${c.fdelay}s` }}
                >
                  <img src={src} alt="" loading="lazy" />
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* 5 — and this is only the beginning (the end); the "together since…" clock now
             lives inside the Footer, layered over the closing video */}
      <section className="hpanel hpanel-full">
        <Footer />
      </section>
    </div>
  )
}
