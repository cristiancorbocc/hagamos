# 11 — Requisitos no funcionales y condiciones de operación

Este documento define valores iniciales de aceptación donde no había decisiones explícitas. No presupone un proveedor, disponibilidad contractual ni cumplimiento legal; proveedor/costos se aprueban por separado.

## 1. Plataforma y navegadores

- MVP: aplicación web responsive. “PWA instalable” no se promete hasta que manifest, iconos, service worker y comportamiento offline estén implementados y probados.
- No se desarrolla app nativa iOS/Android en MVP.
- Soporte objetivo: versiones estables actuales y una anterior de Chrome/Edge, Safari iOS/macOS y Firefox desktop al momento de release; registrar versión de prueba y fecha. Si la app falla, presentar fallback legible.
- Desde 320 px de ancho no debe haber scroll horizontal para el flujo core; viewport de QA adicional 360/390 px.
- Teclado virtual no debe tapar el CTA ni el error activo.

## 2. Rendimiento

Objetivos de ingeniería (no garantía de proveedor):
- Core de invitado sin API calls ni carga de SDK de terceros.
- Evitar fonts/images pesadas; logos/illustrations SVG optimizados.
- JS de ruta inicial bajo control; medir bundle y reportar tamaño tras añadir dependencias.
- En red móvil de prueba, el contenido inicial debe aparecer rápido sin bloquear por fuentes; objetivo provisional: LCP ≤2.5s p75 en entorno realista cuando ya haya tráfico suficiente para medir; INP ≤200ms y CLS ≤0.1 como referencias a validar.
- Sin “spinner” en motor local instantáneo; usar loading solo si hay latencia visible.
- Si se añade offline/PWA, testear actualización y versión de catálogo; no servir contenido obsoleto silenciosamente.

## 3. Disponibilidad y recuperación

- MVP estático/estático-first debe degradar a contenido local si falla telemetría que no existe; no necesita SLA comercial.
- No publicitar uptime/SLA no contratado.
- Con DB futura: estrategia de backup, período de retención, restauración ensayada y RPO/RTO acordados antes de usuarios públicos. Registrar resultados de una prueba de restore.
- Si servicio de auth falla, no borrar sesión/datos ni hacer loops de reintento; ofrecer reintento y explicar estado.

## 4. Seguridad y respuesta

- HTTPS obligatorio en público; headers de seguridad configurados según plataforma y probados.
- Dependabot/escaneo o alternativa equivalente solo si repo/provider se aprueba; revisar alertas, no auto-merge.
- Vulnerabilidad crítica en dependencia: bloquear release y plan de actualización.
- Incidente con PII/secret: cortar acceso/rotar credencial de forma segura, preservar logs necesarios sin exponerlos, informar al responsable; comunicaciones externas solo con aprobación y asesoramiento conforme a obligación.
- Ratelimits para endpoints de auth/invitación en fases futuras.

## 5. Disponibilidad accesible e inclusiva

- Entregar misma función principal con teclado, lector de pantalla, zoom y reduced motion.
- No comunicar solamente con color, sonidos o animación.
- Evitar contenido que depende de visión, audición, movilidad o desplazamiento; ofrecer alternativas cuando sea razonable.
- No afirmar cumplimiento completo WCAG basado solo en auditoría automatizada.

## 6. Localización y formato

- Locale MVP: `es-AR`, pero separar strings para facilitar localización futura. No codificar términos o precios monetarios dentro de lógica.
- Moneda no necesaria para filtros cualitativos MVP. Si se muestran montos a futuro, fijar moneda, región, última actualización y reglas de redondeo.
- Fechas/timestamps se guardan ISO UTC si hay backend; en UI usar timezone local. MVP invitado guarda timestamps locales solo para orden/estado, no historial sensible.
- El copy usa vos/ustedes; evitar concatenación de frases que rompa gramática en variantes.

## 7. Indexación y compartir

- SEO técnico básico en páginas públicas reales: title, description, canonical, Open Graph seguro. No indexar rutas privadas, invitaciones, emails o contenido de estado.
- Links compartidos de una idea deben mostrar únicamente contenido público aprobado; no incluir preferencias, historial, pareja ni identificadores persistentes.
- Si una ruta lleva token de invitación, `noindex`, evitar referrer leakage (`Referrer-Policy`) y no meter token en logs/analytics; redirigir/eliminar de URL después de canjear si técnicamente seguro.
- No generar URL pública de una colección compartida sin consentimiento explícito y permiso de acceso definido.

## 8. Soporte y contacto

- Beta cerrada: mecanismo de feedback identificado como voluntario; no recopilar información íntima. Definir responsable de lectura y retención.
- Lanzamiento público: canal de contacto/soporte, tiempo de respuesta orientativo y proceso de reporte de contenido; no prometer atención 24/7.
- Reportes de contenido incluyen ID y categoría; campo libre opcional con límite y aviso para no pegar datos sensibles.

## 9. PWA y push (no MVP)

- “PWA” solo luego de implementar HTTPS, manifest con iconos aprobados, service worker que respete expiración, actualizaciones y fallback offline, y pruebas iOS/Android.
- Push no se agrega automáticamente con PWA. Requiere consentimiento explícito, utilidad concreta, categoría/frecuencia configurable, opt-out, manejo de credenciales del proveedor y política de privacidad.
- Notificación de bloqueo de pantalla no debe revelar contenido íntimo ni señalar quién hizo qué.

## 10. Release gates técnicos

Antes de release público: matriz de navegadores actualizada; capturas y pruebas viewport; bundle y performance revisados; seguridad headers/secrets; restore probado si hay DB; canales de soporte; SEO/privacy links no falsos; tests CI; owner/aprobador y rollback documentados.
