# Prompt 04 — Hito futuro: autenticación y espacio de pareja

No ejecutar hasta que el creador confirme Fase 2, proveedor, presupuesto, política de privacidad/terms y modelo de datos. Antes, presentar proveedores actuales con fuentes oficiales, costos/ubicación/retención y un plan de datos; esperar decisión.

TAREA (solo tras aprobación): implementar autenticación individual y espacio compartido consentido para dos cuentas, respetando `04_ARQUITECTURA_Y_SEGURIDAD.md`, `03_UX_UI_FLOWS.md` y QA.

REQUISITOS: auth manejada por proveedor; email/password o magic link según decisión aprobada; recuperación no enumera usuario; tokens nunca en localStorage/logs; RLS deny-by-default y pruebas positivas/negativas; invitación de un uso/expirable/revocable; aceptación bilateral; historial y preferencias privadas por defecto; unlink claro; export/borrado según política.

NO HACER: cuentas conjuntas con password compartido, autoimportar historial, exponer email/invite token, activar pagos/analytics, migrar/borrar datos reales, deploy sin aprobación.

ACEPTACIÓN: tests RLS demuestran miembro A no lee historial personal B; invitaciones vencidas/revocadas/consumidas seguras; recuperación, logout y borrado probados en test data; privacy flows claros.
