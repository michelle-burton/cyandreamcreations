import { useLayoutEffect, useRef, useState } from 'react'
import './CardReveal.css'

const light = {
  'House of the Sun': '#ffbc4e',
  'House of the Moon': '#7ce6ff',
  'House of Creation': '#ea93ff',
  'House of the Void': '#8981ff',
  'All four Houses': '#91f5ed',
}

function fromRect(source, target) {
  const x = source.left + source.width / 2 - target.left - target.width / 2
  const y = source.top + source.height / 2 - target.top - target.height / 2
  return `translate(${x}px,${y}px) scale(${source.width / target.width},${source.height / target.height})`
}

export default function CardReveal({ card, index, position, origin, review, onPlace, onClose }) {
  const modal = useRef(null)
  const face = useRef(null)
  const moving = useRef(false)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    const dialog = modal.current
    const panel = face.current
    dialog.showModal()
    let disposed = false
    let flight
    async function open() {
      try {
        await panel.querySelector('img').decode()
      } catch {
        if (!disposed) setFailed(true)
      }
      if (disposed) return
      setLoading(false)
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduce) {
        const start = fromRect(origin, panel.getBoundingClientRect())
        flight = panel.animate([
          { transform: start + (review ? '' : ' rotateY(-180deg)') },
          { transform: review ? 'scale(1.01)' : 'translateY(-3%) scale(.93) rotateY(-150deg) rotateZ(-4deg)', offset:.36 },
          { transform: 'translateY(-1%) scale(1.015) rotateY(5deg)', offset:.83 },
          { transform: 'none' },
        ], {duration:review ? 480 : 1150, easing:'cubic-bezier(.28,.4,.34,1)'})
        flight.onfinish = () => setReady(true)
      } else setReady(true)
      panel.style.visibility = 'visible'
    }
    open()
    return () => {
      disposed = true
      flight?.cancel()
      dialog.close()
    }
  }, [origin, review])

  async function finish(replace = false) {
    if (moving.current) return
    moving.current = true
    if (!replace && ready) {
      const panel = face.current
      const dialog = modal.current
      const target = onPlace()
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        target.getAnimations().forEach(animation => animation.finish())
        const destination = fromRect(target.getBoundingClientRect(), panel.getBoundingClientRect())
        dialog.classList.add('returning')
        target.style.visibility = 'hidden'
        const flight = panel.animate([{transform:'none'}, {transform:destination}],
          {duration:510, easing:'cubic-bezier(.55,0,.24,1)', fill:'forwards'})
        await flight.finished.catch(() => {})
        target.style.visibility = ''
      }
    } else if (!replace && !review) onPlace()
    onClose(replace)
  }

  return <dialog ref={modal} className={'o-reveal' + (ready ? ' revealed' : '')}
    style={{'--glow':light[card.house]}} aria-labelledby="reveal-title" aria-describedby="reveal-message"
    onCancel={event=>{event.preventDefault(); finish()}}>
    <div className="reveal-stage">
      <div className="o-kicker">Card {index+1} of 3</div>
      {loading && <span className="reveal-loading" role="status">Turning your card…</span>}
      <h2 id="reveal-title">{position}<span className="visually-hidden"> — {card.name}</span></h2>
      <div className="reveal-light">
        <div className="reveal-card" ref={face}>
          <div className="reveal-back" aria-hidden="true" />
          <img src={card.art} alt={card.name + ' · ' + card.house} hidden={failed}/>
          {failed && <span>{card.name}</span>}
        </div>
      </div>
      <p id="reveal-message">{card.message}</p>
      <div className="reveal-controls" inert={!ready}>
        {review && <button className="replace-card" onClick={()=>finish(true)}>Replace card</button>}
        <button className="o-action" onClick={()=>finish()}>{review ? 'Back to spread' : 'Continue'}
          <svg width="23" height="18" viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 10h23m-8-8 8 8-8 8"/></svg>
        </button>
      </div>
    </div>
  </dialog>
}
