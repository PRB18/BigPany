import { useLayoutEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, ArrowUp, ArrowLeft, ArrowRight, Copy, Check } from 'lucide-react'
import { HB_IMAGES, HB_TARGET_URL } from './utils/haiybellbottom'
import './editions.css'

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
const immersive = new URLSearchParams(location.search).get('view') === 'screen'

function Mark(){
  return <svg viewBox="0 0 42 42" aria-hidden="true" width="38" height="38">
    <circle cx="21" cy="21" r="21" fill="currentColor"/>
    <path d="M8 13h26M12 18h18" stroke="var(--ground)" strokeWidth="2"/>
    <circle cx="21" cy="24" r="7" fill="var(--accent)"/>
  </svg>
}
function Header(){
  return <header>
    <a className="identity" href="#top" aria-label="Bigpany home"><Mark/><span>{immersive?'Bigpany':'Bigpany Retail Private Limited'}</span></a>
    <nav aria-label="Main"><a href={immersive ? "#work" : "#ventures-intro"}>Ventures</a><a href="#team">People</a><a href="#contact">Contact</a></nav>
  </header>
}
function Cover(){
  return <div className="cover">
    <Header/>
    <div className="mast">
      <h1>Bigpany</h1>
      <p>Bigpany is an Indian company working in agriculture, handloom textiles and independent film.</p>
    </div>
    <nav id="ventures-intro" aria-label="Explore the businesses" className="plates">
      {ventures.map(v=><a key={v.id} href={'#'+v.id}>
        <div className="crop"><img src={v.image} alt={v.alt}/></div>
        <div className="caption"><div><em>{v.field}</em><strong>{v.name}</strong></div><ArrowDown/></div>
      </a>)}
    </nav>
  </div>
}
function Screen(){
  const [index,setIndex]=useState(2)
  const current=ventures[index]
  return <div className="screen" id="ventures-intro">
    <div className="backdrop" aria-hidden="true">
      {ventures.map((v,i)=><img key={v.id} src={v.image} alt="" className={index===i?'show':''}/>)}
    </div>
    <Header/>
    <h1 className="sr">Bigpany</h1>
    <div className="feature" aria-live="polite" key={index}>
      <p>{current.field}</p>
      <h2>{current.name}</h2>
      <p>{current.summary}</p>
      <a className="line" href={'#'+current.id}>Explore {current.field.toLowerCase()} <ArrowDown size={18}/></a>
    </div>
    <div className="selector" role="group" aria-label="Featured business">
      {ventures.map((v,i)=><button key={v.id} aria-pressed={index===i} onClick={()=>setIndex(i)}>
        <img src={v.image} alt=""/><span>{v.name}</span>
      </button>)}
    </div>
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
  return <div id="top" className={immersive?'projection':'paper'}>
    <a className="skip" href="#work">Skip to ventures</a>
    {immersive?<Screen/>:<Cover/>}
    <main id="work"><Work/></main>
    <Colophon/>
  </div>
}
