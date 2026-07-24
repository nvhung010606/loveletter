import { useState } from 'react'
import { asset } from '../asset'

// A surprise cover: it looks like an ordinary YouTube "fried rice" video. The moment she
// clicks/taps it, the whole thing fades away to reveal the real site (and the click is the
// gesture that starts the music + clips). Swap the fried-rice media at /decoy.{mp4,jpg}.
export default function Decoy({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  const go = () => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(onDone, 850) // let it fade, then unmount
  }

  return (
    <div className={`decoy${leaving ? ' is-leaving' : ''}`} onClick={go} role="button" aria-label="play video">
      {/* ── top bar ── */}
      <header className="yt-bar">
        <div className="yt-bar-l">
          <svg className="yt-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
          </svg>
          <span className="yt-logo">
            <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
              <rect width="28" height="20" rx="5" fill="#FF0000" />
              <path d="M11 5.7l7.5 4.3-7.5 4.3z" fill="#fff" />
            </svg>
            <span className="yt-word">YouTube</span>
          </span>
        </div>
        <div className="yt-search">
          <div className="yt-search-in">Search or ask a question</div>
          <div className="yt-search-btn">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" strokeLinecap="round" />
            </svg>
          </div>
          <div className="yt-mic">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z" />
              <path d="M19 12a7 7 0 0 1-14 0M12 19v3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div className="yt-bar-r">
          <div className="yt-pill-create">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z" /></svg>
            <span>Create</span>
          </div>
          <div className="yt-bell">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm7-6v-5a7 7 0 0 0-5-6.7V4a2 2 0 0 0-4 0v.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" /></svg>
            <span className="yt-badge">1</span>
          </div>
          <div className="yt-me" />
        </div>
      </header>

      {/* ── video ── */}
      <div className="yt-body">
        <div className="yt-player">
          <img className="yt-video" src={asset('/decoy.jpg')} alt="" draggable={false} />
          <div className="yt-playbtn" aria-hidden="true">
            <svg viewBox="0 0 68 48" width="68" height="48">
              <path d="M66.5 7.7a8 8 0 0 0-5.6-5.7C56 .5 34 .5 34 .5S12 .5 7.1 2A8 8 0 0 0 1.5 7.7 83 83 0 0 0 0 24a83 83 0 0 0 1.5 16.3 8 8 0 0 0 5.6 5.7C12 47.5 34 47.5 34 47.5s22 0 26.9-1.5a8 8 0 0 0 5.6-5.7A83 83 0 0 0 68 24a83 83 0 0 0-1.5-16.3z" fill="#f00" />
              <path d="M27 34l18-10-18-10z" fill="#fff" />
            </svg>
          </div>
        </div>

        <h1 className="yt-title">Chinese restaurant chef's amazing fried rice skills</h1>

        <div className="yt-meta">
          <div className="yt-ch">
            <div className="yt-ch-av" />
            <div className="yt-ch-txt">
              <span className="yt-ch-name">
                Yummy GO
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 2l2.4 1.8 3-.3 1 2.8 2.6 1.5-.9 2.9.9 2.9-2.6 1.5-1 2.8-3-.3L12 22l-2.4-1.8-3 .3-1-2.8L3 16.2l.9-2.9L3 10.4l2.6-1.5 1-2.8 3 .3z" fill="#606060" /><path d="m8.5 12 2.3 2.3 4.7-4.7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              <span className="yt-ch-sub">902K subscribers</span>
            </div>
            <button className="yt-sub" onClick={go}>Subscribe</button>
          </div>

          <div className="yt-row">
            <div className="yt-likes">
              <span className="yt-like">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2 10h4v11H2zM22 10.5c0-.8-.7-1.5-1.5-1.5H14l1-4.5c.1-.5 0-1-.3-1.4L13.5 2 7.6 8c-.4.4-.6.9-.6 1.5V19c0 1.1.9 2 2 2h8.5c.7 0 1.3-.4 1.6-1l2.8-6.6c.1-.2.1-.4.1-.6z" /></svg>
                62K
              </span>
              <span className="yt-sep" />
              <span className="yt-dislike">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M22 14h-4V3h4zM2 13.5c0 .8.7 1.5 1.5 1.5H10l-1 4.5c-.1.5 0 1 .3 1.4L10.5 22l5.9-6c.4-.4.6-.9.6-1.5V5c0-1.1-.9-2-2-2H6.5c-.7 0-1.3.4-1.6 1L2.1 10.6c-.1.2-.1.4-.1.6z" /></svg>
              </span>
            </div>
            <span className="yt-chip">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M15 5.6 20.4 11H9a5 5 0 0 0-5 5v3H2v-3a7 7 0 0 1 7-7h11.4L15 3.6z" /></svg>
              Share
            </span>
            <span className="yt-chip">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z" /></svg>
              Save
            </span>
            <span className="yt-chip yt-chip-thanks">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" /></svg>
              Thanks
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
