// Conexión inicial con Pinterest (una sola vez). La corre el DUEÑO en su compu: pide el App ID y el secreto de la App
// de developers.pinterest.com, abre el permiso en el navegador, recibe la respuesta sola y deja el
// PINTEREST_REFRESH_TOKEN copiado en el portapapeles, sin mostrarlo en pantalla.
// En la App, "Redirect URIs" tiene que tener EXACTAMENTE: http://localhost:8085/
// Uso: node scripts/social/pinterest-auth.mjs
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline/promises';

const SCOPES = 'boards:read,boards:write,pins:read,pins:write,user_accounts:read';
const PORT = 8085;
const redirect = `http://localhost:${PORT}/`;
const rl = createInterface({ input: process.stdin, output: process.stdout });
const id = (process.env.PINTEREST_APP_ID || (await rl.question('Pegá el App ID de Pinterest y Enter: '))).trim();
const secret = (process.env.PINTEREST_APP_SECRET || (await rl.question('Pegá el App secret key y Enter: '))).trim();
rl.close();

const state = randomBytes(16).toString('hex');
const u = new URL('https://www.pinterest.com/oauth/');
u.search = new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: 'code', scope: SCOPES, state }).toString();

const server = createServer();
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
console.log('\nSe abre Pinterest en el navegador. Entrá con la cuenta de empresa de Che, hagamos y tocá "Dar acceso".');
console.log(`(Si no se abre, copiá este link en el navegador: ${u})\n`);
if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', u.toString()], { detached: true, stdio: 'ignore' });
else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [u.toString()], { detached: true, stdio: 'ignore' });

const code = await new Promise((resolve, reject) => {
  server.on('request', (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<p style="font:20px system-ui;margin:40px">Listo. Ya podés cerrar esta pestaña y volver a la terminal.</p>');
    if (q.get('state') && q.get('state') !== state) reject(new Error('La respuesta no corresponde a este pedido (state distinto).'));
    else if (q.get('code')) resolve(q.get('code'));
    else if (q.get('error')) reject(new Error(`Pinterest respondió: ${q.get('error')}`));
  });
});
server.close();

const res = await fetch('https://api.pinterest.com/v5/oauth/token', {
  method: 'POST',
  headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect, continuous_refresh: 'true' }),
});
const data = await res.json();
if (!data.refresh_token) throw new Error(`Pinterest no devolvió el permiso: ${data.message ?? res.status}`);

try {
  execFileSync(process.platform === 'win32' ? 'clip' : 'pbcopy', { input: data.refresh_token });
  console.log('\n✅ Listo. El PINTEREST_REFRESH_TOKEN quedó COPIADO en el portapapeles (no se muestra por seguridad).');
  console.log('   GitHub → Settings → Secrets and variables → Actions → New repository secret:');
  console.log('   Name: PINTEREST_REFRESH_TOKEN   ·   Secret: pegá (Ctrl+V)   ·   Add secret\n');
} catch {
  console.log(`\nNo pude copiarlo al portapapeles. Cargá esto como PINTEREST_REFRESH_TOKEN en GitHub (no lo compartas):\n\n${data.refresh_token}\n`);
}
