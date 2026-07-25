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

// A tiled copy of the branch photo. On desktop the branch runs left→right (`vert:false`);
// on phones the same cutout is stood on end and runs top→bottom (`vert:true`), in which
// case x/y are the rotated strip's top-left, w is its LENGTH (vertical) and h its
// THICKNESS (horizontal).
type Copy = { x: number; y: number; w: number; h: number; flipY: boolean; vert: boolean }

// keep this in lockstep with the media query at the top of src/styles/mobile.css
const MOBILE_MQ = '(max-width: 820px), (pointer: coarse) and (max-width: 1100px)'

function useIsMobile() {
  const [m, setM] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_MQ).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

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

// PHONES — the same memory wall, but running DOWN the page instead of across it.
// Three loose columns keep the cards small (~a fifth of the screen wide each), and the
// jitter is deliberately wider than the columns themselves so the grid dissolves and the
// photos read as scattered everywhere rather than as tidy rows.
// Every number is a fraction of the container's WIDTH, so the wall only needs
// `aspect-ratio: 1 / totalH` to get its height — no JS measuring.
const M_TITLE_BAND = 0.26 // clear space kept at the top for "falling in love"

function mobileScatter(n: number) {
  const COLS = 3
  const colW = 1 / COLS
  const gap = 0.028
  const arList: [number, number][] = [
    [3, 4],
    [1, 1],
    [4, 3],
    [5, 4],
    [4, 5],
    [2, 3],
  ]
  const colItems: { i: number; w: number; h: number; aw: number; ah: number }[][] = Array.from(
    { length: COLS },
    () => [],
  )
  const colH = new Array(COLS).fill(0)
  for (let i = 0; i < n; i++) {
    let col = 0
    for (let c = 1; c < COLS; c++) if (colH[c] < colH[col]) col = c
    const w = colW * (0.54 + 0.34 * rnd(i * 3.3)) // ≈18–29% of the screen width
    const [aw, ah] = arList[Math.floor(rnd(i * 4.1) * arList.length)]
    const h = w * (ah / aw)
    colItems[col].push({ i, w, h, aw, ah })
    colH[col] += h + gap
  }

  const list = new Array(n)
  let totalH = 0
  for (let col = 0; col < COLS; col++) {
    let y = M_TITLE_BAND
    for (const it of colItems[col]) {
      // jitter ~a whole column wide, so cards stray well outside their own column
      const jx = (rnd(it.i * 1.7) - 0.5) * colW * 0.95
      const jy = (rnd(it.i * 2.9) - 0.5) * gap * 2.2
      list[it.i] = {
        left: Math.min(0.985 - it.w, Math.max(0.015, col * colW + (colW - it.w) / 2 + jx)),
        top: Math.max(M_TITLE_BAND * 0.5, y + jy),
        w: it.w,
        ar: `${it.aw} / ${it.ah}`,
        rot: (rnd(it.i * 5.5) - 0.5) * 16, // ±8°
        z: 1 + Math.floor(rnd(it.i * 6.7) * 4),
        dur: 6 + rnd(it.i * 8.3) * 3,
        fdelay: rnd(it.i * 9.7) * 3,
      }
      y += it.h + gap
    }
    totalH = Math.max(totalH, y)
  }
  return { list, totalH }
}
const MFALL = mobileScatter(FALL_COUNT)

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
  const mobile = useIsMobile()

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
      const vh = window.innerHeight
      const list: Copy[] = []

      if (mobile) {
        // PHONES — stand the branch on end: copies tile DOWNWARD and each is rotated 90°,
        // so the same cutout becomes a vine growing down the page. Rotating clockwise sends
        // the photo's left edge (where the stem enters) to the TOP, so it still flows in the
        // reading direction. Mirrored copies alternate to keep the weave, and `dipV` nudges
        // them sideways so one copy's stem exits exactly where the next one's enters.
        const vw = el.clientWidth
        // offsetHeight, NOT scrollHeight: the branch layer is an absolutely-positioned
        // child of this element, so it counts toward scrollHeight — measuring that would
        // let the layer's own height feed back into the next rebuild and creep downward.
        const H = el.offsetHeight
        const bw = vw * 0.55 // the flowering band's WIDTH across the page
        const cl = bw * BRANCH_AR // each copy's LENGTH, now running top→bottom
        const step = cl * CONTENT_FRAC * 0.96
        const dipV = (1 - STEM_L - STEM_R) * bw
        const mid = vw / 2 - (1 - (STEM_L + STEM_R) / 2) * bw // centre the wave horizontally
        const n = Math.ceil(H / step) + 1
        for (let i = 0; i < n; i++) {
          const flipY = i % 2 === 1
          list.push({ x: flipY ? mid + dipV : mid, y: i * step, w: cl, h: bw, flipY, vert: true })
        }
        setTrack({ w: vw, h: H })
        setCopies(list)
        return
      }

      const w = el.scrollWidth
      const h = vh * 0.3 // the flowering band's height (smaller = daintier)
      const cw = h * BRANCH_AR
      const step = cw * CONTENT_FRAC * 0.96 // content edge-to-edge, a hair of blend
      const dip = (STEM_R - (1 - STEM_L)) * h // shift flipped copies so the stem connects
      const mid = vh / 2 - ((STEM_L + STEM_R) / 2) * h // centre the wave vertically
      const n = Math.ceil(w / step) + 1
      for (let i = 0; i < n; i++) {
        const flipY = i % 2 === 1
        list.push({ x: i * step, y: flipY ? mid + dip : mid, w: cw, h, flipY, vert: false })
      }
      setTrack({ w, h: vh })
      setCopies(list)
    }
    build()
    window.addEventListener('resize', build)
    // on phones the track's HEIGHT is what the branch spans, and that keeps growing as
    // photos decode — remeasure instead of tiling against a half-loaded page.
    // DEBOUNCED: during first paint the height changes on nearly every decode, and
    // rebuilding ~20 rotated copies each time was a stutter of its own making.
    let t = 0
    const remeasure = () => {
      window.clearTimeout(t)
      t = window.setTimeout(build, 150)
    }
    const ro = mobile ? new ResizeObserver(remeasure) : null
    ro?.observe(el)
    // A ResizeObserver alone was not enough: the first build ran against a page that was
    // still ~1300px short of its final height, and if no later resize landed, the branch
    // simply stopped partway down the story. Images finishing is the event that actually
    // matters, and `load` does not bubble — hence capture. The two timers are a backstop
    // for anything that slips through (late decode, a font reflow).
    const onLoad = mobile ? remeasure : null
    if (onLoad) el.addEventListener('load', onLoad, true)
    const t1 = mobile ? window.setTimeout(build, 700) : 0
    const t2 = mobile ? window.setTimeout(build, 2500) : 0
    return () => {
      window.removeEventListener('resize', build)
      window.clearTimeout(t)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      if (onLoad) el.removeEventListener('load', onLoad, true)
      ro?.disconnect()
    }
  }, [mobile])

  // reveal the branch left→right as you scroll: a soft mask edge trails just ahead of you,
  // so the bough grows and its blossoms fade in along the journey. Ramp the lead across
  // panel 0 so NOTHING is revealed at "our story" — it only starts as you scroll onward.
  useEffect(() => {
    const el = trackRef.current
    const layer = branchRef.current
    if (!el || !layer) return
    if (mobile) {
      // The track no longer scrolls itself — the PAGE does, so the reveal runs off
      // window.scrollY against the track's document offset, cached once per rebuild.
      // Deliberately NOT rAF-latched like the desktop path: that used a `ticking` boolean
      // which, if a frame never arrives, stays true forever and the reveal wedges shut —
      // leaving --rev at 0, which makes the mask fully transparent and the branch vanish
      // entirely. Reading a cached scrollY costs nothing and forces no layout, so it is
      // safe to just do the work on every scroll event.
      let trackTop = el.getBoundingClientRect().top + window.scrollY
      const paint = () => {
        const vh = window.innerHeight
        const scrolled = Math.max(0, window.scrollY - trackTop)
        const lead = vh * 0.6 * Math.min(1, scrolled / vh)
        // Quantise to 8px: the mask spans the whole track (thousands of px) and the browser
        // re-rasterises it on every --rev change. The 220px soft edge hides the stepping.
        layer.style.setProperty('--rev', Math.round((scrolled + lead) / 8) * 8 + 'px')
      }
      const remeasure = () => {
        trackTop = el.getBoundingClientRect().top + window.scrollY
        paint()
      }
      paint()
      window.addEventListener('scroll', paint, { passive: true })
      window.addEventListener('resize', remeasure)
      return () => {
        window.removeEventListener('scroll', paint)
        window.removeEventListener('resize', remeasure)
      }
    }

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
  }, [copies, mobile])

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
              style={
                c.vert
                  ? {
                      // rotating about the centre turns the w×h box into an h×w one in the
                      // same spot, so back the offsets out to land its top-left on (x, y)
                      left: `${c.x + c.h / 2 - c.w / 2}px`,
                      top: `${c.y + c.w / 2 - c.h / 2}px`,
                      width: `${c.w}px`,
                      height: `${c.h}px`,
                      transform: `rotate(90deg) scaleY(${c.flipY ? -1 : 1})`,
                    }
                  : {
                      left: `${c.x}px`,
                      top: `${c.y}px`,
                      width: `${c.w}px`,
                      height: `${c.h}px`,
                      transform: `scaleY(${c.flipY ? -1 : 1})`,
                    }
              }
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
      <section
        className="hpanel hpanel-collage"
        style={mobile ? undefined : { flex: `0 0 ${COLLAGE_W}vw`, width: `${COLLAGE_W}vw` }}
      >
        <div
          className="fall"
          // on phones the wall is a tall block whose height follows from its width
          style={mobile ? { aspectRatio: `1 / ${MFALL.totalH.toFixed(3)}` } : undefined}
        >
          <h2 className="fall-title">{wedding.fallingInLove.title}</h2>
          {wedding.fallingInLove.photos.map((src, i) => {
            const c = mobile ? MFALL.list[i] : FALL[i % FALL.length]
            const box = mobile
              ? {
                  left: `${(c.left * 100).toFixed(2)}%`,
                  top: `${((c.top / MFALL.totalH) * 100).toFixed(2)}%`,
                  width: `${(c.w * 100).toFixed(2)}%`,
                }
              : { left: `${c.left}%`, top: `${c.top}%`, width: `${c.w}vw` }
            return (
              <motion.div
                key={i}
                className="moment"
                style={{ ...box, aspectRatio: c.ar, zIndex: c.z }}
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
                  {/* On a phone these cards are 71–113 CSS px — about 340 device px at DPR 3 —
                      so the 345px sm/ variant is an exact fit. Serving the full 825×1100
                      original here meant 6.2 MB of downloads and ~138 MB of decoded bitmap
                      for 40 photos, which iOS evicts and re-decodes mid-scroll. That was
                      the main reason the wall stuttered. Desktop draws them much larger,
                      so it keeps the originals. */}
                  <img src={mobile ? src.replace('/photos/', '/photos/sm/') : src} alt="" loading="lazy" />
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
