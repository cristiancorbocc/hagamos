# Datos de uso para mejorar las recomendaciones (diseño a futuro)

**Estado:** diseño, no implementado. Requiere aprobación del CEO, política de privacidad revisada por un abogado y presupuesto. Hoy la app **no envía ningún dato** fuera del navegador.

## Qué se quiere lograr

Usar lo que eligen las personas (qué ideas abren, guardan, comparten, marcan como hechas y cómo les fue) para que el motor recomiende mejor a cada perfil de grupo, momento y barrio.

## Principio: aprender del conjunto, no vigilar a la persona

Para recomendar mejor no hace falta saber **quién** es cada persona. Alcanza con saber **qué funciona para qué contexto**. Por eso el diseño tiene dos niveles.

### Nivel 1: datos agregados y anónimos (primero)
Eventos sin identificador de persona, por ejemplo:

| Campo | Ejemplo | Nunca |
| --- | --- | --- |
| evento | `idea_abierta`, `guardada`, `compartida_whatsapp`, `hecha`, `feedback` | texto libre |
| idea | `carta-007` | — |
| contexto | público `friends`, duración `short`, presupuesto `free_required` | ubicación exacta, nombre, email |
| momento | día de la semana y franja (mañana, tarde, noche) | fecha y hora exactas por persona |
| dispositivo | móvil o escritorio | huella del navegador |

Con esto el motor puede sumar una **señal de popularidad por contexto**, por ejemplo: “para amigos un sábado a la noche, esta idea se guarda el doble”. Se suma como puntaje secundario: **nunca** salta las reglas duras (presupuesto, lugar, tiempo, público). Todo lo patrocinado sigue etiquetado y no compra ese puntaje.

**Infraestructura sugerida** (a cotizar antes de activar): un endpoint propio en Cloudflare (Workers + D1, en el mismo proveedor) que solo acepta estos campos, descarta la IP y guarda contadores por día. Alternativa: Cloudflare Web Analytics, que no registra eventos por idea.

**Consentimiento:** aviso claro la primera vez y opción “No compartir” respetada siempre. Revisar con un abogado si los agregados anónimos requieren consentimiento según la Ley 25.326.

### Nivel 2: personalización por persona (después, con cuentas)
Solo cuando existan cuentas (Fase 2 del roadmap) y con consentimiento explícito:
- Historial propio para no repetir planes y aprender gustos (“les gustan las ferias”).
- Visible, exportable y borrable por la persona.
- Nunca se comparte con otros miembros del grupo sin permiso.
- Inscripción de la base de datos ante la AAIP, según indique el abogado.

## Lo que ya se puede hacer hoy, sin enviar datos

**Personalización en el propio dispositivo:** usar lo guardado, lo hecho y el feedback que ya está en el navegador para subir ideas parecidas a las que les gustaron y bajar las que marcaron “No era para nosotros”. No sale nada del celular y no necesita permisos legales nuevos. Es el paso recomendado mientras se aprueba el Nivel 1.

## Métricas para saber si mejora

- Porcentaje de tandas donde se abre, guarda o comparte al menos una idea (antes y después).
- Porcentaje de ideas marcadas como hechas con feedback “Nos gustó”.
- Comparación A/B: mitad de las visitas con la señal nueva y mitad sin ella, siempre de forma anónima.

## Decisiones del CEO

1. ¿Activamos la personalización **en el dispositivo** (sin enviar datos)? Costo: USD 0.
2. ¿Aprobamos el Nivel 1 (agregados anónimos)? Requiere política de privacidad revisada y cotizar Cloudflare Workers + D1.
3. El Nivel 2 queda para cuando existan cuentas.
