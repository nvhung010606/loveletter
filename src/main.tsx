import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Note: React.StrictMode is intentionally omitted. Its dev-only double-mount
// makes framer-motion's useScroll register two scroll instances, which leaves
// the scroll-driven caption/cue stuck mid-animation. Removing it keeps the
// scroll choreography consistent in development (production is unaffected).
createRoot(document.getElementById('root')!).render(<App />)
