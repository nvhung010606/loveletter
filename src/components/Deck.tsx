import { motion } from 'framer-motion'

// A little stack of polaroids that fan in as the panel arrives.
export default function Deck({ photos, caption }: { photos: string[]; caption: string }) {
  return (
    <div className="deck">
      {photos.map((src, i) => {
        const rest = i === 0 ? -4 : i * 6 - 2
        return (
          <motion.figure
            key={i}
            className="deck-card"
            style={{ zIndex: photos.length - i }}
            initial={{ opacity: 0, y: 50, rotate: i * 7 }}
            whileInView={{ opacity: 1, y: 0, rotate: rest }}
            viewport={{ once: true, margin: '-15%' }}
            transition={{ duration: 0.8, delay: i * 0.14, ease: [0.2, 0.6, 0.2, 1] }}
          >
            <img src={src} alt="" loading="lazy" />
            {i === 0 && <figcaption>{caption}</figcaption>}
          </motion.figure>
        )
      })}
    </div>
  )
}
