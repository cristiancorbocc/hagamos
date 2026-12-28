# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, faltan las destacadas de Instagram en @chehagamos.ba** (tapas nuevas del 25/12/2026, con la palabra adentro). Son la vidriera del perfil para quien llega
  por un reel. Instagram no deja crearlas por la API y vos elegiste armarlas desde la app (DECISIONS 11/12). Tapas:
  `content/social/presentacion/albus/destacadas/` (Qué es, Hoy, Gratis, Barrios, Historias, Escapadas). Paso a paso:
  1) subí una historia (para "Qué es", el video de presentación vertical) y tocá **Destacar**, después **Nueva**, y
  ponele el nombre; 2) mantené apretada la destacada y tocá **Editar destacada**; 3) tocá **Editar portada** y elegí
  la tapa. Sale bien si en el perfil se ven las seis, cada una con su palabra.

- 👤 **Che, falta renovar el token de Threads** (pedido 27/12/2026). Threads rechaza el token ("The session has been invalidated because the user changed their password"): el turno de las 22:00 del 27/12 no salió en Threads y los siguientes fallarán igual. Las otras 4 redes siguen bien. Propongo regenerarlo. Paso a paso: 1) entrá a developers.facebook.com → tu app → **Casos de uso** → Threads → **Configuración** → **Generar token** de la cuenta de Threads; 2) copialo; 3) en GitHub, repo `cristiancorbocc/hagamos` → **Settings** → **Secrets and variables** → **Actions** → **THREADS_ACCESS_TOKEN** → **Update** → pegalo → **Update secret**. Sale bien si el próximo turno aparece en Threads y el parte del orquestador deja de marcar fallo en threads.
