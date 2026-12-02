import { useEffect, useState } from 'react'
import { productService } from '../../services/productService'
import { getApiError } from '../../services/api'

const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export default function ProductDetailPage({ id, onAddToCart }) {
  const [state, setState] = useState({ status: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    productService.get(id, { signal: controller.signal })
      .then((product) => { if (!controller.signal.aborted) setState({ status: 'success', product }) })
      .catch((error) => { if (!controller.signal.aborted) setState({ status: 'error', message: getApiError(error) }) })
    return () => controller.abort()
  }, [id])

  return <main className="product-detail-page">
    <a className="store-link" href="#/">Volver al catálogo</a>
    {state.status === 'loading' && <p role="status">Cargando producto…</p>}
    {state.status === 'error' && <p role="alert">No se pudo cargar el producto. {state.message}</p>}
    {state.status === 'success' && <article className="product-detail-card">
      <img src={state.product.image_url} alt={state.product.name} />
      <div><p className="store-eyebrow">{state.product.category.name}</p><h1>{state.product.name}</h1>
        <p>{state.product.description}</p><strong>{money.format(Number(state.product.price))}</strong>
        <p>{state.product.stock} en stock</p>
        <button className="store-primary" type="button" onClick={() => onAddToCart(state.product)} disabled={state.product.stock < 1}>Agregar al carrito</button>
      </div>
    </article>}
  </main>
}
