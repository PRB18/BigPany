import { useState } from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import './Cinema.css'

const films = [
  { title: 'Serenity in Carnage', src: '/serenity-in-carnage.webp', video: 'kR01dSe8eWc' },
  { title: 'Joseph', src: '/joseph.webp', video: 'IYTNUmLtdRQ' },
]

export default function Cinema() {
  const [selected, select] = useState(0)
  const film = films[selected]
  return (
    <section className="cinema" id="alakananda" aria-labelledby="studio-name">
      {films.map(({src}, i) => (
        <img key={src} alt="" loading="lazy" decoding="async" src={src}
          className={i === selected ? 'exposed' : ''} />
      ))}
      <div className="cinema__slate">03 &nbsp; / &nbsp; FILM PRODUCTION</div>
      <div>
        <h2 id="studio-name">Alakananda<br/><em>Productions</em></h2>
        <a className="cinema__visit" href="https://alakananda.bigpany.in/" target="_blank" rel="noopener noreferrer">
          Visit the studio <ArrowUpRight size={20} aria-hidden="true"/>
        </a>
      </div>
      <div className="cinema__strip">
        <div role="group" aria-label="Choose a film">
          {films.map(({title}, i) => (
            <button key={title} type="button" aria-pressed={selected === i} onClick={() => select(i)}>
              <small>0{i+1}</small>{title}
            </button>
          ))}
        </div>
        <a aria-live="polite" href={'https://www.youtube.com/watch?v=' + film.video} target="_blank" rel="noopener noreferrer">
          <Play size={14} fill="currentColor" aria-hidden="true"/> Watch {film.title}
        </a>
      </div>
    </section>
  )
}
