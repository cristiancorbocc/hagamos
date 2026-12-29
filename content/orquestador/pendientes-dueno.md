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


- 👤 **Che, falta renovar el token de Threads** (pedido el 27/12/2026; sigue el 29/12: Threads 62 % en hora en la semana). Threads no publica desde que cambiaste la contraseña
  de la cuenta (error "session has been invalidated"); los turnos 08:00 y 12:30 del 28/12 quedaron sin salir en esa red.
  Lo que propongo: generar un token nuevo y reemplazar el secreto. Paso a paso: 1) entrá a developers.facebook.com →
  tu app de Threads → **Casos de uso / Threads API** → **Generar token de acceso** para @chehagamos y copialo; 2) en
  GitHub → repo `hagamos` → **Settings** → **Secrets and variables** → **Actions** → `THREADS_ACCESS_TOKEN` →
  **Update secret**, pegalo y **Update secret**; 3) no me lo pases por chat. Sale bien si el próximo turno aparece en Threads.
