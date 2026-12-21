import { useLayoutEffect, useState, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { HB_IMAGES } from './utils/haiybellbottom'
import './editions.css'
import Afterword from './Afterword'
import { createScene } from './printScene'

const ventures = [
  { id:'omnigrowth', name:'OmniGrowth', image:'/field.webp' },
  { id:'haiybellbottom', name:'Hairybellbottom', image:HB_IMAGES[0].src },
  { id:'alakananda', name:'Alakananda Productions', image:'/serenity-in-carnage.webp' },
]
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
    let started=0,painted=0,phase=0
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
      const opening=scene && !fixed && value<.04 && !document.hidden && now-started<4800
      if(opening)request()
      if(old===value && !dirty && (!opening || now-painted<40))return
      if(opening)phase=1.55*(1-Math.pow(1-(now-started)/4800,3))
      painted=now
      dirty=false
      const t=value
      const clamp=(x:number)=>Math.min(1,Math.max(0,x))
      const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x))
      sheet.style.setProperty('--light',String(smooth((t-.04)/.8)))
      sheet.style.setProperty('--title',String(1-smooth((t-.04)/.47)))
      sheet.style.setProperty('--type-scale',String(1+Math.min(.6,t)*.34))
      sheet.style.setProperty('--labels',String(smooth((t-.47)/.38)))
      images.forEach((img,i)=>{img.style.opacity=String(i===0?1:smooth((t-i-.12)/.77))})
      if(scene){scene.draw(t,phase);surface.style.opacity='1';surface.parentElement!.classList.add('rendered')}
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
      surface.parentElement!.classList.remove('rendered')
      scene=undefined
    }
    function prepare(){
      if(!alive||fixed)return
      scene=createScene(surface,[...images,...samples])
      started=performance.now()
      refresh()
    }
    surface.style.opacity='0'
    surface.parentElement!.classList.remove('rendered')
    const samples=HB_IMAGES.slice(1).map(({src})=>{
      const img=new Image()
      img.src=src
      return img
    })
    if(!fixed)Promise.all([...images,...samples].map(img=>img.decode())).then(prepare).catch(()=>{})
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
  </div>
}

export default function App(){
  useLayoutEffect(()=>{
    const target=document.getElementById(location.hash.slice(1))
    if(target) target.scrollIntoView({behavior:'instant'})
  },[])
  return <div id="top" className="night">
    <a className="skip" href="#work">Skip to ventures</a>
    <Opening/>
    <Afterword/>
  </div>
}
