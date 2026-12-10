# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta la fecha en que vence `GH_SECRETS_TOKEN`** (10/12/2026). Con ese token el robot guarda solo las
  llaves que se renuevan (Pinterest, Threads y TikTok). Si vence, deja de guardarlas: la corrida lo avisa ("la llave
  nueva NO se guardó"), pero esa red se cae en la renovación siguiente. Con la fecha, Claude deja anotado un aviso 30
  días antes (RED-20). Paso a paso (1 minuto):
  1. Entrá a github.com → arriba a la derecha, tu **foto de perfil** → **Settings**.
  2. Abajo del menú izquierdo: **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
  3. En la fila del token que cargaste como `GH_SECRETS_TOKEN` (el que tiene acceso a `hagamos`) dice **Expires on**
     y una fecha, o que no vence.
  4. Pasale esa fecha a Claude (una fecha no es un secreto). Sale bien cuando queda anotada en `ESTADO.md`.
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
