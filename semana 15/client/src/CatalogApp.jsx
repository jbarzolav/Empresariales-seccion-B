import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import CatalogPage from './components/CatalogPage/CatalogPage'
import ProductForm from './components/ProductForm/ProductForm'
import ProductDetailPage from './components/ProductDetailPage/ProductDetailPage'
import { authService } from './services/authService'
import { orderService } from './services/orderService'
import { getApiError } from './services/api'
import './catalog.css'

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}
const currentRoute = () => window.location.hash
function readCart() {
  try { return JSON.parse(localStorage.getItem('estudio-norte-cart') || '[]') }
  catch { return [] }
}
const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

function AccessPage({ mode, onAuthenticated }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const registering = mode === 'register'
  async function submit(event) {
    event.preventDefault(); setError(''); setSaving(true)
    try {
      const user = registering ? await authService.register({ email, password }) : await authService.login({ email, password })
      onAuthenticated(user)
      window.location.hash = '/'
    } catch (cause) { setError(getApiError(cause)) }
    finally { setSaving(false) }
  }
  return <main className="account-page"><section className="account-card">
    <p className="store-eyebrow">ESTUDIO NORTE · CUENTA</p><h1>{registering ? 'Crea tu cuenta' : 'Ingresa a tu cuenta'}</h1>
    <p>La API valida tus credenciales y devuelve tu identidad junto con tokens de acceso y refresco.</p>
    <form onSubmit={submit}><label htmlFor="account-email">Correo electrónico</label>
      <input id="account-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label htmlFor="account-password">Contraseña</label>
      <input id="account-password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
      {error && <p className="account-error" role="alert">{error}</p>}
      <button className="store-primary" disabled={saving}>{saving ? 'Procesando…' : registering ? 'Crear cuenta' : 'Iniciar sesión'}</button>
    </form>
    <p className="account-switch">{registering ? '¿Ya tienes cuenta?' : '¿Primera vez aquí?'} <a href={registering ? '#/login' : '#/registro'}>{registering ? 'Inicia sesión' : 'Crear cuenta'}</a></p>
  </section></main>
}

function CartPage({ cart, user, onQuantity, onRemove, onCheckout, checkoutError, checkingOut }) {
  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)
  return <main className="cart-page">
    <div className="store-section-heading"><div><p className="store-eyebrow">ESTUDIO NORTE · PEDIDO</p><h1>Tu carrito</h1></div><a className="store-link" href="#/">Seguir explorando</a></div>
    {cart.length === 0 ? <section className="cart-empty"><h2>Tu carrito está vacío</h2><p>Agrega productos desde el catálogo para conservarlos entre visitas.</p><a className="store-primary" href="#/">Ver catálogo</a></section> : <>
      <div className="cart-list">{cart.map((item) => <article className="cart-item" key={item.id}>
        <img src={item.image_url} alt="" /><div className="cart-item-info"><h2>{item.name}</h2><p>{money.format(Number(item.price))} por unidad</p><button className="store-link" onClick={() => onRemove(item.id)}>Quitar</button></div>
        <label className="quantity-control">Cantidad <input type="number" min="1" max={item.stock || 99} value={item.quantity} onChange={(e) => onQuantity(item.id, Number(e.target.value))} /></label>
        <strong>{money.format(Number(item.price) * item.quantity)}</strong>
      </article>)}</div>
      <section className="cart-total"><span>Total provisional</span><strong>{money.format(total)}</strong></section>
      <p className="cart-note">El servidor volverá a calcular los precios y validar el stock al crear el pedido.</p>
      {checkoutError && <p className="account-error" role="alert">{checkoutError}</p>}
      {user ? <button className="store-primary" onClick={onCheckout} disabled={checkingOut}>{checkingOut ? 'Confirmando…' : 'Confirmar pedido'}</button> : <p>Para confirmar el pedido, <a href="#/login">inicia sesión</a>.</p>}
    </>}
  </main>
}

function MyOrdersPage({ user }) {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { orderService.list().then(setOrders).catch((cause) => setError(getApiError(cause))) }, [])
  return <main className="cart-page"><div className="store-section-heading"><div><p className="store-eyebrow">ESTUDIO NORTE · CUENTA</p><h1>Mis pedidos</h1></div><a className="store-link" href="#/">Catálogo</a></div>
    {!user ? <p>Inicia sesión para consultar tus pedidos.</p> : error ? <p className="account-error" role="alert">{error}</p> : orders.length === 0 ? <p>Aún no tienes pedidos.</p> : <div className="cart-list">{orders.map((order) => <article className="cart-item" key={order.id}><div className="cart-item-info"><h2>Pedido #{order.id}</h2><p>{new Date(order.created_at).toLocaleString('es-PE')} · {order.status}</p>{order.items.map((item) => <p key={item.id}>{item.quantity} × {item.product_name} · {money.format(Number(item.unit_price))}</p>)}</div><strong>{money.format(Number(order.total))}</strong></article>)}</div>}
  </main>
}

export default function CatalogApp() {
  const route = useSyncExternalStore(subscribe, currentRoute)
  const editId = /^#\/editar\/(\d+)$/.exec(route)?.[1]
  const detailId = /^#\/productos\/(\d+)$/.exec(route)?.[1]
  const [notice, setNotice] = useState('')
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState(readCart)
  const [checkoutError, setCheckoutError] = useState('')
  const [checkingOut, setCheckingOut] = useState(false)
  const itemCount = useMemo(() => cart.reduce((total, item) => total + item.quantity, 0), [cart])
  useEffect(() => { authService.me().then(setUser).catch(() => setUser(null)) }, [])
  useEffect(() => {
    const onExpired = () => {
      setUser(null)
      setNotice('La sesión expiró. Inicia sesión nuevamente.')
    }
    window.addEventListener('auth:expired', onExpired)
    return () => window.removeEventListener('auth:expired', onExpired)
  }, [])
  useEffect(() => { localStorage.setItem('estudio-norte-cart', JSON.stringify(cart)) }, [cart])
  function addToCart(product) {
    if (product.stock < 1) { setNotice('Este producto no tiene existencias.'); return }
    setCart((items) => {
      const found = items.find((item) => item.id === product.id)
      if (found) return items.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item)
      return [...items, { ...product, quantity: 1 }]
    })
    setNotice('Producto agregado al carrito.')
  }
  function setQuantity(id, quantity) {
    if (!Number.isFinite(quantity) || quantity < 1) return
    setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: Math.min(quantity, item.stock || quantity) } : item))
  }
  function saved(message) { setNotice(message); window.location.hash = '/' }
  async function signOut() { try { await authService.logout() } catch {} finally { setUser(null); setNotice('Sesión cerrada.') } }
  async function checkout() {
    setCheckoutError(''); setCheckingOut(true)
    try {
      const order = await orderService.create(cart.map((item) => ({ product_id: item.id, quantity: item.quantity })))
      setCart([]); setNotice(`Pedido #${order.id} confirmado.`); window.location.hash = '/mis-pedidos'
    } catch (cause) { setCheckoutError(getApiError(cause)) }
    finally { setCheckingOut(false) }
  }
  return <div className="catalog-app">
    <header className="store-header"><a className="store-brand" href="#/">Estudio <span>Norte</span></a>
      <nav className="store-nav"><a href="#/">Catálogo</a><a href="#/carrito">Carrito <span className="cart-count">{itemCount}</span></a>{user && <a href="#/mis-pedidos">Mis pedidos</a>}</nav>
      <div className="account-nav">{user ? <><span className="account-name">{user.email}</span><button className="store-link" onClick={signOut}>Cerrar sesión</button></> : <a href="#/login">Iniciar sesión</a>}</div>
    </header>
    {(route === '#/login' || route === '#/registro') ? <AccessPage key={route} mode={route === '#/registro' ? 'register' : 'login'} onAuthenticated={setUser} />
      : detailId ? <ProductDetailPage id={detailId} onAddToCart={addToCart} />
      : route === '#/carrito' ? <CartPage cart={cart} user={user} onQuantity={setQuantity} onRemove={(id) => setCart((items) => items.filter((item) => item.id !== id))} onCheckout={checkout} checkoutError={checkoutError} checkingOut={checkingOut} />
        : route === '#/mis-pedidos' ? <MyOrdersPage user={user} />
          : (route === '#/nuevo' || editId) ? <ProductForm key={route} id={editId} onSaved={saved} />
            : <CatalogPage notice={notice} user={user} onAddToCart={addToCart} />}
    <footer className="store-footer">Estudio Norte · Comercio electrónico · Semana 15</footer>
  </div>
}
