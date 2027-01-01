# Medios de redes fuera de git (ING-03 / RED-08) — plan del 12/12/2026

Costo cero: nada pago, ni cuentas nuevas, ni repo privado. Este documento es el plan; hoy no se toca publicación.

## Medido hoy (12/12/2026)
- `public/redes/` pesa ~358 MB en el árbol: `v/` (videos) ~253 MB en 198 archivos, `p/` (placas, portadas, historias) ~105 MB en 96 carpetas.
- Un video medio pesa ~4,7 MB. En los últimos 7 días se agregaron ~1.460 archivos en `public/redes` (68 mp4 nuevos
  solo en lo ya encolado) y se tocaron ~3.900 (altas, podas, cambios): unos 50-80 MB por día.
- El paquete de git (`size-pack`) está en ~1,9 GiB: la historia ya guarda cada binario aunque se pode del árbol.
- Ya existe `scripts/social/podar-medios.mjs` (paso diario en `redes.yml`): borra del árbol los binarios de piezas
  publicadas en todas sus redes hace más de 3 días. Eso frena el árbol, pero NO la historia.

## De qué dependen IG / FB hoy
`publish.mjs` arma `https://www.chehagamos.com/redes/p/<pieza>/NN.jpg` y `/redes/v/<pieza>.mp4` (constante `SITE`, líneas
~1177-1179 y 1376). Meta descarga desde esa URL: el binario tiene que estar servido por Cloudflare Pages ANTES de publicar.
Por eso hoy se commitea y se sube (`subida-cloudflare.yml`). No usa `raw.githubusercontent`. YouTube y TikTok reciben
subida directa; Threads usa la tarjeta del link.

## Opciones a costo cero
1. **GitHub Releases como almacén** (assets hasta 2 GiB c/u, sin tope de total, gratis en repo público). Los binarios
   no entran a git. Pero la URL de un asset (`github.com/.../releases/download/...`) redirige a un CDN firmado: Meta
   rechaza redirecciones a veces y la URL no es de nuestro dominio. Riesgo medio para IG/FB.
2. **Artefactos de Actions**: duran 90 días máx., no tienen URL pública estable. Sirven para pasar el binario entre
   pasos del mismo turno, no para que Meta lo baje.
3. **Subida directa a cada red y borrar tras publicar**: solo YouTube y TikTok. IG/FB no lo permiten por URL propia
   salvo carga resumible de Reels (más compleja). No cubre todo.
4. **Wrangler directo (recomendada)**: el workflow arma el binario, lo deja en `dist/redes/...` y lo sube con
   `wrangler pages deploy` SIN commitearlo. La URL sigue siendo `www.chehagamos.com/redes/...` (nada cambia para Meta).
   Ya existe `subida-cloudflare.yml` con Wrangler; falta que no dependa de que el archivo esté en git.

## Recomendación: opción 4 (con la poda actual como red de seguridad)
Mantiene la URL pública y propia que IG/FB exigen, cuesta cero y es lo que menos cambia en `publish.mjs`.
Detalle importante: un deploy de Pages reemplaza TODO el sitio, así que cada subida debe incluir los medios de los
turnos vigentes (hoy, mañana y reservas). Por eso se necesita un "estado" de medios vivos fuera de git (ver paso 2).

## Pasos en orden (cada uno se prueba con `--dry-run` y un solo turno de bajo riesgo)
1. Medir la ventana: cuántos MB de medios deben estar vivos a la vez (hoy+mañana+reservas, ~40-60 MB estimados).
2. Guardar esa ventana como un asset de un Release fijo (`medios-vivos`, ~60 MB, se reemplaza cada turno), no como
   archivos de git. El workflow la baja antes de armar `dist/` y la vuelve a subir al terminar.
3. `.gitignore` de `public/redes/{p,v}/**` binarios; los JSON y .vtt (datos de aprendizaje) siguen en git.
4. `guardar.mjs` deja de hacer `git add` de binarios; `subida-cloudflare.yml` copia la ventana a `dist/redes/`.
5. Verificar un día completo (6 turnos) con la poda de 3 días activa y `guardian` mirando 404 en `/redes/`.
6. Recién ahí, plan aparte de limpiar la historia.

## Riesgos
- Perder la ventana (release borrado o job que falla a mitad): un turno sin medio. Mitigar con la reconstrucción
  existente (render/video en el turno) y la regla "fallas de preparación no frenan la publicación".
- Deploys concurrentes que pisan medios: serializar con el `group` actual de concurrency.
- Meta cachea la URL: no cambiar nombres de archivo ya publicados.

## Qué NO se hace todavía
- Reescribir la historia (`git filter-repo`/BFG) para sacar ~1,5 GB de binarios: obliga a que todas las sesiones, robots
  y el dueño re-clonen y rompe SHAs. Se hace después del paso 5, coordinado, con aviso al dueño y copia de respaldo.
- Tocar workflows, `publish.mjs` o `guardar.mjs` hasta aprobar el plan.
- Cuentas nuevas (R2, S3, YouTube privado como almacén): fuera por costo/cuentas.

## Fase A hecha (12/12/2026): escritura doble en el Release `medios-vivos`
- `scripts/social/medios-vivos.mjs`: cada vez que el robot guarda binarios de `public/redes` (`guardar.mjs`, solo en Actions con
  `GH_TOKEN`), sube lo que falte al Release fijo `medios-vivos` (se crea solo; assets planos `v__<pieza>.mp4`,
  `p__<pieza>__NN.jpg`, `p__<pieza>__historia__NN.png`; solo piezas de los últimos 3 días en adelante; tope de 150 s por llamada).
  git sigue teniendo todo igual que hoy: si el Release falla queda un aviso y nada más.
- `subida-cloudflare.yml` baja del Release lo que falte en el árbol antes del build (sin pisar nada).
- `podar-medios.mjs` borra también del Release las piezas ya cerradas hace más de 3 días y nunca las que tienen una red pendiente de reintento.
- Fase B (NO prendida): `MEDIOS_SOLO_RELEASE = true` en `medios-vivos.mjs` hace que `guardar.mjs` deje de commitear los binarios de
  piezas; hay que sumar `public/redes/p/**` y `public/redes/v/*.mp4` a `.gitignore` en el mismo cambio. La decide quien verifica un turno real.
- Medir: `node scripts/social/medios-vivos.mjs listar` (con `GH_TOKEN`), y `subir --dry-run` / `bajar --dry-run`.

## Videos fuera de git (26/12/2026, dueño: «freno videos nuevos en el repo»)
- Los `.mp4` nuevos de los moldes (`remotion/moldes/auto/salida` y `public/redes/v`) van al Release `videos-redes` y en git queda su
  vale `<video>.mp4.nube.json` { asset, sha256, bytes }. Todo pasa por `scripts/social/almacen-videos.mjs` (`guardar`, `traer`).
- El nombre del asset lleva la huella: una versión nueva no pisa a la anterior. Lo que se baja se compara con el vale antes de usarlo.
- Las redes no cambian: leen `https://www.chehagamos.com/redes/v/…`. La subida del sitio trae los videos antes de armarlo; si el
  Release no contesta los toma del sitio, y si tampoco, no sube y queda la versión anterior.
- Si el Release falla al guardar, el video va a git como antes: ningún turno se queda sin video.
- **Rehacer un video:** borrar `<stem>.mp4*` (con asterisco: el vale también). Si se commitea un `.mp4` a mano, ese manda sobre el vale.
- **Verlo en una compu:** `node scripts/social/almacen-videos.mjs traer <ruta del .mp4>` (no pide clave).
- Lo que se sube a mano desde una sesión sin `gh` (video hecho afuera) y las placas `.jpg` siguen en git. La historia vieja no se tocó:
  achicarla obliga a volver a clonar y necesita el sí del dueño.
- Probado el 26/12 en Actions con 3 videos reales: guardar, borrar, traer del Release y del sitio, misma huella.

## Limpieza y descargas (26/12/2026, dueño: «Hacé las dos»)
- `podar-medios.mjs` (corrida de las 22:00) saca de git los originales de `remotion/moldes/auto/salida` (`.mp4` o su vale) a los 3 días
  (7 hasta el 01/01/2027) de publicados en **todas** sus redes. Quedan en el historial de git y, los nuevos, en el Release `videos-redes`.
- `moldes-auto.yml` no rehace una pieza con fecha de hace más de 2 días aunque falte su video.
- Los `.mp4` de `content/youtube/` no se podan.
- `subida-cloudflare.yml` y `ci.yml` bajan sin esos videos (`sparse-checkout`); el control, tampoco los de `public/redes/v`. Si un test
  necesita un video real, no lo va a encontrar en el control: usar uno de prueba.
- **Qué video tiene que estar en el sitio:** el principal (lo leen Instagram, Facebook y Threads) y `.tiktok.mp4` (TikTok lo baja con
  `PULL_FROM_URL`). `.youtube.mp4` no: el robot sube el archivo a YouTube, así que la subida del sitio no lo baja ni lo publica.
- **Todos los robots bajan sin videos** (un test lo exige). Los que usan alguno lo traen con `videos-del-turno.mjs`: `traer` (turno),
  `producir` (hoy y mañana) y `moldes <stem>…` (los aprobados, los videos de su día y el largo de YouTube). Si falla, bajan todo como antes.
