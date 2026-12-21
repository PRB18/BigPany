import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { HB_IMAGES, HB_INTERVAL_MS, formatSlideFraction } from './utils/haiybellbottom'
import './textile.css'

const motionQuery = '(prefers-reduced-motion: reduce)'
const descriptions = [
  'Handspun cotton with a crimson zari border',
  'Mulberry silk with floral gold brocade',
  'Ivory silk with an indigo and gold temple border',
]

export default function TextileGallery(){
  const gallery = useRef<HTMLDivElement>(null)
  const start = useRef<{x:number,y:number} | null>(null)
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [isPlaying, setPlaying] = useState(() => !matchMedia(motionQuery).matches)
  const [hovered, setHovered] = useState(false)
  const active = isPlaying && visible && !hovered
  const selected = HB_IMAGES[index]
  const total = HB_IMAGES.length

  function move(delta:number) {
    setPlaying(false)
    setIndex(i => (i + delta + total) % total)
  }

  useEffect(() => {
    const motion = matchMedia(motionQuery)
    const changed = () => setPlaying(!motion.matches)
    motion.addEventListener('change', changed)
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    }, {threshold: .2})
    observer.observe(gallery.current!)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', changed)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => setIndex(i => (i + 1) % total), HB_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [active, total])

  return (
    <div className="silks" role="region" aria-label="Saree collection" aria-roledescription="carousel"
      ref={gallery}
      onKeyDown={e=>{
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      onFocus={e=>{
        if(e.target.matches(':focus-visible') && !gallery.current?.contains(e.relatedTarget)) setPlaying(false)
      }}>
      <div className="silks-track"
        onPointerEnter={e=>{if(e.pointerType==='mouse') setHovered(true)}}
        onPointerLeave={()=>setHovered(false)}
        onTouchStart={e=>{
          const point = e.touches[0]
          start.current = e.touches.length===1 ? {x:point.clientX,y:point.clientY} : null
        }}
        onTouchCancel={()=>{start.current=null}}
        onTouchEnd={e=>{
          if(!start.current) return
          const point=e.changedTouches[0]
          const dx=point.clientX-start.current.x
          const dy=point.clientY-start.current.y
          start.current=null
          if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) move(dx<0?1:-1)
        }}>
        {HB_IMAGES.map((item,i)=>{
          const offset=(i-index+total)%total
          const side=offset===0?'center':offset===1?'right':'left'
          return <button key={item.code} type="button" className={'silks-slide silks-'+side}
            aria-label={'Show '+item.title} aria-pressed={offset===0}
            onClick={()=>move(i-index)}>
            <img src={item.src} alt={item.alt.replace('Haiybellbottom','Hairybellbottom')}
              decoding="async" loading="lazy" draggable={false}/>
          </button>
        })}
      </div>
      <div className="silks-strip">
        <div className="silks-text" aria-live={active?'off':'polite'} aria-atomic="true">
          <small>{formatSlideFraction(index)} </small>
          <strong>{selected.title}</strong>
          <span>{descriptions[index]}</span>
        </div>
        <div className="silks-controls">
          <button type="button" aria-label="Previous textile" onClick={()=>move(-1)}><ArrowLeft size={20}/></button>
          <button type="button" aria-label={isPlaying?'Pause slideshow':'Play slideshow'}
            onClick={()=>setPlaying(p=>!p)}>{isPlaying?<Pause size={15}/>:<Play size={15}/>}</button>
          <button type="button" aria-label="Next textile" onClick={()=>move(1)}><ArrowRight size={20}/></button>
        </div>
      </div>
    </div>
  )
}
