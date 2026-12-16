import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { formatRoute } from "../Frontend/navigation/labRoutes.js";
import publicProducts from "./corporate-seo-catalog.json" with { type: "json" };

const origin = "https://d2rautomation.com";
const environmentId = "ENV-003";
const editorialId = "EE-0030";
const localePages = {
  es: {
    path: "/es/diagnostico/opc-ua-scada-no-actualiza/",
    title: "OPC UA conectado, pero el SCADA no actualiza",
    description: "¿Se queda congelado un dato del PLC en el SCADA? Distingue lectura directa y suscripción OPC UA con un caso de diagnóstico industrial simulado.",
    navigation: "Navegación de la ficha",
    label: "Experience Lab · Redes industriales",
    intro: "En el SCADA, la conexión OPC UA aparece activa y una variable se queda congelada. El PLC sigue cambiando. Antes de reiniciar nada, averigua dónde se pierde la actualización.",
    question: "¿Qué mirarías primero?",
    steps: [
      ["Comprueba el dato en origen", "Compara en el simulador el valor del PLC con una lectura directa del mismo nodo OPC UA. Si la lectura tampoco sigue al PLC, revisa qué nodo estás leyendo y de dónde viene el dato."],
      ["Separa la lectura de la suscripción", "Una lectura directa puede devolver un dato nuevo aunque no lleguen notificaciones de cambio. Compara el valor, la calidad y, si está disponible, la marca de tiempo de origen."],
      ["Acota el tramo que falla", "Si el cliente OPC UA recibe cambios en su suscripción pero el SCADA no los muestra, revisa la asociación del tag y su actualización en pantalla. Si los cambios no llegan al cliente, sigue investigando la suscripción y el elemento monitorizado."]
    ],
    evidence: "Una conexión activa y un estado Good no prueban que el valor en pantalla sea reciente.",
    cta: "Probar el diagnóstico",
    caption: "Práctica simulada · ENV-003 / EE-0030",
    lab: "Volver al Experience Lab"
  },
  en: {
    path: "/en/diagnostics/opc-ua-scada-not-updating/",
    title: "OPC UA connected, but SCADA data is not updating",
    description: "Is a PLC value frozen on your SCADA display? Learn to distinguish a direct OPC UA read from a subscription in an industrial troubleshooting simulation.",
    navigation: "Case navigation",
    label: "Experience Lab · Industrial networks",
    intro: "The SCADA shows an active OPC UA connection, but one value is frozen while the PLC keeps changing. Before restarting anything, work out where the updates stop.",
    question: "What would you check first?",
    steps: [
      ["Check the value at the source", "In the simulator, compare the PLC value with a direct read of the same OPC UA node. If the read does not follow the PLC either, check which node you are reading and where its value comes from."],
      ["Separate reading from subscribing", "A direct read can return a fresh value even when change notifications never arrive. Compare the value, the quality status and, if available, the source timestamp."],
      ["Narrow down where updates stop", "If the OPC UA client receives subscription updates but the display does not change, check the SCADA tag binding and display refresh. If updates never reach the client, keep investigating the subscription and the monitored item."]
    ],
    evidence: "An active connection and a Good status do not prove that the displayed value is fresh.",
    cta: "Try the troubleshooting exercise",
    caption: "Simulated exercise · ENV-003 / EE-0030",
    lab: "Back to Experience Lab"
  }
};

const e = text => String(text).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);

export function corporateSeoPilotPages(catalog) {
  const environment = catalog?.environments?.find(env => env.id === environmentId);
  const exercise = catalog?.experiences?.find(exp => exp.editorialId === editorialId);
  if (catalog?.mode !== "publish" || environment?.lifecycle !== "published"
      || exercise?.access !== "free" || exercise?.class !== "practice"
      || !/^[\w-]+$/u.test(exercise.id ?? "")
      || !environment.hotspots?.some(h => h.experienceEditorialId === editorialId)) return [];

  const exerciseHref = "/" + formatRoute({ view: "experience-lab", environmentId, experienceId: exercise.id });
  return renderBilingualPages("opcua", localePages, exerciseHref);
}

function renderBilingualPages(id, localePages, destination) {
  return Object.entries(localePages).map(([lang, p]) => {
    const other = lang === "en" ? "es" : "en";
    const canonical = origin + p.path;
    const alternate = Object.entries(localePages).map(([code, page]) =>
      `  <link rel="alternate" hreflang="${code}" href="${origin + page.path}">`).join("\n");
    const steps = p.steps.map(([heading, text]) => `        <li><h3>${e(heading)}</h3><p>${e(text)}</p></li>`).join("\n");
    return { path: p.path.slice(1) + "index.html", canonical, id, lang, title: p.title, label: p.label, html: `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#050505">
  <title>${e(p.title)} | Digital2Real</title>
  <meta name="description" content="${e(p.description)}">
  <link rel="canonical" href="${canonical}">
${alternate}
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Digital2Real">
  <meta property="og:title" content="${e(p.title)}">
  <meta property="og:description" content="${e(p.description)}">
  <meta property="og:url" content="${canonical}">
  <link rel="icon" href="/assets/brand/favicon.ico?v=d2r-4">
  <link rel="stylesheet" href="/styles/brand.css">
  <link rel="stylesheet" href="/styles/seo-pilot.css">
</head>
<body>
  <header class="masthead">
    <nav class="wrap navigation" aria-label="${e(p.navigation)}">
      <a class="brand" href="/">
        <img src="/assets/brand/d2r-isotipo-approved-dark.png" alt="" width="34" height="34">
        <span>Digital2Real</span>
      </a>
      <a class="language" lang="${other}" hreflang="${other}" href="${localePages[other].path}">${other === "en" ? "English" : "Español"}</a>
    </nav>
  </header>
  <main class="wrap">
    <article>
      <header class="intro">
        <p class="eyebrow">${e(p.label)}</p>
        <h1>${e(p.title)}</h1>
        <p class="lead">${e(p.intro)}</p>
        <p class="practice"><a class="primary" href="${e(destination)}">${e(p.cta)}</a><span>${e(p.caption)}</span></p>
      </header>
      <section aria-labelledby="first-check">
        <h2 id="first-check">${e(p.question)}</h2>
        <ol class="checks">
${steps}
        </ol>
        <p class="evidence">${e(p.evidence)}</p>
      </section>
      <footer class="article-footer"><a href="/#experience-lab">${e(p.lab)}</a></footer>
    </article>
  </main>
</body>
</html>
` };
  });
}

// Use only the already filtered corporate catalog and simulator entry points selected by Pages.
export function corporateSeoProductPages(catalog, publicFiles) {
  if (catalog?.mode !== "publish") return [];
  const files = new Set(publicFiles);
  return publicProducts.flatMap(product => {
    const isSimulator = Boolean(product.entry);
    const env = isSimulator ? null : catalog.environments.find(item =>
      item.id === product.id && item.lifecycle === "published");
    if (isSimulator ? !files.has(product.entry) : !env) return [];
    const localePages = Object.fromEntries(["es", "en"].map(lang => {
      const es = lang === "es";
      const p = product[lang];
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(p.slug)) throw new Error("Invalid SEO product slug.");
      const section = isSimulator ? (es ? "simuladores" : "simulators") : (es ? "entornos" : "environments");
      return [lang, {
        ...p,
        path: `/${lang}/${section}/${p.slug}/`,
        title: p.title ?? env?.presentation?.title?.[lang],
        navigation: es ? "Navegación de la ficha" : "Page navigation",
        label: isSimulator ? (es ? "Simulador 3D" : "3D simulator") : (es ? "Entorno de práctica" : "Practice environment"),
        question: es ? "Qué vas a practicar" : "What you will practise",
        cta: isSimulator ? (es ? "Abrir el simulador" : "Open the simulator") : (es ? "Entrar al entorno" : "Explore the environment"),
        caption: isSimulator ? (es ? "Simulación didáctica" : "Educational simulation") : `Experience Lab · ${product.id}`,
        lab: es ? "Volver al Experience Lab" : "Back to Experience Lab"
      }];
    }));
    if (Object.values(localePages).some(page => !page.title)) throw new Error("Missing public product title.");
    return renderBilingualPages(product.id.toLowerCase(), localePages, isSimulator
      ? "/" + product.entry
      : "/" + formatRoute({ view: "experience-lab", environmentId: product.id }));
  });
}

export async function writeCorporateSeoPilot(target, pages) {
  for (const page of pages) {
    const file = path.join(target, page.path);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, page.html);
  }
}

// Start with the homepage and eligible public pilot pages; never list preview or hash routes.
export async function writeCorporateSeoDiscovery(target, pages) {
  const urls = [origin + "/", ...pages.map(page => page.canonical)];
  const entries = urls.map(url => `  <url><loc>${e(url)}</loc></url>`).join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
  await writeFile(path.join(target, "sitemap.xml"), sitemap);
  await writeFile(path.join(target, "robots.txt"), `User-agent: *\nDisallow:\nSitemap: ${origin}/sitemap.xml\n`);
}

// Eligible canonical paths for the related links rendered inside Notebook articles.
export function addCorporateNotebookReferences(home, pages) {
  if (!pages.length) return home;
  const marker = "</head>";
  if (home.split(marker).length !== 2) throw new Error("Expected a unique homepage head.");
  const byLanguage = { es: Object.create(null), en: Object.create(null) };
  for (const { id, lang, canonical } of pages) {
    const url = new URL(canonical);
    if (url.origin !== origin || !Object.hasOwn(byLanguage, lang) || !/^[a-z0-9-]+$/u.test(id)) {
      throw new Error("Unexpected Notebook reference destination.");
    }
    if (Object.hasOwn(byLanguage[lang], id)) throw new Error("Duplicate Notebook reference.");
    byLanguage[lang][id] = url.pathname;
  }
  const data = JSON.stringify(byLanguage).replaceAll("<", "\\u003c");
  return home.replace(marker, () => `  <script type="application/json" id="notebook-reference-data">${data}</script>
${marker}`);
}
