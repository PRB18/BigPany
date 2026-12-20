/* =============================================================
   Hero.tsx — Full-viewport video background hero
   Looping video bg, staggered Fraunces headline, premium
   floating ambient orbs, animated tagline, scroll indicator.
   ============================================================= */
import { useRef, useEffect } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { motion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import './Hero.css'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const LINE_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 40, skewY: 3 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    skewY: 0,
    transition: { duration: 0.9, delay: 0.4 + i * 0.18, ease: EASE },
  }),
}

const TAG_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 1.1, ease: EASE },
  },
}

export default function Hero() {
  const reduce = useReducedMotion()
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = video.current
    if (!el || reduce) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void el.play().catch(() => {})
      else el.pause()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduce])
  return (
    <header className="hero" aria-label="Bigpany — hero">
      {/* Sentinel — used by Nav to detect hero exit */}
      <div id="hero-sentinel" className="hero__sentinel" aria-hidden="true" />

      {/* Looping video background */}
      <video ref={video}
        className="hero__video"
        poster="/hero-bg.jpg"
        preload="none"
        src={reduce ? undefined : '/hero-loop.mp4'}
        muted
        loop
        playsInline
        aria-hidden="true"
      />

      {/* Dark cinematic overlay */}
      <div className="hero__overlay" aria-hidden="true" />

      {/* Ambient floating orbs */}
      <div className="hero__orbs" aria-hidden="true">
        <div className="hero__orb hero__orb--1" />
        <div className="hero__orb hero__orb--2" />
        <div className="hero__orb hero__orb--3" />
      </div>

      {/* Centered headline — staggered per line */}
      <div className="hero__content">
        <h1 className="hero__headline">
          <span className="hero__line-wrap">
            <motion.span
              className="hero__line-normal"
              custom={0}
              variants={LINE_VARIANTS}
              initial={reduce ? false : 'hidden'}
              animate="visible"
            >
              BIGPANY
            </motion.span>
          </span>
        </h1>
        
        {/* Elegant tagline below the massive brand name */}
        <motion.p
          className="hero__subtitle"
          variants={TAG_VARIANTS}
          initial={reduce ? false : 'hidden'}
          animate="visible"
        >
          BUILT ON LOYALTY. DRIVEN BY VISION.
        </motion.p>
      </div>

      {/* Scroll cue — bottom right */}
      <motion.div
        className="hero__scroll-cue"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.6 }}
      >
        <span className="hero__scroll-label">SCROLL</span>
        <div className="hero__scroll-line" />
      </motion.div>
    </header>
  )
}
