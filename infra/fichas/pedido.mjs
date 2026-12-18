/* eslint-disable no-control-regex -- linea() y parrafo() justamente sacan los caracteres de control */
// Pedido "Mejorar mi ficha" (dueño, 16/12/2026): validación del formulario y armado del mail con las fotos.
// Funciones puras (sin nada de Cloudflare) para poder probarlas con vitest: src/places/fichaWorker.test.ts.
// Seguridad (skill appsec-hardening-guardian): todo lo que llega es dato del visitante. Nada de saltos de línea en las
// cabeceras del mail, id de ficha con patrón cerrado, solo imágenes JPEG/PNG/WebP y topes de cantidad y tamaño.

export const SITIO = 'https://www.chehagamos.com';
export const MIN_FOTOS = 3;
export const MAX_FOTOS = 5;
export const MAX_FOTO_BYTES = 4 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 16 * 1024 * 1024;
/** Un formulario completado en menos de esto es un robot. */
export const MIN_MS_COMPLETANDO = 3000;
const TIPOS = new Set(['image/jpeg', 'image/png', 'image/webp']);
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const ID_FICHA = /^[a-z0-9][a-z0-9-]{0,99}$/;
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const PERMISO =
  'Soy del lugar y autorizo a Che, hagamos a publicar estas fotos y estos datos en la ficha del lugar, en las páginas de la guía y en sus canales de comunicación, como las redes sociales. Las fotos son nuestras o tenemos permiso de quien las sacó.';

/** Texto de una línea: sin caracteres de control (ni saltos de línea), espacios juntos, recortado. */
export function linea(valor, max) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Texto de varias líneas: conserva los saltos, saca el resto de los caracteres de control. */
export function parrafo(valor, max) {
  return String(valor ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028\u2029]/g, ' ')
    .trim()
    .slice(0, max);
}

/**
 * Valida el formulario. `campos` es un objeto plano y `fotos` una lista de { type, size }.
 * Devuelve { robot: true } (se le contesta "ok" sin mandar nada), { error: '<código>' } o { pedido }.
 */
export function validarPedido(campos, fotos) {
  if (linea(campos.web, 200) !== '') return { robot: true };
  const ms = Number(campos.t);
  if (!Number.isFinite(ms) || ms < MIN_MS_COMPLETANDO) return { robot: true };
  const id = linea(campos.id, 100);
  if (!ID_FICHA.test(id)) return { error: 'ficha' };
  const nombre = linea(campos.nombre, 60);
  const apellido = linea(campos.apellido, 60);
  if (!nombre || !apellido) return { error: 'nombre' };
  const email = linea(campos.email, 120).toLowerCase();
  if (!EMAIL.test(email)) return { error: 'email' };
  if (campos.autorizo !== 'si') return { error: 'permiso' };
  if (fotos.length < MIN_FOTOS || fotos.length > MAX_FOTOS) return { error: 'fotos' };
  let total = 0;
  for (const f of fotos) {
    if (!TIPOS.has(f.type) || !(f.size > 0) || f.size > MAX_FOTO_BYTES) return { error: 'foto' };
    total += f.size;
  }
  if (total > MAX_TOTAL_BYTES) return { error: 'foto' };
  return { pedido: { id, nombre, apellido, email, datos: parrafo(campos.datos, 1500) } };
}

export function base64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/.{1,76}/g, '$&\r\n');
}

export const utf8 = (s) => new TextEncoder().encode(s);
/** Asunto en UTF-8 codificado (RFC 2047): ni tildes ni nada del visitante puede romper la cabecera. */
export const cabecera = (s) => `=?UTF-8?B?${btoa(String.fromCharCode(...utf8(s)))}?=`;

/** Cuerpo de texto del mail que recibe chehagamos@gmail.com (lo lee la tarea de las 9:07). */
export function textoPedido(p, cantidadFotos) {
  return [
    'Pedido para mejorar una ficha, desde el formulario del sitio.',
    '',
    `Ficha: ${SITIO}/lugares/${p.id}`,
    `Nombre: ${p.nombre}`,
    `Apellido: ${p.apellido}`,
    `Email (SIN VALIDAR): ${p.email}`,
    '',
    'Datos a corregir o sumar:',
    p.datos || '(nada)',
    '',
    `Fotos: ${cantidadFotos} adjuntas.`,
    `Permiso (casilla marcada): ${PERMISO}`,
    '',
    'NO PUBLICAR TODAVÍA. Tarea de las 9:07 (Paso 1 bis): el mail tiene que ser del dominio del lugar o estar publicado',
    'en su web o redes; después se le escribe a ese mail pidiendo que responda "Confirmo", y solo con esa respuesta',
    'se publica.',
  ].join('\r\n');
}

/**
 * Mail MIME completo (texto + fotos adjuntas). `fotos` = [{ type, bytes: Uint8Array }].
 * Cloudflare exige Message-ID; Reply-To va al mail que escribió la persona (ya validado, sin saltos de línea).
 */
export function armarMime({ pedido, fotos, de, para, fecha, idMensaje }) {
  const borde = `chehagamos-${idMensaje.replace(/[^a-z0-9]/gi, '')}`;
  const partes = [
    `From: ${cabecera('Che, hagamos · Fichas')} <${de}>`,
    `To: <${para}>`,
    `Reply-To: <${pedido.email}>`,
    `Subject: ${cabecera(`Pedido de ficha: ${pedido.id}`)}`,
    `Date: ${fecha.toUTCString()}`,
    `Message-ID: <${idMensaje}@chehagamos.com>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${borde}"`,
    '',
    `--${borde}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(utf8(textoPedido(pedido, fotos.length))),
  ];
  fotos.forEach((f, i) => {
    const nombre = `${pedido.id}-${i + 1}.${EXT[f.type]}`;
    partes.push(
      `--${borde}`,
      `Content-Type: ${f.type}; name="${nombre}"`,
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${nombre}"`,
      '',
      base64(f.bytes),
    );
  });
  partes.push(`--${borde}--`, '');
  return partes.join('\r\n');
}
