// Arma un mail desde un .md. Si al lado hay un <archivo>.html, va con diseño y el texto queda de respaldo.
// Uso: node eml.mjs <archivo> <asunto>
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
const parte = (tipo, t) => [`Content-Type: ${tipo}; charset=utf-8`, 'Content-Transfer-Encoding: base64', '', b64(t).replace(/.{76}/g, '$&\r\n'), ''];
export function eml(cuerpo, asunto, html = '', de = 'chehagamos@gmail.com') {
  // Encabezado en trozos de hasta 45 bytes, sin cortar una letra por la mitad (RFC 2047).
  const trozos = ['']; for (const ch of asunto.replace(/[\r\n]+/g, ' ')) {
    if (Buffer.byteLength(trozos.at(-1) + ch) > 45) trozos.push('');
    trozos[trozos.length - 1] += ch;
  }
  return [`From: ${de}`, `To: ${de}`, `Subject: ${trozos.map((t) => `=?UTF-8?B?${b64(t)}?=`).join('\r\n ')}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, 'MIME-Version: 1.0',
    ...(html ? ['Content-Type: multipart/alternative; boundary="hagamos-parte"', '', '--hagamos-parte', ...parte('text/plain', cuerpo),
      '--hagamos-parte', ...parte('text/html', html), '--hagamos-parte--', ''] : parte('text/plain', cuerpo))].join('\r\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , f, asunto] = process.argv, h = `${f}.html`;
  process.stdout.write(eml(readFileSync(f, 'utf8'), asunto, existsSync(h) ? readFileSync(h, 'utf8') : ''));
}
