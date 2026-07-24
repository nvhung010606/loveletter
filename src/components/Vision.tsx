import { motion } from 'framer-motion'
import { wedding } from '../data/wedding'

export default function Vision() {
  const words = wedding.vision.split(' ')
  return (
    <section className="vision section">
      <p>
        {words.map((w, i) => (
          <motion.span
            className="word"
            key={i}
            initial={{ opacity: 0.16 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.035 }}
          >
            {w}&nbsp;
          </motion.span>
        ))}
      </p>
    </section>
  )
}
