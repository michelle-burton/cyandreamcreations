import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { houseLight } from './oracleDeck.js'
import film from '../assets/oracle/eclipse.mp4'
import still from '../assets/oracle/eclipse.webp'
import './Eclipse.css'

const messages = [
  'The Oracle is listening…',
  'The threads of your story are gathering…',
  'What was, what is, and what may become…',
  'Your reading is taking shape…',
]

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(listener) {
  reducedMotion.addEventListener('change', listener)
  return () => reducedMotion.removeEventListener('change', listener)
}

export default function Eclipse({ cards, heading, origins, ready }) {
  const row = useRef(null)
  const video = useRef(null)
  const [finished, setFinished] = useState(false)
  const [paused, setPaused] = useState(false)
  const reduce = useSyncExternalStore(subscribe, () => reducedMotion.matches)
  const stillMode = reduce || paused

  function toggleMotion() {
    if (paused) video.current?.play().catch(() => {})
    else video.current?.pause()
    setPaused(!paused)
  }

  useLayoutEffect(() => {
    if (reducedMotion.matches || !row.current) return
    window.scrollTo({top:0, behavior:'instant'})
    const flights = []
    for (const [i, image] of [...row.current.querySelectorAll('img')].entries()) {
      const start = origins.current[i]
      if (!start) continue
      const end = image.getBoundingClientRect()
      const from = 'translate(' + (start.left-end.left) + 'px,' + (start.top-end.top) + 'px) scale(' + start.width/end.width + ')'
      flights.push(image.animate([{transform:from},{transform:'none'}], {
        duration:800, easing:'cubic-bezier(.22,.74,.22,1)'
      }))
    }
    return () => flights.forEach(flight => flight.cancel())
  }, [origins])

  // Results mount immediately behind the departing scene. Never gate the API on media playback.
  if (finished || (ready && stillMode)) return null
  return <section className={'eclipse' + (ready ? ' eclipse-arrival' : '') + (paused ? ' eclipse-paused' : '')}
    aria-hidden={ready} onAnimationEnd={event=>{
      if (event.animationName === 'eclipse-depart') setFinished(true)
    }}>
    {!ready && <h1 className="visually-hidden" ref={heading} tabIndex="-1">Preparing your personal reading…</h1>}
    <div className="eclipse-sky" aria-hidden="true">
      <img src={still} alt=""/>
      {!reduce && <video ref={video} src={film} poster={still} autoPlay={!paused} muted playsInline loop
        onError={event=>{event.currentTarget.hidden=true}}/>}
    </div>
    <div className="eclipse-spread" ref={row}>
      {cards.map(card => <img key={card.numeral} src={card.art} alt={card.name + ', ' + card.house}
        style={{'--light':houseLight[card.house]}} />)}
    </div>
    <div className="eclipse-messages" aria-hidden="true">
      {messages.map((text,i) => <p key={text} style={{animationDelay:i*5+'s'}}>{text}</p>)}
    </div>
    <div className="eclipse-heart" aria-hidden="true"><i/></div>
    {!reduce && !ready && <button className="eclipse-toggle" onClick={toggleMotion}>
      {paused ? 'Resume motion' : 'Pause motion'}
    </button>}
  </section>
}
