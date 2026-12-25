import { formatPrice, getProductStatus, isPurchasable } from '../data/products.js'

function ProductCard({ product, onQuickView }) {
  const portrait = new URL(`../assets/collection/${product.id}.webp`, import.meta.url).href
  return (
    <article className="collection-piece">
      <div className="piece-portrait">
        <a href={`#product/${product.id}`}>
          <img src={portrait} alt={product.name} loading="lazy" />
          {!isPurchasable(product) && <span className="piece-status">{getProductStatus(product).label}</span>}
        </a>
        <button className="piece-preview" type="button" onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.name}`}>Quick view</button>
      </div>
      <h3>
        <a href={`#product/${product.id}`}>{product.name.replace(/ Sun Catcher$/, '')}</a>
        <span>{formatPrice(product.price).replace(/\.00$/, '')}</span>
      </h3>
    </article>
  )
}

export default ProductCard
