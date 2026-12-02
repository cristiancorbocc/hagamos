// Conexión inicial con TikTok (una sola vez, la corre el DUEÑO en su compu; Claude no ve ni guarda el resultado).
// 1) En PowerShell:  $env:TIKTOK_CLIENT_KEY="..."; $env:TIKTOK_CLIENT_SECRET="..."; node scripts/social/tiktok-auth.mjs
//    → imprime un link: abrilo, iniciá sesión con la cuenta de TikTok de Che, hagamos y aceptá.
// 2) TikTok te manda a chehagamos.com/redes?code=...  Copiá esa dirección completa y corré:
//    node scripts/social/tiktok-auth.mjs "https://www.chehagamos.com/redes?code=..."
//    → imprime el TIKTOK_REFRESH_TOKEN para cargar en GitHub Secrets (dura un año; el robot lo renueva).
const REDIRECT = 'https://www.chehagamos.com/redes';
const SCOPES = 'user.info.basic,video.publish,video.list';
const key = process.env.TIKTOK_CLIENT_KEY;
const secret = process.env.TIKTOK_CLIENT_SECRET;
if (!key || !secret) {
  console.error('Faltan TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET como variables de entorno.');
  process.exit(1);
}
const back = process.argv[2];
if (!back) {
  const u = new URL('https://www.tiktok.com/v2/auth/authorize/');
  u.search = new URLSearchParams({ client_key: key, scope: SCOPES, response_type: 'code', redirect_uri: REDIRECT, state: 'chehagamos' }).toString();
  console.log(`Abrí este link, iniciá sesión con la cuenta de TikTok de Che, hagamos y aceptá:\n\n${u}\n`);
} else {
  const code = new URL(back).searchParams.get('code');
  if (!code) throw new Error('La dirección no trae ?code=');
  const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_key: key, client_secret: secret, code, grant_type: 'authorization_code', redirect_uri: REDIRECT }),
  });
  const data = await res.json();
  if (!data.refresh_token) throw new Error(`TikTok no devolvió el token: ${data.error_description ?? data.error ?? res.status}`);
  console.log(`\nListo. Cargá esto en GitHub como secreto TIKTOK_REFRESH_TOKEN (no lo compartas con nadie):\n\n${data.refresh_token}\n`);
}
