import { useLayoutEffect, useState, useCallback, useRef } from 'react'
import { ArrowDown, ArrowUpRight, ArrowUp, ArrowLeft, ArrowRight, Copy, Check } from 'lucide-react'
import { HB_IMAGES, HB_TARGET_URL } from './utils/haiybellbottom'
import './editions.css'
import { printScene } from './printScene'

const email = 'bigpanypvtltd@gmail.com'
const ventures = [
  {
    id: 'omnigrowth', name: 'OmniGrowth', field: 'Agriculture', image: '/field.webp',
    alt: 'A green field in the evening light', url: 'https://omnigrowth.bigpany.in/',
    summary: 'Crop advice, local weather and market prices for farmers in India.',
    title: 'Before the harvest',
    body: 'When should I irrigate? What are buyers paying today? OmniGrowth brings crop advice, weather forecasts and market prices together on a phone.',
  },
  {
    id: 'haiybellbottom', name: 'Hairybellbottom', field: 'Handloom', image: HB_IMAGES[0].src,
    alt: 'Crimson zari border on ivory Ponduru khadi', url: HB_TARGET_URL,
    summary: 'A collection of Indian handlooms, from Ponduru cotton to Banarasi silk.',
    title: 'Along the border',
    body: 'Look closely at the edge of a saree. The contrast between handspun cotton and gold zari is where this collection begins.',
  },
  {
    id: 'alakananda', name: 'Alakananda Productions', field: 'Film', image: '/serenity-in-carnage.webp',
    alt: 'A still from Serenity in Carnage', url: 'https://alakananda.bigpany.in/',
    summary: 'An independent production house behind Joseph and Serenity in Carnage.',
    title: 'In the frame',
    body: 'Two short films from Alakananda Productions. Select a still to watch the film on YouTube.',
  },
]
const films = [
  ['Serenity in Carnage', '/serenity-in-carnage.webp', 'kR01dSe8eWc'],
  ['Joseph', '/joseph.webp', 'IYTNUmLtdRQ'],
]
const team = [['Krishna','Founder'],['Rishi','Technology'],['Bhushan','Marketing & communications']]


function Mark(){
  return <svg viewBox="0 0 42 42" aria-hidden="true" width="38" height="38">
    <circle cx="21" cy="21" r="21" fill="currentColor"/>
    <path d="M8 13h26M12 18h18" stroke="var(--ground)" strokeWidth="2"/>
    <circle cx="21" cy="24" r="7" fill="var(--accent)"/>
  </svg>
}
function Header(){
  return <header>
    <a className="identity" href="#top" aria-label="Bigpany home"><Mark/><span>Bigpany Retail Private Limited</span></a>
    <nav aria-label="Main"><a href="#ventures-intro">Ventures</a><a href="#team">People</a><a href="#contact">Contact</a></nav>
  </header>
}
function Opening(){
  const track=useRef<HTMLDivElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const [index,setIndex]=useState(0)
  const [fixed,setFixed]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [ready,setReady]=useState(false)
  const chapters=['The Field','The Loom','The Frame']
  const v=ventures[index]
  const draw=useCallback((value:number)=>{
    const el=canvas.current!
    const scale=Math.min(window.devicePixelRatio,1.6,2000/el.clientWidth)
    const w=Math.round(el.clientWidth*scale),h=Math.round(el.clientHeight*scale)
    if(w!==el.width || h!==el.height){el.width=w;el.height=h}
    printScene(el,value)
  },[])
  useLayoutEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setFixed(media.matches)
    sync()
    media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])
  useLayoutEffect(()=>{
    const el=track.current!
    let raf=0, previous=-1
    function update(){
      raf=0
      const rect=el.getBoundingClientRect()
      const span=el.offsetHeight-el.firstElementChild!.clientHeight
      const t=fixed || span<1 ? index : Math.min(2,Math.max(0,-2*rect.top/span))
      if(previous===t)return
      previous=t
      draw(t)
      setIndex(Math.round(t))
      setReady(t>=1.85)
      if(t<1.85) setPlaying(false)
    }
    function request(){ if(!raf) raf=requestAnimationFrame(update) }
    const resize=new ResizeObserver(()=>{previous=-1;request()})
    resize.observe(canvas.current!)
    const view=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)setPlaying(false)})
    view.observe(canvas.current!)
    update()
    window.addEventListener('scroll',request,{passive:true})
    return ()=>{
      window.removeEventListener('scroll',request)
      cancelAnimationFrame(raf)
      resize.disconnect()
      view.disconnect()
    }
  },[draw,fixed,index])
  function choose(i:number){
    const el=track.current!
    if(fixed){setIndex(i);setPlaying(false);return}
    if (i===0 && el.getBoundingClientRect().top>=0) return
    window.scrollTo({top:scrollY+el.getBoundingClientRect().top+i*(el.offsetHeight-el.firstElementChild!.clientHeight)/2,behavior:'smooth'})
  }
  return <div className="cover">
    <Header/>
    <div className="mast"><h1>Bigpany</h1>
      <p>An Indian company working in agriculture, handloom textiles and independent film.</p>
    </div>
    <div className="sequence" ref={track}>
      <div className="page">
        <div className="illustration">
          <img src="/serenity-in-carnage.webp" alt="" />
          <canvas ref={canvas} aria-hidden="true"/>
          {ready && !playing && <button className="trailer" onClick={()=>setPlaying(true)}>▶ &nbsp; Play film excerpt</button>}
          {playing && <video aria-label="Serenity in Carnage film excerpt" controls autoPlay muted playsInline src="/serenity-preview.mp4" onEnded={()=>setPlaying(false)}/>}
        </div>
        <div className="chapters" role="group" aria-label="Select a chapter">
          {chapters.map((title,i)=><button aria-pressed={i===index} key={title} onClick={()=>choose(i)}>
            <i>{['I','II','III'][i]}</i><span>{title}</span>
          </button>)}
        </div>
        <div className="byline">
          <p>{fixed?'Select a chapter':'Scroll or select a chapter'}</p>
          <span aria-live="polite">{v.summary}</span>
          <a href={'#'+v.id}>{v.name} <ArrowDown size={17}/></a>
        </div>
      </div>
    </div>
    <nav id="ventures-intro" className="plates" aria-label="Explore our businesses">
      {ventures.map(v=><a key={v.id} href={'#'+v.id}>
        <div className="crop"><img loading="lazy" src={v.image} alt={v.alt}/></div>
        <div className="caption"><div><em>{v.field}</em><strong>{v.name}</strong></div><ArrowDown/></div>
      </a>)}
    </nav>
  </div>
}
function Cloth(){
  const [index,setIndex]=useState(0)
  const item=HB_IMAGES[index]
  return <figure>
    <img key={index} src={item.src} alt={item.alt.replace('Haiybellbottom','Hairybellbottom')} loading="lazy"/>
    <figcaption><span aria-live="polite">{item.title}</span>
      <button type="button" aria-label="Previous textile" onClick={()=>setIndex((index+HB_IMAGES.length-1)%HB_IMAGES.length)}><ArrowLeft/></button>
      <button type="button" aria-label="Next textile" onClick={()=>setIndex((index+1)%HB_IMAGES.length)}><ArrowRight/></button>
    </figcaption>
  </figure>
}
function Work(){
  return <>{ventures.map((v,i)=>
    <section id={v.id} key={v.id} className="story" aria-label={v.name}>
      <div className="story-copy">
        <h2>{v.name}</h2>
        <h3>{v.title}</h3>
        <p>{v.body}</p>
        <a className="line" href={v.url} target="_blank" rel="noopener noreferrer">Visit {v.name}<ArrowUpRight size={19}/></a>
      </div>
      {i===0?<img className="land" src={v.image} alt={v.alt}/>:i===1?<Cloth/>:
        <div className="credits">{films.map(([name,image,id])=>
          <a key={id} href={'https://www.youtube.com/watch?v='+id} target="_blank" rel="noopener noreferrer">
            <div className="crop"><img src={image} loading="lazy" alt=""/></div><span>Watch {name}<ArrowUpRight size={19}/></span>
          </a>)}</div>}
    </section>)}</>
}
function Colophon(){
  const [feedback,setFeedback]=useState('')
  async function copy(){
    try { await navigator.clipboard.writeText(email); setFeedback('Copied') }
    catch { setFeedback('Select the address to copy manually.') }
  }
  return <footer>
    <section id="team"><h2>People</h2>
      <dl>{team.map(([name,role])=><div key={name}><dt>{name}</dt><dd>{role}</dd></div>)}</dl>
    </section>
    <section id="contact">
      <h2>Contact</h2>
      <div><a href={'mailto:'+email}>{email}<ArrowUpRight/></a>
        <button onClick={copy}>{feedback==='Copied'?<Check size={16}/>:<Copy size={16}/>}Copy email</button> <span role="status">{feedback}</span>
      </div>
    </section>
    <div className="end"><span>© {new Date().getFullYear()} Bigpany Retail Private Limited</span><a href="#top">Top <ArrowUp size={16}/></a></div>
  </footer>
}
export default function App(){
  useLayoutEffect(()=>{
    const target=document.getElementById(location.hash.slice(1))
    if(target) target.scrollIntoView({behavior:'instant'})
  },[])
  return <div id="top" className="paper">
    <a className="skip" href="#work">Skip to ventures</a>
    <Opening/>
    <main id="work"><Work/></main>
    <Colophon/>
  </div>
}
