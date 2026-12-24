import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { cards } from './oracleDeck.js'
import CardReveal from './CardReveal.jsx'
import Eclipse from './Eclipse.jsx'
import './OraclePage.css'

const positions = ['What shaped this', 'What is present', 'What is emerging']

function shuffled() {
  const deck = [...cards]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

function Arrow({ back = false }) {
  return <svg aria-hidden="true" width="25" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d={back ? 'M25 10H2m8-8-8 8 8 8' : 'M1 10h23m-8-8 8 8-8 8'} />
  </svg>
}

export default function OraclePage() {
  const [stage, setStage] = useState('ask')
  const [deck, setDeck] = useState(shuffled)
  const [selected, setSelected] = useState([null, null, null])
  const [reveal, setReveal] = useState(null)
  const slots = useRef(null)
  const [reading, setReading] = useState(null)
  const [error, setError] = useState('')
  const origins = useRef(null)
  const [question, setQuestion] = useState('')
  const heading = useRef(null)
  const input = useRef(null)
  const requestLock = useRef(false)
  const next = selected.indexOf(null)
  const complete = next === -1
  const privacy = 'When you request your reading, your question and three cards are sent to OpenAI for a personalized reflection.'
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({top:0, behavior:'instant'})
  }, [stage])

  function reset() {
    setDeck(shuffled())
    setSelected([null, null, null])
    setReading(null)
    setError('')
    setQuestion('')
    setStage('ask')
  }

  function openCard(event, card, index, review = false) {
    if (reveal) return
    setReveal({ card, index, review, origin: event.currentTarget.getBoundingClientRect() })
  }

  function placeCard() {
    const { card, index, review } = reveal
    if (!review) {
      // Measure the destination after the third selection expands the spread.
      const spread = [...selected]
      spread[index] = card
      flushSync(() => setSelected(spread))
      if (!spread.includes(null)) window.scrollTo({top:0, behavior:'instant'})
      else slots.current.scrollIntoView({block:'nearest', behavior:'instant'})
    }
    return slots.current.children[index].querySelector('img')
  }

  function closeCard(replace) {
    const { index } = reveal
    flushSync(() => {
      if (replace) setSelected(current => current.map((card, i) => i === index ? null : card))
      setReveal(null)
    })
    heading.current.focus({preventScroll:true})
    if (replace) slots.current.scrollIntoView({block:'nearest', behavior:'instant'})
  }

  async function interpret() {
    if (!complete || !question.trim() || requestLock.current) return
    origins.current = Array.from(slots.current?.querySelectorAll('img') || [], img => img.getBoundingClientRect())
    setStage('waiting')
    requestLock.current = true
    setError('')
    try {
      const response = await fetch('/api/oracle-reading', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question:question.trim(), cardIds:selected.map(card => card.numeral)}),
        signal:AbortSignal.timeout(50000),
      })
      if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Your personal reading is unavailable. You can still explore the cards below.')
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Please try your reading again.')
      setReading(result)
    } catch (reason) {
      setError(reason.name === 'TimeoutError' ? 'Your reading took too long. Try again with the same three cards.' : reason.message)
    } finally {
      requestLock.current = false
      setStage('reading')
    }
  }

  return <main className={'sanctuary sanctuary-' + stage}>
    <div className="sanctuary-art" aria-hidden="true" />
    <nav aria-label="Oracle navigation">
      <a href="/#houses"><Arrow back />Four Houses</a>
      <a href="/shop">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4.5 7.5h15l1.5 14H3zM8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>
        Shop the Collection
      </a>
    </nav>

    {stage === 'ask' && <section className="oracle-prompt">
      <h1 ref={heading} tabIndex="-1">Three-card reading</h1>
      <p>Type your question, then choose three cards.</p>
      <form onSubmit={e => {e.preventDefault(); if(question.trim()) setStage('draw')}}>
        <div className="o-field-label">
          <label htmlFor="intention">Your question</label>
          {!question.trim() && <button type="button" onClick={()=>{
            setQuestion('What am I ready to let go of?')
            input.current.focus()
          }}>Use an example</button>}
        </div>
        <textarea id="intention" ref={input} required maxLength={600} rows={3} value={question} onChange={e=>setQuestion(e.target.value)}
          placeholder="Type your question here…" aria-describedby="privacy"/>
        <button className="o-action" disabled={!question.trim()}>Continue to the cards <Arrow/></button>
        <p className="o-note" id="privacy">{privacy}</p>
      </form>
    </section>}

    {stage === 'draw' && <section className={'oracle-table' + (complete ? ' spread-ready' : '')}>
      <div className="o-kicker">The Cyan Dream Oracle</div>
      <h1 ref={heading} tabIndex="-1" aria-live="polite">{complete ? 'Your three cards' : 'Choose card ' + (next+1) + ' of 3'}</h1>
      <div className="o-intention"><span>{question}</span><button onClick={()=>setStage('ask')}>Edit question</button></div>
      <div className="o-slots" ref={slots}>
        {positions.map((position,i) => <div key={position} className={i===next ? 'awaiting' : ''}>
          <span>{position}</span>
          {selected[i] ? <button onClick={e=>openCard(e,selected[i],i,true)} aria-label={'View or replace '+selected[i].name}>
            <img src={selected[i].art} alt=""/><span>{selected[i].name}</span>
          </button> : <div className="o-empty" aria-hidden="true">{i+1}</div>}
        </div>)}
      </div>
      {complete ? <div className="o-submit">
        <p>Tap a card to view or replace it.</p>
        <button className="o-action" onClick={interpret}>Reveal my reading <Arrow/></button>
        <p className="o-note">{privacy}</p>
      </div> : <>
        <p className="o-hint">Pick a face-down card for <em>{positions[next].toLowerCase()}</em>.</p>
        <div className="o-deck">{deck.map((card,i)=><button key={card.numeral}
          aria-label={'Choose face-down card '+(i+1)} disabled={selected.includes(card)} onClick={e=>openCard(e,card,next)} />)}</div>
      </>}
    </section>}

    {reveal && <CardReveal {...reveal} position={positions[reveal.index]} onPlace={placeCard} onClose={closeCard} />}

    {(stage === 'waiting' || reading) && <Eclipse cards={selected} heading={heading} origins={origins} ready={!!reading}/>}

    {stage === 'reading' && <section className="o-results">
      <div className="o-kicker">The Cyan Dream Oracle</div>
      <h1 ref={heading} tabIndex="-1" aria-live="polite">{reading?.title || 'Your three cards'}</h1>
      <p className="o-quote">{question}</p>
      {error && <div role="alert"><p>{error}</p><button className="o-action" onClick={interpret}>Try again with these cards</button></div>}
      <div className="o-cards">
        {selected.map((card,i)=><article key={card.numeral}>
          <p className="o-position">{positions[i]}</p>
          <img src={card.art} alt={card.name+' Oracle card'}/>
          <h2>{card.name}</h2>
          <p className="o-house">{card.house}</p>
          <p>{card.message}</p>
          <details><summary>Reflect on this card</summary><p>{card.reflection}</p><p>{card.invitation}</p></details>
        </article>)}
      </div>
      {reading && <div className="o-story">
        <h2>How the cards connect</h2>
        <p>{reading.reading}</p>
        <h2>A small invitation</h2>
        <p>{reading.invitation}</p>
        <h2>A question to carry</h2>
        <p className="o-quote">{reading.reflection}</p>
        <p className="o-note">An AI-generated reflection based on the Cyan Dream deck.</p>
      </div>}
      <button className="o-action" onClick={reset}>Ask another question <Arrow/></button>
    </section>}
  </main>
}
