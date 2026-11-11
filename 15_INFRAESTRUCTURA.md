# 15 — Infraestructura HAGAMOS: especificación y decisión recomendada

**Verificación de fuentes oficiales:** 4 noviembre 2026.  
**Estado:** recomendación concreta para MVP, pendiente de aprobación de servicios y cuentas. No se crearon cuentas, repo, dominio, conexión de proveedor ni deploy.

## 1. Respuesta corta

Para empezar a construir no hace falta una infraestructura compleja: **una computadora, Node.js LTS, Git, un repositorio privado en GitHub y un hosting de archivos estáticos**. El MVP no requiere servidor, base de datos, login, IA, emails, pagos ni notificaciones. Propongo **React + Vite + TypeScript, GitHub Free y Cloudflare Pages**. Esto permite desarrollar localmente y luego compartir una preview online sin mantener un backend.

La recomendación de Next.js del brief inicial se reemplaza para MVP: con el alcance actual, un front estático local cubre la funcionalidad, reduce dependencias y evita serverless innecesario. Si se valida necesidad de cuenta/sync o lógica sensible server-side, se reevalúa arquitectura antes de agregar DB.

## 2. Arquitectura propuesta

```text
Claude Code + navegador local
    │ implementa cambios en una rama
    ▼
GitHub (repo privado)
    ├── código React/Vite/TypeScript
    ├── catálogo JSON aprobado
    ├── CI: lint + typecheck + unit + build
    └── main → deploy sólo tras autorización
                  │
                  ▼
          Cloudflare Pages (estático)
          ├── HTTPS/CDN y URL *.pages.dev
          ├── preview por pull request/branch
          └── sin función/server/API en MVP
                  │
                  ▼
             navegador pareja
             ├── reglas determinísticas locales
             └── localStorage versionado (solo este dispositivo)
```

### Stack

- React + Vite + TypeScript strict.
- CSS Modules o CSS simple; por default preferir menor dependencia, no sumar Tailwind sin razón.
- JSON para catálogo, validado por schema en build/CI; no DB de catálogo.
- Vite genera archivos estáticos en `dist/`; Cloudflare Pages publica `dist` con build command decidido al crear repo (típico `npm run build`). Confirmar configuración Vite y redirects en prueba real antes de compartir.
- GitHub privado para historial, revisión PR y CI.
- Node LTS y package manager se fijan en repo tras revisar versión actual y registrar `engines`/`.nvmrc`/`.node-version` y lockfile.

No incluir Next.js, Supabase, Cloudflare Workers Functions, API, email provider, analytics SDK, pago o service worker/PWA en primera entrega salvo nueva decisión aprobada.

## 3. Qué se necesita en cada momento

### Para diseñar y construir local

- Equipo del creador con Claude Code, Node LTS, Git y editor/browser.
- El paquete canónico en raíz de un repo privado.
- No hace falta tarjeta de crédito de un servicio de infraestructura en esta etapa.

### Para compartir preview con testers

- GitHub privado.
- Una cuenta Cloudflare autorizada a conectar solo ese repositorio; Cloudflare Pages puede construir PR/branch preview según configuración.
- URL técnica `*.pages.dev`; no hace falta dominio final.
- Pruebas manuales en móvil/desktop y revisión de contenido.
- Aprobación del creador para la conexión a cuenta y creación de previews; acción external/permiso puede mostrar prompt de aprobación.

### Para MVP público más adelante

Además de preview: marca/nombre despejado, dominio si se desea, términos/privacy/contacto revisados, hosting/terms comerciales confirmados, QA, canal de soporte, rollback, owner de cuenta y gasto/límites configurados. No abrir público solo porque el deploy funcione.

## 4. Proveedores elegidos y verificación

### GitHub: repo privado y CI

GitHub Pricing reporta repositorios privados en Free y allowance de Actions; la página actual consultada documenta GitHub Free included compute usage de USD 12/mes para Actions, con storage de artefactos y límites propios. Eso es allowance de uso, no cash ni permiso a gasto sin control. GitHub Docs advierte que runners para repos privados consumen el allowance compartido y el excedente se factura de acuerdo a la configuración/cuenta. El Free quota exacto y setting de billing se revisa en la cuenta antes de habilitar Actions. Mantener workflows cortos; no programar agente.

- Fuente oficial: [GitHub Pricing](https://github.com/pricing)
- Fuente oficial: [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

### Cloudflare Pages: hosting estático

La guía oficial describe conexión a GitHub/GitLab, repositorios públicos o privados, automatic builds/deploys y previews. Limits oficiales consultados: Free 500 builds/month, 1 build concurrente, timeout de 20 min, 20,000 assets/sitio y 25 MiB/asset. Más que suficiente para este frontend pequeño en forma de límites publicados; el uso real/terms se tiene que revisar al momento de deploy. No se ha verificado en una fuente oficial recuperada en esta revisión si el Free plan admite cualquier modelo de monetización/comercialización; antes de beta pública, revisar Terms y pricing comercial específicos o pedir confirmación a Cloudflare. No asumir “Free = permitido para cualquier negocio”.

- Fuente: [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)
- Fuente: [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- Fuente: [Workers & Pages pricing](https://www.cloudflare.com/plans/developer-platform/)

Workers/Pages Functions tienen límites/precios de Workers; no se usan en MVP.

### Vercel: no es la opción recomendada para Hobby

La documentación oficial actual de Vercel dice que Hobby es uso personal/no comercial. Por eso no recomendé Vercel Hobby para una app que busca validar monetización. Vercel Pro puede ser alternativa si Next.js/serverless llega a ser requisito; comparar costo y terms oficiales de Pro al decidir.

- Fuente oficial: [Vercel Hobby Plan](https://vercel.com/docs/plans/hobby)

### Supabase: no se activa para MVP

Si luego se necesita auth/DB, Supabase puede evaluarse. Pricing oficial en fecha consultada indica Free: 500 MB database, 5 GB egress, 1 GB storage, hasta 2 proyectos activos, pausa de proyectos free tras una semana inactivos; Pro desde USD 25/mes y compute separado/credits según config. Esto hace que Free no sea adecuado para prometer continuidad de servicio sin revisar pausas/uptime; paid plan tiene spend cap y backups según tabla actual, pero datos/precios cambian. No seleccionar hasta decidir auth/sync.

- Fuente oficial: [Supabase Pricing](https://supabase.com/pricing)

## 5. Costos esperados (con cautela)

### Desarrollo local/prototipo

- Hosting estático: candidato USD 0/mes en Cloudflare Free si su Terms permiten el uso y se mantiene dentro de los límites.
- Código privado/CI: posible USD 0 si no excede allowance actual de GitHub Free.
- API de IA/DB/auth/email/analytics/payments: USD 0 porque no se agregan.
- Dominio: USD 0 si usamos subdominio técnico; custom domain anual es opcional y pagado (precio depende del dominio/registrador y debe consultarse al comprar).
- Suscripción de Claude/Claude Code: costo propio de desarrollo separado de infraestructura y no cubre llamadas API de una app.

No declarar costo total garantizado de USD 0. Verificar impuestos/FX, términos, facturación, cuotas y límites al crear cuentas y publicar. Si vendor solicita tarjeta aunque el servicio diga free, no ingresarla sin aprobación.

### Build CI en privado

GitHub Actions runners de repos privado usan allowance incluido; no están ilimitados. Mantener un workflow sencillo, sin Playwright/browser installs salvo que se apruebe su necesidad. Para el agente futuro no usar schedule diario antes de medir costo.

## 6. Estructura inicial del repositorio

```text
hagamos/
  .claude/skills/              # las 8 skills del paquete
  .github/workflows/ci.yml
  public/
    favicon.svg                # provisional hasta logo aprobado
  src/
    app/
    components/
    content/missions.es-AR.json
    lib/recommendation.ts
    lib/storage.ts
    styles/tokens.css
    types/mission.ts
  tests/unit/
  docs/                        # documentos fuente canónicos
  .gitignore
  README.md
  package.json
  package-lock.json            # o lockfile del package manager decidido
  tsconfig.json
  vite.config.ts
  index.html
```

No crear package.json.template como ejecutable sin decidir versiones. El contenido seed solo incluye seis drafts, no cargar al catálogo como publicado. Mantener `.env` inexistente en MVP; `.env.example` solo cuando alguna variable sea necesaria y siempre placeholder.

## 7. CI/CD y permisos

### Workflow CI permitido (recomendado)

- Trigger en `pull_request` y push a main después de repo aprobado.
- `permissions: contents: read` como punto de partida.
- `npm ci`, lint, typecheck, tests unitarios, build.
- Node fijado a versión elegida; cache según lockfile.
- No `secrets`, no prod credentials, no deploy en workflow CI.
- Concurrencia cancel-in-progress para no duplicar builds.
- Mantener logs sin PII; no cachear datos privados.

### Pages deploy

- Conectar repo con acceso mínimo (seleccionar solo repo HAGAMOS cuando provider lo permite).
- Preview automático para PRs, pero solo tras aprobación de cuenta.
- Producción branch `main`; no activar producción pública hasta aprobación separada.
- Proteger `main`: PR y CI verde; Cristian revisa el diff. No auto-merge.
- Verificar acceso a preview y privacidad del contenido; no poner secrets.
- Cloudflare Pages limit publicado incluye un total de builds; debe monitorizarse en cuenta.

## 8. Dominio, DNS y soporte

- Durante desarrollo, usar preview URL del vendor; no hace falta domain.
- Antes de comprar dominio: despeje legal de marca, aprobación del nombre, revisión de spelling/handles, registrar owner personal/entidad del creador, confirmar renovación y precio local/impuestos.
- No configurar mail transaccional en prototipo. Email support para beta requiere cuenta/dueño/retención y política.
- No publicar política/términos placeholder; definir contacto real antes de público.

## 9. Datos y recuperación

- Código y contenido fuente se respaldan con GitHub y copia del ZIP/Drive; el repo debe ser propiedad/cuenta que el creador controle.
- Guardadas locales desaparecen si navegador borra storage/cambia dispositivo; explicar y dar opción de borrar. No llamar eso “backup” o “sync”.
- No existe backup central porque no existe DB. Si se agrega DB, especificar backup/restore, retención, RPO/RTO, costo y prueba de restore antes de cargar datos.
- Recuperación de deploy: revert merge en PR y redeploy previo; verificar proceso en staging/preview antes del release.

## 10. Seguridad/privacidad base

- Habilitar MFA en GitHub/Cloudflare recomendado; repo privado.
- Dar Cloudflare acceso solo al repo de app, no todos repos.
- `main` protegido, branch temporal por tarea, revisión humana.
- No secrets/deploy keys en PRs; no producción en CI.
- No emails, ubicación, contactos ni datos íntimos en MVP.
- CSP/headers/SPA fallback probados antes público.
- Dependabot/alerts manual review; no auto-update/merge.
- CORS no aplica al MVP si no existe API; no añadir API solo para manejar catálogo.

## 11. Evolución por necesidad

### Si usuarios piden sincronización

Elegir auth + Postgres provider tras evaluar precio, región, vendor terms, email delivery, RLS, export/delete, backups y soporte. Definir espacio de pareja consentido, privacidad individual por defecto. Plan Free puede pausar recursos; para público considerar un paid plan solo con presupuesto aprobado.

### Si se necesita generación AI

Primero confirmar por qué catálogo determinístico no resuelve. Añadir API server-side separada, proveedor/modelo, cuota hard, alertas, caching, contenido seguro y fallback. No llamar AI por cada page view, ni poner key en browser.

### Si se vende suscripción

Integrar payment provider compatible con Argentina tras revisión de impuestos, facturación, términos, renovación, cancellation/refund, chargebacks y privacy. Guardar mínimos; no codificar monto en frontend como única fuente de verdad. Ningún proveedor decidido ahora.

### Si se activa agente de mejoras

Primero GitHub Actions, PR checks y límites. Luego workflow_dispatch/manual y sandbox. Schedule semanal solo si confiabilidad/costo comprobados. Presupuesto, token, branch y kill switch deben ser aprobados. Ver `07_AGENTE_DE_MEJORAS.md` y skill manual-only `/hagamos-agent-ops`.

## 12. Servicios realmente necesarios vs opcionales

| Recurso | Ahora | Después, si se valida |
|---|---|---|
| Local development + Node/Git | Sí | Siempre |
| GitHub private repo | Sí | Siempre |
| Cloudflare Pages | Para preview/compartir build | Hosting público si terms/costos aprobados |
| Custom domain | No | Opcional con brand clearance |
| Static JSON and browser storage | Sí | Puede migrar/sync con consentimiento |
| DB/Auth | No | Fase de sync/cuentas |
| Email provider | No | Auth transaccional/soporte según necesidad |
| AI API | No | Experimento limitado solo tras caso claro |
| Payments | No | Tras retención/WTP/legal validation |
| Analytics | No externo | Métricas agregadas consentidas si se justifica |
| Push | No | Opt-in y utility probada |
| Scheduled agent | No | Solo backlog/CI estables con hard caps |

## 13. Permisos/gates que todavía necesito del creador

La decisión de arquitectura no autoriza ejecutar cuentas externas. Antes de configurar infra, Cristian debe aprobar:

1. Crear/usar un GitHub repo privado y nombre/owner (no inferir cuenta/org).
2. Crear/usar Cloudflare account y autorizar conexión GitHub a repositorio específico.
3. Revisar que servicio gratis/terms sea apto para actividad prevista; si hay duda, no deploy comercial.
4. Permitir previews de PR a una URL pública técnica (la preview podría ser accesible por link, según settings); no incluir datos sensibles.
5. Aprobar por separado primera publicación production y dominio custom.
6. Aprobar cualquier billing/payment method, upgrade o gasto.
7. Acordar quién revisa/mergea y quién responde a usuarios.

## 14. Fuentes y fecha

Fuentes oficiales consultadas el 4-11-2026:
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/): 500 builds/month Free, 1 concurrent build, timeout 20m, up to 20,000 files/free site, 25 MiB/file.
- [Cloudflare Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/): supports private/public repos and automatic deploy/previews.
- [GitHub pricing](https://github.com/pricing): Free plan and monthly Actions usage allowance; check live account at activation.
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions): private runner usage draws on included usage and can be billed beyond it.
- [Vercel Hobby](https://vercel.com/docs/plans/hobby): personal/non-commercial usage restriction.
- [Supabase pricing](https://supabase.com/pricing): Free resource/pausing limits, Pro from $25/mo as currently listed, compute/add-ons may affect costs.

Pricing and platform terms change. Check the source links again at account setup and before public commercial launch; this document is not a quote or legal advice.
