import { useEffect, useState } from 'react'
import ProductCard from '../ProductCard/ProductCard'
import { getApiError } from '../../services/api'
import { categoryService } from '../../services/categoryService'
import { productService } from '../../services/productService'

export default function CatalogPage({ notice }) {
  const [request, setRequest] = useState({ status: 'loading' })
  const [retry, setRetry] = useState(0)
  const [categories, setCategories] = useState([])
  const [categoryError, setCategoryError] = useState('')
  const [category, setCategory] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [actionError, setActionError] = useState('')
  const [actionNotice, setActionNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    categoryService.list({ signal: controller.signal })
      .then((items) => { if (!controller.signal.aborted) setCategories(items) })
      .catch((error) => {
        if (!controller.signal.aborted) setCategoryError(getApiError(error))
      })
    return () => controller.abort()
  }, [retry])

  useEffect(() => {
    const controller = new AbortController()
    productService.list({ signal: controller.signal, params: category ? { category } : undefined })
      .then((products) => {
        if (!controller.signal.aborted) setRequest({ status: 'success', products })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setRequest({ status: 'error', message: getApiError(error) })
      })
    return () => controller.abort()
  }, [category, retry])

  function retryRequests() {
    setCategoryError('')
    setRequest({ status: 'loading' })
    setRetry((attempt) => attempt + 1)
  }

  function changeCategory(event) {
    setRequest({ status: 'loading' })
    setCategory(event.target.value)
  }

  async function remove(product) {
    if (!window.confirm('¿Eliminar «' + product.name + '»?')) return
    setDeleting(product.id)
    setActionError('')
    setActionNotice('')
    try {
      await productService.remove(product.id)
      setRequest((current) => current.status === 'success'
        ? { ...current, products: current.products.filter((item) => item.id !== product.id) }
        : current)
      setActionNotice('Producto eliminado.')
    } catch (error) {
      setActionError(getApiError(error))
    } finally {
      setDeleting(null)
    }
  }

  return (
    <main className="catalog-main">
      <div className="catalog-heading">
        <h1>Catálogo de productos</h1>
        <a href="#/nuevo" className="catalog-button">Nuevo producto</a>
      </div>
      <div className="catalog-filter">
        <label htmlFor="category-filter">Categoría</label>
        <select id="category-filter" disabled={deleting !== null} value={category} onChange={changeCategory}>
          <option value="">Todas las categorías</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      {categoryError && <p className="catalog-state" role="alert">No se pudieron cargar las categorías. {categoryError} <button onClick={retryRequests}>Reintentar</button></p>}
      {(actionNotice || notice) && <p className="catalog-notice" role="status">{actionNotice || notice}</p>}
      {actionError && <p className="catalog-state" role="alert">{actionError}</p>}
      {request.status === 'loading' && <p role="status">Cargando productos…</p>}
      {request.status === 'error' && (
        <section className="catalog-state" role="alert">
          <p>{request.message}</p>
          <button onClick={retryRequests}>Reintentar</button>
        </section>
      )}
      {request.status === 'success' && (
        <>
          <p className="catalog-count">{request.products.length} {request.products.length === 1 ? 'producto' : 'productos'}</p>
          {request.products.length === 0
            ? <p className="catalog-state">No hay productos para mostrar.</p>
            : <div className="catalog-grid">
                {request.products.map((product) => <ProductCard key={product.id} product={product} onRemove={remove} deleting={deleting} />)}
              </div>}
        </>
      )}
    </main>
  )
}
