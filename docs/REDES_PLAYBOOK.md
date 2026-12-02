# Playbook de redes — Che, hagamos (Instagram + TikTok)

Manual del agente `social-media-manager` (`.claude/agents/social-media-manager.md`). Decidido el 02/12/2026: Claude crea el contenido y redacta las respuestas; **el dueño publica y responde** desde sus cuentas.

## 1. Para qué estamos en redes
1. Que la gente de Buenos Aires (residentes y turistas, 18 a 65) **salga a hacer algo** y nos tenga como la referencia.
2. **Traer tráfico al sitio**: cada pieza lleva a una página concreta de www.chehagamos.com.
3. **Búsqueda dentro de las redes** (Instagram y TikTok se usan como buscadores) y señales de marca para buscadores e IAs: el nombre siempre escrito igual — **Che, hagamos** — y el sitio siempre www.chehagamos.com.

## 2. Voz
Rioplatense, cálida, directa, con humor sin forzar. Hablamos de vos. Frases cortas. Primero el dato útil (qué, cuándo, dónde, cuánto), después la onda. Cero clickbait que no cumplimos. Somos un **sitio web**, nunca "app".

## 3. Pilares (rotan durante la semana)
| Pilar | Qué es | Lleva a |
|---|---|---|
| **El finde** | 5 planes del fin de semana, variados (gratis primero) | `/agenda` |
| **Gratis en BA** | Planes sin gastar | `/agenda` filtrada / guía del blog |
| **Lugar con historia** | Un bar notable, milonga, café o rincón, con un dato que pocos saben | `/lugares/<id>` |
| **Experiencia distinta** | Escape rooms, karting, kayak, jazz, lo que no está en el radar | `/lugares/<id>` |
| **Barrio en 30 segundos** | Qué hacer en un barrio, en orden de recorrido | `/lugares/barrio/<barrio>` |
| **Guía útil** | Una guía del blog contada en carrusel | `/blog/<slug>` |
| **De visita (EN)** | 1 por semana en inglés para turistas | `/en` |

## 4. Cadencia (punto de partida; se ajusta con métricas)
- **Instagram**: 1 pieza por día (carrusel 4 días, reel 3 días) + 2–3 historias diarias. Mejores horarios para probar: 12:30–13:30 y 19:00–21:00 (hora de Buenos Aires).
- **TikTok**: 1 video por día (puede ser el mismo guion que el reel, adaptado).
- Jueves: siempre "el finde". Lunes: "experiencia distinta" o "gratis en la semana".

## 5. Formatos
- **Carrusel IG (1080×1350)**: placa 1 = gancho; 2 a 6 = un plan por placa con qué/cuándo/dónde/cuánto; última = "Todo en chehagamos.com". Las placas del finde salen hechas de `www.chehagamos.com/redes` (botón para bajar PNG).
- **Reel / TikTok (9:16, 15–35 s)**: guion plano por plano con texto en pantalla. Gancho en los primeros 2 segundos. El dueño graba con el celular o arma con fotos del sitio. Subtítulos siempre (mucha gente mira sin sonido).
- **Historias**: encuesta ("¿Qué hacemos este finde?"), cuenta regresiva para un evento, sticker de enlace a la página.

## 6. Caption
1. Primera línea = gancho con la palabra clave que la gente busca ("qué hacer en Buenos Aires este finde", "planes gratis en CABA").
2. 2 a 5 líneas con el dato útil.
3. Llamado a la acción: "Guardalo para el finde" / "Mandáselo a quien siempre dice 'hagamos algo'" / "Link en la bio".
4. Hashtags: 3 a 5, específicos (#buenosaires #quehacerenbuenosaires #planesbuenosaires #cabagratis #findeenbuenosaires), nunca 30.
5. Texto alternativo de cada imagen (IG lo permite): describir qué se ve.
6. Crédito de foto cuando sale de Wikimedia Commons: "Foto: <autor> / Wikimedia Commons".

## 7. Interacciones
- El dueño pega comentarios y mensajes en `content/social/bandeja.md`; el agente redacta la respuesta debajo de cada uno.
- Responder rápido (ideal en el día), con el dato concreto y el link a la página.
- Si alguien pregunta algo que no sabemos: "No lo tenemos confirmado; te recomendamos chequear en <fuente oficial>". Nunca inventar.
- **Pasan al dueño** (`PREGUNTAR AL DUEÑO`): quejas, errores nuestros, prensa, propuestas comerciales o de canje, temas legales, pedidos de datos, cualquier cosa sensible.
- Errores en un dato publicado: se corrige en el sitio y se responde reconociéndolo, sin vueltas.
- Nunca discutir, nunca responder a trolls más de una vez, nunca política.

## 8. Medición
El dueño anota en `content/social/metricas.md` (una línea por pieza): fecha, red, formato, pilar, alcance, guardados, compartidos, visitas al perfil, clics al enlace. GA4 ya mide lo que llega al sitio (fuente `instagram.com` / `tiktok.com`). Con eso, el agente sube lo que rinde y baja lo que no, y lo anota en el paquete del día.

## 9. Fotos y derechos
Solo fotos del sitio (Commons, con crédito) o placas propias. Nunca fotos de las fuentes de eventos, de otras cuentas ni generadas por IA. Música de TikTok/IG: solo la de la biblioteca de la propia red.
