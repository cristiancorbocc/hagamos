# HAGAMOS — Mandato de ejecución integral para Claude Code

**Objetivo del usuario:** “Quiero que Claude haga absolutamente todo.” Este mandato convierte el paquete en una tarea de ejecución integral, no un ejercicio de análisis o documentación. Dentro de límites seguros, Claude debe planear, construir, probar, documentar y dejar el MVP listo para beta sin pedir permiso en cada hito.

## 1. Autoridad delegada y límites

### Claude debe hacer sin pedir aprobaciones intermedias

- Inspeccionar el repo y el paquete, deduplicar instrucciones y mantener un plan.
- Tomar decisiones técnicas reversibles dentro del MVP usando defaults de este paquete; registrar rationale en `DECISIONS.md`.
- Crear la app completa dentro del repo: React+Vite+TypeScript, sistema visual provisional, responsive UX, catálogo/schema, recomendador determinístico, guardado local, feedback, compartir, errores/empty/loading states, documentación y tests.
- Crear/ajustar archivos de configuración para desarrollo/CI siempre que no requieran credenciales ni billing.
- Revisar código, corregir errores, correr lint/typecheck/tests/build y pruebas de navegador si el entorno lo permite; no declarar pass sin ejecutar.
- Crear borradores editoriales, identificar huecos, preparar issues/checklists y guardar materiales de investigación/prototipo.
- Configurar CI local/archivo de workflow sin secretos, explicar permisos mínimos.
- Preparar configuración de Cloudflare Pages y GitHub Actions en el repo, sin conectar cuentas ni publicar.
- Resolver por sí mismo los detalles de implementación ordinarios; no hacer preguntas de preferencias que tengan un default en documentación.
- Trabajar el MVP de extremo a extremo en una sesión/turno o una secuencia razonable de ramas/tareas, sin detenerse a esperar una aprobación de hito por cada pantalla.

### Límites que exigen autorización puntual del usuario

No hacer sin aprobación explícita, aunque el usuario desee ejecución integral:

- Crear cuentas o repositorios en servicios externos bajo identidad del usuario; conectar GitHub con Cloudflare o conceder permisos OAuth.
- Introducir método de pago, contratar plan, comprar dominio, pagar API/hosting/servicios o aceptar upgrade con costo.
- Hacer push a remoto, cambiar permisos del repo, abrir públicamente el repositorio, mergear a `main` si eso despliega, publicar preview accesible externamente si no está aprobado, producción o publicidad.
- Registrar marca/dominio o afirmar despeje legal; publicar términos/privacy no aprobados; afirmar cumplimiento jurídico.
- Activar recogida de datos personales, auth, sincronización de pareja, analytics externa, IA runtime, email/push, pagos o agente autónomo.
- Contactar participantes para tests, grabar entrevistas o compartir datos sin su consentimiento.
- Resolver una elección de valores de marca que cambie significado del producto; por ahora usar provisionalmente HAGAMOS y marcarlo como temporal.

Cuando una puerta externa bloquee el resto, Claude debe terminar todo lo que sí puede hacer offline y pedir una sola autorización concreta que explique servicio, permiso, costo posible, alcance y reversibilidad. No enviar al usuario una lista de preguntas especulativas.

## 2. Defaults autorizados para avanzar

Estos defaults son instrucciones para la construcción local y no aprobaciones de lanzamiento:

- Working title visible en app: **HAGAMOS** con etiqueta interna/README de “nombre de trabajo, pendiente de despeje”; no publicar marca/landing indexable.
- Público: dos personas adultas en una pareja; inclusivo en género/orientación, sin asumir convivencia.
- Locale: es-AR, vos/ustedes, cálido, adulto, juguetón/editorial.
- Producto: invitado-first; primera utilidad sin registro.
- Stack: React+Vite+TypeScript strict, CSS Modules/plain CSS, sin servidor.
- Una SPA responsive; no PWA instalable hasta añadir soporte/offline y probarlo.
- Recomendador: función pura local y determinística; reglas de `13_MOTOR_Y_MODELO.md`.
- Datos: contenido JSON versionado, seis ideas seed permanecen borradores. Claude puede crear nuevos borradores, pero no marcarlos aprobados/publicados.
- Persistencia: localStorage versionado para IDs, estados/preferencias no sensibles; informar “solo en este dispositivo”; botón borrar.
- Sin logging de PII, cuenta, DB, cookies de sesión, llamadas externas ni SDK de analytics.
- CSS sin dependencia de UI pesada por defecto. Dependencias estrictamente necesarias, lockfile y versiones soportadas verificadas.
- Pruebas: Vitest para pure functions/schema, test de componentes accesible si cabe; Playwright solo si navegador/entorno y costo operativo se justifican.
- Hosting candidato Cloudflare Pages; GitHub privado. Crear solamente archivos/config local; no crear cuentas ni conectar.
- El usuario revisa el diff y maneja cuentas/proveedor; no se simula aprobación.

## 3. Orden obligatorio de trabajo

### Paso A — Auditoría read-only (sin esperar respuesta)

1. Leer `CLAUDE.md`, `00_LEEME.md`, `DECISIONES_PENDIENTES.md`, `15_INFRAESTRUCTURA.md`, `01_PRODUCTO.md`, `02_MARCA.md`, `03_UX_UI_FLOWS.md`, `04_ARQUITECTURA_Y_SEGURIDAD.md`, `13_MOTOR_Y_MODELO.md`, `05_QA_ACEPTACION.md` y `08_CONTENIDO_EDITORIAL.md`.
2. Revisar repo, estado git, stack, runtime y archivos existentes. No sobrescribir trabajo previo.
3. Encontrar contradicciones; prevalece el paquete v1.4 y reglas de precedencia en `00_LEEME.md`. Si hay bloqueo real no resuelto por default, escribirlo y continuar tareas independientes.
4. Entregar nota de progreso breve y continuar, sin esperar aprobación para empezar construcción local.

### Paso B — Crear vertical slice funcional

Construir flujo completo: landing/home → preferencias → hasta 3 resultados → detalle → guardar/marcar hecha → lista local → compartir/copiar → borrar datos locales. Incluir empty/error/focus/loading/disabled states. Usar copy honesto, sin cuentas falsas/links muertos ni botones que no funcionen.

### Paso C — Contenido y motor

- Validar schema JSON conforme a `13_MOTOR_Y_MODELO.md`.
- Resolver inconsistencias seed sin promover sus drafts.
- El motor debe filtrar primero hard rules; aplicar tolerancias y relajación secundaria explícita; devolver 0–3 resultados reales; nunca inventar missings ni llamar una API.
- Producir borradores nuevos solo si se requieren para probar UX; todos en draft. No llenar 60 por volumen a costa de calidad ni publicarlos automáticamente.

### Paso D — QA y accesibilidad

- Tests unitarios para schema, reglas de costos/setting/duración, semilla determinista, diversidad, no repetición, storage migrations/errors, clear-data y share fallback.
- Ejecutar checks reales: install, lint, typecheck, unit tests, build. Navegar UI en viewport 360/390/desktop si browser tools existen.
- Revisar teclado, focus, lector de pantalla básico, reduced-motion, contraste calculado, zoom y textos; registrar resultados/limitaciones.
- Corregir problemas críticos antes de cerrar. Si un test falla por entorno, decirlo y ofrecer pasos mínimos; no afirmar que pasó.

### Paso E — Empaquetado y entrega

- Actualizar README: requisitos de Node, instalación, comandos, desarrollo, pruebas y deploy preview (solo instrucciones, no ejecutar).
- Crear `.env.example` solo si realmente existe env var; cero secretos.
- Revisar `git diff`, secretos/PII/URLs internas, dependencias y licencias; limpiar archivos temporales.
- Preparar `DECISIONS.md` con elecciones y supuestos; actualizar paquete fuente solo si es necesario.
- Dejar repo con código funcional localmente y lista de acciones que requieren cuenta/permisos del usuario.

## 4. Criterios de completitud del MVP local

No cerrar diciendo “hecho” hasta que:

- Un usuario puede completar flujo core sin registro, cuenta ni red salvo cargar app estática.
- Recomendador cumple los hard filters de presupuesto, setting, tiempo y publicación; tests cubren fronteras.
- Todas las tarjetas muestran duración estimada y costo/insumos de forma honesta; instrucciones se pueden pasar/adaptar.
- Guardar/hecha/limpiar y degradación por storage no disponible están implementados y probados.
- Compartir tiene fallback cuando Web Share API no existe y no expone historial/preferencias.
- Diseño funciona en móvil y desktop, keyboard accessible y no tiene enlaces/CTA falsos.
- Build es reproducible con lockfile y los comandos documentados.
- Riesgos/bloqueos y verificación real están anotados.

El MVP “local ready” no es “beta lista” ni “público”. Para beta pública se requieren aún permisos de cuentas/hosting, prueba de términos comerciales, contenido aprobado, feedback de usuarios reales y gates legales.

## 5. Cómo manejar progreso y preguntas

- Una actualización corta al comenzar, luego al cerrar cambios significativos.
- No preguntar “¿avanzo?” o “¿qué stack preferís?”: el stack tiene default, construir.
- Si no puede acceder a herramienta/servicio, no se detiene el trabajo local; buscar un sustituto sin costo o documentar qué parte depende de acceso externo.
- Si requiere decisión humana auténtica, completar otras tareas y acabar con: bloqueante específico, por qué no se puede inferir, opciones, costo/impacto, y una pregunta simple.
- No revelar secretos en salida ni logs.

## 6. Primera ejecución

Al iniciar con este paquete: inspeccionar repo y empezar Paso B local inmediatamente con defaults. No hacer solo un resumen o propuesta. Ejecutar el flujo completo, pruebas y README. Si el repo no existe, construir localmente en el workspace autorizado por Claude Code y entregar los archivos para que Cristian los revise; no crear remoto ni publicar.

## 7. Aclaración de acceso

Los archivos de este paquete son privados en Google Drive. Claude Code no debe asumir que tiene acceso a ellos por estar en la conversación. El usuario debe poner el ZIP/archivos en el repositorio o workspace donde Claude Code opera. Claude tampoco puede iniciar sesión en GitHub/Cloudflare sin que el usuario autorice la conexión y complete el flujo de autenticación dentro del proveedor.
