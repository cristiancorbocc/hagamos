// Conexión inicial con Pinterest (una sola vez). La corre el DUEÑO en su compu: pide el App ID y el secreto de la App
// de developers.pinterest.com, abre el permiso en el navegador, recibe la respuesta sola y deja el
// PINTEREST_REFRESH_TOKEN copiado en el portapapeles, sin mostrarlo en pantalla.
// En la App, "Redirect URIs" tiene que tener EXACTAMENTE: http://localhost:8085/
// Uso: node scripts/social/pinterest-auth.mjs          → conexión (refresh token al portapapeles)
//      node scripts/social/pinterest-auth.mjs --demo   → todo en el navegador, para el video que pide Pinterest para el
//        acceso estándar: página propia con "Connect Pinterest" → permiso de Pinterest → la misma página muestra en
//        vivo las llamadas a la API y el pin publicado. Así se graba solo el navegador (nada del escritorio).
// El secreto se escribe oculto (no aparece en pantalla ni en una grabación).
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";

const SCOPES =
  "boards:read,boards:write,pins:read,pins:write,user_accounts:read";
const PORT = 8085;
const NL = String.fromCharCode(10);
const redirect = `http://localhost:${PORT}/`;
const DEMO = process.argv.includes("--demo");
// Mientras la App tenga acceso de prueba (Trial), el permiso se canjea en el entorno de prueba de Pinterest: un token de
// producción da 401 ahí. Con acceso estándar: PINTEREST_SANDBOX=false.
const SANDBOX = (process.env.PINTEREST_SANDBOX ?? "true") === "true";
const API = SANDBOX
  ? "https://api-sandbox.pinterest.com/v5"
  : "https://api.pinterest.com/v5";
const abrir = (url) => {
  if (process.platform === "win32")
    spawn("rundll32", ["url.dll,FileProtocolHandler", url], {
      detached: true,
      stdio: "ignore",
    });
  else
    spawn(process.platform === "darwin" ? "open" : "xdg-open", [url], {
      detached: true,
      stdio: "ignore",
    });
};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- App ID y secreto ----------
let id = process.env.PINTEREST_APP_ID;
let secret = process.env.PINTEREST_APP_SECRET;
if (!process.stdin.isTTY) {
  // Entrada redirigida (pruebas): primera línea el ID, segunda el secreto.
  const lineas = (
    await new Promise((r) => {
      let d = "";
      process.stdin.on("data", (c) => (d += c));
      process.stdin.on("end", () => r(d));
    })
  )
    .split(NL)
    .map((l) => l.replace(String.fromCharCode(13), ""));
  id ||= lineas[0];
  secret ||= lineas[1];
} else {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  if (!id) id = await rl.question("Pegá el App ID de Pinterest y Enter: ");
  rl.close();
  if (!secret)
    secret = await sinEco("Pegá el App secret key (no se va a ver) y Enter: ");
}
id = (id ?? "").trim();
// Al pegar, algunas terminales agregan marcas invisibles (ESC[200~ … ESC[201~): el secreto solo tiene caracteres visibles.
secret = [...(secret ?? "")]
  .filter((c) => c.charCodeAt(0) > 32 && c.charCodeAt(0) < 127)
  .join("")
  .replace("[200~", "")
  .replace("[201~", "");
if (!id || !secret) throw new Error("Faltan el App ID o el secreto.");

/** Lee del teclado sin eco: el secreto no aparece en pantalla ni en una grabación. */
function sinEco(pregunta) {
  process.stdout.write(pregunta);
  return new Promise((resolve) => {
    let txt = "";
    process.stdin.setRawMode(true);
    process.stdin.resume();
    const alTipear = (buf) => {
      for (const ch of buf.toString("utf8")) {
        if (ch === "\u0003") process.exit(1); // Ctrl+C
        if (ch === "\r" || ch === "\n") {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.off("data", alTipear);
          process.stdout.write(NL);
          return resolve(txt);
        }
        if (ch === "\u0008" || ch === "\u007f") txt = txt.slice(0, -1);
        else txt += ch;
      }
    };
    process.stdin.on("data", alTipear);
  });
}

// ---------- Páginas locales (solo en esta compu, puerto 8085) ----------
const ESTILO =
  "body{font:18px/1.5 system-ui,sans-serif;margin:0;background:#FFF7F2;color:#1D1B1A}main{max-width:1100px;margin:0 auto;padding:40px}" +
  "h1{font-size:40px;margin:0 0 4px}.k{color:#FF4A1C;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:15px}" +
  ".b{display:inline-block;background:#E60023;color:#fff;border-radius:999px;padding:16px 32px;font-weight:700;text-decoration:none;font-size:20px}" +
  ".g{display:grid;grid-template-columns:1fr 340px;gap:40px;align-items:start}pre{background:#1D1B1A;color:#FFF7F2;padding:20px;border-radius:12px;white-space:pre-wrap;font-size:15px;min-height:300px}" +
  "img{width:340px;border-radius:16px;box-shadow:0 8px 30px #0003}";
const pagina = (cuerpo) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Che, hagamos · Pinterest publisher</title><style>${ESTILO}</style><main>${cuerpo}</main></html>`;
const INICIO = (url) =>
  pagina(
    `<p class="k">Che, hagamos · chehagamos.com</p><h1>Pinterest publisher</h1>` +
      `<p>Our own tool publishes Pins about places, lists and guides of Buenos Aires to <b>our own business account</b>, each linking to the matching page on chehagamos.com.</p>` +
      `<p>Step 1: connect our Pinterest account (OAuth 2.0). Scopes: <code>${SCOPES}</code></p>` +
      `<p><a class="b" href="${url}">Connect Pinterest</a></p>`,
  );
const PROGRESO = pagina(
  `<p class="k">Che, hagamos · Pinterest publisher</p><h1>Connected. Publishing a Pin…</h1>` +
    `<div class="g"><pre id="log">Waiting…</pre><div id="pin"></div></div>` +
    `<script>async function t(){const r=await fetch('/estado');const e=await r.json();document.getElementById('log').textContent=e.lineas.join('\\n');` +
    `if(e.imagen&&!document.querySelector('#pin img'))document.getElementById('pin').innerHTML='<img src="/pin.jpg" alt="Pin">';` +
    `if(e.fin)document.querySelector('h1').textContent=e.ok?'Done: Pin published with the Pinterest API':'Error';else setTimeout(t,700)}t()</script>`,
);

const estado = { lineas: [], imagen: null, fin: false, ok: false };
const paso = (txt) => {
  estado.lineas.push(txt);
  console.log(txt);
};

try {
  await principal();
} catch (e) {
  const msg = `✖ ${e?.message ?? e}`;
  paso(msg);
  estado.fin = true;
  if (process.env.PIN_DEMO_LOG)
    writeFileSync(process.env.PIN_DEMO_LOG, `${msg}${NL}${e?.stack ?? ""}`);
  process.exitCode = 1;
  if (DEMO) await espera(8000);
}
process.exit();

async function principal() {
  const state = randomBytes(16).toString("hex");
  const u = new URL("https://www.pinterest.com/oauth/");
  u.search = new URLSearchParams({
    client_id: id,
    redirect_uri: redirect,
    response_type: "code",
    scope: SCOPES,
    state,
  }).toString();

  let alRecibir;
  const codigo = new Promise(
    (resolve, reject) => (alRecibir = { resolve, reject }),
  );
  const server = createServer((req, res) => {
    const url = new URL(req.url, redirect);
    if (url.pathname === "/inicio") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(INICIO(u.toString()));
    }
    if (url.pathname === "/estado") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(
        JSON.stringify({
          lineas: estado.lineas,
          imagen: Boolean(estado.imagen),
          fin: estado.fin,
          ok: estado.ok,
        }),
      );
    }
    if (url.pathname === "/pin.jpg" && estado.imagen) {
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      return res.end(estado.imagen);
    }
    const q = url.searchParams;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      DEMO
        ? PROGRESO
        : '<p style="font:20px system-ui;margin:40px">Listo. Ya podés cerrar esta pestaña y volver a la terminal.</p>',
    );
    if (q.get("state") && q.get("state") !== state)
      alRecibir.reject(
        new Error(
          "La respuesta no corresponde a este pedido (state distinto).",
        ),
      );
    else if (q.get("code")) alRecibir.resolve(q.get("code"));
    else if (q.get("error"))
      alRecibir.reject(new Error(`Pinterest respondió: ${q.get("error")}`));
  });
  await new Promise((r) => server.listen(PORT, "127.0.0.1", r));

  if (DEMO) {
    console.log(
      `${NL}Se abre el navegador: tocá "Connect Pinterest" y después "Dar acceso".`,
    );
    abrir(`${redirect}inicio`);
    // Grabación del video: avisa recién ahora (el secreto ya se cargó y el navegador está al frente).
    if (process.env.PIN_DEMO_SENAL) {
      await espera(3000);
      writeFileSync(process.env.PIN_DEMO_SENAL, "ok");
    }
  } else {
    console.log(
      `${NL}Se abre Pinterest en el navegador. Entrá con la cuenta de empresa de Che, hagamos y tocá "Dar acceso".`,
    );
    console.log(`(Si no se abre, copiá este link en el navegador: ${u})${NL}`);
    abrir(u.toString());
  }

  const code = await codigo;
  paso(
    "✅ OAuth: authorization code received from Pinterest (redirect to http://localhost:8085/)",
  );
  const res = await fetch(`${API}/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirect,
      continuous_refresh: "true",
    }),
  });
  const data = await res.json();
  if (!data.refresh_token)
    throw new Error(
      `Pinterest no devolvió el permiso: ${data.message ?? res.status}`,
    );
  paso(
    "✅ POST /v5/oauth/token → access token received (kept only in our secret store, never shown)",
  );

  if (DEMO) {
    await demo(data.access_token);
    estado.ok = true;
    estado.fin = true;
    await espera(15000); // que la página llegue a mostrar el final
  }
  server.close();

  try {
    execFileSync(process.platform === "win32" ? "clip" : "pbcopy", {
      input: data.refresh_token,
    });
    console.log(
      `${NL}✅ Listo. El PINTEREST_REFRESH_TOKEN quedó COPIADO en el portapapeles (no se muestra por seguridad).`,
    );
    console.log(
      "   GitHub → Settings → Secrets and variables → Actions → PINTEREST_REFRESH_TOKEN → Update:",
    );
    console.log(`   pegá (Ctrl+V) y guardá.${NL}`);
  } catch {
    console.log(
      `${NL}No pude copiarlo al portapapeles. Cargá esto como PINTEREST_REFRESH_TOKEN en GitHub (no lo compartas):${NL}${NL}${data.refresh_token}${NL}`,
    );
  }
}

/** Acción en vivo para el video: el robot arma el próximo pin, lo publica en su tablero y lo vuelve a leer de la API. */
async function demo(token) {
  const env = { ...process.env, PINTEREST_SANDBOX: SANDBOX ? "true" : "false" };
  const P = await import("./pinterest.mjs");
  const api = async (path) =>
    (
      await fetch(`${P.pinBase(env)}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json();
  const yo = await api("/user_account");
  paso(`✅ GET /v5/user_account → connected as @${yo.username ?? "?"}`);
  paso(
    "… Building the next Pin: real photo or guide card, keyword title, description and link to our page",
  );
  const { pines } = await P.proximos(1);
  if (!pines.length) throw new Error("No Pin to publish.");
  const p = pines[0];
  estado.imagen = p.jpg;
  paso(`   Title: ${p.title}`);
  paso(`   Board: ${P.datosTablero(p).name}`);
  paso(`   Link:  ${p.link}`);
  paso(
    "… POST /v5/pins (the board is created first with POST /v5/boards if missing)",
  );
  const r = await P.publicarPin(p, p.jpg, token, env);
  paso(`✅ Pin created · id ${r.id}`);
  const leido = await api(`/pins/${r.id}`);
  paso(`✅ GET /v5/pins/${r.id} → "${leido.title}"`);
  if (SANDBOX)
    paso(
      "   (Trial access: Pinterest keeps this Pin in its sandbox until Standard access.)",
    );
  paso("");
  paso(
    "Our tool only publishes to our own account, a few Pins per day. No data from other users is collected.",
  );
}
