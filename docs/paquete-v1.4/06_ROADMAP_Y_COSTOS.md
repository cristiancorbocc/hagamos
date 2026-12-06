# 06 — Roadmap de trabajo y control de costos

## Reglas de ejecución

- Un hito por vez; primero leer, explicar plan, esperar aprobación cuando haya producto/costo/privacidad en juego.
- Prototipo visual antes de backend; motor determinístico antes de IA; uso medido antes de pagos.
- No adelantar fase por comodidad técnica.
- Estimaciones son sesiones de trabajo aproximadas, no promesa de calendario.

## Hitos

### 0. Preparación (1 sesión)
- Revisar/crear repo privado; `git status`; decidir Node/package manager solo tras inspeccionar entorno.
- Añadir pack de documentos, CLAUDE.md, .gitignore, README inicial.
- No generar app todavía.
- Aceptación: Claude resume alcance, riesgos, decisiones sin modificar código.

### 1. UX/visual prototype (2–4 sesiones)
- Design tokens, wordmark conceptual (no final), home, selector, resultados, detalle, guardadas.
- Datos de muestra de 12–20 ideas.
- Navegación e interacción estática; capturas 360/390 y desktop.
- Test rápido de comprensión, correcciones.
- Aceptación: manual de marca fiel, valor claro, invitado-first, accesibilidad inicial revisada.

### 2. Esqueleto y sistema UI (1–2 sesiones)
- App estática React+Vite+TypeScript, componentes, responsive, tokens CSS, rutas mínimas.
- Lint/typecheck/test/build scripts y lockfile.
- GitHub privado; Cloudflare Pages preview solo después de permiso para conectar proveedor.
- Aceptación: diseño aprobado visualmente y base reproducible localmente; sin backend, env vars, secretos ni deploy prod.

### 3. Catálogo y motor (1–3 sesiones)
- Validar schema; aprobar contenido de manera editorial; generar 60 misiones solo luego de revisar guidelines.
- Filtros determinísticos y unit tests.
- Aceptación: cero fallos duros, no repetición, diversidad/fallback.

### 4. Flujo MVP invitado (2–4 sesiones)
- Selector, cards, detalle, guardar/completar, compartir, feedback.
- Persistencia local versionada/fallback storage.
- E2E esenciales.
- Aceptación: core completo sin API keys ni login.

### 5. Accesibilidad/QA/beta privada (2–3 sesiones + observación)
- Pruebas, dispositivos, contenido, entrevistas breves, priorizar bugs.
- Aceptación de QA del documento 05.

### 6. Publicación MVP (1 sesión + aprobación)
- Solo tras dominio/nombre/terms/privacy/hosting definidos.
- Deploy con rollback; aprobación humana previa.

### 7. Evaluación 2–4 semanas
- Revisar feedback y métricas aprobadas; decidir mejora, abandono, auth, monetización.
- No construir pagos por inercia.

### 8. Cuentas/pareja (solo necesidad validada)
- Auth individual, RLS, signup/login/recovery, invite/consent, private/shared model, tests de acceso.
- Revisión privacy/legal/costos antes de salida.

### 9. Monetización (solo willingness-to-pay validada)
- Test de oferta primero; provider y legales; billing webhook y cancelación; no auto-publish.

### 10. Agente de mantenimiento
- Implementar solo tras CI estable y PR process; ver doc 07.

## Presupuesto: método, no montos inventados

No fijar costos actuales aquí porque precios/planes cambian y región/proveedor depende de decisión. Antes de integrar cada proveedor Claude debe consultar pricing oficial, indicar fecha, moneda, free limits, cargos variables y costo de cancelación/egreso si aplica. Presentar estimación mensual baja/base/alta con supuestos observables; no comprometer gasto sin aprobación.

### Fuentes potenciales de costo

- Dominio/registro/marca y asesoría.
- Hosting/builds/bandwidth/serverless.
- DB/storage/auth y emails de acceso.
- Analytics/error monitoring.
- API IA (no MVP).
- Pagos/comisiones, FX/tax y chargebacks.
- Notificaciones, CDN, imágenes.
- Agente programado: runner/Actions + API/model + almacenamiento de logs.
- Soporte, mantenimiento humano y temas legales/impositivos.

### Gate presupuestario antes de comprar/activar

Presentar: proveedor, por qué hace falta ahora, alternativas, costo fijo, costo variable, límite/alerta, datos procesados, región, cómo apagar y qué pasa si supera presupuesto. Ningún servicio de pago se activa sin aprobación.

## Optimización de créditos Claude

- Entregar este paquete una sola vez como archivos de contexto en repo; no volver a pegar documentación en cada prompt.
- `CLAUDE.md` corto; detalle en docs por tema.
- Una tarea, un resultado observable, 3–6 acceptance checks.
- Pedir lectura selectiva, no dump del repo o logs extensos.
- No pedir refactors generales ni “mejorá todo”.
- Pruebas localmente determinísticas, fixtures; no llamadas LLM en test/uso MVP.
- Modelo económico para boilerplate/tests/copy acotado; modelo fuerte solo para arquitectura/revisión crítica, precio a verificar.
- Mantener context notes de decisiones; no volver a debatir aprobadas sin evidencia nueva.
- Cortar loop tras máximo 2 intentos fallidos; luego reporte con hipótesis/test mínimo, no seguir gastando tokens.
- Logs truncados y filtrar datos sensibles; incluir solo error relevante.
- No habilitar agente ni API hasta conocer gasto por ejecución y cap mensual.

## Gate de siguiente fase

No pasar de fase porque “ya que estamos”. Requiere evidencia de necesidad y, para auth/pagos/analytics/agente, aprobación humana explícita y decisión en `DECISIONES_PENDIENTES.md`.
