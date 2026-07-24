import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { wedding } from '../data/wedding'
import MediaWall from './MediaWall'
import HorizontalStory from './HorizontalStory'

export default function Hero() {
  // mouse parallax (active while the landing is in view)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const spring = { stiffness: 55, damping: 18, mass: 0.7 }
  const sx = useSpring(mx, spring)
  const sy = useSpring(my, spring)
  const wallPX = useTransform(sx, (v) => v * -80)
  const wallPY = useTransform(sy, (v) => v * -80)
  const namePX = useTransform(sx, (v) => v * 75)
  const namePY = useTransform(sy, (v) => v * 75)

  // scroll-driven crossfade: the pinned landing zooms out toward centre + fades
  // while "moments, lately" fades in over the cream — then the grid scrolls up.
  const p = useMotionValue(0)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0
      p.set(Math.min(1, y / (window.innerHeight * 1.2)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [p])

  // never below 1.0 so the wall always covers the viewport (no cream margin)
  const wallScale = useTransform(p, [0, 0.28], [1.16, 1.0])
  const wallOpacity = useTransform(p, [0, 0.28], [1, 0])
  const nameOpacity = useTransform(p, [0, 0.2], [1, 0])
  // moodboard clears (~0.28) → a blank cream "breath" → "our story" emerges (~0.65+)
  const hstoryOpacity = useTransform(p, [0.65, 0.92], [0, 1])

  const handleMove = (e: ReactMouseEvent) => {
    mx.set(e.clientX / window.innerWidth - 0.5)
    my.set(e.clientY / window.innerHeight - 0.5)
  }
  const handleLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <section className="reveal" id="top">
      <div className="reveal-stage" onMouseMove={handleMove} onMouseLeave={handleLeave}>
        <motion.div
          className="wall-parallax"
          style={{ x: wallPX, y: wallPY, scale: wallScale, opacity: wallOpacity }}
        >
          <MediaWall items={wedding.frontMedia} />
        </motion.div>
        <motion.div className="hero-titles" style={{ x: namePX, y: namePY, opacity: nameOpacity }}>
          <motion.h1
            className="hero-names"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, delay: 0.2, ease: [0.2, 0.6, 0.2, 1] }}
          >
            {wedding.names}
          </motion.h1>
        </motion.div>
        <motion.div className="hstory-layer" style={{ opacity: hstoryOpacity }}>
          <HorizontalStory />
        </motion.div>
      </div>
    </section>
  )
}
