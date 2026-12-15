// Conexión inicial con YouTube (una sola vez). La corre el DUEÑO en su compu: pide el ID y el secreto del cliente de
// Google, abre el permiso en el navegador, recibe la respuesta sola (no hay que copiar ninguna dirección) y deja el
// YT_REFRESH_TOKEN copiado en el portapapeles, sin mostrarlo en pantalla.
// Uso, en PowerShell (`node` solo no anda en la compu del dueño: va la ruta completa):
//   Set-Location C:\HAGAMOS_Paquete_Claude_v1.4
//   & "C:\Users\ACER\.local\node\node.exe" scripts/social/youtube-auth.mjs
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline/promises';

// force-ssl: leer y responder comentarios del canal (03/12/2026). yt-analytics.readonly: retención del video largo
// (yt-retencion.mjs, 14/12/2026). Dueño 14/12: "todos los permisos necesarios para que luego no me vuelvas a hacer
// modificaciones" → también youtube (gestión completa del canal: listas, secciones, portada) e ingresos en solo lectura
// (yt-analytics-monetary, para cuando el canal monetice). No hay otro permiso de YouTube útil para un canal propio.
const SCOPES = [
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/youtube.force-ssl',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
  'https://www.googleapis.com/auth/yt-analytics-monetary.readonly',
].join(' ');
const rl = createInterface({ input: process.stdin, output: process.stdout });
const id = (process.env.YT_CLIENT_ID || (await rl.question('Pegá el ID de cliente de Google y Enter: '))).trim();
const secret = (process.env.YT_CLIENT_SECRET || (await rl.question('Pegá el Secreto del cliente y Enter: '))).trim();
rl.close();

// Google manda la respuesta a la propia compu (cliente de tipo "App de escritorio"): un servidor local la recibe.
const server = createServer();
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const redirect = `http://127.0.0.1:${server.address().port}`;
const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
u.search = new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: 'code', scope: SCOPES, access_type: 'offline', prompt: 'consent' }).toString();

console.log('\nSe abre Google en el navegador. Elegí la cuenta del canal Che, hagamos y aceptá.');
console.log('Si dice "Google no verificó esta app": Configuración avanzada → Ir a Che hagamos (es tu propio proyecto).');
console.log(`(Si no se abre, copiá este link en el navegador: ${u})\n`);
if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', u.toString()], { detached: true, stdio: 'ignore' });
else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [u.toString()], { detached: true, stdio: 'ignore' });

const code = await new Promise((resolve, reject) => {
  server.on('request', (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<p style="font:20px system-ui;margin:40px">Listo. Ya podés cerrar esta pestaña y volver a la terminal.</p>');
    if (q.get('code')) resolve(q.get('code'));
    else if (q.get('error')) reject(new Error(`Google respondió: ${q.get('error')}`));
  });
});
server.close();

const res = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: 'authorization_code' }),
});
const data = await res.json();
if (!data.refresh_token) throw new Error(`Google no devolvió el permiso: ${data.error_description ?? data.error ?? res.status}`);

try {
  execFileSync(process.platform === 'win32' ? 'clip' : 'pbcopy', { input: data.refresh_token });
  console.log('\n✅ Listo. El YT_REFRESH_TOKEN quedó COPIADO en el portapapeles (no se muestra por seguridad).');
  console.log('   GitHub → hagamos → Settings → Secrets and variables → Actions → Repository secrets:');
  console.log('   · Si YT_REFRESH_TOKEN ya está: el lápiz de esa fila → pegá (Ctrl+V) en Value → Update secret.');
  console.log('   · Si no está: New repository secret → Name: YT_REFRESH_TOKEN · Secret: pegá (Ctrl+V) → Add secret.\n');
} catch {
  console.log(`\nNo pude copiarlo al portapapeles. Cargá esto como YT_REFRESH_TOKEN en GitHub (no lo compartas):\n\n${data.refresh_token}\n`);
}
