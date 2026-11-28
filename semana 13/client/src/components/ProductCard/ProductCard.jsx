const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export default function ProductCard({ product, onRemove, deleting }) {
  return (
    <article className="catalog-card">
      <img src={product.image_url} alt={product.name} />
      <div className="catalog-card-body">
        <small title={product.category.description}>{product.category.name}</small>
        <h2>{product.name}</h2>
        <p>{product.description}</p>
        <div className="catalog-card-price">
          <strong>{money.format(Number(product.price))}</strong>
          <span>{product.stock} en stock</span>
        </div>
        <div className="catalog-card-actions">
          <a href={'#/editar/' + product.id}>Editar</a>
          <button type="button" onClick={() => onRemove(product)} disabled={deleting !== null}>
            {deleting === product.id ? 'Eliminando…' : 'Eliminar'}
          </button>
        </div>
      </div>
    </article>
  )
}
