import { useState } from 'react'
import products, { applyProductAvailability } from '../data/products.js'
import ProductCard from './ProductCard.jsx'

const houses = ['All pieces', 'Sun', 'Moon', 'Creation', 'Void']
const firstRow = ['solar-radiance', 'midnight-wings', 'best-friends-light']
const collection = [...products].sort((a, b) => order(a) - order(b))

function order(product) {
  return firstRow.includes(product.id) ? firstRow.indexOf(product.id) : firstRow.length
}

function ProductGrid({ onQuickView, availability }) {
  const [house, setHouse] = useState(houses[0])
  const pieces = collection.filter(product => house === houses[0] || product.house === house)
  return (
    <section className="collection" id="shop" aria-labelledby="collection-title">
      <h2 id="collection-title">The Collection</h2>
      <div className="house-filters" role="group" aria-label="Filter by House">
        {houses.map(label =>
          <button type="button" key={label} aria-pressed={house === label} onClick={() => setHouse(label)}>
            {label !== houses[0] && <span aria-hidden="true" className={'sigil sigil-' + label.toLowerCase()} />}
            {label}
          </button>
        )}
      </div>
      <p className="visually-hidden" role="status">{pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'} shown</p>
      <div className="collection-gallery">
        {pieces.map(product => (
          <ProductCard key={product.id} product={applyProductAvailability(product, availability)} onQuickView={onQuickView} />
        ))}
      </div>
    </section>
  )
}

export default ProductGrid
