import { motion } from 'framer-motion'
import { wedding } from '../data/wedding'

const cls = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']

// "moments, lately" header now lives in the landing→moments crossfade (Hero)
export default function Collage() {
  return (
    <section className="collage">
      <div className="collage-grid">
        {wedding.collage.map((src, i) => (
          <motion.figure
            key={i}
            className={wedding.collage.length === 1 ? 'c-solo' : cls[i % cls.length]}
            initial={{ opacity: 0, y: 34 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8%' }}
            transition={{ duration: 0.75, delay: (i % 3) * 0.08, ease: [0.2, 0.6, 0.2, 1] }}
          >
            <img src={src} alt="" loading="lazy" />
          </motion.figure>
        ))}
      </div>
    </section>
  )
}
