import { useEffect, useState } from 'react'
import { getApiError } from '../../services/api'
import { categoryService } from '../../services/categoryService'
import { productService } from '../../services/productService'

const empty = { name: '', description: '', category_id: '', price: '', stock: '', image: '' }

export default function ProductForm({ id, onSaved }) {
  const [fields, setFields] = useState(empty)
  const [options, setOptions] = useState({ status: 'loading' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const query = { signal: controller.signal }
    Promise.all([categoryService.list(query), id ? productService.get(id, query) : null])
      .then(([items, product]) => {
        if (controller.signal.aborted) return
        if (product) {
          setFields({
            name: product.name, description: product.description, category_id: String(product.category.id),
            price: product.price, stock: String(product.stock), image: product.image,
          })
        }
        setOptions({ status: 'success', items })
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setOptions({ status: 'error', message: getApiError(failure) })
      })
    return () => controller.abort()
  }, [id])

  function change(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
  }

  async function save(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = { ...fields, category_id: Number(fields.category_id), stock: Number(fields.stock) }
      if (id) await productService.update(id, payload)
      else await productService.create(payload)
      onSaved(id ? 'Producto actualizado.' : 'Producto creado.')
    } catch (failure) {
      setError(getApiError(failure))
      setSaving(false)
    }
  }

  return (
    <main className="catalog-main catalog-form-page">
      <a href="#/">Volver al catálogo</a>
      <h1>{id ? 'Editar producto' : 'Nuevo producto'}</h1>
      {options.status === 'loading' && <p role="status">Cargando formulario…</p>}
      {options.status === 'error' && <p role="alert">{options.message}</p>}
      {options.status === 'success' && (
        <form className="catalog-form" onSubmit={save}>
          <fieldset disabled={saving}>
            <label>Nombre<input name="name" value={fields.name} onChange={change} required maxLength={160} /></label>
            <label><span id="form-category-label">Categoría</span><select aria-labelledby="form-category-label" name="category_id" value={fields.category_id} onChange={change} required>
              <option value="">Selecciona una categoría</option>
              {options.items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select></label>
            <label className="full">Descripción<textarea name="description" value={fields.description} onChange={change} required rows={3} /></label>
            <label>Precio (S/)<input name="price" type="number" value={fields.price} onChange={change} required min="0" max="99999999.99" step="0.01" /></label>
            <label>Existencias<input name="stock" type="number" value={fields.stock} onChange={change} required min="0" step="1" /></label>
            <label className="full">URL o ruta de la imagen<input name="image" value={fields.image} onChange={change} required maxLength={500} placeholder="https://ejemplo.com/imagen.png" /></label>
            <div className="full catalog-form-actions">
              <button type="submit">{saving ? 'Guardando…' : 'Guardar producto'}</button>
              <a href="#/">Cancelar</a>
            </div>
          </fieldset>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </main>
  )
}



