// Conexión inicial con Pinterest (una sola vez). La corre el DUEÑO en su compu: pide el App ID y el secreto de la App
// de developers.pinterest.com, abre el permiso en el navegador, recibe la respuesta sola y deja el
// PINTEREST_REFRESH_TOKEN copiado en el portapapeles, sin mostrarlo en pantalla.
// En la App, "Redirect URIs" tiene que tener EXACTAMENTE: http://localhost:8085/
// Uso: node scripts/social/pinterest-auth.mjs            → conexión (refresh token al portapapeles)
//      node scripts/social/pinterest-auth.mjs --demo     → lo mismo y, al toque, publica un pin de verdad con el robot
//                                                          y lo muestra: es el video que pide Pinterest para el
//                                                          acceso estándar (flujo de permiso + acción en vivo).
// El secreto se escribe oculto (no aparece en pantalla ni en una grabación).
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";

const SCOPES =
  "boards:read,boards:write,pins:read,pins:write,user_accounts:read";
const PORT = 8085;
const NL = String.fromCharCode(10);
const redirect = `http://localhost:${PORT}/`;
const DEMO = process.argv.includes("--demo");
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
  // El secreto se lee del teclado sin eco: no aparece en pantalla ni en una grabación.
  if (!secret)
    secret = await sinEco("Pegá el App secret key (no se va a ver) y Enter: ");
}
id = (id ?? "").trim();
secret = (secret ?? "").trim();
if (!id || !secret) throw new Error("Faltan el App ID o el secreto.");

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

const state = randomBytes(16).toString("hex");
const u = new URL("https://www.pinterest.com/oauth/");
u.search = new URLSearchParams({
  client_id: id,
  redirect_uri: redirect,
  response_type: "code",
  scope: SCOPES,
  state,
}).toString();

const server = createServer();
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
console.log(
  `${NL}Se abre Pinterest en el navegador. Entrá con la cuenta de empresa de Che, hagamos y tocá "Dar acceso".`,
);
console.log(`(Si no se abre, copiá este link en el navegador: ${u})${NL}`);
abrir(u.toString());

const code = await new Promise((resolve, reject) => {
  server.on("request", (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      '<p style="font:20px system-ui;margin:40px">Listo. Ya podés cerrar esta pestaña y volver a la terminal.</p>',
    );
    if (q.get("state") && q.get("state") !== state)
      reject(
        new Error(
          "La respuesta no corresponde a este pedido (state distinto).",
        ),
      );
    else if (q.get("code")) resolve(q.get("code"));
    else if (q.get("error"))
      reject(new Error(`Pinterest respondió: ${q.get("error")}`));
  });
});
server.close();

const res = await fetch("https://api.pinterest.com/v5/oauth/token", {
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
console.log("✅ Permiso recibido.");

if (DEMO) await demo(data.access_token);

try {
  execFileSync(process.platform === "win32" ? "clip" : "pbcopy", {
    input: data.refresh_token,
  });
  console.log(
    `${NL}✅ Listo. El PINTEREST_REFRESH_TOKEN quedó COPIADO en el portapapeles (no se muestra por seguridad).`,
  );
  console.log(
    "   GitHub → Settings → Secrets and variables → Actions → New repository secret:",
  );
  console.log(
    `   Name: PINTEREST_REFRESH_TOKEN   ·   Secret: pegá (Ctrl+V)   ·   Add secret${NL}`,
  );
} catch {
  console.log(
    `${NL}No pude copiarlo al portapapeles. Cargá esto como PINTEREST_REFRESH_TOKEN en GitHub (no lo compartas):${NL}${NL}${data.refresh_token}${NL}`,
  );
}

/** Acción en vivo para el video: el robot arma el próximo pin, lo publica en su tablero y lo vuelve a leer de la API. */
async function demo(token) {
  const env = {
    ...process.env,
    PINTEREST_SANDBOX: process.env.PINTEREST_SANDBOX ?? "true",
  };
  const P = await import("./pinterest.mjs");
  const api = async (path) =>
    (
      await fetch(`${P.pinBase(env)}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json();
  const yo = await api("/user_account");
  console.log(
    `${NL}▶ Conectado como @${yo.username ?? "?"} (${P.pinBase(env)})`,
  );
  console.log(
    "▶ El robot de Che, hagamos arma el próximo pin (foto real o placa de guía, título, descripción y link)…",
  );
  const { pines } = await P.proximos(1);
  if (!pines.length) return console.log("No hay pin para mostrar.");
  const p = pines[0];
  console.log(
    `  Título:  ${p.title}${NL}  Link:    ${p.link}${NL}  Tablero: ${P.datosTablero(p).name}`,
  );
  console.log("▶ Publicando con la API de Pinterest (POST /v5/pins)…");
  const r = await P.publicarPin(p, p.jpg, token, env);
  const leido = await api(`/pins/${r.id}`);
  console.log(
    `✅ Pin creado: id ${r.id}${NL}  Pinterest lo devuelve con el título "${leido.title}" y el link ${leido.link}${NL}  ${r.url}`,
  );
  // Con acceso de prueba el pin vive en el entorno de prueba de Pinterest: no se abre en pinterest.com.
  if (env.PINTEREST_SANDBOX !== "true") abrir(r.url);
  else
    console.log(
      "  (Acceso de prueba: el pin queda en el entorno de prueba de Pinterest; la API lo confirma arriba.)",
    );
}
