# Reloj del robot de redes (Cloudflare Worker, gratis)

**Por qué:** GitHub no garantiza los horarios programados. El 04/12/2026 largó 4 de las 15 corridas que tocaban entre las 07:30 y las
15:30 y el turno de las 15:30 no salió solo. Este Worker le pide a GitHub que corra el robot 3 minutos antes de cada
turno y otra vez 12 minutos después. Las corridas programadas de GitHub quedan como respaldo; nada se publica dos veces.

**Costo:** cero (plan gratis de Workers: 100.000 pedidos por día; esto usa 16).

## Instalación (la hace el dueño, unos 5 minutos)

1. **Token de GitHub** (github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens →
   Generate new token):
   - Nombre: `reloj-redes`. Vencimiento: 1 año.
   - Repository access: **Only select repositories** → `hagamos`.
   - Permissions → Repository → **Actions: Read and write**. Nada más.
   - Copiá el token (no lo pegues en ningún chat).
2. **Worker en Cloudflare** (dash.cloudflare.com → Workers & Pages → Create → Worker → "Hello World"):
   - Nombre: `reloj-redes` → Deploy → **Edit code**: borrá todo, pegá el contenido de `worker.mjs` → Deploy.
   - Settings → Variables and Secrets → Add → tipo **Secret**, nombre `GITHUB_TOKEN`, valor: el token del paso 1.
   - Settings → Trigger Events → Add → **Cron Triggers**, una por línea (en UTC):
     `57 10,0 * * *` · `12 11,1 * * *` · `27 13,15,18,20,21,23 * * *` · `42 13,15,18,20,21,23 * * *` · `45 3,6,7,9 * * *`
3. Listo. Para probarlo: en el Worker, pestaña de Cron Triggers, el historial muestra cada corrida; en GitHub → Actions
   → Redes aparecen corridas "workflow_dispatch" 3 minutos antes de cada turno.

**Robots diarios (12/12/2026):** la quinta cron (`45 6,7,9 * * *`) mira a las 03:45, 04:45 y 06:45 de Buenos Aires si
GitHub ya largó la agenda, Analytics y el guardián; si no, los pide. Ese día GitHub salteó los tres.

**Pistas de redes (13/12/2026):** la quinta cron pasó a `45 3,6,7,9 * * *`: a las 00:45 de Buenos Aires mira si ya
corrieron las pistas de Instagram (00:20) y, si no, las pide. La primera noche GitHub no las largó.
Para actualizarlo: en el Worker → Edit code, pegá de nuevo `worker.mjs` → Deploy; en Trigger Events, cambiá la cron
`45 6,7,9 * * *` por `45 3,6,7,9 * * *`.

Si el token vence o se borra, el robot vuelve a depender solo de GitHub (sale tarde, pero sale).
