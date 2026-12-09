# Propuesta: cuentas de usuario en Che, hagamos (07/12/2026)

**Rumbo del dueño (09/12/2026, respuesta a la auditoría JUE-08/CTR-15):** "La idea es tener una funcionalidad a
futuro de crear tu propio registro. No hay necesidad de registrarte para ver planes. A futuro la idea es que te pueda
entregar planes personalizados a partir de ciertos gustos que declaras como así también tener un abanico de juegos más
amplios para jugar." Hoy nada pide registro (planes y juegos libres; los textos públicos dicen "sin registrarte") y ya
no rige "2 juegos gratis y registro desde el tercero". Las cuentas siguen sin construirse: piden backend y login, y eso
necesita el OK del dueño (gasto y datos personales). Un primer paso sin cuentas sería un perfil de gustos guardado en
el navegador.

Estado: **propuesta, espera decisión del dueño**. No se tocó código. Escrita a pedido del dueño como informe de
arquitectura de producto. Datos de partida: `context/growth-snapshot.md` del 07/12, `ESTADO.md`,
`DIAGNOSTICO_ARQUITECTURA.md` y el código de `src/salida/`, `src/storage/` y `src/ideas/`.

## 0. Punto de partida (lo que hay hoy)

| Dato | Valor (07/12/2026) |
|---|---|
| Tráfico | 453 sesiones en diciembre, ritmo de **76 por día**; 67 % directo, 23 % redes, 8 % Google |
| Guardado sin cuenta | Mi salida (`hagamos:salida`, hasta 5 paradas), Mi finde (`hagamos:guest`, actividades y lugares marcados), preferencias del selector, todo en `localStorage` |
| Compartir sin cuenta | `/salida-armada?p=` y `/votar?p=` (la lista viaja en el link), quiz con resultado compartible |
| Contenido "en casa" | Ya existe `/ideas/en-casa` (por público y tipo) desde el 07/12 |
| Datos propios | 275 lugares, 26 escapadas, ~89 actividades a 3 días, clima por hora, feriados 2026-2027, horarios confirmados de 6 lugares |
| Restricciones del dueño | Sin comunicaciones salientes todavía (07/12: ni newsletter ni canal ni envíos), sin cobrar a usuarios, costo $0, no crear cuentas ni servicios sin aprobación |

La última fila pesa mucho: **las alertas por mail o push son comunicaciones salientes**, hoy descartadas por el dueño.
Cualquier "aviso" de este informe se entiende **dentro del sitio** (al volver), salvo que el dueño lo destrabe.

---

## 1. Propuesta de valor: ¿por qué un porteño se registraría?

Regla: la gente se registra para **no perder algo que ya construyó** o para **hacer algo con otros**, nunca para ver
contenido. "Guardar favoritos" no alcanza: ya funciona sin cuenta y casi nadie lo usa en dos dispositivos.

### Evaluación de las ideas propuestas

| Idea | Valor real | ¿Necesita cuenta? | Veredicto |
|---|---|---|---|
| **Listas múltiples sincronizadas** ("Finde con pareja", "Con amigos", "Escapadas pendientes") | Medio-alto para el usuario frecuente; nulo para quien entra una vez desde Google | Las listas no; la **sincronización** sí | Las listas múltiples se pueden dar **sin cuenta**. La cuenta vende la sincronización y el "no lo pierdas" |
| **Alertas de plan gratis en mis 2 barrios** | Alto: es lo único que hace volver sin esfuerzo | Sí (para mandar algo afuera) | Hoy **bloqueado** por la regla de no comunicaciones. Versión permitida: "Novedades desde tu última visita" en la portada, sin cuenta |
| **Perfil de gustos** (presupuesto, barrios, auto sí/no, tipo de salida) | Alto: ordena todo el sitio y es el diferencial frente a Google | No: son 4 datos no sensibles que caben en `localStorage` | Hacerlo **sin cuenta** primero. Pedir cuenta solo para llevarlo a otro dispositivo |
| **"Che, hagamos en casa"** (trivias porteñas, juegos para la tele, maratones, recetas) | Alto en SEO ("qué hacer un día de lluvia", "juegos para jugar en grupo") y en días de lluvia (diciembre: 3 de 5 días con lluvia ≥59 % esta semana) | No | **Abierta siempre.** Cerrarla mata el SEO y la viralidad. Ver detalle abajo |

### "Che, hagamos en casa": abierta, no gancho de registro

- Es contenido de búsqueda y de grupo: la persona que lo encuentra en Google o lo proyecta en la tele está con otros
  que **no** se van a registrar. Un muro ahí corta exactamente la viralidad que queremos.
- Formato recomendado, en orden de costo:
  1. **Trivia porteña en modo tele** (pantalla completa, preguntas grandes, respuesta al tocar): página estática,
     preguntas sacadas de nuestros propios datos (barrios, lugares, historia de cada ficha con fuente). Costo $0, sin backend.
  2. **Juegos de preguntas para grupo** (tipo "¿Quién es más probable que…?", "Verdad o porteño"): listas curadas,
     modo "pasar el celular".
  3. **Modo fiesta con el celular como pulsador** (la tele muestra, cada uno responde desde su celular): necesita
     tiempo real. Se puede con Durable Objects de Cloudflare en el plan gratis, pero es Fase 2+ y solo si la trivia simple anda.
- Gancho suave y opcional: "Guardá tu récord del grupo" (la tabla de puntajes por grupo) sí puede pedir cuenta.
- Enganche con el clima: cuando `src/weather/` da lluvia, la portada ya ofrece "en casa" (existe la colección); sumar ahí la trivia.

### 3 ideas propias que nadie más puede dar (Google Maps e Instagram no las tienen)

1. **Plan B automático por clima** (sin cuenta). Si tu salida guardada tiene paradas al aire libre y el pronóstico
   por hora da lluvia, Mi salida te muestra el cambio armado: "Llueve el sábado a la tarde: cambiá Parque Centenario
   por X, bajo techo y a 10 minutos". Usa clima + categoría + coordenadas + Abierto ahora. Maps no sabe qué pensabas
   hacer; Instagram no sabe del clima.
2. **Grupos que deciden juntos ("Los del jueves")** (el gancho de registro más fuerte). Evolución de `/votar`: un
   grupo persistente con historial de lo que votaron y lo que hicieron, que sugiere "lo que nadie del grupo hizo
   todavía" y recuerda quién eligió la última vez. **Solo quien crea el grupo necesita cuenta**; los que votan siguen
   anónimos con el link. Es social, recurrente y propio.
3. **Pasaporte porteño** (sin cuenta al principio, cuenta para no perderlo). Marcar lugares y escapadas hechas,
   barrios recorridos (48 barrios + escapadas a ≤4 h), sellos por categoría ("10 bodegones", "5 escapadas sin auto").
   Aprovecha los 275 lugares y las 26 escapadas como colección. El momento "tenés 12 sellos, guardalos" es el pedido
   de cuenta con más sentido del sitio.

Extra (cuando haya datos): **Finde XL armado por perfil**: feriado + clima + "sin auto" + barrio → itinerario de 3 días
listo para mandar al grupo. Usa el Motor de Contexto Calendario que ya existe para redes.

---

## 2. Qué queda abierto y cuándo pedir la cuenta (registro progresivo)

### Siempre 100 % libre y anónimo (no se toca)

- Todo lo indexable: agenda, lugares, escapadas, mapa, blog, `/planes`, `/hoy`, `/ideas` (incluido en casa), EN.
- Todo lo que se comparte: `/votar` (votar **y** crear la votación), `/salida-armada`, quiz y su resultado, trivia.
- Mi salida, Mi finde, listas múltiples, perfil de gustos, pasaporte: **funcionan sin cuenta en el navegador**.
- La cuenta nunca reordena ni esconde recomendaciones (mismo principio que los afiliados).

### Escalera de compromiso

| Escalón | Qué hace la persona | Qué le damos | ¿Cuenta? |
|---|---|---|---|
| 0. Visita | Lee una ficha o una guía | Contenido completo | No |
| 1. Guarda | Suma a Mi salida o Mi finde | Lista local, compartir por link | No |
| 2. Se configura | Completa el perfil en 4 toques | Todo el sitio ordenado para ella | No |
| 3. Invierte | 2.ª lista, 5+ guardados, 5+ sellos, o vuelve 3 veces | — | **Primer ofrecimiento** (descartable) |
| 4. Necesita | Abre el sitio en otro dispositivo, crea un grupo persistente, guarda el récord del grupo | La función misma | **Pedido en el momento** (1 clic) |

### El momento exacto del pedido

- **Nunca** en la primera visita, nunca como ventana emergente al entrar, nunca antes de mostrar valor.
- Se ofrece **en contexto y después del gesto**: el cartel aparece dentro de Mi salida o del pasaporte, con lo que
  ya tiene a la vista: "Tenés 3 listas y 12 sellos en este celular. Guardalos para verlos en la compu".
- Si dice "Ahora no", no vuelve a aparecer en 30 días (se guarda localmente).
- Al registrarse, **todo lo local se sube solo** (fusión): nadie pierde lo que hizo como invitado.
- Métodos: **Google con 1 clic** primero (lo tiene casi todo el público 18-65). Magic link por mail después: mandar
  el mail de acceso es transaccional, no una comunicación de marketing, pero el dueño tiene que aprobarlo igual.
- Sin contraseñas propias nunca (no guardar contraseñas = una superficie de ataque menos).

### Alternativa sin cuenta para "llevar a la compu" (Fase 0)

Ya tenemos el patrón de `/salida-armada?p=`: un **"pase" por link o QR** que lleva listas, perfil y pasaporte a otro
dispositivo sin registrarse ("Escaneá con el otro celular"). Cubre buena parte del valor de la sincronización a costo
cero y **sirve para medir cuánta gente lo quiere** antes de construir cuentas.

---

## 3. Arquitectura técnica y costos ($0)

### Principio: el prerender no se toca

Ninguna de las opciones rompe el SSR estático si se respeta esto: **las páginas públicas siguen siendo HTML
pre-armado e idéntico para todos**; la parte de cuenta es una isla que se monta en el navegador después de hidratar
(como hoy Mi salida, que ya lee `localStorage` del lado del cliente). Las rutas de cuenta (`/cuenta`, `/grupo/…`) van
`noindex` y se pintan solo en el cliente. Nada de HTML distinto por usuario en el borde.

### Comparación de opciones

Límites del plan gratis según la documentación pública a mediados de 2026; **re-verificar el día que se construya**
(cambian seguido).

| | **Cloudflare D1 + Pages Functions** | **Supabase (Auth + Postgres)** | **Firebase (Auth + Firestore)** |
|---|---|---|---|
| Encaje con el stack | Total: mismo proveedor, mismo dominio, `functions/` ya existe, sin JS de terceros | Bueno: SDK de JS en el cliente, API en otro dominio | Bueno: SDK de JS (pesado), API y ventanas de Google |
| Auth | **No trae**: hay que armar Google OAuth/OIDC a mano o con una librería chica (cookie de sesión propia) | Completo: Google, magic link, sesiones | Completo: Google, magic link, sesiones |
| Plan gratis (aprox.) | Workers 100.000 pedidos/día; D1 5 GB, 5 M filas leídas/día, 100.000 escritas/día | 50.000 usuarios activos/mes, 500 MB de base, 2 proyectos; **el proyecto se pausa tras 1 semana sin actividad** | Auth sin tope práctico para Google/mail; Firestore 1 GiB, 50.000 lecturas y 20.000 escrituras/día |
| Latencia desde Argentina | Lecturas cerca (borde + réplicas); escrituras a la región primaria (no hay en Sudamérica: ~150-200 ms) | Región São Paulo disponible (~30-50 ms) | Región São Paulo (`southamerica-east1`) disponible (~30-50 ms) |
| Peso en la página | ~0 KB extra (fetch propio) | ~40-50 KB comprimidos del SDK | ~60-100 KB del SDK de Auth + Firestore |
| Cambios de seguridad | Ninguno en CSP (mismo origen) | `connect-src` a `*.supabase.co` | `connect-src` + `frame-src` a dominios de Google/Firebase, scripts de terceros |
| Mantenimiento | Más código propio (sesiones, CSRF, migraciones); cero proveedores nuevos | Poco código; un proveedor nuevo, pausa por inactividad, reglas RLS a mantener | Poco código; un proveedor nuevo, reglas de Firestore a mantener, NoSQL |
| Salida (lock-in) | SQLite estándar: se exporta fácil | Postgres estándar: se exporta fácil | Firestore: exportar es más incómodo |
| ¿Rompe el prerender? | No | No | No |

### Recomendación técnica: **Cloudflare D1 + Pages Functions + Google OIDC**

- Mismo proveedor y mismo dominio: sin cuentas nuevas salvo el cliente OAuth de Google, sin SDK de terceros, sin
  tocar la CSP, sin pausa por inactividad (Supabase gratis la tiene y con 76 visitas por día pasaría).
- Lo que guardamos es chico y de baja escritura (listas de ids, perfil, sellos, grupos): la latencia de escritura a
  EE. UU. no se nota; las lecturas son rápidas.
- El costo es **código propio de autenticación**, que es justo lo delicado. Se mitiga con: flujo OIDC estándar con
  PKCE y `state`, cookie de sesión `HttpOnly; Secure; SameSite=Lax` firmada, sesiones en D1 con vencimiento,
  Turnstile (gratis) en el alta, y revisión con `appsec-hardening-guardian` + `security-audit` antes de salir.
- Plan B si el código de auth asusta: **Supabase Auth solo para el login + D1 para los datos**, o Supabase entero
  con un ping diario de un workflow para que no se pause.
- Tiempo real para el modo fiesta (Fase 2+): Durable Objects con SQLite, que hoy entran en el plan gratis de Workers.

### Piezas a sumar

| Pieza | Dónde | Costo |
|---|---|---|
| `functions/api/auth/*` (inicio, callback, salir) y `functions/api/yo/*` (listas, perfil, sellos, grupos) | Pages Functions | $0 |
| Base D1 `hagamos-usuarios` con tablas `usuario` (id, sub de Google, mail, alta), `sesion`, `lista`, `parada`, `perfil`, `sello`, `grupo`, `voto` | D1 | $0 |
| Migraciones SQL versionadas en el repo (`migrations/`), aplicadas con `wrangler d1 migrations apply` | Repo + CI | $0 |
| Cliente OAuth de Google (Google Cloud, pantalla de consentimiento con alcance `openid email profile`) | Cuenta de Google del dueño | $0 |
| Isla de cliente `src/cuenta/` que sube lo local y sincroniza | Sitio | ~5 KB |
| (Fase 2, si el dueño destraba mails) proveedor de mail transaccional para magic link | Externo, plan gratis | $0 con tope bajo |

### Impacto en seguridad, privacidad y mantenimiento

- **Secretos nuevos**: secreto del cliente OAuth, clave de firma de sesiones, token de Cloudflare con permiso de D1
  para migraciones. Viven en Cloudflare Pages (variables cifradas) y en GitHub Secrets; nombres vacíos en
  `.env.example` y patrones en `scripts/security/gate.mjs`. El repo es público: el esquema SQL se ve, los datos no.
- **Superficie nueva**: hoy el sitio no tiene nada que robar. Con cuentas hay mails y sesiones. Riesgos: robo de
  sesión, CSRF en las escrituras, enumeración de cuentas, abuso del alta (bots). Controles: cookies estrictas, chequeo
  de `Origin` en todo POST, límite de pedidos por IP en las Functions, Turnstile, ningún dato de usuario en HTML ni en
  logs, ids opacos en los links de grupo.
- **`_middleware.ts`**: hay que excluir `/api/*` del caché y sumar cabeceras `Cache-Control: no-store` en las
  respuestas con sesión. Se toca solo con `appsec-hardening-guardian`.
- **Privacidad (Argentina)**: guardar mails crea una base de datos personales bajo la Ley 25.326. Hace falta:
  política de privacidad actualizada (qué guardamos, para qué, cuánto tiempo), botón "Borrar mi cuenta" que borre
  todo de verdad, guardar lo mínimo (sub de Google y mail; nunca foto, nombre completo ni ubicación precisa) y revisar
  la inscripción de la base ante la AAIP (consultarlo antes de lanzar; no lo afirmamos como resuelto). GA4 sigue sin
  datos personales: nunca mandar el id de usuario ni el mail a Analytics.
- **Workflows y robots**: no cambian. Curadores, redes, guardián y agenda no leen ni escriben la base de usuarios.
  Se suma un paso de migraciones en el deploy (solo si hay migraciones nuevas) y un respaldo semanal de D1 exportado
  a un lugar privado (nunca al repo público). El guardián suma 2 chequeos: `/api/*` responde `no-store` y las rutas
  de cuenta son `noindex`.
- **Mantenimiento real**: la parte cara no es el código, es la responsabilidad: atender "no puedo entrar", borrar
  cuentas a pedido, vigilar abuso. Hoy el sitio corre solo; las cuentas agregan una tarea humana chica pero constante.

---

## 4. Hoja de ruta y recomendación honesta

### Recomendación: **no sumar registro ahora**

Con 76 sesiones por día y 2/3 de visitas directas (muchas de prueba), un registro hoy tendría pocas altas (en guías
de ocio el registro voluntario suele quedar en el orden del 1-3 % de las sesiones con interacción; con nuestro
volumen, un puñado por semana), sumaría superficie de ataque, una obligación de privacidad y mantenimiento humano, y
no movería la meta de diciembre (visitas). El cuello de botella hoy es **tráfico**, no retención.

Lo que sí conviene ahora es construir **todo el valor sin cuenta** (Fase 0) y **medir** si la gente lo usa tanto
como para que perderlo le duela. Las cuentas llegan cuando los números lo piden.

### Umbral para construir cuentas (sostenido 4 semanas en GA4: la primera condición, o cualquiera de las otras dos)

- **≥ 1.000 sesiones por día**, y además
- **≥ 5 % de las sesiones con un gesto de guardado** (`salida_*`, guardar en Mi finde, sello) **y ≥ 15 % de visitantes
  que vuelven**; o
- **≥ 50 personas por semana usando el "pase" a otro dispositivo** (prueba directa de que quieren sincronizar), o
  **≥ 30 votaciones por semana** creadas en `/votar` (prueba de que los grupos son reales).

### Fase 0 (ahora, sin cuenta, $0, sin proveedores nuevos)

1. **Perfil de gustos local** (barrios, presupuesto habitual, auto sí/no, con quién sale): 4 toques, ordena portada,
   agenda y `/hoy`. Evento GA4 `perfil_completo`.
2. **Listas múltiples locales** (Mi salida pasa de 1 lista a varias con nombre).
3. **Plan B por clima** dentro de Mi salida.
4. **Trivia porteña modo tele** en `/ideas/en-casa` (abierta, indexable, compartible).
5. **Pase por link/QR** para llevar todo a otro dispositivo + evento `pase_creado` / `pase_usado` (la medición del umbral).
6. **"Novedades desde tu última visita"** en la portada para quien tiene perfil (planes gratis nuevos en sus barrios),
   sin mandar nada afuera.

### Fase 1: MVP de cuentas (al pasar el umbral)

El MVP más chico y valioso: **"Guardá tu salida en todos tus dispositivos"**.

- Solo **Google con 1 clic** (sin magic link, sin contraseñas, sin mails salientes).
- Sincroniza **listas, perfil y pasaporte**; fusiona lo local al entrar.
- "Borrar mi cuenta" y política de privacidad desde el día 1.
- D1 + Pages Functions; CSP sin cambios; revisión de seguridad completa antes de salir.
- Medida de éxito a 30 días: ≥ 3 % de los visitantes con guardado se registran y ≥ 40 % de los registrados vuelve en 2 semanas.

### Fase 2: lo social y lo que hace volver

- **Grupos persistentes** ("Los del jueves") sobre `/votar`: el creador con cuenta, los votantes anónimos.
- **Récord del grupo** en la trivia y modo fiesta con el celular como pulsador (Durable Objects).
- **Alertas afuera del sitio** (mail semanal "planes gratis en tus barrios" o push web) **solo si el dueño levanta
  la regla de no comunicaciones**; con magic link como segundo método de entrada.

### Qué necesita el dueño

- Decidir: ¿avanzamos con la Fase 0 ahora? (no pide cuentas, plata ni permisos; es trabajo del sitio).
- Para la Fase 1, el día que se cumpla el umbral: aprobar el cliente OAuth de Google (lo crea el dueño en su cuenta),
  la base D1 en Cloudflare y la política de privacidad nueva; consultar lo de la AAIP.
- Para la Fase 2: decidir si se destraban las comunicaciones salientes.
