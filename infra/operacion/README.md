# Repo privado de operación (`hagamos-operacion`)

Decisión del dueño (09/12/2026): «¿Es posible tener un repo chico privado y protegido manteniendo absolutamente todo?
Me encanta. Avancemos así» (auditoría SEG-01). El repo público sigue con el sitio y los robots (y con los minutos gratis
de GitHub). El privado guarda lo que no tiene que verse: los números, las búsquedas y los reportes. No se pierde nada:
mientras el privado no esté andando, el público sigue como hoy.

Esta carpeta es la plantilla: se copia tal cual a la raíz del repo privado. No tiene secretos ni números.

## Qué corre en el privado (entre los tres, ~100 min por mes de los 2.000 gratis)

| Workflow | Cuándo (Buenos Aires) | Qué hace |
|---|---|---|
| `analytics.yml` | todos los días 04:40 | GA4 y Search Console completos (con las búsquedas) → `analytics/latest.json` e `analytics/history/` |
| `reporte-diario.yml` | todos los días 08:00 | Reporte de ayer y de 7 días como aviso (issue) privado: GitHub le manda el mail al dueño |
| `reporte-semanal.yml` | lunes 08:30 | Reporte de la semana contra la anterior, también como aviso privado |

Cada uno corre además una vez cuando se sube o se cambia su archivo, para verificarlo sin esperar al horario.

Los tres bajan el código del repo público (que es público, no hace falta clave) y corren los mismos scripts
(`scripts/ga-report.mjs`, `scripts/reporte-diario.mjs`, `scripts/reporte-semanal.mjs`), con la misma definición de
visita (`scripts/lib/ga-limpio.mjs`).

## Lo que hace el dueño (una sola vez, unos 10 minutos)

1. GitHub → **New repository** → nombre `hagamos-operacion` → **Private** → Create (sin README).
2. En ese repo → Settings → Secrets and variables → Actions → **New repository secret**: `GA_PROPERTY_ID` (el número
   de la propiedad: GA4 → Administrar → Detalles de la propiedad) y `GA_SA_KEY` (el JSON entero de la cuenta de
   servicio). GitHub no deja ver un secreto guardado, así que el del repo público no se puede copiar: Google Cloud →
   IAM y administración → Cuentas de servicio → `lector-analytics` → Claves → Agregar clave → Crear clave nueva → JSON,
   abrir el archivo con el Bloc de notas, copiar todo y después borrarlo. La clave vieja sigue andando en el público.
3. GitHub → foto de perfil → Settings → Emails → sumar `chehagamos@gmail.com` y confirmarlo; después Settings →
   Notifications → **Default notifications email** → `chehagamos@gmail.com`. Así los reportes y las alarmas llegan
   solo ahí.
4. Darle a Claude acceso al repo nuevo (GitHub → Settings → Applications → Claude → Configure → Repository access →
   sumar `hagamos-operacion`), para que las rutinas lean las búsquedas.

## Lo que hace Claude después

1. Sube esta plantilla al repo privado y corre los tres workflows una vez para verificar.
2. Con el primer reporte privado andando: borra `reporte-diario.yml` y `reporte-semanal.yml` del público, y el
   `analytics-diario.yml` público deja de guardar las búsquedas (`SIN_BUSQUEDAS=1`).
3. Suma el repo privado a las rutinas de la nube que usan las búsquedas (orquestador, analista SEO, mejora diaria).
4. Los avisos de reporte viejos del público los borra el dueño (cerrarlos no los oculta).
