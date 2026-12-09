// Conexión de TikTok para empresas (la corre el DUEÑO en su compu, nunca por el chat; docs/TIKTOK_AUDITORIA.md, paso 7).
// Antes: la App de business-api.tiktok.com aprobada con el permiso "TikTok Accounts", el logo cargado y, como
// "TikTok account holder redirect URL", https://www.chehagamos.com/redes/.
// 1) node scripts/social/tiktok-empresa-auth.mjs
//    Pide el App ID, el Secret y el link de autorización de la App; abre TikTok, cambia el código por el permiso y deja el
//    TIKTOK_EMPRESA_REFRESH_TOKEN copiado en el portapapeles (no se muestra). Dura un año; el robot lo renueva solo.
// 2) node scripts/social/tiktok-empresa-auth.mjs dominio
//    Verifica chehagamos.com (TikTok solo baja videos y fotos de un dominio verificado). La primera vez muestra el
//    registro TXT para Cloudflare; con el registro cargado, se corre de nuevo hasta que diga "verificado".
import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { DOMINIO, EMPRESA_API, REDIRECT_EMPRESA, codigoDeVuelta, dominioTikTok, linkDeAutorizacion } from './tiktok-empresa.mjs';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const appId = (process.env.TIKTOK_EMPRESA_APP_ID || (await rl.question('Pegá el App ID de la App de TikTok para empresas y Enter: '))).trim();
const secret = (process.env.TIKTOK_EMPRESA_SECRET || (await rl.question('Pegá el Secret de la App y Enter: '))).trim();

if (process.argv[2] === 'dominio') {
  rl.close();
  const d = await dominioTikTok({ appId, secret });
  if (d.verificado) {
    console.log(`\n✅ ${DOMINIO} está verificado en TikTok para empresas: el robot ya puede mandar los videos.\n`);
  } else {
    console.log(`\nFalta un registro en Cloudflare → ${DOMINIO} → DNS → Records → Add record:`);
    console.log('   Type: TXT');
    console.log('   Name: @');
    console.log(`   Content: ${d.firma || '(TikTok no devolvió la firma: probá de nuevo en un rato)'}`);
    console.log('Guardalo, esperá unos 10 minutos y corré de nuevo: node scripts/social/tiktok-empresa-auth.mjs dominio\n');
  }
  process.exit(0);
}
console.log('\nEn business-api.tiktok.com → My Apps → la App → Basic Information está el "TikTok account holder authorization URL".');
const link = linkDeAutorizacion(await rl.question('Copialo, pegalo acá y Enter: '));

console.log('\nSe abre TikTok en el navegador: entrá con la cuenta @chehagamos y tocá "Autorizar".');
console.log(`(Si no se abre, copiá este link en el navegador: ${link})\n`);
// En Windows, `cmd /c start` corta el link en cada “&”: se abre con rundll32 (igual que tiktok-auth.mjs).
if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', link], { detached: true, stdio: 'ignore' });

const code = codigoDeVuelta(await rl.question('Cuando te lleve a chehagamos.com, copiá la dirección completa del navegador, pegala acá y Enter: '));
rl.close();

const res = await fetch(`${EMPRESA_API}/tt_user/oauth2/token/`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ client_id: appId, client_secret: secret, grant_type: 'authorization_code', auth_code: code, redirect_uri: REDIRECT_EMPRESA }),
});
const data = await res.json().catch(() => ({}));
if (data.code !== 0 || !data.data?.refresh_token) throw new Error(`TikTok no devolvió el permiso: ${data.message ?? res.status}`);
const permisos = String(data.data.scope ?? '').split(',');
if (!permisos.includes('video.publish')) console.log('\n⚠️  El permiso no incluye video.publish: revisá que la App tenga "TikTok Accounts" aprobado y autorizá de nuevo.');

try {
  execFileSync(process.platform === 'win32' ? 'clip' : 'pbcopy', { input: data.data.refresh_token });
  console.log('\n✅ Listo. El TIKTOK_EMPRESA_REFRESH_TOKEN quedó COPIADO en el portapapeles (no se muestra por seguridad).');
} catch {
  console.log(`\nNo pude copiarlo al portapapeles. Cargá esto como TIKTOK_EMPRESA_REFRESH_TOKEN en GitHub (no lo compartas):\n\n${data.data.refresh_token}\n`);
}
console.log('   En GitHub → Settings → Secrets and variables → Actions → New repository secret, cargá:');
console.log('   TIKTOK_EMPRESA_REFRESH_TOKEN (pegá con Ctrl+V), TIKTOK_EMPRESA_APP_ID y TIKTOK_EMPRESA_SECRET.');
console.log('   Falta verificar el dominio: node scripts/social/tiktok-empresa-auth.mjs dominio');
console.log('   Recién después, en la pestaña Variables: TIKTOK_MODE = directo (docs/TIKTOK_AUDITORIA.md, paso 8).\n');
