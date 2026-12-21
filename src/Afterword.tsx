import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Play } from 'lucide-react'
import TextileGallery from './TextileGallery'
import { HB_TARGET_URL } from './utils/haiybellbottom'
import './afterword.css'

const email = 'bigpanypvtltd@gmail.com'
const team = [['Krishna', 'Founder'], ['Rishi', 'Technology'], ['Bhushan', 'Marketing & communications']]
const films = [
  { name: 'Joseph', still: '/alakananda-eye.jpg', watch: 'https://www.youtube.com/watch?v=IYTNUmLtdRQ' },
  { name: 'Serenity in Carnage', still: '/serenity-in-carnage.webp', watch: 'https://www.youtube.com/watch?v=kR01dSe8eWc' },
]

function External({ href, children }: { href: string, children: string }) {
  return <a className="aw-visit" href={href} target="_blank" rel="noopener noreferrer">
    {children}<ArrowUpRight aria-hidden="true" size={19}/>
  </a>
}

function Horizon() {
  return <a className="aw-horizon" href="https://omnigrowth.bigpany.in/" target="_blank" rel="noopener noreferrer" aria-label="Visit OmniGrowth">
    <div className="aw-window">
      <img loading="lazy" src="/field.webp" alt="Green farmland under an evening sky"/>
    </div>
    <svg viewBox="0 0 500 500" fill="none" stroke="currentColor" strokeWidth=".75" aria-hidden="true">
      <g className="aw-rays">
        {Array.from({length: 109}, (_, i) => (
          <path key={i} transform={'rotate(' + (i * 180 / 108 - 90) + ' 250 250)'}
            d={'M250 60V' + (i % 9 === 0 ? 6 : i % 3 === 0 ? 22 : 34)}/>
        ))}
      </g>
      <path d="M62 463V250a188 188 0 0 1 376 0v213M6 463h488M30 476h440M80 489h340"/>
      <circle cx="250" cy="250" r="36"/>
      {Array.from({length: 13}, (_, i) => (
        <path key={i} d={'M12 ' + (289+i*13.3) + ' C125 ' + (224+i*13.3) + ' 328 ' + (349+i*6.8) + ' 488 ' + (261+i*15.25)}/>
      ))}
    </svg>
  </a>
}

function Screening() {
  const [active, setActive] = useState(0)
  const selected = films[active]
  return <section id="alakananda" className="aw-cinema" aria-labelledby="aw-studio">
    <div className="aw-cinema-copy">
      <div>
        <p className="aw-kicker">Independent film</p>
        <h2 id="aw-studio">Alakananda <em>Productions</em></h2>
      </div>
      <External href="https://alakananda.bigpany.in/">Visit the studio</External>
    </div>
    <a className="aw-projection" href={selected.watch} target="_blank" rel="noopener noreferrer"
      aria-label={'Watch ' + selected.name + ' on YouTube'}>
      {films.map((film, i) => <img key={film.watch} src={film.still} alt="" loading="lazy" className={active === i ? 'aw-on' : ''}/>)}
      <span><Play size={16} fill="currentColor" aria-hidden="true"/> Watch {selected.name}</span>
    </a>
    <div role="group" className="aw-screenings" aria-label="Choose a film">
      {films.map((film, i) => <button key={film.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
        <span aria-hidden="true">{i === 0 ? 'I' : 'II'}</span>{film.name}
      </button>)}
    </div>
  </section>
}
function Colophon() {
  const [feedback,setFeedback] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the address to copy it manually.')
    }
  }
  return <footer className="aw-footer">
    <section id="team" aria-label="Team">
      <h2>People</h2>
      <dl>{team.map(([name,role]) => <div key={name}><dt>{name}</dt><dd>{role}</dd></div>)}</dl>
    </section>
    <section id="contact" aria-label="Contact">
      <h2>Contact</h2>
      <div>
        <a href={'mailto:'+email}>{email}<ArrowUpRight aria-hidden="true"/></a>
        <button type="button" onClick={copy}>
          {feedback === 'Copied' ? <Check size={16} aria-hidden="true"/> : <Copy size={16} aria-hidden="true"/>}Copy email
        </button>
        <span role="status">{feedback}</span>
      </div>
    </section>
    <div className="aw-signoff">
      <span>© {new Date().getFullYear()} Bigpany Retail Private Limited</span>
      <a href="#top">Back to top <ArrowUp size={16} aria-hidden="true"/></a>
    </div>
  </footer>
}

export default function Afterword() {
  return <div className="aw">
    <main id="work">
      <nav id="ventures-intro" aria-label="Explore our businesses">
        <a href="#omnigrowth">OmniGrowth <ArrowDown/></a>
        <a href="#haiybellbottom">Hairybellbottom <ArrowDown/></a>
        <a href="#alakananda">Alakananda Productions <ArrowDown/></a>
      </nav>
      <section id="omnigrowth" className="aw-field" aria-labelledby="aw-grow">
        <div>
          <p className="aw-kicker">Agriculture</p>
          <h2 id="aw-grow">Omni<em>Growth</em></h2>
          <p className="aw-desc">When should I irrigate? What are buyers paying today? OmniGrowth puts crop advice, local forecasts and market prices in farmers’ hands.</p>
          <External href="https://omnigrowth.bigpany.in/">Explore OmniGrowth</External>
        </div>
        <Horizon/>
      </section>
      <section id="haiybellbottom" className="aw-loom" aria-labelledby="aw-house">
        <div className="aw-loom-copy">
          <p className="aw-kicker">Indian handloom</p>
          <h2 id="aw-house">Hairy<em>bellbottom</em></h2>
          <p className="aw-desc">From the fine cotton of Ponduru to the brocades of Banaras, a collection of handwoven sarees.</p>
          <External href={HB_TARGET_URL}>Visit the atelier</External>
        </div>
        <TextileGallery/>
      </section>
      <Screening/>
    </main>
    <Colophon/>
  </div>
}
