// Prueba de SOLO LECTURA de la API de audio de Instagram (dueño, 13/12/2026): qué música de la biblioteca de Instagram
// nos ofrece la API a nuestra cuenta de empresa, para decidir si los reels pueden salir con temas en tendencia
// (`audio_configuration` al crear el contenedor). No publica, no crea contenedores, no cambia nada en la cuenta.
// Doc: https://developers.facebook.com/documentation/instagram-platform/content-publishing/audio-api
//
// Uso: IG_TOKEN=… IG_USER_ID=… node scripts/social/ig-audio-prueba.mjs [salida.json]
// Deja la lista (sin los enlaces temporales de descarga ni el token) en content/social/ig-audio-prueba.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const { IG_TOKEN = '', IG_USER_ID = '' } = process.env;
const salida = process.argv[2] ?? 'content/social/ig-audio-prueba.json';
// Solo la API de Instagram con inicio de sesión de Facebook (token EAA…) tiene audio; la de Instagram Login no.
const BASE = IG_TOKEN.startsWith('EAA') ? 'https://graph.facebook.com/v23.0' : null;

/** Búsquedas: tendencia (sin texto) y estilos que usamos o que suelen pegar en Buenos Aires. */
const BUSQUEDAS = [
  { audio_type: 'music' },
  { audio_type: 'original_sound' },
  ...['cumbia', 'reggaeton', 'trap argentino', 'cuarteto', 'tango', 'house', 'pop', 'rock nacional', 'lofi', 'afrobeat'].map((q) => ({ audio_type: 'music', search_query: q })),
];

/** El mensaje de error de Meta, nunca la URL (lleva el token en el encabezado, no en la URL, pero igual). */
async function pedir(params) {
  const qs = new URLSearchParams({ ...params, user_id: IG_USER_ID }).toString();
  const r = await fetch(`${BASE}/ig_audio?${qs}`, { headers: { Authorization: `Bearer ${IG_TOKEN}` } });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) return { error: { status: r.status, code: data.error?.code ?? null, subcode: data.error?.error_subcode ?? null, mensaje: data.error?.message ?? 'sin mensaje' } };
  const lista = Array.isArray(data.audio) ? data.audio : Array.isArray(data.data) ? data.data : [];
  return {
    cantidad: lista.length,
    temas: lista.map((a) => ({
      audio_id: a.audio_id ?? a.id ?? null,
      titulo: a.title ?? null,
      artista: a.display_artist ?? a.ig_username ?? null,
      segundos: a.duration_in_ms ? Math.round(a.duration_in_ms / 1000) : null,
      apto_anuncios: a.is_ads_eligible ?? null,
      tiene_vista_previa: Boolean(a.download_url || a.on_platform_audio_preview_link),
    })),
    paginas: Boolean(data.paging?.next),
  };
}

async function main() {
  const informe = { fecha: new Date().toISOString(), cuenta_configurada: Boolean(IG_TOKEN && IG_USER_ID), tipo_token: IG_TOKEN.startsWith('EAA') ? 'facebook-login' : IG_TOKEN ? 'instagram-login' : 'sin token', resultados: [] };
  if (!BASE) {
    informe.conclusion = 'El token no es de Facebook Login (EAA…): la API de audio no está disponible con este tipo de token.';
  } else {
    for (const b of BUSQUEDAS) {
      const res = await pedir(b);
      informe.resultados.push({ busqueda: b.search_query ?? `tendencia (${b.audio_type})`, tipo: b.audio_type, ...res });
      console.log(`${b.search_query ?? 'tendencia ' + b.audio_type}: ${res.error ? 'ERROR ' + res.error.mensaje : res.cantidad + ' temas'}`);
    }
    const ok = informe.resultados.filter((r) => !r.error);
    informe.conclusion = ok.length ? `La API respondió ${ok.length} de ${informe.resultados.length} búsquedas con ${ok.reduce((n, r) => n + r.cantidad, 0)} temas en total.` : 'Ninguna búsqueda respondió: ver los errores.';
  }
  mkdirSync(dirname(salida), { recursive: true });
  writeFileSync(salida, JSON.stringify(informe, null, 2) + '\n');
  console.log(informe.conclusion);
}

main().catch((e) => { console.error('Falló la prueba:', e.message); process.exit(1); });
