import { motion } from 'framer-motion'
import { wedding } from '../data/wedding'

export default function Details() {
  return (
    <section className="details section" id="the-day">
      <div className="details-head">
        <p className="eyebrow">everything you need</p>
        <h2 className="serif">the details</h2>
      </div>
      <div className="bento">
        {wedding.details.map((d, i) => (
          <motion.div
            className="bento-card"
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-6%' }}
            transition={{ duration: 0.65, delay: (i % 3) * 0.08, ease: [0.2, 0.6, 0.2, 1] }}
          >
            <img src={d.img} alt="" loading="lazy" />
            <h3>{d.title}</h3>
            <p>{d.sub}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
