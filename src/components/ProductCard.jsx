import { formatPrice, getProductStatus, isPurchasable } from '../data/products.js'

function ProductCard({ product, onQuickView }) {
  const portrait = new URL(`../assets/collection/${product.id}.webp`, import.meta.url).href
  return (
    <article className="collection-piece">
      <button type="button" onClick={() => onQuickView(product)} aria-label={`Quick view ${product.name}`}>
        <img src={portrait} alt={product.name} loading="lazy" />
        {!isPurchasable(product) && <span className="piece-status">{getProductStatus(product).label}</span>}
        <span className="piece-preview">Quick view</span>
      </button>
      <h3>
        <a href={`#product/${product.id}`}>{product.name.replace(/ Sun Catcher$/, '')}</a>
        <span>{formatPrice(product.price).replace(/\.00$/, '')}</span>
      </h3>
    </article>
  )
}

export default ProductCard
