import { motion } from 'framer-motion'
import { wedding } from '../data/wedding'

function Deck({ photos, caption }: { photos: string[]; caption: string }) {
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

export default function OurStory() {
  const { firstMessage, firstMessageKicker, firstMessageNote } = wedding.story
  return (
    <section className="story section" id="our-story">
      {firstMessage && (
        <motion.div
          className="first-message"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-12%' }}
          transition={{ duration: 0.9, ease: [0.2, 0.6, 0.2, 1] }}
        >
          {firstMessageKicker && <p className="eyebrow">{firstMessageKicker}</p>}
          <figure className="first-message-shot">
            <img src={firstMessage} alt="our first message on Instagram" loading="lazy" />
          </figure>
          {firstMessageNote && <p className="first-message-note">{firstMessageNote}</p>}
        </motion.div>
      )}

      <motion.h2
        className="story-title"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
      >
        {wedding.story.title}
      </motion.h2>

      {wedding.story.chapters.map((c, idx) =>
        c.title ? (
          <div className="chapter" key={idx}>
            <motion.div
              className="chapter-text"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: 0.8 }}
            >
              <p className="eyebrow">{c.kicker}</p>
              <h3 className="chapter-title">{c.title}</h3>
              <p className="chapter-body">{c.body}</p>
            </motion.div>
            <Deck photos={c.photos} caption={c.caption} />
          </div>
        ) : (
          <motion.figure
            className="chapter-solo"
            key={idx}
            initial={{ opacity: 0, y: 34 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-12%' }}
            transition={{ duration: 0.85, ease: [0.2, 0.6, 0.2, 1] }}
          >
            <img src={c.photos[0]} alt="" loading="lazy" />
          </motion.figure>
        ),
      )}
    </section>
  )
}
