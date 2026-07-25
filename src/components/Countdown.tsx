import { useEffect, useState } from 'react'
import { wedding } from '../data/wedding'

// Time elapsed since the anniversary, broken into calendar-accurate units.
// Counts UP: 10 months → 11 months → 1 year → 1 year 1 month → …
function getElapsed(fromISO: string) {
  const start = new Date(fromISO)
  const now = new Date()

  let years = now.getFullYear() - start.getFullYear()
  let months = now.getMonth() - start.getMonth()
  let days = now.getDate() - start.getDate()
  let hours = now.getHours() - start.getHours()
  let minutes = now.getMinutes() - start.getMinutes()
  let seconds = now.getSeconds() - start.getSeconds()

  if (seconds < 0) { seconds += 60; minutes -= 1 }
  if (minutes < 0) { minutes += 60; hours -= 1 }
  if (hours < 0) { hours += 24; days -= 1 }
  if (days < 0) {
    // borrow the length of the previous month
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate()
    months -= 1
  }
  if (months < 0) { months += 12; years -= 1 }

  return { years, months, days, hours, minutes, seconds }
}

export default function Countdown() {
  const [t, setT] = useState(() => getElapsed(wedding.anniversary))
  useEffect(() => {
    // still sample every second so the minute rolls over on time, but bail out of the
    // render unless something SHOWN changed — seconds aren't displayed, so re-rendering
    // 60× a minute would only burn battery over the closing video.
    const id = setInterval(() => {
      setT((prev) => {
        const next = getElapsed(wedding.anniversary)
        return next.minutes === prev.minutes &&
          next.hours === prev.hours &&
          next.days === prev.days &&
          next.months === prev.months &&
          next.years === prev.years
          ? prev
          : next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // seconds are deliberately not shown — they made the row wrap onto a second line and
  // drew the eye away from the photos. `getElapsed` still computes them: the minute
  // borrows from them, so dropping them there would be off by up to a minute.
  // Years stay hidden until meaningful, keeping it to 4 tiles in year one.
  const all: [string, number][] = [
    ['years', t.years],
    ['months', t.months],
    ['days', t.days],
    ['hours', t.hours],
    ['minutes', t.minutes],
  ]
  const units = t.years > 0 ? all : all.slice(1)

  return (
    <section className="countdown section">
      <p className="countdown-label">{wedding.anniversaryLabel}</p>
      <div className="countdown-row">
        {units.map(([lbl, val]) => (
          <div className="cd-unit" key={lbl}>
            <span className="cd-num">{String(val).padStart(2, '0')}</span>
            <span className="cd-lbl">{lbl}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
