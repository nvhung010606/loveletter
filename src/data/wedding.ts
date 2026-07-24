// ─────────────────────────────────────────────────────────────────────────
//  ✏️  EVERYTHING editable lives here — names, date, story, photos, FAQ.
//      Swap any photo by replacing the file in /public/photos/.
// ─────────────────────────────────────────────────────────────────────────

import { asset } from '../asset'

export type Media = { type: 'image' | 'video'; src: string; poster?: string }

// ── moodboard pool builder ────────────────────────────────────────────────
// every media path runs through asset() so it resolves under the GitHub Pages
// sub-path (/loveletter/…) as well as in local dev (/…).
const pad = (n: number) => String(n).padStart(2, '0')
const photo = (n: number): Media => ({ type: 'image', src: asset(`/photos/p${pad(n)}.jpg`) })

// date/hangout clips (kept to 3 — the wall only decodes what's on screen)
const CLIPS: Media[] = [
  { type: 'video', src: asset('/vid2.mp4'), poster: asset('/vid2-poster.jpg') },
  { type: 'video', src: asset('/vid1.mp4'), poster: asset('/vid1-poster.jpg') },
  { type: 'video', src: asset('/vid3.mp4'), poster: asset('/vid3-poster.jpg') },
]

// p01–p84 graded date photos. The newer shots (p61+) are woven through the older
// ones so the wall reads as one fresh mix rather than two visible blocks.
// EXCLUDE: p03 & its duplicate p78 are the Instagram "first message" screenshot —
// featured above "our first date", so kept out of the drifting wall; p08 is dark.
const EXCLUDE = new Set([3, 8, 78])
const OLDER = Array.from({ length: 60 }, (_, i) => i + 1).filter((n) => !EXCLUDE.has(n))
const NEWER = Array.from({ length: 24 }, (_, i) => i + 61).filter((n) => !EXCLUDE.has(n))

const woven: number[] = []
for (let oi = 0, ni = 0; oi < OLDER.length || ni < NEWER.length; ) {
  if (oi < OLDER.length) woven.push(OLDER[oi++])
  if (oi < OLDER.length) woven.push(OLDER[oi++])
  if (ni < NEWER.length) woven.push(NEWER[ni++])
}

const frontMedia: Media[] = woven.map(photo)
// sprinkle the clips through the opening stretch so motion is spread out
CLIPS.forEach((c, i) => frontMedia.splice(i * 15 + 3, 0, c))

export const wedding = {
  names: 'Hung & Nhi',
  initials: 'H&N',

  // ✏️ the wedding date/time
  date: '2026-12-12T16:00:00',
  dateLabel: 'December 12, 2026',
  place: 'Tampa, Florida',

  // ✏️ the day you got together — the live "together for…" clock counts UP from here
  anniversary: '2025-09-13T00:00:00',
  anniversaryLabel: 'together since September 13, 2025',

  nav: ['Our Story', 'The Day', 'Registry', 'FAQ'],

  enter: {
    tagline: 'an adventure to forever awaits',
    cta: 'enter',
    image: asset('/photos/p02.jpg'),
  },

  hero: {
    kicker: "we're getting married",
    scroll: 'scroll to explore',
  },

  // ✏️ the line that fades in as the landing dissolves
  revealTitle: 'our story',

  // ✏️ front-page moodboard wall — drifts right→left (built above from p01–p84 + clips)
  frontMedia,

  // photo collage under "the first time we met" — a single featured shot
  collage: [asset('/photos/p05.jpg')],

  story: {
    title: 'our first date',
    // ✏️ your first date — the label under the photo shows "N months ago" live from this
    firstDate: '2025-07-28T00:00:00',
    // ✏️ the Instagram DM that started it all — featured above the title
    firstMessage: asset('/photos/p03.jpg'),
    firstMessageKicker: 'how it all started',
    firstMessageNote: 'the message that led to our first date',
    chapters: [
      {
        // photo-only chapter — empty text renders just the picture
        kicker: '',
        title: '',
        body: '',
        caption: '',
        photos: [asset('/photos/p05.jpg')],
      },
      {
        kicker: 'chapter two',
        title: 'falling in love',
        body: 'The little things became everything: late drives, quiet mornings, inside jokes only we understand. Life simply felt bigger with you in it.',
        caption: 'us, lately',
        photos: [asset('/photos/p02.jpg'), asset('/photos/p09.jpg')],
      },
      {
        kicker: 'chapter three',
        title: 'the next step',
        body: 'A question, an easy yes, and suddenly the future we kept dreaming about became something we get to invite everyone we love into.',
        caption: 'forever, soon',
        photos: [asset('/photos/p11.jpg'), asset('/photos/p10.jpg')],
      },
    ],
  },

  // ✏️ the proposal — "she said yes" (Locket captures), shown right after "our first date"
  proposal: {
    title: 'the day you said yes',
    shots: [asset('/photos/proposal-1.jpg'), asset('/photos/proposal-2.jpg')],
  },

  // ✏️ "falling in love" — a scattered, floating collage of dating / hang-out photos.
  //    Add/remove freely; positions cycle through the layout in HorizontalStory.tsx.
  fallingInLove: {
    title: 'falling in love',
    // a big scattered memory-wall of the couple's photos, chronological (older → newer),
    // shown left→right. Every 2nd graded shot across p01–p84 (skipping the IG screenshot
    // p03/p78 + the dark p08) → ~40 photos spanning the whole timeline. Reorder/extend here.
    photos: Array.from({ length: 84 }, (_, i) => i + 1)
      .filter((n) => ![3, 4, 5, 8, 78].includes(n)) // skip IG (3/78), dark (8), cakes (4), first-date shot (5)
      .filter((_, idx) => idx % 2 === 0)
      .map((n) => asset(`/photos/p${pad(n)}.jpg`)),
  },

  vision:
    'The vision is simple: every person we love in one place — a gorgeous evening, flowing drinks, and a dance floor we never want to leave.',

  details: [
    { title: 'Our Story', sub: 'How it all began', img: asset('/photos/p01.jpg') },
    { title: 'Travel & Stay', sub: 'Getting there & where to rest', img: asset('/photos/p07.jpg') },
    { title: 'Registry', sub: 'Your presence is the gift', img: asset('/photos/p05.jpg') },
    { title: 'Dress Code', sub: 'Garden formal', img: asset('/photos/p02.jpg') },
    { title: 'The Day', sub: 'Schedule & dinner', img: asset('/photos/p09.jpg') },
    { title: 'Music', sub: 'Help build the playlist', img: asset('/photos/p11.jpg') },
  ],

  faq: [
    { q: 'Is there a dress code?', a: 'Garden formal — think florals, soft suits, and shoes you can dance in.' },
    { q: 'Is the wedding indoors or outdoors?', a: 'Both — the ceremony is outdoors and the celebration moves inside as the night cools.' },
    { q: 'Can I bring a plus one or my kids?', a: 'Your invitation will note exactly who’s included. Reach out if you’re unsure!' },
    { q: 'What time should I arrive?', a: 'Doors open 30 minutes before the ceremony. Come early, grab a drink, settle in.' },
    { q: 'I have a food allergy — can you accommodate?', a: 'Absolutely. Note it on your RSVP and we’ll take care of you.' },
    { q: 'Is there parking at the venue?', a: 'Yes, free on-site parking, plus rideshare is easy from downtown.' },
  ],

  footer: {
    line: 'and this is only the beginning',
    // ✏️ the closing montage — every clip crossfades into the next, normal speed (add/reorder
    // freely). footer-4+ are converted from the 💖 folder.
    videos: [
      '/footer-1.mp4', '/footer-4.mp4', '/footer-2.mp4', '/footer-5.mp4', '/footer-3.mp4',
      '/footer-6.mp4', '/footer-7.mp4', '/footer-8.mp4', '/footer-9.mp4',
    ].map(asset),
  },
}
