# Roadmap HAGAMOS: planes en CABA (propuesta para el CEO)

**Fecha:** 2026-11-10 · **Estado:** cambio de rumbo **aprobado por el CEO** (2026-11-10). Las demás decisiones de la sección 8 siguen pendientes; nada pago está activado.
**Nombre:** HAGAMOS sigue siendo provisional (sin despeje INPI).

## 1. El cambio de rumbo, en una frase

> De “ideas para parejas que se pueden hacer en cualquier lado” a **“qué hacemos hoy, este finde o este mes en Buenos Aires”, para parejas y grupos de amigos**, como producto que genere ingresos.

### Qué cambia respecto del paquete v1.4

| Tema | Paquete v1.4 | Nuevo rumbo |
| --- | --- | --- |
| Público | Parejas | Parejas **y grupos de amigos** (2 a 10 personas) |
| Lugar | Sin lugares ni eventos (para no dar datos falsos) | Lugares y eventos reales de **CABA** |
| Cuándo | “Ahora” | **Hoy, este finde, este mes** |
| Datos | JSON fijo, sin servidor | Catálogo que se actualiza cada semana: hace falta un panel de carga y, más adelante, servidor |
| Negocio | Monetización “a validar” | **Rentabilidad como objetivo** desde el diseño |

Esto contradice exclusiones explícitas de `01_PRODUCTO.md` (venues, eventos, grupos). Si el CEO aprueba este roadmap, se registra en `DECISIONS.md` como decisión que reemplaza esas exclusiones.

### El riesgo número uno
En una app de “qué hacer esta noche”, **un dato viejo destruye la confianza**: horario cambiado, lugar cerrado, precio desactualizado. El producto vale lo que vale su información. Por eso cada lugar y evento muestra **“verificado el [fecha]”**, y el roadmap prioriza un proceso de actualización barato antes que cantidad.

## 2. Cómo gana plata (modelo recomendado)

En este rubro, cobrarle directamente al usuario suele convertir poco: hay mucha oferta gratis (Instagram, agendas de la Ciudad, recomendaciones de amigos) y en Argentina las suscripciones chicas sufren la inflación. Recomendación: **ingresos de los lugares primero, usuario premium después.**

| Fuente | Cómo funciona | Cuándo | Riesgo |
| --- | --- | --- | --- |
| **1. Destacados para lugares** | Un bar, teatro o restaurante paga por aparecer destacado, siempre con la etiqueta visible **“Patrocinado”** | Fase 3 | Si no se etiqueta bien, se pierde la confianza (y puede ser publicidad engañosa) |
| **2. Comisiones (afiliados)** | Cuando alguien compra una entrada o reserva desde la app, la plataforma paga una comisión | Fase 3, según acuerdos disponibles | Depende de que las ticketeras o plataformas de reserva tengan programa de afiliados (a verificar) |
| **3. Premium para grupos** | Pago chico por funciones de organización: votación de planes, listas compartidas ilimitadas, “armame el plan completo” | Fase 4, **solo si** los datos muestran uso recurrente | Conversión baja; requiere cuentas y cobro con Mercado Pago |
| **4. Regalos y empresas** | Planes de regalo, salidas para equipos de trabajo | 2028+ | Operación más compleja |

**Precios:** no los invento. Se definen en la Fase 0 con 10 entrevistas a lugares (“¿pagarías por esto? ¿cuánto pagás hoy por publicidad en Instagram?”) y se prueban con 3 a 5 lugares piloto.

**Regla de oro (no negociable):** lo patrocinado se marca siempre y **nunca** reemplaza a la recomendación más adecuada para el usuario. Es lo que diferencia a HAGAMOS de una guía paga.

## 3. Roadmap por fases

Las fechas son orientativas; cada fase arranca solo si la anterior cumplió su “señal para avanzar”.

### Fase 0: Validar y ordenar (nov a dic 2026)
**Objetivo:** confirmar que la gente lo usaría y que los lugares pagarían, antes de construir mucho.

- [ ] **Nombre:** búsqueda INPI con profesional; si HAGAMOS no está libre, cambiarlo ahora (después cuesta más).
- [ ] **10 entrevistas a usuarios** (parejas y grupos, 25 a 40 años, CABA): ¿cómo deciden hoy qué hacer?, ¿qué les frustra?, ¿usarían esto?
- [ ] **10 entrevistas a lugares** (bares, teatros, centros culturales, restaurantes) sobre la disposición a pagar.
- [ ] **Medición sin cookies:** Cloudflare Web Analytics (gratis, no rastrea personas). Requiere aprobación.
- [ ] **Página de “lista de espera”** para juntar emails de interesados. Requiere política de privacidad revisada por un abogado, porque son datos personales.
- [ ] Publicar en la app actual las ideas aprobadas para tener algo que mostrar.

**Señal para avanzar:** al menos 6 de 10 usuarios dicen que lo usarían seguido y al menos 3 lugares aceptan ser piloto.

### Fase 1: “¿Qué hacemos hoy en CABA?” v1 (ene a feb 2027)
**Objetivo:** que un grupo resuelva qué hacer en menos de un minuto y lo comparta por WhatsApp.

Usabilidad:
- [ ] **Primera pregunta: “¿Cuándo?”** (Hoy / Este finde / Este mes), con chips rápidos en lugar de 4 pasos.
- [ ] **“¿Quiénes van?”**: pareja, amigos (2 a 4) o grupo (5 o más).
- [ ] **Barrio o zona elegidos a mano** (Palermo, San Telmo, Centro...). Sin GPS: más privado y no hace falta.
- [ ] **Presupuesto en rangos reales en pesos**, con “actualizado al [fecha]”.
- [ ] **Ficha del lugar:** dirección, botón “Cómo llegar” (abre Google Maps o la app de mapas), horarios con fecha de verificación, link oficial y fotos propias o autorizadas.
- [ ] **Compartir a WhatsApp** con un mensaje armado: “Che, ¿hacemos esto el sábado?”.
- [ ] Mezcla de **lugares permanentes** (bares, museos, parques) y **agenda de la semana** (obras, recitales, ferias).

Contenido:
- [ ] Curaduría manual inicial: **80 a 120 lugares** en 6 a 8 barrios y **15 a 30 eventos por semana**.
- [ ] Fuentes: agendas oficiales del GCBA, sitios de los propios lugares y visitas propias. **No copiar sin permiso** de otras guías ni de ticketeras: verificar términos de cada fuente.

Técnico:
- [ ] **Panel de carga** para que el CEO o un colaborador actualice lugares y eventos sin tocar código (CMS liviano; opción a evaluar).
- [ ] Aviso automático de **datos vencidos**: un lugar no verificado en más de 60 días se oculta o se marca.

**Señal para avanzar:** 300 o más usuarios por semana, al menos 20% vuelve la semana siguiente y al menos 10% comparte un plan.

### Fase 2: Grupos y cuentas (mar a abr 2027)
**Objetivo:** convertir el uso ocasional en hábito y crear el valor que después se cobra.

- [ ] **Votación de planes en grupo** (función central): uno arma 3 opciones, manda el link, el grupo vota y gana una. Funciona sin cuenta para quien vota.
- [ ] **Cuentas opcionales** (email con link mágico, sin contraseña) para guardar entre dispositivos.
- [ ] **Listas compartidas:** “Para hacer este verano”, “Bares pendientes”.
- [ ] **Email semanal opcional:** “Tu plan del finde” (con consentimiento y baja en un clic).
- [ ] Servidor y base de datos (candidato del paquete: Supabase), con reglas de privacidad entre usuarios y grupos.
- [ ] **Legal antes de lanzar:** términos, privacidad e inscripción de bases de datos según la Ley 25.326 ante la AAIP. Lo confirma un abogado.

**Señal para avanzar:** al menos 30% de los planes compartidos se votan y al menos 1.000 usuarios por mes.

### Fase 3: Ingresos de lugares (may a jun 2027)
**Objetivo:** primer ingreso recurrente.

- [ ] **Página para lugares:** “Sumá tu lugar a HAGAMOS”.
- [ ] **Destacados pagos** con Mercado Pago (suscripción mensual del lugar), etiquetados “Patrocinado”.
- [ ] **Panel del lugar:** cuántas personas vieron su ficha, la guardaron o la compartieron (datos agregados, nunca de personas individuales).
- [ ] **Afiliados:** integrar las plataformas de entradas o reservas que tengan programa.
- [ ] **Facturación:** inscripción fiscal (monotributo o la figura que indique un contador), facturas y cobros.

**Señal para avanzar:** 10 lugares pagando y que los ingresos cubran los costos fijos.

### Fase 4: Premium y escala (2º semestre de 2027)
- [ ] **HAGAMOS Premium para grupos** (prueba de precio con un grupo de usuarios antes de lanzarlo a todos).
- [ ] **App instalable en el celular** (PWA) y notificaciones opcionales.
- [ ] **Recomendaciones personalizadas** según lo que el grupo guardó e hizo (reglas propias; IA solo si se justifica el costo).
- [ ] **Planes armados completos:** “cena + teatro + bar”, con horarios que encajan.
- [ ] Evaluar otras ciudades (Córdoba, Rosario, Montevideo) solo con CABA rentable.

## 4. Mejoras rápidas para la app actual (sirven en cualquier escenario)

Se pueden hacer ya, sin servidor ni costos:

1. **Selector más corto:** chips en una sola pantalla en lugar de 4 pasos (menos abandono).
2. **Botón “Compartir por WhatsApp”** directo, además del compartir genérico.
3. **“¿Quiénes van?”** (pareja o amigos), para preparar el cambio de público.
4. **Primera visita más clara:** una idea real visible arriba y el botón principal sin necesidad de bajar.
5. **Modo oscuro** automático (uso nocturno).
6. **Página de “Lista de espera”** (pendiente de política de privacidad).

## 5. Cómo trabaja el equipo automático con un plan Claude Pro (USD 20)

**Lo honesto:** el plan Pro tiene límites de uso por ventana de horas y por semana. Alcanza para desarrollo activo y acompañado, **no** para un agente que programe solo y en grande todas las semanas. Los límites exactos dependen de Anthropic y se miden en la práctica.

Propuesta en dos etapas:

| | Etapa A: ahora (Pro) | Etapa B: cuando haya ingresos |
| --- | --- | --- |
| Cómo arranca | El CEO abre Claude una vez por semana y escribe: **“Hacé la tanda semanal”** | Ejecución programada automática (nube o GitHub) |
| Qué hago | Reviso el backlog, propongo hasta 3 mejoras, implemento las aprobadas, pruebo y dejo links de prueba | Lo mismo, sin que el CEO abra nada |
| Qué hace el CEO | Aprueba o rechaza propuestas y publica con un botón | Lo mismo, desde el celular |
| Costo extra | **USD 0** (usa el plan actual) | Plan superior de Claude o crédito de API con tope mensual, a evaluar con datos reales |

**Lo que se publica solo y lo que no (propuesta):**
- **Solo, sin preguntar:** crear ramas, subir cambios a links de prueba, correr pruebas, redactar borradores de contenido.
- **Con un “aprobado” del CEO:** pasar a la versión real (hagamos.pages.dev) cualquier funcionalidad.
- **Siempre con decisión del CEO:** contenido publicado con la marca, precios, cobros, datos personales, textos legales, gastos y cambios a estas mismas reglas.

## 6. Costos (método, sin inventar montos)

| Rubro | Hoy | Desde cuándo cuesta |
| --- | --- | --- |
| Hosting (Cloudflare Pages) | Gratis | Probablemente nunca para este tamaño (verificar límites de uso comercial) |
| Código (GitHub privado) | Gratis | Si se superan los minutos gratuitos de pruebas |
| Claude | USD 20 por mes | Etapa B del equipo automático |
| Dominio propio | — | Fase 0 o 1, después de aprobar el nombre |
| Abogado y contador | — | Fase 0 (marca y privacidad) y Fase 3 (facturación) |
| Base de datos y emails | — | Fase 2 (planes gratuitos al inicio) |
| Comisiones de Mercado Pago | — | Fase 3 (porcentaje por cobro) |

Antes de activar cualquier servicio pago se presenta: para qué, alternativas, costo fijo y variable, tope y cómo apagarlo.

## 7. Métricas que mira el CEO cada semana

1. **Planes resueltos:** personas que abrieron un plan y lo guardaron, compartieron o marcaron como hecho.
2. **Vuelven:** porcentaje que usa la app de nuevo la semana siguiente.
3. **Comparten:** porcentaje que manda un plan por WhatsApp (crecimiento gratis).
4. **Datos frescos:** porcentaje de lugares verificados en los últimos 60 días.
5. **Desde Fase 3:** lugares que pagan, ingresos mensuales y costo por mes.

Las metas numéricas se fijan después de 4 semanas de medición, no antes.

## 8. Decisiones que necesito del CEO

1. **¿Aprobás el cambio de rumbo** (CABA, parejas y amigos, lugares y eventos reales)?
2. **¿Aprobás el modelo de ingresos** (lugares primero, premium después)?
3. **¿Aprobás la regla de publicación** de la sección 5?
4. **¿Podés hacer las 10 + 10 entrevistas de la Fase 0?** Te preparo los guiones; las conversaciones las tenés que hacer vos (o alguien de tu confianza), porque yo no contacto personas.
5. **¿Contratamos la búsqueda de marca INPI** antes de invertir más en el nombre HAGAMOS?
