import { useEffect, useMemo, useRef, useState } from 'react'

export type WallItem = { type: 'image' | 'video'; src: string; poster?: string }

const COLUMN_COUNT = 12
const MAX_VIDEOS = 3 // cap simultaneously-decoding clips for smoothness
const SCATTER = 5 // stride (coprime w/ COLUMN_COUNT) so burst shots don't cluster

// How many cards each column needs to overflow the viewport top→bottom (so there's
// never a cream gap under the wall), sized to the actual window and capped so a
// photo never repeats within a set. The tallest column offset is ~21vh, hence 1.28.
function cardsPerColumn(poolSize: number): number {
  if (typeof window === 'undefined') return 6
  const cardW = Math.min(360, Math.max(170, window.innerWidth * 0.18)) // mirrors the CSS clamp
  const cardH = cardW * (4 / 3) // 3:4 cards
  const needed = Math.ceil((window.innerHeight * 1.28) / cardH)
  return Math.max(5, Math.min(needed, Math.floor(poolSize / COLUMN_COUNT)))
}

// Spread the pool across columns. Videos beyond MAX_VIDEOS are swapped for photos
// so the wall stays buttery while still mixing in motion.
function buildColumns(pool: WallItem[], cardsPerCol: number): WallItem[][] {
  const images = pool.filter((p) => p.type === 'image')
  const need = COLUMN_COUNT * cardsPerCol
  const filled: WallItem[] = []
  let videos = 0
  let imgCursor = 0

  for (let i = 0; filled.length < need; i++) {
    const item = pool[i % pool.length]
    if (item.type === 'video' && videos >= MAX_VIDEOS) {
      filled.push(images[imgCursor++ % images.length])
    } else {
      if (item.type === 'video') videos++
      filled.push(item)
    }
  }

  const cols: WallItem[][] = Array.from({ length: COLUMN_COUNT }, () => [])
  filled.forEach((it, i) => cols[(i * SCATTER) % COLUMN_COUNT].push(it))
  return cols
}

function Card({
  item,
  onVideoRef,
}: {
  item: WallItem
  onVideoRef: (el: HTMLVideoElement | null) => void
}) {
  return (
    <div className="wall-card">
      {item.type === 'image' ? (
        // wall cards are tiny — serve the small (~460px) variant, not the full image
        <img src={item.src.replace('/photos/', '/photos/sm/')} alt="" decoding="async" />
      ) : (
        <video
          ref={onVideoRef}
          src={item.src}
          poster={item.poster}
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
        />
      )}
    </div>
  )
}

export default function MediaWall({ items }: { items: WallItem[] }) {
  const [perCol, setPerCol] = useState(() => cardsPerColumn(items.length))
  const columns = useMemo(() => buildColumns(items, perCol), [items, perCol])
  const videoEls = useRef<Set<HTMLVideoElement>>(new Set())
  const wallRef = useRef<HTMLDivElement | null>(null)

  // re-fit column height to the window (debounced) so the wall always fills the screen
  useEffect(() => {
    let t: number
    const onResize = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => setPerCol(cardsPerColumn(items.length)), 200)
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.clearTimeout(t)
    }
  }, [items.length])

  const onVideoRef = (el: HTMLVideoElement | null) => {
    if (el) videoEls.current.add(el)
  }

  // play clips only while on screen; re-kick any the browser stalled
  useEffect(() => {
    const els = videoEls.current
    const kick = (v: HTMLVideoElement) => {
      v.muted = true
      v.play().catch(() => {})
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const v = e.target as HTMLVideoElement
          if (e.isIntersecting) kick(v)
          else v.pause()
        })
      },
      // start clips a beat before they drift on-screen
      { threshold: 0, rootMargin: '20%' },
    )
    els.forEach((v) => {
      obs.observe(v)
      v.addEventListener('stalled', () => kick(v))
      v.addEventListener('suspend', () => {
        if (v.paused) kick(v)
      })
    })
    // pause the whole drift animation once the wall scrolls out of view
    const wallEl = wallRef.current
    let wallOnScreen = true
    const wallObs = new IntersectionObserver(
      ([e]) => {
        wallOnScreen = e.isIntersecting
        wallEl?.classList.toggle('is-paused', !e.isIntersecting)
      },
      { threshold: 0 },
    )
    if (wallEl) wallObs.observe(wallEl)

    // safety: periodically restart any visible-but-paused clip. Skipped entirely once the
    // wall is off-screen — otherwise this walked every clip calling getBoundingClientRect
    // (a forced layout each time) for the whole rest of the visit.
    const tick = window.setInterval(() => {
      if (!wallOnScreen) return
      els.forEach((v) => {
        const r = v.getBoundingClientRect()
        const visible = r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight
        if (visible && (v.paused || v.readyState < 2)) kick(v)
      })
    }, 4000)

    return () => {
      obs.disconnect()
      wallObs.disconnect()
      window.clearInterval(tick)
    }
  }, [columns])

  // Two identical sets side by side; the track shifts -50% so the loop is seamless.
  return (
    <div className="wall" aria-hidden="true" ref={wallRef}>
      <div className="wall-track">
        {[0, 1].map((dup) => (
          <div className="wall-set" key={dup}>
            {columns.map((col, ci) => (
              <div className={`wall-col wall-col-${ci}`} key={ci}>
                {col.map((it, ii) => (
                  <Card item={it} onVideoRef={onVideoRef} key={ii} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
