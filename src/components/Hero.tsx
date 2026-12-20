import { useState } from 'react'
import { ArrowDownRight, Pause, Play } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import Sculpture from './Sculpture'
import './Hero.css'

const ventures = [
  ['omnigrowth','Agritech','OmniGrowth'],
  ['haiybellbottom','Textiles','Hairybellbottom'],
  ['alakananda','Cinema','Alakananda Productions'],
]
export default function Hero(){
  const reduce = useReducedMotion()
  const [paused,setPaused] = useState(false)
  return <header className="hero">
    <div className="hero-stage">
      <div className="hero-copy">
        <p className="hero-kicker">Built on loyalty. Driven by vision.</p>
        <h1>Bigpany<span>.</span></h1>
        <p className="hero-line">Three worlds. <em>One vision.</em></p>
      </div>
      <Sculpture still={reduce || paused}/>
      {!reduce && <button type="button" className="hero-pause" onClick={()=>setPaused(!paused)}
        aria-label={paused?'Play animation':'Pause animation'}>
        {paused?<Play size={16}/>:<Pause size={16}/>}
      </button>}
    </div>
    <nav aria-label="Explore our ventures" className="worlds">
      {ventures.map(([id,sector,title],i)=>
        <a key={id} href={'#'+id}>
          <small>0{i+1} / {sector}</small>
          <strong>{title}</strong><ArrowDownRight aria-hidden="true"/>
        </a>)}
    </nav>
  </header>
}
