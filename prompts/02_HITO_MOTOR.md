# Prompt 02 — Hito: motor determinístico

TAREA: implementar catálogo schema-validado y recomendador determinístico de hasta 3 planes para parejas.

CONTEXTO: seguir `01_PRODUCTO.md` secciones 7–8, `04_ARQUITECTURA_Y_SEGURIDAD.md` secciones 4–5, `08_CONTENIDO_EDITORIAL.md` y `05_QA_ACEPTACION.md` secciones 2/6. No construir UI nueva ni backend.

ALCANCE: tipado, schema, filtro de reglas duras, puntuación secundaria, selección diversa, exclusión por sesión, fallback claro y unit tests. Usar JSON seed de borrador solo después de revisión editorial; no auto-publicar.

ACEPTACIÓN: sin IA ni llamadas de red; solo audience couple/aprobado/locale correcto; costo obligatorio y setting se respetan; no duplicados; pool insuficiente no inventa ni relaja filtros duros; misma seed produce resultado estable; invalid content falla tests.

RESTRICCIONES: sin DB, auth, API, servicios, dependencias o facturación salvo aprobación. No meter IDs de personas/parejas.

ANTES DE EDITAR: revisa git status y archivos relacionados; resumen ≤5 pasos.

AL FINAL: pruebas exactas y resultado, archivos, supuestos. No cambiar catálogo publicado automáticamente; no push/deploy.
