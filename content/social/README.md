# Redes sociales — cómo trabaja el Social Media Manager

Agente: `.claude/agents/social-media-manager.md` · Manual: `docs/REDES_PLAYBOOK.md` · Conexión: `docs/REDES_CONEXION.md`.

## Carpetas y archivos
- `cola/AAAA-MM-DD.json` — la publicación principal del día, para Instagram y TikTok (la publica `.github/workflows/redes.yml`).
- `cola/AAAA-MM-DD-N.json` (N = 2, 3 o 4) — las otras del día: mismo esquema, las cuatro con bloque `instagram` (Instagram, TikTok y YouTube). Turnos (desde el 04/12/2026): -3 08:00, sin número 12:30, -2 17:30, -4 21:30. Sus placas van en `public/redes/p/AAAA-MM-DD-N/`.
- `publicado/AAAA-MM-DD.json` — qué salió y dónde (lo escribe el robot).
- `datos/instagram.json`, `datos/tiktok.json` — métricas y comentarios (los baja el robot, sin nombres de usuario).
- `respuestas.json` — respuestas a comentarios: el agente las deja `pendiente`, el robot las manda (`enviada`).
- `aprendizajes.md` — qué funciona y qué se cambia, con números.
- `tablero.md` — números por publicación en Instagram y TikTok (lo arma el robot en cada turno).
- `musica/` — temas de licencia libre para los reels (Kevin MacLeod, CC BY 4.0; el crédito se suma solo).
- `para-el-dueno.md` — lo que el agente no responde solo (quejas serias, prensa, propuestas comerciales…).
- `PAUSA` — si existe este archivo, no se publica ni se responde nada.
- `2026-12-03.md` — primer paquete en formato manual (antes de conectar las cuentas).

## Esquema de `cola/AAAA-MM-DD.json`
```json
{
  "date": "2026-12-03",
  "publishAt": "17:30",
  "pillar": "El finde",
  "experimento": { "hipotesis": "qué esperás y por qué", "cambio": "la única variable distinta" },
  "music": "opcional: id de content/social/musica/catalogo.json o ninguna (sin el campo, el robot elige un tema que no sonó en 7 días)",
  "link": "https://www.chehagamos.com/agenda/este-finde",
  "sources": ["content/events.json#<id>", "src/places/places.ts#<id>"],
  "slides": [
    { "kind": "cover", "title": "Gancho (máx. 70)", "subtitle": "Bajada" },
    { "kind": "item", "title": "Qué", "lines": ["Cuándo", "Dónde", "Cuánto"], "photo": "/lugares/<id>.webp", "credit": "Foto: <autor> / Wikimedia Commons (<licencia>)" },
    { "kind": "closing" }
  ],
  "instagram": { "format": "carousel | reel", "caption": "… chehagamos.com … (máx. 5 hashtags)", "alt": ["un texto alternativo por placa"] },
  "tiktok": { "format": "video | photo (carrusel: solo placas, con instagram en reel; 3 o 4 por día)", "title": "máx. 90", "caption": "… (máx. 5 hashtags)" }
}
```
Placas: `node scripts/social/render.mjs <fecha>` → `public/redes/p/<fecha>/NN.jpg`. Si el formato es reel o video, GitHub Actions arma el video vertical (`scripts/social/video.mjs`, con ffmpeg) en el turno de las 10:00 y lo sube a `public/redes/v/<fecha>.mp4`. Revisión: `node scripts/social/sheet.mjs <fecha>`.
