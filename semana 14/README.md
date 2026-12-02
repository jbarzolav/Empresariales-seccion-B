# Laboratorio 14 — Catálogo con identidad y carrito

El catálogo Estudio Norte parte de la copia de Semana 12. Se conservan la aplicación Django de exámenes y su API. El cliente React abre el catálogo en `/` y mantiene QuizLab en `/quiz/`.

## Iniciar el servidor

Desde la raíz de Semana 14, en PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe src\manage.py migrate
.\.venv\Scripts\python.exe src\manage.py seed_catalog
.\.venv\Scripts\python.exe src\manage.py runserver 127.0.0.1:8000
```

Si el entorno virtual ya existe y funciona, omite su creación. El comando `seed_catalog` añade tres categorías y ocho productos con imágenes locales. Para entrar en `/admin/`, crea un usuario local con `manage.py createsuperuser`. Los valores de configuración sensibles se reciben por el entorno.

## Iniciar el cliente

En otra terminal, desde Semana 14:

```powershell
Set-Location client
npm ci
npm run dev
```

Abre el catálogo en http://127.0.0.1:5173/. La URL base de Axios es http://127.0.0.1:8000/api/. Para usar otros puertos, configura `CATALOG_CLIENT_ORIGIN` con el origen exacto de Vite en la terminal del servidor y `VITE_API_URL` con la URL base en la terminal del cliente. La configuración de referencia está en `client/.env.example`.

## Separación de responsabilidades

- `src/catalog/models.py` y sus migraciones gestionan Category y Product en SQLite.
- `src/catalog/admin.py` configura listados, búsqueda y filtros. `serializers.py` devuelve la categoría anidada y recibe `category_id` para escritura.
- `src/catalog/views.py` y `urls.py` publican los recursos y el filtro por categoría.
- `client/src/services/` concentra las peticiones. Las tarjetas y el formulario usan los resultados de los servicios.
- `client/src/components/ProductForm/` reutiliza el formulario controlado para el alta y la edición. La eliminación actualiza el estado tras la respuesta del servidor.

## API del catálogo

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/api/catalog/products/` | Productos con categoría anidada |
| GET | `/api/catalog/products/?category={id}` | Productos de una categoría |
| POST | `/api/catalog/products/` | Crea un producto (201) |
| GET, PATCH, DELETE | `/api/catalog/products/{id}/` | Consulta, edición y borrado (200, 200, 204) |
| GET, POST | `/api/catalog/categories/` | Lista y crea categorías (200, 201) |
| GET, PATCH, DELETE | `/api/catalog/categories/{id}/` | Consulta, edición y borrado (200, 200, 204) |
 
Una categoría con productos devuelve HTTP 409 al intentar eliminarla. La imagen admite una URL HTTP/HTTPS o una ruta local bajo `/static/catalog/`. Los endpoints CRUD corresponden a la práctica local con datos de ejemplo.
## Semana 14 — tienda, identidad, carrito y pedidos

La aplicación React de Estudio Norte consulta el catálogo del API Django. Django también publica la plantilla HTML de la tienda en `/api/catalog/`. La base SQLite contiene tres categorías y ocho productos de ejemplo.

### Pedidos y existencias

`Order` registra usuario, fecha y estado; `OrderItem` conserva producto, cantidad y precio unitario al momento del pedido. El administrador presenta las líneas dentro del formulario del pedido. El `POST /api/catalog/orders/` requiere autenticación, recalcula los precios desde la base, descuenta el stock dentro de `transaction.atomic()` y devuelve el pedido. El listado `GET /api/catalog/orders/` filtra por el usuario autenticado. Si el stock no alcanza, responde HTTP 409 y la transacción revierte sus cambios.

### Identidad

`POST /api/auth/login/` valida credenciales con Django y devuelve usuario y token de DRF. `POST /api/auth/register/` crea el usuario y emite un token; `GET /api/auth/me/` consume la identidad y `POST /api/auth/logout/` revoca el token. React guarda el token en `localStorage` y lo envía como `Authorization: Token …`. El catálogo se puede consultar sin iniciar sesión; los pedidos requieren identidad.

### Cliente y carrito

El carrito es estado compartido de `CatalogApp`, se guarda en `localStorage` y reaparece después de recargar. En la pantalla se muestran cantidades y un total provisional. El cliente envía productos y cantidades al confirmar; el servidor confirma precio y existencias. La pantalla «Mis pedidos» consulta los pedidos de la cuenta autenticada.

### Observaciones de concurrencia

El descuento ocurre al crear el pedido porque ese flujo es el que la sesión pide demostrar; si el stock no alcanza, no se graba un pedido parcial. `transaction.atomic()` y `select_for_update()` coordinan la operación en bases de datos con bloqueo de filas. En la configuración local SQLite `select_for_update()` no implementa bloqueo por fila; para concurrencia real conviene PostgreSQL, transacciones y manejo de conflictos/reintentos.

La práctica local se ejecuta con `python src/manage.py runserver 127.0.0.1:8000` y `npm run dev` dentro de `client`. La interfaz de React abre en `http://127.0.0.1:5173/`. No se configuró pasarela de pago.
