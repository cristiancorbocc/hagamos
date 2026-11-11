# Decisiones pendientes y defaults

No tratar un default como aprobación. Si implica costo, privacidad, legal, publicación o datos personales, pedir confirmación.

## Confirmado por el creador

- Proyecto personal e independiente de agencia.
- Producto: app para parejas para salir de la rutina juntas.
- Quiere que Claude realice todo el trabajo de producto/implementación que técnicamente pueda, sin pedir aprobación por cada hito.
- Claude queda delegado para tomar decisiones técnicas y de producto reversibles dentro del MVP local según defaults documentados, crear la app, correr pruebas, corregir y dejar documentación.
- Esto no autoriza operaciones externas o irreversibles: crear/cambiar cuentas/repos, conectar proveedores, incurrir gastos, publicar/push/merge/deploy, comprar dominio, aceptar contratos/terms, registrar marca, recoger datos reales o lanzar agente autónomo.
- Interés previo en explorar agente programado; no está autorizado a ejecutarse.
- **2026-11-10: cambio de rumbo aprobado** (ver `ROADMAP_CABA.md`). Producto: planes en Ciudad de Buenos Aires para parejas **y grupos de amigos**, para hoy, el finde o el mes, con lugares y eventos reales. Objetivo explícito: producto rentable (SaaS). Reemplaza las exclusiones de venues, eventos y grupos de `01_PRODUCTO.md`. Siguen vigentes: privacidad, consentimiento, accesibilidad, honestidad de datos y etiqueta visible en contenido patrocinado.
- 2026-11-10: GitHub privado (`cristiancorbocc/hagamos`) y Cloudflare Pages (`hagamos.pages.dev`) creados y conectados por el creador.
- Pendientes de la sección 8 de `ROADMAP_CABA.md`: modelo de ingresos, regla de publicación, entrevistas y búsqueda INPI.

## Propuestas del asistente aún no confirmadas

- Nombre HAGAMOS; requiere aprobación personal y despeje legal.
- Estética y lema documentados; logo no final.
- “Idea/plan” en copy; “misión” requiere validación de usuarios.

## Recomendación de infraestructura desarrollada

Ver `15_INFRAESTRUCTURA.md`: React + Vite + TypeScript estático, GitHub privado y Cloudflare Pages como candidato de hosting. Es recomendación informada con fuentes oficiales consultadas el 4-11-2026, no una cuenta creada ni autorización para conectar/deployar.

## Defaults técnicos provisionales — recomendación, no autorización de crear cuentas

- Web responsive primero; PWA solo si se implementa y prueba instalación/offline.
- Mercado e idioma inicial propuestos: Argentina/español rioplatense.
- MVP invitado-first, sin IA runtime, backend, pagos, GPS, analytics externa ni notificaciones.
- Catálogo JSON versionado; guardado local explicado.
- Stack delegado para avanzar localmente: React + Vite + TypeScript; CSS simple/CSS Modules por defecto. Claude debe inspeccionar el repo y construir sin esperar aprobación intermedia; si el repo impone una alternativa, documentar por qué.
- GitHub repo privado + GitHub Actions básico; Cloudflare Pages candidato para hosting estático y preview, pendiente de autorización de cuentas/permisos y revisión de términos comerciales.
- Vercel Hobby no recomendado para un producto comercial; alternativa se vuelve a verificar si cambia stack.
- No DB/Auth para MVP. Supabase candidato de Fase 2, no elegido.
- No dominio custom hasta aprobar nombre legal.

## Decisiones que requieren aprobación antes de producción/servicio externo

- [ ] Aprobar/rechazar nombre HAGAMOS; despeje profesional INPI, dominio/handles/tiendas.
- [ ] Aprobar logo final, sistema visual, copy.
- [ ] Propietario, nombre, privacidad y licencia del repositorio.
- [ ] Autorizar creación/conexión de cuenta GitHub y Cloudflare, permisos y acceso al repo.
- [ ] Confirmar términos para uso comercial, región, plan, límites y spend/billing controls.
- [ ] Presupuesto máximo mensual (incluyendo servicios y cuota de acciones) y quién alerta.
- [ ] Aprobar preview y producción por separado.
- [ ] Dominio custom y gasto anual, si aplica.
- [ ] Políticas legales, responsable, contacto, retención y jurisdicción con profesional.
- [ ] Cuenta/auth/espacio compartido (solo si necesidad validada).
- [ ] Analytics/consentimiento, monetización y pagos (solo si validados).
- [ ] API IA/modelo/límite por usuario/costo (no MVP).
- [ ] Agente: proveedor, cadencia, hard cap, permisos, kill switch (no MVP).

## Preguntas de producto abiertas que no bloquean prototipo

- ¿“Misión”, “idea” o “plan” resuena mejor? Default: idea/plan.
- ¿Mezcla de planes de salida, juego en casa, creatividad y conversación? Default editorial mixto; conversación no debe dominar.
- ¿Rioplatense explícito o español neutro? Default: rioplatense.
- ¿Soporte de pareja a distancia? Fuera de MVP; requiere validar.
- ¿Sorpresa revela actividad al azar o atributos primero? Default mostrar título/tiempo/costo/setting.
- ¿Acción “hecha” individual o compartida? MVP guest local, no inferir participación individual.
- ¿Modo a distancia, gamificación y ritmo de novedades? No decidir sin evidencia.

## No decidir sin el creador

No registrar marca, comprar dominio, elegir plan pago, registrar tarjeta, publicar, crear o cambiar repo bajo propietario distinto, activar auth/API/pagos, enviar comunicaciones, recopilar datos íntimos ni desplegar producción.
