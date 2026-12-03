# Resumen semanal por email

Cada lunes a las 9:00 (Buenos Aires) el workflow **Resumen semanal** (`.github/workflows/semanal.yml`) arma un resumen con:

- visitas de los últimos 7 días, canales y páginas más vistas (Google Analytics);
- avance contra la meta del mes;
- el tablero de redes (Instagram y TikTok, por publicación);
- qué experimento ganó, cuál perdió y qué cambiamos (de `content/social/aprendizajes.md`).

Queda siempre en el repo, en `content/semanal/<fecha>.md`, y se manda por email a **chehagamos@gmail.com**.

## Activar el email (una sola vez, lo hace el dueño)

El email sale desde la misma cuenta chehagamos@gmail.com, con una **contraseña de aplicación** de Google (no es la contraseña de la cuenta y se puede revocar cuando quieras).

1. Entrá a chehagamos@gmail.com y activá la **verificación en 2 pasos** (myaccount.google.com → Seguridad), si no está activa.
2. Andá a **myaccount.google.com/apppasswords**, poné de nombre "Resumen semanal" y tocá **Crear**. Google muestra una clave de 16 letras.
3. En GitHub: repo → **Settings → Secrets and variables → Actions → New repository secret**. Nombre: `GMAIL_APP_PASSWORD`; valor: la clave de 16 letras (sin espacios).
4. Para probarlo ya: **Actions → Resumen semanal → Run workflow**.

La clave nunca se escribe en el chat ni en el código: solo vive en GitHub Secrets.
