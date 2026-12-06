# 03 — UX/UI, navegación y flujos de HAGAMOS

## 1. Principio rector

La interfaz desaparece entre “¿qué hacemos?” y la decisión de un plan. UX/UI es parte funcional del producto, no una capa estética opcional. Cada pantalla responde: dónde estoy, qué puedo elegir y qué pasa después.

## 2. Navegación

### Invitado MVP
- `/` Inicio.
- `/ideas` selector/resultados en un flujo simple con estado local.
- `/idea/[slug]` detalle compartible de una idea, sin datos personales.
- `/guardadas` lista local Para después/Hechas.
- `/privacidad` y `/como-funciona` informativas cuando el sitio sea público.

En MVP no hay Perfil autenticado. No mostrar botones inoperantes de login ni menú de cuenta. Puede existir enlace “Ya tengo cuenta” solo en una fase donde auth esté implementada.

### Fase auth posterior
- `/signup`, `/login`, `/forgot-password`, `/verify-email`.
- `/account` configuración/privacidad.
- `/pair/invite/[token]` invitación privada; token no indexable y no analítico.
- Rutas autenticadas requieren sesión válida y fallback login preservando ruta/estado no sensible.

## 3. Flujos

### A. Primera visita sin registro
1. Landing: lema, ejemplo y CTA “¿Qué hacemos hoy?”.
2. Contexto (4 dimensiones): tiempo, presupuesto, energía, quedarse/salir. “Sorpréndannos” permite saltar; selecciones se pueden cambiar.
3. Resultados: máximo tres cards con metadata y CTA “Ver esta idea”.
4. Detalle: pasos, variantes, costo y tiempo; “Hagamos esta”, “Otra idea”, “Guardar”.
5. Si guardar: guardar en dispositivo y confirmar “Guardada en este dispositivo”. No abrir login.
6. Marcar hecha y feedback opcional; no pedir texto íntimo.

### B. Regreso de invitado
- Inicia en home; link a guardadas visible y persistencia local explicada.
- Reutilizar preferencias solo si se almacenan localmente de forma transparente; ofrecer “cambiar”.
- Si hay almacenamiento bloqueado/privado, explicar que no se pudo conservar y seguir permitiendo uso.

### C. Sign up (Fase 2, solo ante valor de sync/espacio compartido)
1. Disparador contextual (“Sincronizar guardadas” o “Crear espacio compartido”), no paywall ni modal inesperado al abrir.
2. Explicar beneficio exacto, campos mínimos, privacidad, términos y política.
3. Email + password o magic link según proveedor aprobado. Usar autocomplete y teclado correcto.
4. Si password: mostrar/ocultar, reglas visibles, gestor de contraseñas permitido; errores claros.
5. Verificación email: dirección parcialmente enmascarada, reenviar con cooldown, cambiar email.
6. Regreso a tarea original sin perder selección/idea. No asumir que activar email confirma pareja.

### D. Log in
- Email + contraseña o link de acceso. CTA “Iniciar sesión”; enlace “Olvidé mi contraseña”.
- Estado loading claro, bloqueo de doble submit, error genérico no revela si la cuenta existe.
- Preservar retorno a idea/acción; no guardar token de sesión en `localStorage`.

### E. Recuperación
- Solicitud de reset con respuesta idéntica exista o no el email.
- Token/link de un solo uso y expiración administrada por proveedor; mensaje si expiró y CTA de nueva solicitud.
- No enviar mensajes de login en nombre de la persona ni usar WhatsApp sin petición.

### F. Vinculación de pareja
- En Fase 2, creador pide espacio e invitación; puede compartir manualmente un link/código de un solo uso, expiración y revocación.
- Invitado ve qué se compartirá, acepta/rechaza, usa/crea cuenta propia.
- Solo luego de consentir ambos se crea relación de dos miembros.
- Compartido por defecto: espacio, colecciones/misiones seleccionadas expresamente.
- Privado por defecto: historial individual, preferencias, respuestas a preguntas, feedback, email y credenciales.
- Cada participante puede desvincular. Explicar qué ocurre a los datos compartidos; no borrar cuenta de la otra persona.

## 4. Pantallas y contenido

1. **Home:** wordmark, “Un plan distinto, de a dos.”, una card de ejemplo, CTA, link accesible a guardadas. No slideshow.
2. **Selector:** preguntas 1 por paso o agrupadas visualmente; indicador “1 de 4”; chips/cards de selección 44px mínimo; no preguntar datos de identidad.
3. **Resultados:** tres cards; título legible, tiempo, gasto/costo cualitativo, setting, energía. Guardar y compartir con labels; focus order lógico.
4. **Detalle:** instrucciones 3–6 pasos, materiales opcionales, variantes, aviso “Pueden adaptarla o pasarla”; CTA principal. Sin información no verificada.
5. **Guardadas:** tabs Para después/Hechas; sort por guardado; empty state accionable; confirm/deshacer quitar.
6. **Auth:** signup/login/recovery/verificación en layout sin distracciones y responsive.
7. **Cuenta/privacidad:** cuenta, exportar/eliminar, sessions si supported, notificaciones opt-in, estado pareja, desvincular.

## 5. Estados obligatorios

Home nueva; loading real; guardadas vacías; sin resultados; preferencias relajadas; error recuperable; offline (si se implementa offline); contenido no disponible; guardado/quitado; enlace copiado; feedback enviado; storage no disponible; signup inválido; email no verificado; session expired; login error genérico; invitación caducada/ya usada/revocada; invitación aceptada; auth provider caído.

Todos con texto claro y acción de salida. No presentar errores técnicos crudos. Live region accesible para confirmaciones. Deshacer para acciones reversibles. Confirmar borrado/desvinculación.

## 6. UX de formularios

- Labels persistentes; placeholders son ejemplos, no labels.
- Validar en cliente para ayuda y servidor como autoridad.
- Errores junto al campo y foco al primer error; no borrar información al fallar.
- Autocomplete `email`, `current-password`, `new-password` apropiados; no impedir password managers.
- Estado loading y prevención de doble envío.
- Checkbox legales no premarcados; marketing separado y no obligatorio.

## 7. Responsive y accesibilidad

- Mobile-first: viewport 320/360/390 px; tablet; desktop 1440 px.
- Desktop usa columna central legible, no estirar cards a toda pantalla.
- CTA no queda debajo de teclado; safe areas iOS.
- Mínimo WCAG 2.2 AA; 4.5:1 texto normal; 3:1 texto grande/componentes; evaluar colores exactos.
- Navegación keyboard, foco visible, landmarks, headings correctos, botones con nombres, controles seleccionados anunciados, alt text donde útil.
- Zoom 200%, reflow, lector screen (VoiceOver/NVDA según entorno), `prefers-reduced-motion`.
- No depender de hover, color, drag o animación.

## 8. UI tokens y componentes

Referir `02_MARCA.md` para tokens. Escala espacio 4,8,12,16,24,32,48,64; control radius 10–12; card 18; dialog 20. Estados focus ring ≥2px.

Componentes: Button (primary/secondary/quiet/destructive), ChoiceCard, FilterChip, MissionCard, Badge, Progress, Input, PasswordField, InlineError, Dialog, Toast/LiveRegion, EmptyState, Skeleton sólo con latencia. Cada uno define default/hover/focus/pressed/disabled/loading/selected.

## 9. UX research y aceptación

Antes de pulir: probar prototipo con 5–8 parejas/personas, no explicar uso, observar comprensión. Preguntar después: “¿Qué pensaste que hacía?”, “¿Qué te hizo elegir?”, “¿Qué no te cerrarías a hacer?”, no interrogar estado de relación.

Criterios: se entiende para quién es; primer valor sin login; respuesta ajustada; elección conjunta sin presión; tamaño/contraste/teclado correctos; conservar contexto; datos privados claramente separados; ningún CTA inoperante; móvil revisado por captura real.

## 10. Analítica de UX (solo si aprobada)

No analítica de terceros en MVP. Futuro: eventos agregados mínimos (selector_started/completed, idea_opened, saved, completed, shared, auth_started/completed) y propiedades no sensibles (device class, category aggregate). No loguear texto libre, IDs de pareja, URLs invite token, email o contenido personal. Consentimiento/retención/localización revisados antes de integración.
