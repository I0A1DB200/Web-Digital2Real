import assert from "node:assert/strict";
import test from "node:test";
import { corporateLegalIdentity, corporateLegalPages } from "../corporate-legal-pages.mjs";

const mock = {
  // Format-shaped but deliberately invalid DNI checksum; this tests escaping, not identity verification.
  D2R_LEGAL_TAX_ID: "00000000A",
  D2R_LEGAL_POSTAL_ADDRESS: "Texto QA & <script>no ejecutar</script>"
};

test("check and PR builds ignore environment data and use a visible noindex fixture", () => {
  const pages = corporateLegalPages({ environment: mock });
  assert.deepEqual(Object.keys(pages), [
    "aviso-legal/index.html", "privacidad/index.html", "en/legal-notice/index.html", "en/privacy/index.html"
  ]);
  assert.match(pages["aviso-legal/index.html"], /SOLO-QA-SIN-VALIDEZ/u);
  for (const html of Object.values(pages)) {
    assert.match(html, /noindex,nofollow/u);
    assert.match(html, /qa-notice/u);
    assert.doesNotMatch(html, /00000000A|no ejecutar/u);
  }
});

test("production requires both approved fields; errors never include supplied values", () => {
  for (const environment of [{}, { D2R_LEGAL_POSTAL_ADDRESS: mock.D2R_LEGAL_POSTAL_ADDRESS },
    { ...mock, D2R_LEGAL_TAX_ID: "SOLO-QA-SIN-VALIDEZ" },
    { ...mock, D2R_LEGAL_POSTAL_ADDRESS: "Dirección ficticia de QA, no publicar" }]) {
    assert.throws(() => corporateLegalIdentity({ production: true, environment }),
      { message: "Corporate release stopped: approved legal identification fields are missing or invalid." });
  }
});

test("production legal pages escape injected fields and do not duplicate them in privacy", () => {
  const pages = corporateLegalPages({ production: true, environment: mock });
  const spanish = pages["aviso-legal/index.html"];
  assert.match(spanish, /&amp; &lt;script&gt;no ejecutar&lt;\/script&gt;/u);
  assert.match(spanish, /00000000A/u);
  assert.match(spanish, /España/u);
  assert.match(pages["en/legal-notice/index.html"], /Spanish tax ID \(NIF\)/u);
  assert.match(pages["en/legal-notice/index.html"], /Spain/u);
  assert.match(spanish, /Digital2Real es un sitio de divulgación y aprendizaje de automatización industrial/u);
  assert.match(pages["en/legal-notice/index.html"], /The simulators and documentation are educational and do not replace validation of a real installation/u);
  assert.doesNotMatch(spanish, /<script|qa-notice|nofollow/u);
  assert.doesNotMatch(pages["privacidad/index.html"], /00000000A|no ejecutar/u);
  assert.match(pages["privacidad/index.html"], /un mes después de resolver/u);
  assert.match(pages["en/privacy/index.html"], /one month after resolving/u);
});


test("privacy discloses local learner progress only when environments are available", () => {
  const current = corporateLegalPages();
  const release = corporateLegalPages({ environmentProgress: true });
  assert.doesNotMatch(current["privacidad/index.html"], /secciones de teoría/u);
  assert.doesNotMatch(current["en/privacy/index.html"], /theory sections/u);
  assert.match(release["privacidad/index.html"], /no se envía al servidor ni se sincroniza entre dispositivos/u);
  assert.match(release["en/privacy/index.html"], /It is not sent to a server or synced across devices/u);
  assert.equal(current["aviso-legal/index.html"], release["aviso-legal/index.html"]);
  assert.equal(current["en/legal-notice/index.html"], release["en/legal-notice/index.html"]);
});
