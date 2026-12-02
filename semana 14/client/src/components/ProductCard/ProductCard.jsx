const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export default function ProductCard({ product, onRemove, onAddToCart, deleting, canManage }) {
  return (
    <article className="catalog-card">
      <img src={product.image_url} alt={product.name} />
      <div className="catalog-card-body">
        <small title={product.category.description}>{product.category.name}</small>
        <h2>{product.name}</h2>
        <p>{product.description}</p>
        <a className="store-link" href={'#/productos/' + product.id}>Ver detalle</a>
        <div className="catalog-card-price"><strong>{money.format(Number(product.price))}</strong><span>{product.stock} en stock</span></div>
        <button className="store-primary card-add" type="button" onClick={() => onAddToCart(product)} disabled={product.stock < 1}>Agregar al carrito</button>
        {canManage && <div className="catalog-card-actions"><a href={'#/editar/' + product.id}>Editar</a><button type="button" onClick={() => onRemove(product)} disabled={deleting !== null}>{deleting === product.id ? 'Eliminando…' : 'Eliminar'}</button></div>}
      </div>
    </article>
  )
}
