// Conexión inicial con TikTok (una sola vez). La corre el DUEÑO en su compu: pide las llaves, abre el permiso en el
// navegador y deja el TIKTOK_REFRESH_TOKEN copiado en el portapapeles (no lo muestra en pantalla).
// Uso: node scripts/social/tiktok-auth.mjs
import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline/promises';

const REDIRECT = 'https://www.chehagamos.com/redes';
const SCOPES = 'user.info.basic,user.info.stats,video.publish,video.upload,video.list';
const rl = createInterface({ input: process.stdin, output: process.stdout });

const key = (process.env.TIKTOK_CLIENT_KEY || (await rl.question('Pegá el Client key de TikTok y Enter: '))).trim();
const secret = (process.env.TIKTOK_CLIENT_SECRET || (await rl.question('Pegá el Client secret de TikTok y Enter: '))).trim();

const u = new URL('https://www.tiktok.com/v2/auth/authorize/');
u.search = new URLSearchParams({ client_key: key, scope: SCOPES, response_type: 'code', redirect_uri: REDIRECT, state: 'chehagamos' }).toString();
console.log('\nSe abre TikTok en el navegador: entrá con la cuenta de Che, hagamos y tocá "Autorizar".');
console.log(`(Si no se abre, copiá este link: ${u})\n`);
// En Windows, `cmd /c start` corta el link en cada “&” (y TikTok lo recibe sin redirect_uri): se abre con rundll32.
if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', u.toString()], { detached: true, stdio: 'ignore' });

const back = (await rl.question('Cuando te lleve a chehagamos.com, copiá la dirección completa del navegador, pegala acá y Enter: ')).trim();
rl.close();
const code = new URL(back).searchParams.get('code');
if (!code) throw new Error('Esa dirección no trae ?code=. Probá de nuevo.');

const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ client_key: key, client_secret: secret, code, grant_type: 'authorization_code', redirect_uri: REDIRECT }),
});
const data = await res.json();
if (!data.refresh_token) throw new Error(`TikTok no devolvió el permiso: ${data.error_description ?? data.error ?? res.status}`);

try {
  execFileSync(process.platform === 'win32' ? 'clip' : 'pbcopy', { input: data.refresh_token });
  console.log('\n✅ Listo. El TIKTOK_REFRESH_TOKEN quedó COPIADO en el portapapeles (no se muestra por seguridad).');
  console.log('   Ahora en GitHub → Settings → Secrets and variables → Actions → New repository secret:');
  console.log('   Name: TIKTOK_REFRESH_TOKEN   ·   Secret: pegá (Ctrl+V)   ·   Add secret\n');
} catch {
  console.log(`\nNo pude copiarlo al portapapeles. Cargá esto como TIKTOK_REFRESH_TOKEN en GitHub (no lo compartas):\n\n${data.refresh_token}\n`);
}
