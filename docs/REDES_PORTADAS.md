# Portadas de redes: criterio y piezas propias

Dueño, 29/12/2026: «la portada también es la cara de la tienda», «tiene que haber cierta armonía entre todas», «me gustaría es que vos
tuvieras criterio, aesthetic» y, si no hay foto, «podemos armar algo nosotros. En vez de una foto, podría ser algo que represente eso».
**Estado: propuesta. El robot sigue con las portadas de siempre hasta que el dueño elija el estilo.**

## De dónde sale

El 29/12/2026 se miraron unas 80 portadas de 9 cuentas de Buenos Aires que son la vara del dueño (posts públicos, sin iniciar sesión):
buenosaires.ar, vivamosba, turistaenbuenosaires, baires.secreta, modoturista, conociendo.ba, buenosaires.laposta, vamos_gratis y
timeout.buenosaires. Las demás no se miraron: el perfil pide iniciar sesión. Se aprende el criterio; no se copian imágenes ni diseños.

- Un solo protagonista, grande: se entiende en una miniatura de 130 px.
- Linda luz: cielo celeste, tarde dorada, noche con luces o un interior cálido. Casi nunca un cielo gris.
- Profundidad: un arco, un pasillo, un frente entero. Comida, siempre de muy cerca.
- De 3 a 6 palabras, en letra gruesa, sobre la parte tranquila de la foto.
- Una firma que se repite en el mismo lugar. La nuestra es el globo de diálogo del logo.

## Cuándo va una foto

Alguien la abre en grande y contesta cinco preguntas (`mirada`, en `scripts/social/portada-criterio.mjs`). Va solo si pasa las cinco:

1. `protagonista`: qué es lo único que se mira, en pocas palabras. Si hay que explicarlo, no hay protagonista.
2. `luz`: `celeste`, `dorada`, `noche` o `interior`. Con `gris` o `quemada`, no va.
3. `estorbos`: cables, postes, carteles, autos, andamios o persianas bajas sobre el protagonista. Tiene que estar vacío.
4. `recorte`: el protagonista entra entero en 3:4 por encima del globo, sin cortarse.
5. `esDelLugar`: muestra lo que dice la portada.

Además se mide: hasta 1,3 veces estirada (en un video se tolera el doble; una portada queda quieta) y ni apagada ni oscura.

## Si no hay foto: pieza propia

Nada que parezca una foto real sin serlo, y ningún dato sin fuente. Los datos salen de las `fuentes` de la pieza.

| Tipo | Cuándo |
|---|---|
| `dibujo` | El lugar tiene una forma o un objeto que se reconoce (la torre del Ópera, los autitos del Italpark). Se dibuja mirando fotos del lugar. |
| `numero` | El dato es la noticia («1872»). |
| `mapa` | Lo que importa es dónde queda. Calles reales de OpenStreetMap, con su crédito; sin datos, no hay mapa. |

## Lo que las une

- Mismo globo, siempre abajo a la izquierda, con el pico hacia el protagonista: el lugar habla. Dos renglones, en Archivo negra.
- Paleta de la marca (naranja, sol, papel, tinta) más celeste, verde y azul noche en los dibujos.
- Mismo pie: a la izquierda el lugar, a la derecha «che, hagamos».
- No van tres dibujos ni tres fotos seguidas en una fila del perfil si se puede evitar, ni dos globos del mismo color pegados.
