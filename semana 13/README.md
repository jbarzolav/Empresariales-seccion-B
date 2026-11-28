# Laboratorio 13 Estructura de comercio electrónico

El catálogo Estudio Norte parte de la copia de Semana 12. Se conservan la aplicación Django de exámenes y su API. El cliente React abre el catálogo en `/` y mantiene QuizLab en `/quiz/`.

## Iniciar el servidor

Desde la raíz de Semana 13, en PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe src\manage.py migrate
.\.venv\Scripts\python.exe src\manage.py seed_catalog
.\.venv\Scripts\python.exe src\manage.py runserver 127.0.0.1:8000
```

Si el entorno virtual ya existe y funciona, omite su creación. El comando `seed_catalog` añade tres categorías y ocho productos con imágenes locales. Para entrar en `/admin/`, crea un usuario local con `manage.py createsuperuser`. Los valores de configuración sensibles se reciben por el entorno.

## Iniciar el cliente

En otra terminal, desde Semana 13:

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
