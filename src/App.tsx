import { useLayoutEffect, useState, useRef } from 'react'
import { ArrowDown, ArrowUpRight, ArrowUp, ArrowLeft, ArrowRight, Copy, Check } from 'lucide-react'
import { HB_IMAGES, HB_TARGET_URL } from './utils/haiybellbottom'
import './editions.css'
import { createScene } from './printScene'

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
  const [fixed,setFixed]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [playing,setPlaying]=useState(false)
  const [ready,setReady]=useState(false)
  const [entered,setEntered]=useState(false)
  const chapters=['The Field','The Loom','The Frame']
  const v=ventures[index]
  const chosen=useRef(0)

  useLayoutEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setFixed(mq.matches)
    mq.addEventListener('change',sync)
    return ()=>mq.removeEventListener('change',sync)
  },[])
  useLayoutEffect(()=>{
    const el=track.current!
    const sheet=el.querySelector<HTMLElement>('.page')!
    const surface=canvas.current!
    const images=Array.from(sheet.querySelectorAll<HTMLImageElement>('.negative img'))
    let scene:ReturnType<typeof createScene>
    let raf=0,previous=0,value=-1,alive=true,dirty=true
    function update(now:number){
      raf=0
      const height=Math.max(1,el.offsetHeight-sheet.offsetHeight)
      const target=fixed?chosen.current+1:Math.min(3,Math.max(0,-3*el.getBoundingClientRect().top/height))
      const dt=Math.min(80,now-previous)
      previous=now
      const old=value
      if(fixed||value<0||Math.abs(target-value)<.001)value=target
      else value+=(target-value)*(1-Math.exp(-dt/78))
      if(value!==target)request()
      if(old===value && !dirty)return
      dirty=false
      const t=value
      const clamp=(x:number)=>Math.min(1,Math.max(0,x))
      const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x))
      sheet.style.setProperty('--light',String(smooth((t-.04)/.8)))
      sheet.style.setProperty('--title',String(1-smooth((t-.04)/.47)))
      sheet.style.setProperty('--type-scale',String(1+Math.min(.6,t)*.34))
      sheet.style.setProperty('--labels',String(smooth((t-.47)/.38)))
      images.forEach((img,i)=>{img.style.opacity=String(i===0?1:smooth((t-i-.12)/.77))})
      if(t>0 && scene){scene.draw(t);surface.style.opacity='1'}
      setEntered(t>.51)
      setIndex(Math.max(0,Math.round(t)-1))
      setReady(t>2.86)
      if(t<2.86)setPlaying(false)
    }
    function request(){if(!raf)raf=requestAnimationFrame(update)}
    function refresh(){dirty=true;request()}
    function lost(event:Event){
      event.preventDefault()
      surface.style.opacity='0'
      scene=undefined
    }
    function prepare(){
      if(!alive||fixed)return
      scene=createScene(surface,images)
      refresh()
    }
    surface.style.opacity='0'
    if(!fixed)Promise.all(images.map(img=>img.decode())).then(prepare).catch(()=>{})
    surface.addEventListener('webglcontextlost',lost)
    surface.addEventListener('webglcontextrestored',prepare)
    const resize=new ResizeObserver(refresh)
    resize.observe(sheet)
    const view=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)setPlaying(false)})
    view.observe(sheet)
    update(performance.now())
    window.addEventListener('scroll',request,{passive:true})
    return ()=>{
      alive=false
      window.removeEventListener('scroll',request)
      surface.removeEventListener('webglcontextlost',lost)
      surface.removeEventListener('webglcontextrestored',prepare)
      cancelAnimationFrame(raf)
      resize.disconnect()
      view.disconnect()
      scene?.release()
    }
  },[fixed])
  function choose(i:number){
    const el=track.current!
    chosen.current=i
    if(fixed){
      setIndex(i)
      setReady(i===2)
      setPlaying(false)
      el.querySelectorAll<HTMLElement>('.negative img').forEach((img,n)=>{img.style.opacity=n===i?'1':'0'})
      el.scrollIntoView({behavior:'instant'})
      return
    }
    const span=el.offsetHeight-el.firstElementChild!.clientHeight
    window.scrollTo({top:scrollY+el.getBoundingClientRect().top+(i+1)*span/3,behavior:'smooth'})
  }
  return <div className="cover">
    {fixed && <div className="quiet-title"><h1><button onClick={()=>choose(0)}>BIGPANY</button></h1></div>}
    <div className="sequence" ref={track}>
      <div className="page">
        <div className="negative" aria-hidden="true">
          {ventures.map(item=><img key={item.id} src={item.image} alt="" />)}
          <canvas ref={canvas}/>
        </div>
        {!fixed && <h1 className="wordmark" hidden={entered}>
          <button onClick={()=>choose(0)} aria-label="Bigpany, enter The Field">BIGPANY</button>
        </h1>}
        <div className="scene-info" inert={!entered}>
          <Header/>
          <div className="scene-label">
            <a href={'#'+v.id}><span key={v.id}>{v.name}</span><ArrowDown size={17}/></a>
            <div className="chapters" role="group" aria-label="Select chapter">
              {chapters.map((name,i)=><button aria-pressed={i===index} key={name} onClick={()=>choose(i)}>{name}</button>)}
            </div>
          </div>
        </div>
        {ready && !playing && <button className="trailer" onClick={()=>setPlaying(true)}>▶ &nbsp; Play excerpt</button>}
        {playing && <div className="player" onKeyDown={e=>{if(e.key==='Escape')setPlaying(false)}}>
          <video aria-label="Serenity in Carnage film excerpt" controls autoPlay muted playsInline src="/serenity-preview.mp4" onEnded={()=>setPlaying(false)}/>
          <button autoFocus onClick={()=>setPlaying(false)}>Close ×</button>
        </div>}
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
  return <div id="top" className="night">
    <a className="skip" href="#work">Skip to ventures</a>
    <Opening/>
    <main id="work"><Work/></main>
    <Colophon/>
  </div>
}
