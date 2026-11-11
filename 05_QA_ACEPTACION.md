# 05 — QA, definición de terminado y aceptación

## 1. Definition of Done para cada tarea

- Criterios de aceptación explícitos cumplidos.
- `npm run lint`, `npm run typecheck`, `npm test` definidos y pasan cuando correspondan.
- Build de producción funciona al cerrar hitos de aplicación.
- No se introdujeron proveedores, gastos, permisos o dependencias no aprobados.
- Sin errores de consola en los flujos afectados.
- Estados success/empty/error/loading revisados.
- Captura móvil 360/390 px revisada y desktop no solo estirado.
- Keyboard/focus/labels/contrast/reduced motion revisados para UI.
- Seguridad/privacy revisadas en cambios de datos/auth.
- Git diff/status examinados; nada ajeno a la tarea incluido.
- Documentación se actualiza solo si cambió comportamiento/decisión relevante.
- Reporte final incluye comandos exactos, resultado, limitaciones, archivos y riesgos.

## 2. Pruebas unitarias del selector

- Devuelve 0–3 solo aprobadas/published y audience=couple.
- “Sin gasto obligatorio” nunca muestra `requiredCost=true`.
- Setting home no devuelve misión exclusivamente outdoor; out no devuelve solo indoor.
- Duración válida según tolerancia configurada; extremos documentados.
- Excluidos no reaparecen si pool alternativo disponible.
- Ninguna duplicación dentro de tanda.
- Selección diversa por style/category si pool ofrece alternativas.
- Pool bajo devuelve menos y mensaje de ampliación; no relaja costo o setting obligatorios de forma silenciosa.
- Preferencias secundarias se relajan en orden estable y se informa al usuario.
- Misma seed da mismos resultados; seeds distintas pueden cambiar orden sin sesgo comercial.
- JSON inválido, ID duplicado, campo requerido ausente o misión no aprobada falla validación CI.

## 3. Pruebas funcionales MVP

1. Completar selector como invitado y abrir detalle.
2. Cambiar respuesta atrás sin perder el resto.
3. Elegir “Sorpréndannos” y recibir opciones variadas.
4. Pedir nueva tanda; excluir previamente mostradas cuando sea posible.
5. Guardar, refrescar, verificar localStorage; quitar y deshacer si implementado.
6. Marcar hecha y feedback opcional.
7. Compartir usando Web Share API; fallback copiar texto/link; mensaje de confirmación anunciado.
8. Storage deshabilitado o quota: flujo principal sigue y explica persistencia no disponible.
9. Reducir viewport, zoom y teclado; no overflow ni CTA tapado.
10. Navegar por teclado, foco y lector de pantalla.

## 4. Pruebas auth/pareja (solo Fase 2)

- Sign up valido, email verificación, reenvío cooldown, cambio email.
- Login inválido con mensaje que no enumera cuentas; rate limit.
- Forgot-password respuesta idéntica para email existente/no existente.
- Token recuperacion expirado/consumido; volver a pedir.
- Logout revoca sesión y respeta datos locales explicados.
- Invite válida, vencida, revocada, consumida, token inválido, user ya emparejado; no filtrar emails.
- Aceptación explícita; rechazo no crea vínculo.
- RLS: miembro A no lee historial personal B; acceso no autorizado a pareja fallido.
- Desvinculación elimina acceso; explicar retención de datos compartidos; no borra cuenta ajena.
- Borrado/exportación de cuenta probado en ambiente sintético.

## 5. Accesibilidad

- Axe o herramienta similar más auditoría humana; automatizado no basta.
- Contraste AA de tokens/estados; reportar valor medido.
- Foco visible y orden lógico; skip link donde aplique.
- Dialog enfoca y devuelve foco; Escape funciona.
- Labels persistentes, mensajes de error relacionados, announcements para cambios.
- 200% zoom, reflow 320 px, reduced motion, objetivos de 44 px.
- Revisar VoiceOver/NVDA según disponibilidad; registrar limitaciones.

## 6. QA de contenido y seguridad editorial

Cada misión aprobada pasa una checklist: voluntaria, consentida, para dos, sin presión sexual/financiera, sin riesgo innecesario, sin discriminación, adaptable por presupuesto/energía, pasos claros, costo honesto, variantes que no prometen disponibilidad/seguridad. Revisión humana obligatoria; contenido semilla no se publica automáticamente.

## 7. QA visual

Por cada hito visual, capturar: home, paso selector, resultados, detalle, guardadas vacías, guardadas llenas, error/sin resultados; después auth views. Viewports mínimos: 360×800, 390×844, 768×1024, 1440×900. Comparar con tokens/manual. No evaluar solo screenshots: probar interacción y teclado.

## 8. Beta

Probar con 5–8 parejas en prototipo, 8–12 para beta MVP si posible. Consentimiento para investigación, sin pedir historia íntima. Observar: comprensión en 5 segundos, llegada a idea, adecuación, si harían una, confianza, fricción, términos no entendidos. Registrar observaciones anonimizadas. Eliminar grabaciones/datos de investigación según política acordada.

## 9. Incidentes y severidad

- P0: filtración de datos, auth bypass, acción peligrosa/daño, secreto expuesto → detener release, revocar/contener, informar al responsable.
- P1: pérdida de datos, flujo core roto, acceso cruzado de parejas → bloquear release, corregir y retestar.
- P2: UI importante accesible mal, filtros erróneos frecuentes, errores de compartir → plan correctivo antes de ampliar beta.
- P3: defectos visuales menores sin bloqueo → backlog con impacto.

Claude no comunica incidentes externamente ni elimina evidencia; presenta hechos y propone contención. Toda comunicación legal al usuario la decide responsable humano.

## 10. Checklist pre-release

- Nombre/claim aprobado y búsqueda legal terminada (si público).
- Dominio/tiendas no se afirman hasta verificar.
- MVP no solicita cuenta, ubicación ni permisos innecesarios.
- Revisión de contenido completa.
- Política/terms/contacto aprobados si hay usuarios públicos.
- CI verde, backup/rollback, environment variables y secrets revisados.
- Mobile UI y accesibilidad revisadas.
- Costos/limites de hosting confirmados para fecha de lanzamiento.
- Analytics/payment/API desactivados salvo aprobación específica.
- Human approval para deployment.
