/* =============================================================
   SplitSection.tsx
   "The Split" — the signature element of the entire site.
   Three full-width venture panels.
   Each panel independently tracks its own scroll progress
   for the background color shift — no scroll hijacking.
   ============================================================= */
import Cinema from './Cinema'
import OmniGrowthPanel from './OmniGrowthPanel'
import HaiybellbottomPanel from './HaiybellbottomPanel'
import './SplitSection.css'

export default function SplitSection() {
  return (
    <section className="split-section" aria-label="Our ventures">
      <div className="split-section__grid">
        <OmniGrowthPanel />
        <HaiybellbottomPanel />
        <Cinema />
      </div>
    </section>
  )
}
