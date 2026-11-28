import { useState, useSyncExternalStore } from 'react'
import CatalogPage from './components/CatalogPage/CatalogPage'
import ProductForm from './components/ProductForm/ProductForm'
import './catalog.css'

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

const currentRoute = () => window.location.hash

export default function CatalogApp() {
  const route = useSyncExternalStore(subscribe, currentRoute)
  const editId = /^#\/editar\/(\d+)$/.exec(route)?.[1]
  const [notice, setNotice] = useState('')

  function saved(message) {
    setNotice(message)
    window.location.hash = '/'
  }

  return (
    <div className="catalog-app">
      <header className="catalog-header"><a href="#/">Estudio Norte</a><a href="#/">Catálogo</a></header>
      {(route === '#/nuevo' || editId)
        ? <ProductForm key={route} id={editId} onSaved={saved} />
        : <CatalogPage notice={notice} />}
    </div>
  )
}
