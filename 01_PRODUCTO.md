# 01 — Producto HAGAMOS

**Nombre provisional:** HAGAMOS (pendiente de clearance legal y disponibilidad digital).  
**Categoría:** compañera de planes para parejas.  
**Lema:** Un plan distinto, de a dos.  
**Producto:** web responsive/PWA inicial en español rioplatense.  
**Versión:** especificación de producto 1.0.

## 1. Problema y promesa

Parejas quieren hacer algo juntas, pero se quedan en “¿qué hacemos?”, repiten las mismas salidas o gastan tiempo buscando. HAGAMOS propone tres planes realizables ajustados a tiempo, presupuesto, energía y lugar, y facilita elegir, hacer y guardar una idea.

La promesa es reducir fricción de decisión y ofrecer una chispa para compartir algo. No promete mejorar, reparar ni medir la relación, ni garantizar que un plan sea perfecto.

## 2. Audiencia y necesidades

- Parejas adultas de cualquier género, orientación, convivencia o duración de relación.
- Situaciones: tiempo libre corto; rutina; presupuesto bajo; poca energía; ganas de sorpresa; plan casero; buscar algo que no sea otra cena.
- La experiencia debe tratar a ambas personas como participantes con voz propia. Ningún reto obliga a revelar intimidad, gastar, beber, tocarse o invitar a terceros.

## 3. Propuesta de valor

En menos de un minuto, la pareja recibe hasta tres ideas claras con duración, costo cualitativo, escenario, esfuerzo, instrucciones y adaptaciones. El valor está en curación y facilidad de decisión, no en generar grandes volúmenes de texto.

## 4. Diferenciadores

- Todas las actividades son para dos y redactadas en plural.
- Ideas diseñadas para hacerse juntos, con modos de juego, creatividad, conversación, sorpresa, colaboración, exploración y calma.
- Adecuación a presupuesto y energía, con alternativas de casa/afuera.
- Sin venue o evento específico en MVP, para evitar precios/horarios no confirmados.
- Sin dependencia de IA en runtime; biblioteca editorial y motor local determinístico.

## 5. Alcance por fases

### Fase 0 — concepto y prototipo visual
- Landing y navegación visual, datos estáticos.
- Prueba de comprensión con 5–8 parejas/personas; recoger feedback voluntario sin datos íntimos.
- 12–20 misiones de muestra editadas manualmente; validar el término “misión” contra “idea/plan”.
- No backend, registro, pagos, analítica ni IA.

### Fase 1 — MVP invitado
- Inicio; selector tiempo/presupuesto/energía/casa o salir; opción “sorpréndannos”.
- Tres cartas por generación, detalle, otra tanda sin duplicar sesión, guardar localmente, marcar hecha y compartir texto/enlace.
- Colección local “Para después” y “Hechas”.
- Feedback opcional de utilidad sin texto libre obligatorio.
- 60 misiones aprobadas editorialmente como target antes de beta amplia; el prototipo puede usar menos.
- Funciona sin cuenta. No usar geolocalización, calendario, contactos, mensajes, clima ni eventos vivos.

### Fase 2 — cuentas y espacio de pareja
- Añadir solo si se valida necesidad de sincronización o colaboración.
- Sign-up, login, recuperación, verificación de email.
- Espacio compartido mediante invitación consentida por ambas personas.
- Misiones explícitamente compartidas; historial/preferencias individuales privados por defecto.
- Exportar/borrar datos, desvincular, controles de privacidad y preferencias.

### Fase 3 — monetización a validar
- Primero prueba de intención de pago/retención, luego implementación.
- Hipótesis: colección premium curada, desafío semanal o modo de elección conjunta.
- Testear suscripción de bajo precio frente a packs de compra única; no fijar monto ni proveedor ahora.
- Revisar facturación, impuestos, cancelación, reembolso y condiciones legales Argentina.
- Nunca vender “IA ilimitada” ni hacer esencial una feature cara sin margen probado.

### Fase 4 — planes locales opcionales
- Solo tras evidencia de demanda y fuentes confiables.
- Ubicación manual, actualización con timestamp y fuente; sin afirmar seguridad o disponibilidad no verificada.

## 6. Exclusiones MVP

No app de citas, terapia, red social, chat, calendario, marketplace, directorio de venues, feed, IA generativa por request, pagos, cuenta obligatoria, GPS, notificaciones, ranking de parejas ni rachas.

## 7. Configurador y resultados

Entradas (todas opcionales salvo tiempo/cualquier default razonable):
- duración: 30–60 min, 1–2 h, 2+ h;
- presupuesto: sin gasto obligatorio, bajo, flexible;
- setting: casa, salir, cualquiera;
- energía: tranqui, activa, cualquiera;
- entorno: interior, exterior, cualquiera (secundario).

La pareja puede elegir “Sorpréndannos” para usar defaults neutros y resultados diversos. No preguntar identidad, conflicto, género, estado civil, dirección ni ubicación.

Resultados: cero a tres válidos. Filtros duros: ningún costo obligatorio si eligen sin gasto; casa no devuelve exclusivamente outdoor; rango de tiempo tolerante; todo el contenido está marcado audience=couple. Preferencias energía/ambiente puntúan y se relajan de manera explícita cuando hay poco pool. Elegir diversidad por estilo/categoría, no sesgo comercial. Excluir ya mostradas en sesión; semilla de aleatoriedad local para evitar saltos al refrescar.

## 8. Requisitos de contenido

Una misión debe tener título concreto, hook, pasos 3–6, minutos estimados, esfuerzo de preparación, costo obligatorio/optativo, contexto, etiquetas, variantes pertinentes y notas de seguridad/accesibilidad. Se debe poder adaptar o abandonar. Sin alcohol obligatorio, compra especializada, exposición íntima, presión, contacto físico forzado, riesgos físicos, bromas a terceros o ilegalidad.

Cada misión será revisada por una persona antes de publicarse. Agente no publica contenido automáticamente.

## 9. Métrica norte y señales

Métrica norte: misiones completadas juntas por pareja/sesión activa por semana (sin inferir identidad si no hay cuenta). Señales: completar selector, abrir detalle, elegir, guardar, compartir, marcar hecha, feedback y retorno agregado. No instalar analytics invasiva en MVP. Establecer umbrales después de tener línea base, no inventar metas.

## 10. Criterio de éxito de la primera beta

- Usuarios entienden que es para parejas y obtienen una idea adecuada sin tutorial.
- Pueden completar flujo sin cuenta.
- Al menos algunas parejas hacen, guardan o comparten una idea; no basta con “les gustó el diseño”.
- No hay fallas críticas de privacidad, accesibilidad básica ni seguridad editorial.
- Se documentan objeciones, palabras que no se entienden, repetición y razones de abandono.

## 11. Resolución de conflictos

No sacrificar privacidad, consentimiento, accesibilidad o exactitud para subir engagement. Engagement saludable = una idea útil compartida; no tiempo infinito en pantalla, rachas, presión ni notificaciones constantes.
