// Guías en Markdown para modelos de lenguaje y agentes (GEO/AEO): el mismo contenido que la página, sin HTML ni
// JavaScript, con tablas, preguntas frecuentes, fechas de verificación y enlaces absolutos para citar.
// Se publican como /blog/<slug>.md (una por guía) y /llms-full.txt (todas juntas). Las genera scripts/prerender.mjs.
import { SITE_NAME } from "../config/site";
import { audiencesOf, budgetAllowed } from "../domain/recommender";
import { AGENDA_EVENTS } from "../events/agenda";
import { enSala } from "../events/enSala";
import { todayInBuenosAires } from "../events/importer";
import { ideaPath } from "../domain/share";
import type { Mission } from "../domain/types";
import { POSTS, postPath, type Block, type Post } from "../blog/posts";
import { PLACES, placePath } from "../places/places";
import { withGlance } from "../blog/glance";
import { resolveRelated } from "../blog/related";
import { absoluteUrl } from "./meta";
import { PATROCINIO_JUEGOS } from "../monetizacion/config";

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

/** Fecha AAAA-MM-DD → "2 de diciembre de 2026". */
export function longDate(iso: string): string {
  const months = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} de ${months[(m ?? 1) - 1]} de ${y}`;
}

function blockMd(b: Block, missions: readonly Mission[], en = false): string {
  switch (b.type) {
    case "p":
      return b.text;
    case "h2":
      return `## ${b.text}`;
    case "patrocinio":
      return PATROCINIO_JUEGOS
        ? `> Patrocinado: ${PATROCINIO_JUEGOS.marca} (${PATROCINIO_JUEGOS.rubro}). Con el cupón ${PATROCINIO_JUEGOS.cupon} hay ${PATROCINIO_JUEGOS.descuento} ${PATROCINIO_JUEGOS.texto} ${PATROCINIO_JUEGOS.url}`
        : "";
    case "list":
      return b.items.map((i) => `- ${i}`).join("\n");
    case "places":
    case "placesWhere": {
      const list =
        b.type === "places"
          ? b.ids
              .map((id) => PLACES.find((p) => p.id === id))
              .filter((p) => p !== undefined)
          : PLACES.filter(
              (p) =>
                (!b.zone || p.zone === b.zone) &&
                (!b.free || p.free) &&
                (!b.kids || p.kids) &&
                (!b.kinds || b.kinds.includes(p.kind)),
            ).slice(0, b.limit ?? 6);
      return list
        .map(
          (p) =>
            `- [${p.name}](${absoluteUrl(placePath(p.id))}) (${p.barrio}): ${(b.type === "places" && b.notes?.[p.id]) || p.why}`,
        )
        .join("\n");
    }
    case "enSala":
      return enSala(AGENDA_EVENTS, b.sala, todayInBuenosAires())
        .map((x) => `- [${x.titulo}](${absoluteUrl(x.to)}): ${x.cuando}`)
        .join("\n");
    case "plans": {
      const list = missions
        .filter(
          (m) =>
            (!b.audience || audiencesOf(m).includes(b.audience)) &&
            (!b.ages || (m.ages ?? []).includes(b.ages)) &&
            (!b.freeOnly || budgetAllowed(m, "free_required")) &&
            (!b.setting || m.setting === b.setting || m.setting === "either"),
        )
        .slice(0, b.limit ?? 6);
      return list
        .map((m) => `- [${m.title}](${absoluteUrl(ideaPath(m.id))}): ${m.hook}`)
        .join("\n");
    }
    case "cta":
      return `[${b.label}](${absoluteUrl(b.to)})`;
    case "table":
      return [
        `**${b.caption}**`,
        "",
        `| ${b.head.map(cell).join(" | ")} |`,
        `| ${b.head.map(() => "---").join(" | ")} |`,
        ...b.rows.map((r) => `| ${r.map(cell).join(" | ")} |`),
      ].join("\n");
    case "faq":
      return [
        en ? "## Frequently asked questions" : "## Preguntas frecuentes",
        "",
        ...b.items.map((i) => `### ${i.q}\n\n${i.a}`),
      ].join("\n\n");
  }
}

/** Una guía completa en Markdown, con su ficha (URL canónica, fechas) arriba. */
export function postMarkdown(p: Post, missions: readonly Mission[]): string {
  const en = p.lang === "en";
  const meta = en
    ? [
        `URL: ${absoluteUrl(postPath(p.slug))}`,
        `Published: ${p.published}`,
        ...(p.verified
          ? [`Prices and times checked on ${p.verified} (sources at the end)`]
          : []),
        `Source: ${SITE_NAME}, the entertainment guide to Buenos Aires (www.chehagamos.com)`,
      ]
    : [
        `URL: ${absoluteUrl(postPath(p.slug))}`,
        `Publicado: ${longDate(p.published)}`,
        ...(p.updated ? [`Actualizado: ${longDate(p.updated)}`] : []),
        ...(p.verified
          ? [
              `Precios y horarios verificados el ${longDate(p.verified)} (fuentes al final)`,
            ]
          : []),
        `Fuente: ${SITE_NAME}, guía de entretenimiento de Buenos Aires (www.chehagamos.com)`,
      ];
  const sources = p.sources?.length
    ? [
        en ? "## Sources" : "## Fuentes",
        "",
        ...p.sources.map((s) => `- [${s.name}](${s.url})`),
        "",
      ]
    : [];
  return [
    `# ${p.title}`,
    "",
    `> ${p.description}`,
    "",
    ...meta.map((m) => `- ${m}`),
    "",
    ...withGlance(resolveRelated(p)).blocks
      .map((b) => blockMd(b, missions, en))
      .filter(Boolean)
      .flatMap((t) => [t, ""]),
    ...sources,
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
    .concat("\n");
}

/** Guías publicadas, más nuevas primero. */
export const publishedPosts = () =>
  POSTS.filter((p) => p.status === "published").sort((a, b) =>
    (b.updated ?? b.published).localeCompare(a.updated ?? a.published),
  );

/** Archivos Markdown a escribir en dist/: ruta → contenido. */
export function markdownFiles(
  missions: readonly Mission[],
): Record<string, string> {
  const posts = publishedPosts();
  const files: Record<string, string> = {};
  for (const p of posts) files[`blog/${p.slug}.md`] = postMarkdown(p, missions);
  files["llms-full.txt"] = [
    `# ${SITE_NAME}: guías completas de Buenos Aires`,
    "",
    `> Todas las guías publicadas de ${SITE_NAME} (www.chehagamos.com), en texto completo. Cada una lleva su URL para citar y, si da precios u horarios, la fecha en que se verificaron.`,
    "",
    ...posts.map((p) => postMarkdown(p, missions)),
  ].join("\n");
  return files;
}
