# Bitácora del guardián

Lo más nuevo arriba. Cada entrada: qué se arregló, qué quedó pendiente y por qué. Lo que necesita al dueño empieza con "👤 Para el dueño:".

## Guardián (2026-12-03) — primera pasada (Claude, sesión local)
- El robot recorrió 316 páginas en 54 s: 67 títulos de más de 70 caracteres, 15 páginas que decían "app" y una fuente que no respondió (Turismo BA, bares notables; puede ser pasajero).
- Arreglado: los planes decían "la app no verifica…" → "Che, hagamos no verifica…" (14 textos), y un test nuevo lo impide (src/content/content.test.ts). La guía nightlife decía "ride-hailing apps" → "services".
- Arreglado: el robot ya no cuenta como link roto la protección de emails de Cloudflare (/cdn-cgi/).
- Pendiente para el próximo turno: acortar los títulos largos en el generador (lugares, barrios, agenda y blog).
