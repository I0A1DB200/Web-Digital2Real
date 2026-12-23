import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const origin = "https://d2rautomation.com";
const operator = "Alejandro Sánchez Sampedro";
const email = "hello@d2rautomation.com";
const fixture = Object.freeze({ tax: "SOLO-QA-SIN-VALIDEZ", address: "Dirección ficticia de QA, no publicar" });
const locales = {
  es: { notice: "Aviso legal", privacy: "Privacidad", language: "English", home: "Volver a Digital2Real",
    holder: "Titular", email: "Correo de contacto",
    paths: { notice: "aviso-legal", privacy: "privacidad" },
    test: "Versión de prueba. Los datos identificativos de muestra no son válidos." },
  en: { notice: "Legal notice", privacy: "Privacy", language: "Español", home: "Back to Digital2Real",
    holder: "Site operator", email: "Contact email",
    paths: { notice: "en/legal-notice", privacy: "en/privacy" },
    test: "Test version. The sample identification details are not valid." }
};
const esc = value => String(value).replace(/[&<>"']/gu, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const p = value => "<p>" + esc(value) + "</p>";
const a = (label, href) => '<a href="' + esc(href) + '">' + esc(label) + "</a>";
const section = (title, body) => "<section><h2>" + esc(title) + "</h2>" + body + "</section>";
const contact = a(email, "mailto:" + email);

export function corporateLegalIdentity({ production = false, environment = {} } = {}) {
  if (!production) return fixture;
  if (environment.D2R_LEGAL_EDITION === "editorial") {
    if (environment.D2R_LEGAL_TAX_ID || environment.D2R_LEGAL_POSTAL_ADDRESS) {
      throw new Error("Editorial release must not receive the commercial identification secrets.");
    }
    return null;
  }
  const tax = environment.D2R_LEGAL_TAX_ID;
  const address = environment.D2R_LEGAL_POSTAL_ADDRESS;
  if (typeof tax !== "string" || !/^(?:[0-9]{8}|[KLMXYZ][0-9]{7})[A-Z]$/u.test(tax)
      || typeof address !== "string" || !/^[^\s\p{C}][^\p{C}]{9,239}$/u.test(address)
      || address.trim() !== address || !/[\p{L}]/u.test(address)
      || /(?:España|Spain)\.?$/iu.test(address)
      || /placeholder|fictici|synthetic|example|sample|test only|solo qa|pendiente|por definir/iu.test(address)) {
    throw new Error("Corporate release stopped: approved legal identification fields are missing or invalid.");
  }
  return { tax, address };
}

const fact = (label, value) => "<p><strong>" + esc(label + ":") + "</strong> " + value + ".</p>";

function details(locale) {
  const ui = locales[locale];
  return fact(ui.holder, esc(operator)) + fact(ui.email, contact);
}

function notice(locale, identity) {
  const es = locale === "es";
  return p(es ? "Digital2Real es un sitio de divulgación y aprendizaje de automatización industrial." :
      "Digital2Real is an educational website about industrial automation.") +
    fact(es ? "Titular" : "Site operator", esc(operator)) +
    (identity ? fact(es ? "NIF" : "Spanish tax ID (NIF)", esc(identity.tax)) +
      fact(es ? "Domicilio" : "Address", esc(identity.address + (es ? ", España" : ", Spain"))) : "") +
    fact(es ? "Contacto" : "Contact", contact) +
    p(es ? "Los simuladores y su documentación tienen fines didácticos y no sustituyen la validación de una instalación real." :
      "The simulators and documentation are educational and do not replace validation of a real installation.");
}

function privacy(locale, prefix, environmentProgress, identity) {
  const es = locale === "es";
  const ui = locales[locale];
  const github = a("GitHub Pages", "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement");
  const namecheap = a("Namecheap Private Email", "https://www.namecheap.com/legal/general/privacy-policy/");
  const namecheapHosting = a(es ? "documenta" : "states", "https://www.namecheap.com/support/knowledgebase/article.aspx/136/22/where-are-your-datacenters-located-how-can-i-request-to-change-the-datacenter/");
  const namecheapDpa = a(es ? "acuerdo de tratamiento" : "data processing addendum", "https://www.namecheap.com/legal/universal/data-processing-addendum/");
  const githubTransfers = a(es ? "documenta" : "documents", "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement#international-data-transfers");
  const aepd = a(es ? "Agencia Española de Protección de Datos" : "Spanish Data Protection Agency", "https://www.aepd.es/");
  return section(es ? "Responsable del tratamiento" : "Data controller", details(locale) +
    (identity ? "<p>" + esc(es ? "El domicilio del titular figura en el " : "The operator’s postal address is listed in the ") +
      a(ui.notice, prefix + ui.paths.notice + "/") + ".</p>" : "")) +
    section(es ? "Datos y finalidades" : "Data and purposes", p(es
      ? "Si nos escribes, tratamos tu dirección de correo, lo que incluyas en el mensaje y los datos técnicos necesarios para responder. Usamos estos datos para gestionar la consulta, sobre la base de nuestro interés legítimo en responder y mantener el canal de contacto."
      : "If you email us, we process your email address, what you include in the message and the technical information needed to reply. We use this information to manage your inquiry, based on our legitimate interest in responding and maintaining the contact channel.") +
    p(es ? "El sitio no incorpora cuentas, formularios, pagos, publicidad ni analítica propia en esta versión. GitHub Pages aloja el sitio y registra la dirección IP de los visitantes por seguridad." :
      "This version of the site has no accounts, forms, payments, advertising or first-party analytics. GitHub Pages hosts the site and logs visitors’ IP addresses for security.")) +
    section(es ? "Conservación" : "Retention", p(es
      ? "Conservamos la correspondencia hasta un mes después de resolver la consulta. Después la eliminamos, salvo que debamos conservarla por una obligación legal o para gestionar una reclamación. Los registros de seguridad del alojamiento se rigen por la política del proveedor."
      : "We keep correspondence for one month after resolving the inquiry. We then delete it unless it must be retained for a legal obligation or to handle a claim. Hosting security logs are governed by the hosting provider’s policy.")) +
    section(es ? "Proveedores y transferencias" : "Service providers and transfers", "<p>" +
      (es ? "El sitio se aloja en " + github + ". El correo lo presta " + namecheap +
        ", que " + namecheapHosting + " que sus servidores de correo están en Estados Unidos. El " + namecheapDpa +
        " publicado por Namecheap contempla cláusulas contractuales tipo para los servicios a los que se aplica. GitHub " +
        githubTransfers + " tratamientos en Estados Unidos y otros países, y describe el uso de cláusulas contractuales tipo y su certificación bajo el Marco de Privacidad de Datos UE-EE. UU. para los tratamientos cubiertos. Puedes consultar las políticas enlazadas o escribirnos para pedir información sobre las garantías aplicables a tu consulta."
      : "This site is hosted by " + github + ". Email is provided by " + namecheap +
        ", which " + namecheapHosting + " that its email servers are in the United States. Namecheap’s published " +
        namecheapDpa + " provides standard contractual clauses for the services it covers. GitHub " +
        githubTransfers + " processing in the United States and other countries, and describes its use of standard contractual clauses and its certification under the EU–U.S. Data Privacy Framework for covered processing. You can consult the linked policies or email us for information about the safeguards that apply to your inquiry.") + "</p>") +
    section(es ? "Almacenamiento del navegador" : "Browser storage", p(es
      ? "El sitio guarda en el navegador el idioma que eliges, para recordarlo al volver y compartirlo con los dos simuladores. Se guarda como dato local del sitio, no en una cookie, y no se envía al servidor. Puedes borrarlo desde la configuración de datos del sitio de tu navegador."
      : "The site stores the language you choose in your browser, to remember it on return and share it with both simulators. It is stored as local site data, not a cookie, and is not sent to the server. You can delete it in your browser’s site data settings.") + (environmentProgress ? p(es
        ? "Si usas los entornos del Experience Lab, el navegador también guarda las secciones de teoría que has completado y qué prácticas has completado o dominado. Se guarda solo en ese navegador para que puedas retomar el progreso, no se envía al servidor ni se sincroniza entre dispositivos. Puedes borrarlo desde la configuración de datos del sitio de tu navegador."
        : "If you use the Experience Lab environments, your browser also stores which theory sections and practices you have completed and which practices you have mastered. This stays in that browser so you can pick up where you left off. It is not sent to a server or synced across devices. You can delete it in your browser’s site data settings.") : "")) +
    section(es ? "Tus derechos" : "Your rights", "<p>" + esc(es
      ? "Puedes solicitar acceso, rectificación, supresión, limitación, oposición o portabilidad cuando proceda escribiendo a "
      : "You can request access, rectification, erasure, restriction, objection or portability where applicable by writing to ") + contact + ".</p>" +
      "<p>" + esc(es ? "También puedes presentar una reclamación ante la " : "You can also lodge a complaint with the ") + aepd + ".</p>");
}

export function corporateLegalPages({ production = false, environment = {}, environmentProgress = false } = {}) {
  const identity = corporateLegalIdentity({ production, environment });
  return Object.fromEntries(["es", "en"].flatMap(locale => ["notice", "privacy"].map(type => {
    const ui = locales[locale];
    const other = locale === "es" ? "en" : "es";
    const route = ui.paths[type];
    const alt = locales[other].paths[type];
    const prefix = locale === "es" ? "../" : "../../";
    const sibling = type === "notice" ? "privacy" : "notice";
    const body = type === "notice" ? notice(locale, identity) : privacy(locale, prefix, environmentProgress, identity);
    const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${!production ? '<meta name="robots" content="noindex,nofollow">' :
    type === "notice" ? '<meta name="robots" content="noindex">' : ""}
  <title>${esc(ui[type])} | Digital2Real</title>
  <link rel="canonical" href="${origin}/${route}/">
  <link rel="alternate" hreflang="${other}" href="${origin}/${alt}/">
  <link rel="icon" href="${prefix}assets/brand/favicon.ico">
  <link rel="stylesheet" href="${prefix}styles/corporate-legal.css">
</head>
<body>
  <header><nav aria-label="${locale === "es" ? "Navegación" : "Navigation"}">
    <a href="${prefix}">${esc(ui.home)}</a>
    <a lang="${other}" hreflang="${other}" href="${prefix}${alt}/">${esc(ui.language)}</a>
  </nav></header>
  <main>
    <h1>${esc(ui[type])}</h1>
    ${production ? "" : '<p class="qa-notice">' + esc(ui.test) + "</p>"}
    ${body}
  </main>
  <footer><nav aria-label="${locale === "es" ? "Información legal" : "Legal information"}">
    <a href="${prefix}${ui.paths[sibling]}/">${esc(ui[sibling])}</a>
    ${contact}
  </nav></footer>
</body>
</html>
`;
    return [route + "/index.html", html];
  })));
}

export async function writeCorporateLegalPages(target, pages) {
  for (const [file, html] of Object.entries(pages)) {
    const destination = path.join(target, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, html);
  }
  const index = path.join(target, "index.html");
  const html = await readFile(index, "utf8");
  if (!html.includes("</head>")) throw new Error("Corporate entry point has no metadata boundary.");
  await writeFile(index, html.replace("</head>", '  <meta name="d2r-public-legal" content="enabled">\n</head>'));
}
