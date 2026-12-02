# Auditoría de seguridad — Semana 15

**Fecha:** 1 de diciembre de 2026  
**Alcance:** configuración Django, autenticación JWT, permisos REST, pedidos y variables expuestas al cliente. La guía no adjuntó una lista de verificación del aula; esta revisión registra comprobaciones concretas del proyecto.

## Hallazgos corregidos y comprobados

| Hallazgo | Corrección | Evidencia de verificación |
| --- | --- | --- |
| `DEBUG` podía quedar activo y `ALLOWED_HOSTS` aceptaba cualquier host. | `DEBUG` queda apagado por defecto y ambos valores se reciben del entorno; los hosts locales quedan limitados a `127.0.0.1,localhost`. | `manage.py check` sin errores; revisión de `src/config/settings.py`. |
| El cierre de sesión del servidor no revocaba el refresh JWT. | Se habilitó la lista de bloqueo de SimpleJWT, la rotación de refresh y el endpoint valida que el token pertenezca al usuario autenticado. El cliente envía el refresh y conserva el token rotado. | Refresh anterior: HTTP 401; logout: HTTP 200; refresh revocado: HTTP 401. |
| Un cliente podía intentar alterar el total de un pedido. | El serializer vuelve a obtener el precio desde la base de datos; `total` es de solo lectura. | POST con S/ 0.01; el pedido se registró con S/ 24.90. |
| Era necesario comprobar la separación entre cuentas. | `OrderViewSet.get_queryset()` filtra por `request.user`. | Propietario: HTTP 200; otra cuenta: HTTP 404. |
| Una clave Django en el cliente podría exponerse. | La plantilla del cliente solo documenta `VITE_API_URL`; la clave vive en configuración del servidor. `.env` y variantes están excluidos por Git; se conservan solo plantillas `.env.example`. | Búsqueda en `client/src` y `git check-ignore`. |

## Pendiente antes de un despliegue

- El cliente guarda JWT en `localStorage`; un XSS podría leerlos. Para producción, valorar refresh en cookie `HttpOnly`, una política CSP estricta y revisión de entradas/salidas.
- Esta ejecución usa HTTP local y SQLite. Faltan HTTPS, HSTS, base de datos y copias de seguridad de producción.
- Definir y rotar `SECRET_KEY` en el entorno de despliegue; el valor aleatorio de reserva es para desarrollo.
- No se configuró limitación de intentos para login/registro.
- Solicitar o adjuntar la lista de verificación del aula para comparar sus criterios específicos.

## Validaciones ejecutadas

- `python src/manage.py check`: sin errores.
- `npm run build`: compilación correcta.
- API local: refresh válido/inválido, revocación al cerrar sesión, total de pedidos y aislamiento por propietario.
