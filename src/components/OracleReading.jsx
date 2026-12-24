import { useRef, useState } from 'react'
import { houseLight } from './oracleDeck.js'
import './OracleReading.css'

// Keep the author's paragraph breaks. Give long, unbroken responses
// breathing room at sentence boundaries without changing their wording.
function paragraphs(text) {
  return text.split(/\n+/).filter(line => line.trim()).flatMap(line => {
    if (line.length < 400 || !Intl.Segmenter) return line
    const sentences = new Intl.Segmenter('en', { granularity: 'sentence' })
    const parts = ['']
    for (const { segment, index } of sentences.segment(line)) {
      if (parts.at(-1).length >= 210 && line.length - index > 105) parts.push('')
      parts[parts.length - 1] += segment
    }
    return parts
  })
}

function MoonPhases() {
  return <div className="reading-phases" aria-hidden="true">
    <svg width="88" height="20" viewBox="0 0 88 20" fill="currentColor">
      <circle cx="4" cy="10" r="1.5"/><circle cx="84" cy="10" r="1.5"/>
      <path d="M25 4a6 6 0 1 0 0 12 7.8 7.8 0 0 1 0-12M63 4a6 6 0 1 1 0 12 7.8 7.8 0 0 0 0-12"/>
      <circle cx="44" cy="10" r="8" stroke="currentColor" fill="none"/>
      <path d="M44 4Q44.4 9.5 49 10Q44.4 10.5 44 16Q43.6 10.5 39 10Q43.6 9.5 44 4"/>
    </svg>
  </div>
}

function ReadingCards({ cards, positions }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(0)
  const card = cards[index]
  function show(i) {
    setIndex(i)
    if (!dialog.current.open) dialog.current.showModal()
    dialog.current.scrollTop = 0
  }

  return <aside className="reading-scene" aria-label="Your three cards">
    <div className="reading-sky" aria-hidden="true"><div className="eclipse-heart"><i/></div></div>
    <div className="o-cards">
      {cards.map((item,i) => <button key={item.numeral}
        style={{'--light':houseLight[item.house]}} onClick={()=>show(i)}
        aria-haspopup="dialog" aria-label={'Explore '+item.name+' — '+positions[i]}>
        <img src={item.art} alt={item.name}/>
      </button>)}
    </div>
    <p>Choose a card to explore its meaning</p>
    <dialog ref={dialog} className="reading-detail" aria-labelledby="detail-name"
      style={{'--light':houseLight[card.house]}} onClick={e=>{
        if (e.target === dialog.current) dialog.current.close()
      }}>
      <div className="detail-content">
        <button className="detail-close" onClick={()=>dialog.current.close()} aria-label="Back to reading">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2L18 18M2 18L18 2" stroke="currentColor" strokeWidth="1.5"/></svg>
        </button>
        <img key={card.numeral} src={card.art} alt={card.name+' Oracle card'}/>
        <div className="detail-text" aria-live="polite" aria-atomic="true">
          <div className="o-kicker">{positions[index]}</div>
          <h2 id="detail-name">{card.name}</h2>
          <p className="detail-house">{card.house}</p>
          <p>{card.message}</p>
          <p className="detail-reflection">{card.reflection}</p>
          <p>{card.invitation}</p>
        </div>
        <div className="detail-controls">
          <button onClick={()=>show((index+cards.length-1)%cards.length)} aria-label="Previous card">←</button>
          <span>{index+1} of {cards.length}</span>
          <button onClick={()=>show((index+1)%cards.length)} aria-label="Next card">→</button>
        </div>
      </div>
    </dialog>
  </aside>
}

export default function OracleReading({ heading, question, cards, positions, reading, error, onRetry, children }) {
  return <section className="o-results">
    <ReadingCards cards={cards} positions={positions}/>
    <div className="reading-page">
      <header>
        <div className="o-kicker">{reading ? 'From the Void' : 'The Cyan Dream Oracle'}</div>
        <h1 ref={heading} tabIndex="-1" aria-live="polite">{reading?.title || 'Your three cards'}</h1>
        <p>{question}</p>
        <MoonPhases/>
      </header>
      {error && <div role="alert"><p>{error}</p><button className="o-action" onClick={onRetry}>Try again with these cards</button></div>}
      {reading && <>
        <div className="o-story">
          {paragraphs(reading.reading).map((text,i)=><p key={i}>{text}</p>)}
        </div>
        <section className="reading-invitation">
          <h2>A small invitation</h2>
          <p>{reading.invitation}</p>
        </section>
        <section className="reading-reflection">
          <h2>A question to carry</h2>
          <p>{reading.reflection}</p>
        </section>
      </>}
      {children}
      {reading && <p className="o-note">An AI-generated reflection based on the Cyan Dream deck.</p>}
    </div>
  </section>
}
