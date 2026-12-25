import { useState } from 'react'
import { formatPrice, getProductStatus, isPurchasable } from '../data/products.js'
import { pieceStories } from '../data/pieceStories.js'
import { cards, houseLight } from './oracleDeck.js'
import PieceGallery from './PieceGallery.jsx'
import './ProductDetail.css'

function PieceReflection({ story, card, landscape }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <section className="piece-reflection" aria-labelledby="reflection-title"
      style={{ '--landscape': `url("${landscape}")`, '--aura': houseLight[card.house] }}>
      <div className="piece-words">
        <div className="piece-eyebrow">A question from {card.house.replace('House of ', '')}</div>
        <h2 id="reflection-title">{story.question}</h2>
        <div className="piece-message" aria-live="polite" aria-atomic="true">
          <p hidden={revealed}>{story.story}</p>
          <p hidden={!revealed}><q>{card.message}</q> {story.prompt}</p>
        </div>
        <a className="piece-oracle" href="/">Enter the Oracle
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20L20 4M5 4h15v15" /></svg>
        </a>
      </div>
      <button className="piece-card" type="button" aria-pressed={revealed}
        aria-label={`${card.name} · ${revealed ? 'Return to the story' : 'Reveal the message'}`} onClick={() => setRevealed(!revealed)}>
        <span><img src={card.art} alt={`${card.numeral} · ${card.name}`} width="750" height="1050" /></span>
        <small>{revealed ? 'Return to the story' : 'Reveal the message'}</small>
      </button>
    </section>
  )
}

export default function ProductDetail({ product, onAddToCart }) {
  const story = pieceStories[product.id]
  const card = cards.find(entry => entry.name === story?.card)
  const house = product.house.toLowerCase()
  const icon = new URL(`../assets/pieces/${house}-icon.webp`, import.meta.url).href
  const landscape = new URL(`../assets/pieces/${house}.webp`, import.meta.url).href
  const name = product.name.replace(/ Sun Catcher$/, '')
  const split = name.lastIndexOf(' ')
  const canPurchase = isPurchasable(product)
  const status = getProductStatus(product)

  return (
    <main className="product-detail-page piece-detail" id="top" data-house={house}>
      <section className="piece-main" aria-labelledby="product-detail-title">
        <PieceGallery product={product} />
        <div className="piece-buy">
          <div className="piece-eyebrow"><img src={icon} alt="" />{card?.house ?? product.house}</div>
          <h1 id="product-detail-title">
            {split > 0 ? <>{name.slice(0, split)} <em>{name.slice(split + 1)}</em></> : name}
            <span>Sun catcher</span>
          </h1>
          <div className="piece-price">
            <b>{formatPrice(product.price)}</b>
            <span>{canPurchase ? 'Handmade · One of a kind' : status.message}</span>
          </div>
          <p className="piece-intro">{story?.intro ?? product.shortDescription}</p>
          <button className="piece-add" type="button" onClick={() => onAddToCart(product)} disabled={!canPurchase}>
            {canPurchase && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l1.6 14H3.4L5 7zM9 9V5a3 3 0 0 1 6 0v4" /></svg>}
            {canPurchase ? 'Add to bag' : status.label}
          </button>
          <details>
            <summary>{product.id === 'radiance-within' ? 'Materials & dimensions' : 'Materials & details'}</summary>
            <ul>{product.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
          </details>
          <details>
            <summary>Shipping &amp; returns</summary>
            <p>U.S. shipping is $9.95. Ready-to-ship pieces usually mail within 1–3 business days.
              For returns, contact us within 14 days of delivery.</p>
            <p><a href="#shipping">Shipping details</a> · <a href="#returns">Return policy</a></p>
          </details>
        </div>
      </section>
      {card && <PieceReflection story={story} card={card} landscape={landscape} />}
    </main>
  )
}
