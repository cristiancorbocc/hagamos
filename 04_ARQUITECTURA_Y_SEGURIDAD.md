# 04 — Arquitectura, datos, seguridad y privacidad

## 1. Principios

- Lo mínimo que resuelve la necesidad; evitar microservicios.
- El flujo core debe ser local y determinístico; sin API/modelo IA por recomendación.
- Invitado-first. Auth solo al existir sincronización/espacio compartido.
- Datos personales mínimos y separado entre individuo y espacio compartido.
- Cambios reversibles, costos visibles, secretos fuera del repositorio.
- No desplegar/probar sobre producción con datos reales.

## 2. Stack recomendado (decisión para implementación inicial)

- **React + Vite + TypeScript strict** para una app estática; no usar Next.js en MVP salvo que surja requisito de servidor real.
- CSS Modules o CSS plano por defecto, sin Tailwind salvo decisión justificada; mantener dependencias mínimas.
- Contenido JSON versionado en repo + validación en CI; no DB para catálogo estático.
- localStorage solo para guardadas/preferencias no sensibles de invitado, con schema versionado, límites y fallback.
- GitHub repo privado, PRs y CI para lint/typecheck/unit/build; e2e según justificación. No dar acceso a secretos a CI.
- **Cloudflare Pages** candidato preferido para hosting estático con Git integration y previews; revisar términos comerciales, precio y límites antes de beta pública.
- Vercel Hobby no recomendado si el uso se vuelve comercial: verificar términos de Vercel y plan aplicable.
- Supabase Auth/Postgres únicamente como candidato de Fase 2; no añadirlo al MVP. RLS y tests negativos obligatorios.
- Analítica, pagos, email y API IA: no elegir proveedor todavía.
- Node LTS y dependencias se fijan al crear repo después de verificar compatibilidad/documentación oficial vigente.

## 3. Módulos mínimos

- UI/rutas.
- Tipos/modelo de misión + schema de validación.
- Selector determinístico puro, separado de UI.
- Persistencia local versionada.
- Catálogo de contenido editorial.
- No API server innecesaria, no endpoint de generación IA.

## 4. Esquema de contenido MVP

```ts
type DurationBand = 'short' | 'medium' | 'long';
type BudgetBand = 'free_required' | 'low_optional_cost' | 'flexible';
type Setting = 'home' | 'out' | 'either';
type Energy = 'calm' | 'active' | 'mixed';
type Style = 'play'|'conversation'|'creative'|'surprise'|'teamwork'|'exploration'|'calm';
interface Mission {
  id: string; version: number; locale: 'es-AR'; audience: 'couple';
  title: string; hook: string; steps: string[];
  estimatedMinutes: number; durationBand: DurationBand[];
  requiredCost: boolean; budgetBand: BudgetBand; optionalCosts: string[];
  setting: Setting; environment: 'indoors'|'outdoors'|'both'; energy: Energy;
  styles: Style[]; prepMinutes: number; materialsOptional: string[];
  variants: { rain?: string; lowEnergy?: string; home?: string; outdoors?: string };
  safetyNotes: string[]; accessibilityNotes: string[];
  published: boolean; editorialStatus: 'draft'|'reviewed'|'approved';
  createdAt: string; updatedAt: string;
}
```

El schema requiere contenido concreto, no JSON con campos engañosos. Timestamps se generan en UTC ISO. En contenido estático mantener timestamps estables si no son usados en runtime.

## 5. Selector

Filtros duros: `published && editorialStatus==='approved'`, locale, audience, costo obligatorio compatible, setting, tolerancia de duración. Preferencias secundarias ponderadas; si pool corto relajar energía/ambiente con aviso. Seleccionar hasta 3 diversas por styles/category y excluir IDs vistos de la sesión; si hay menos, devolver menos y ofrecer ampliar. Nunca repetir misma misión en una tanda, nunca rankear por monetización. Función pura con pruebas determinísticas; usar seed de sesión, no random no reproducible sin necesidad.

## 6. Persistencia invitado

- Guardar solo IDs de misión, estado (saved/done), timestamps locales y preferencias elegidas no sensibles.
- Schema key versionado; migraciones y fallback a defaults; manejar storage denegado/quota.
- No guardar emails, nombres, tokens, URLs de invitación, respuestas íntimas ni detalles de relación.
- Botón de limpiar datos; explicar “guardado en este dispositivo”. No sincroniza.
- Datos de app no deben mezclarse entre perfiles de navegador compartido sin explicar; UX sugiere borrar al usar dispositivo compartido.

## 7. Fase 2: datos de cuenta/pareja

Tablas candidatas, sujetas a diseño y privacidad antes de implementar:
- `profiles`: auth subject ID, locale y metadata mínima.
- `couples`: id UUID, created_at; sin perfil psicológico.
- `couple_members`: couple_id, user_id, role neutral, joined_at; unique user/couple; máximo de dos miembros inicialmente.
- `couple_invites`: hash de token, creator_user_id, couple_id, expires_at, consumed_at, revoked_at; el token raw no se guarda ni loguea.
- `personal_saved`: user_id, mission_id, saved_at, personal status.
- `shared_missions`: couple_id, mission_id, explicitly_added_by, added_at; no auto-importar history.
- `feedback`: mission id y categoria no sensible; evitar asociar identidad si no se requiere.

RLS: persona puede leer/editar solo sus datos; ambos miembros pueden leer espacio y misiones marcadas shared; nunca permitir leer historial privado del otro. Tests cubren miembro, no miembro, invitado, usuario eliminado y token vencido. Migración cuenta debe tener consentimiento y conflicto claro; nunca borrar local sin comunicar.

## 8. Autenticación

Usar proveedor mantenido; no construir password hashing casero. Evaluar magic link/email OTP o password según fiabilidad/UX y costo oficial vigente. Cookie HTTP-only, Secure, SameSite cuando aplique; protección CSRF/rate limits conforme a proveedor/framework. Tokens no en localStorage ni logs. Evitar enumeración de cuentas. Autenticación individual por persona; nunca login compartido de pareja. Recuperación/revocación y verificación de email probadas.

## 9. Seguridad de aplicación

- Validación frontend y servidor; encoder/sanitización según salida.
- CSP/headers seguros, HTTPS, dependencias auditadas, lockfiles.
- Endpoint público futuro: rate limit, tamaño/payload, abuso, idempotencia.
- IDs no son autorización: verificar pertenencia por session/server y RLS.
- Secrets solo en vault del proveedor; `.env.example` sin valores; `.gitignore` cubre `.env*` excepto ejemplo.
- No copiar datos reales en prompts/fixtures. Fixtures sintéticos.
- No registrar PII, tokens, contenido de mensajes, invite token o respuesta íntima.
- Manejar reportes de misiones con moderación y opción de ocultar contenido.
- Revisar supply-chain, dependencias, cabeceras y auth antes de producción.

## 10. Privacidad y datos

Antes de cuentas/analytics/pagos: política de privacidad, términos, contacto, responsable de datos, base/propósito de procesamiento, retención, borrado/exportación, proveedores/subprocesadores y obligaciones legales evaluados por profesional según jurisdicciones. No inventar que cumple ley.

Principios: minimización, propósito claro, consentimiento informado, retención limitada, seguridad adecuada, no compartir datos individuales con pareja por default, revocación visible. No recoger ubicación o contactos. No usar data para ad targeting sin decisión explícita y revisión legal.

## 11. IA futura (no MVP)

Si se prueba IA para proponer/bosquejar contenido, solo backend, key en secret manager, cuota, validación de salida, revisión humana antes de catálogo, fallback determinístico y monitor de costo. Nunca exponer API key, ni usar suscripción interactiva personal como backend. No pasar datos íntimos ni PII. Medir costo y utilidad en experimento acotado; no llamar modelo en cada apertura.

## 12. Operaciones

- CI: lint, typecheck, unit, schema validation, build; e2e en hito apropiado.
- Desarrollo local con `.env.example` y fixtures; nunca secretos.
- Environments separados local/preview/prod. Deploy y rollback documentados antes de release.
- Logs con nivel y retención mínima; alertas por error/costo solo cuando servicio aprobado.
- Backups/restores para DB al añadirla; ensayar restauración, no solo crear backup.
- Health check solo si hay server real; no desplegar microservicios innecesarios.

## 13. Criterios de aceptación técnica

- MVP compila y funciona sin API keys ni backend remoto.
- Selector puro cubierto por tests de filtro, diversidad, fallback y no duplicado.
- No hay secretos en `git grep`, bundle frontend o logs.
- Auth tokens nunca en localStorage.
- Datos privados/compartidos diferenciados a nivel schema, políticas y UX.
- Build reproducible con lockfile; comandos documentados.
- Dependencias, proveedores, regiones/costos verificados antes de seleccionar.
- Sin deploy irreversible ni conexión real a pago sin aprobación humana.
