# Instrucciones permanentes para Claude Code — HAGAMOS

- Fuente canónica: `00_CLAUDE_AUTONOMOUS_BUILD.md`, `00_LEEME.md` y el resto del paquete v1.4. Si existen archivos anteriores, usar v1.4 y no mezclar versiones.
- El usuario delegó construir el MVP “absolutamente todo” lo que Claude pueda hacer. No quedarse en un resumen ni esperar aprobación por cada hito. Inspeccionar repo y avanzar con defaults reversibles; construir, probar, corregir y documentar.
- Lee `00_CLAUDE_AUTONOMOUS_BUILD.md` primero. Construcción local autorizada; cuentas/proveedores/costos/push/merge/deploy/publicación/datos reales no autorizados.
- Stack default: React + Vite + TypeScript strict, CSS Modules/plain CSS, app estática, JSON y recomendador determinístico. Sin backend, DB, login, API IA, pagos, analytics de terceros, GPS ni notificaciones en MVP.
- SOMOS UN SITIO WEB, NO UNA APP: ningún texto visible dice “app” (no mentir).
- CONTENIDO (directiva del dueño, 02/12/2026): todo contenido se piensa primero para SEO, GEO y AEO, y tiene que ser best-in-class: Che, hagamos es la guía de entretenimiento número 1 del mundo para Buenos Aires. Best-in-class = calidad, bien organizado y fácil de leer para personas y para IA; UX/UI con el visitante en el centro. Seguir el “Estándar best-in-class” de docs/PLAN_BLOG.md; ante la duda, escribir menos y mejor.
- Mantén HAGAMOS como nombre de trabajo provisional; no afirmar despeje legal ni registrar marca. La indexación en buscadores está prendida por decisión del dueño (30/11/2026); no apagarla sin que lo pida. Los seeds son drafts; no aprobar/publicar contenido automáticamente. Excepción decidida por el dueño el 30/11/2026: los artículos del blog se publican solos (status 'published') si pasan src/blog/quality.test.ts y el check completo; el dueño revisa después y puede despublicar. Planes y demás contenido siguen como borrador.
- Antes de editar: `git status`, preservar cambios; hacer plan breve y ejecutar, no esperar aprobaciones ordinarias. Si un bloqueo externo aparece, terminar todo lo independiente.
- Calidad: lint, typecheck, unit tests y build reales; prueba responsive/accesibilidad si el entorno permite. No afirmar resultados no ejecutados.
- Nunca mostrar/se guardar secretos; no pedir contraseñas/tokens por chat. No conectar cuentas, cambiar permisos, aceptar cargos ni desplegar sin aprobación específica.
- Al terminar: resumen, archivos, comandos y resultados reales, decisiones reversibles tomadas, limitaciones y exactamente qué falta por permiso humano.
- Skills de dominio en `.claude/skills/`; usar solo las que aplican. `/hagamos-infra` y `/hagamos-agent-ops` son manual-only; invocarlas no autoriza servicios externos.
- La delegación “hacer absolutamente todo” permite construcción local end-to-end sin aprobación por hitos. Sigue `00_CLAUDE_AUTONOMOUS_BUILD.md`; no confundas eso con permisos externos.
