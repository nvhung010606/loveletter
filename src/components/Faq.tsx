import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { wedding } from '../data/wedding'

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="faq section" id="faq">
      <div className="faq-wrap">
        <div className="faq-side">
          <h2 className="serif">
            questions
            <br />
            &amp; answers
          </h2>
          <p>
            Can’t find your answer? <a href="#top">Reach out to {wedding.names}.</a>
          </p>
        </div>
        <div className="faq-list">
          {wedding.faq.map((f, i) => (
            <div className={`faq-item${open === i ? ' open' : ''}`} key={i}>
              <button
                type="button"
                className="faq-q"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                {f.q}
                <span className="plus" aria-hidden="true" />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    className="faq-a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.2, 0.6, 0.2, 1] }}
                  >
                    <div className="faq-a-inner">{f.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
