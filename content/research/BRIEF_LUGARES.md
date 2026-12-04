# Brief: investigación de lugares nuevos (dueño, 03/12/2026: "nuestro menú de planes es bastante básico")

Che, hagamos (www.chehagamos.com) es la guía de entretenimiento de Buenos Aires (sitio web, nunca "app"). Público: 18 a 65,
vecinos y turistas. Hoy hay 88 lugares en `src/places/places.ts` (leelo para NO repetir ninguno). Tu tanda suma lugares nuevos.

## Reglas (no negociables)
- **Nunca inventar.** Cada lugar se verifica en una fuente confiable y actual: sitio oficial o redes oficiales del lugar,
  la Ciudad (buenosaires.gob.ar, turismo.buenosaires.gob.ar), o un medio reconocido (La Nación, Clarín, Infobae, Página/12,
  Time Out, Guía Oleo, Michelin, 50 Best). Si no podés confirmar que **sigue abierto en 2026**, no entra.
- Solo lugares conocidos, queridos o con algo propio. Nada de cadenas genéricas. Mezclá barrios (no todo Palermo).
- Nunca precios ni horarios (cambian). Nada de política. Tono rioplatense, claro, voseo ("andá", "pedí").
- `free: true` solo para espacios públicos sin entrada. `kids: true` si es bueno ir con chicos.
- Coordenadas: de la dirección oficial (podés usar https://nominatim.openstreetmap.org/search?q=...&format=jsonv2 con
  1 pedido por segundo). Deben caer en el lugar correcto (revisá que lat/lng tengan sentido para el barrio).
- No toques ningún archivo del repo salvo tu archivo de salida. No hagas commit.

## Salida: un archivo JSON (array) en `content/research/<tu-archivo>.json`
Cada elemento:
```json
{
  "id": "kebab-case-unico",
  "name": "Nombre oficial",
  "barrio": "Barrio (o localidad)",
  "zone": "Centro | Palermo y Chacarita | Norte | Sur | Oeste | Escapadas",
  "kind": "uno de la lista de tu tanda",
  "why": "UNA frase de 80 a 140 caracteres: qué es y por qué vale la pena.",
  "about": "2 o 3 frases: qué es, qué se hace ahí, para quién.",
  "tip": "Un consejo de quien conoce la ciudad (qué pedir, cuándo ir, con qué combinarlo).",
  "address": "Calle 1234, Barrio",
  "lat": -34.6, "lng": -58.4,
  "free": false, "kids": false,
  "mapQuery": "Nombre, Barrio, Buenos Aires",
  "source": "https://url-de-la-fuente-con-la-que-verificaste",
  "verified": "2026-12-03"
}
```
Zonas: Centro (Microcentro, San Nicolás, Monserrat, Retiro, Recoleta, Balvanera, Puerto Madero, San Telmo va en Sur),
Palermo y Chacarita (Palermo, Colegiales, Chacarita, Villa Crespo), Norte (Belgrano, Núñez, Saavedra, Coghlan, Villa Urquiza,
y Vicente López/San Isidro), Sur (San Telmo, La Boca, Barracas, Parque Patricios, Pompeya), Oeste (Almagro, Caballito, Boedo,
Flores, Villa del Parque, Liniers, Mataderos, etc.). Escapadas = fuera del área (Tigre, Delta, La Plata, etc.).

Al terminar, respondé con: cuántos lugares, cuáles descartaste y por qué (en una línea cada uno).
