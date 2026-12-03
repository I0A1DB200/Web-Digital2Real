# Digital2Real · Corporate Production Launch V1

3 de diciembre de 2026. **ARCHITECTURE**: candidata de publicación estática gratuita, no lanzamiento comercial. Base limpia de `main` `c8f1120`. No DNS, permisos, correo, publicación ni merge aplicados.

## Preparación para producción

- **Ya preparado:** Workspace 3D M1 (PR #27), identidad con periódico (PR #28), favicon isotipo corregido (PR #29), Notebook/Experience Lab y selección ES/EN, contacto `hello@d2rautomation.com`. Los checks de #18 están integrados. La [demo Pages](https://i0a1db200.github.io/Web-Digital2Real/) respondió HTTP 200; su [catálogo](https://i0a1db200.github.io/Web-Digital2Real/generated/experience-engine/catalog.json) seguía en `preview`, 40 EE/4 ENV. No es el artefacto corporativo.
- **Pendientes fuera de esta rama:** #31 y #33 (este depende del primero) son candidatos de documentación y Blueprint, con aceptación técnica/editorial abierta en #30. #32 (teoría ENV-002) sigue en revisión. #20 es un prototipo backend fuera del alcance. No se incorpora ninguna de estas ramas ni se deduce aprobación de CI.
- **Corregido:** el workflow antes validaba el catálogo aislado `publish`, pero ensamblaba el sitio con `preview --release-site`. Ahora conserva preview para QA y ensambla `_site` únicamente con artefactos `publish`, Notebook y las superficies públicas del frontend. Solo un `workflow_dispatch` sobre `main` con `publish_corporate_site=true` permite subir y desplegar; un merge a main o el PR solo validan.
- **Frontera:** se excluyen prototipo SCADA/PLC, Academy inactivo, vídeos y módulos legacy no usados en las rutas activas, tests, fuentes de autoría y archivos ajenos a la distribución web. Se omiten las fichas y snapshots de casos de simulador sin EE elegible del módulo derivado, manteniendo su API. Se conservan ambos simuladores nominales, su software y documentación didáctica M1 ya publicada (incluidos originales necesarios para ZIP), además de identidad y favicon. No se modifican los contratos, renderizadores, lógica 3D, fuentes PLC, ni el autorado de ENV/EE.
- **Producción medida:** 2 prácticas gratuitas aprobadas: EXP-SENSOR-INTERMITTENT-002 y EXP-SENSOR-SIGNAL-001, 4 proyecciones JSON ES/EN, 0 ENV, 0 escenarios de diagnóstico y 40 PDF ENG-R02. **El visitante no puede iniciar esas dos EE a través de la UI**: la ruta existente requiere un ENV publicado con hotspot asociado, y el caso de simulador requiere un diagnóstico elegible. No se inventan rutas ni se promociona contenido. Experience Lab muestra la ausencia de ENV y ambos simuladores. Requiere aceptación editorial del alcance reducido antes de publicar; si las prácticas deben estar disponibles desde el día uno, aprobar y validar un ENV en otra entrega.
- **Privacidad:** los dos artefactos de práctica incluyen las reglas públicas que necesita su evaluador cliente; eso no es un sistema confidencial de evaluación. No se publica autorado privado, reglas de evaluación de pago, contraseñas ni backend. El repositorio es público: la selección Pages no borra archivos históricos, clones ni cachés. No añadir material confidencial a Git.
- **Metadatos y ES/EN:** traducción al castellano del About actual manteniendo su versión inglesa. URL canónica y Open Graph mínimo de origen, sin `<base>`, `CNAME` ni reescritura. La SPA usa hashes; assets relativos. La configuración de dominio y TLS vive en Settings > Pages, no en el HTML.
- **Legal:** no se publican borradores del [registro de privacidad](../../03-governance/D2R-PRODUCTION-PRIVACY.md) ni datos inventados. Revisar textos aplicables, titular y contacto, uso de almacenamiento local y relación de dependencias externas antes de publicar. Referencias [LSSI, art. 10](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758#a10) y [AEPD](https://www.aepd.es/guias/guia-cookies.pdf). GitHub Pages se usa solo para catálogo/editorial educativo estático y gratuito; no para e-commerce, contraseñas, pagos o SaaS comercial ([límites oficiales](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).

La preparación de Aviso legal y Privacidad, los límites del artefacto y la decisión de publicación se detallan en [LEGAL.md](LEGAL.md).

## Matriz Namecheap BasicDNS

Observación pública 2026-12-03 ~08:46 UTC, [Google DoH](https://dns.google/resolve?name=d2rautomation.com&type=MX) y [Cloudflare DoH](https://cloudflare-dns.com/dns-query). Zone/UI autenticada de Namecheap, propiedad del dominio en GitHub, fuente y protecciones de Pages, emisión del certificado y pruebas actuales de entrega: **NO VERIFICADO**. El propietario confirma que el buzón y el alias se configuraron y probaron previamente.

| Nombre/tipo | Observado públicamente | Activación propuesta (no ejecutada) |
|---|---|---|
| `@` NS | dns1.registrar-servers.com; dns2.registrar-servers.com | Conservar; no cambiar nameservers. |
| `@` A | Sin respuesta de tipo A | Añadir cuatro A: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. |
| `@` AAAA | Sin respuesta de tipo AAAA | Opcional, no necesario para el lanzamiento. Si se activa luego: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`. |
| `www` CNAME | parkingpage.namecheap.com; TTL observado ~1800 | Cambiar solo el destino a `I0A1DB200.github.io`, sin esquema ni ruta. GitHub gestiona el redirect www → apex una vez configurados ambos. |
| `@` CAA | Sin respuesta de tipo CAA | No añadir; si cambia la política y existe CAA restrictivo, revisar la emisión con el titular. |
| Propiedad TXT | Sin inspección del valor que genera GitHub | Añadir únicamente el nombre/valor que muestre GitHub Pages para verificar propiedad de cuenta. Mantenerlo tras verificar. |
| `@` MX | 10 mx1.privateemail.com; 10 mx2.privateemail.com | Conservar ambos y Mail Settings. |
| `@` TXT SPF | `v=spf1 include:spf.privateemail.com ~all` | Conservar sin duplicar ni editar. |
| `privateemail._domainkey` TXT | Registro DKIM `v=DKIM1;k=rsa;p=…` presente | Conservar. El DNS no prueba firma efectiva ni alineamiento. |
| `_dmarc` TXT | NXDOMAIN | No modificar en este lanzamiento. Proponer revisión separada: inspeccionar SPF/DKIM alineados y PASS en `Authentication-Results` de un mensaje autorizado; después evaluar `v=DMARC1; p=none` y `rua` aprobado si corresponde. |

[Configuración GitHub Pages y dominio](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [Namecheap Private Email](https://www.namecheap.com/support/knowledgebase/article.aspx/1338/2176/how-to-set-up-namecheap-private-email-dns-records-for-domains-on-namecheap-basicpremium-nameservers/)

## Checklist de activación (propietario)

1. Aprobar alcance estático, textos/obligaciones aplicables, QA, y versión exacta del PR. Registrar captura/valores web actuales, despliegue previo, copia de zona y retención del artefacto aprobado. Confirmar acceso de administrador a GitHub y Namecheap. Verificar que no queda ejecución antigua en cola que pueda desplegar preview.
2. **Autorizar e integrar** el PR en main. El push nuevo valida sin publicar. Esperar CI en verde, revisar el SHA de `main`, la condición de despacho explícito y la protección del entorno `github-pages`.
3. **Autorizar publicación**. En Actions → Deploy Digital2Real to GitHub Pages → Run workflow, seleccionar `main`, completar los tres controles descritos en el [handoff legal](LEGAL.md) y la aprobación de entorno si está habilitada. Confirmar que Pages sirve el catálogo en modo `publish` antes de dirigir el dominio real. Verificación separada de propiedad: cuenta GitHub → Settings → Pages → Add a domain; copiar el TXT exacto a Advanced DNS de Namecheap y completar Verify.
4. **Autorizar dominio y DNS**. En repositorio → Settings → Pages confirmar Source: GitHub Actions y guardar Custom domain `d2rautomation.com`. Después, Namecheap → Domain List → Manage → Advanced DNS → Host Records: configurar solo los cuatro A apex y cambiar el CNAME de `www`; conservar NS, MX, SPF y DKIM sin cambios. No agregar CNAME de apex ni wildcard. No hay archivo `CNAME` en la rama, porque el despliegue personalizado de Actions no lo requiere ni lo usa.
5. Contrastar la propagación en dos resolvers y esperar certificado. Activar **Enforce HTTPS** cuando aparezca disponible. Probar HTTP→HTTPS y www→apex en una cadena sin bucles, certificado válido para ambas variantes, homepage y hashes, recursos y catálogo bajo el origen canónico, y ausencia de endpoints del backend.
6. Probar envío/recepción de `hello@` y entrega al alias `support@` por el propietario; cotejar MX/SPF/DKIM con matriz. Cualquier incidencia de correo se trata aparte: no cambiar los registros existentes como efecto lateral de publicar la web.

## Riesgos, clasificación y rollback

| Clasificación | Riesgo / estado |
|---|---|
| TECHNICAL DEBT | Workflow desplegaba preview después de validar publish; ensamblado y gate corregidos. El live no cambia hasta aprobación. |
| CONTENT | 0 ENV aprobados; no promover ni falsear evidencia. 2 EE empaquetados pero no accesibles desde Experience Lab. Los textos jurídicos reales requieren validación editorial del titular. |
| ENGINE | No se cambia. La navegación por ENV es el comportamiento actual; publicar un ENV o añadir una entrada autónoma requeriría su propio diseño. |
| INTENTIONAL REUSE | Documentación didáctica, fuentes demostrativas y PDF ya públicos, necesarias para descarga; 3D nominal sin casos en revisión. |
| UNUSED | Academy, demo PLC aislada, vídeos legacy y módulos de catálogo desconectados no se proyectan para V1. |
| TECHNICAL DEBT | Sin verificación administrativa de Pages/Namecheap; falta certificar TLS y revisar cabeceras reales. Pages no permite asumir control de cabeceras a medida. |

- Revertir aplicación con PR de rollback hacia un **artefacto publish conocido bueno**, conservando el gate manual y las exclusiones. Nunca redisparar el workflow antiguo de preview como vuelta segura. Si no existe versión publish conocida buena, suspender publicación/desvincular dominio solo con autorización del propietario y registrar la incidencia.
- Si falla el dominio, retirar solo los A/AAAA de esta activación, restaurar el CNAME `www` que figuraba en la captura previa (observado: parkingpage.namecheap.com), y restaurar Custom domain de Pages anterior. Coordinar las transiciones para evitar un dominio apuntando a Pages sin reclamación. Mantener TXT de propiedad y NS/MX/SPF/DKIM; verificar resolver/HTTPS y hacer comprobación de correo independiente.
- No hacer rollback de seguridad hacia una distribución previa que expone material en revisión. Conservar SHA exacto y manifest del primer artefacto seguro para rollback validado.

## Matriz de pruebas y evidencias

| Capa | Evidencia |
|---|---|
| Automatizada | Suite Node 24, empaquetadores y validadores 3D; ver [ejecución y límites](QA.md). |
| Navegador | Chromium real a 390/768/1440, con origen raíz y subruta de Pages, ES/EN, teclado, link de correo, rutas, Workshop 3D, PDF y ZIP según matriz de QA. |
| Artefacto | `node scripts/package-corporate-site.mjs`: inventario y SHA-256 de catálogo; comparación con fuente publish, ausencia de casos no elegibles, exclusiones y comprobación de firmas de credenciales. |
| Red real | Resolución pública observada arriba; publicación/correo/certificados de la candidata no probados antes de activar. |

Para repetir: `node scripts/package-notebook.mjs`, `node scripts/package-experience-engine.mjs --mode=preview`, `node scripts/package-experience-engine.mjs --mode=publish`, `node scripts/package-corporate-site.mjs`; lanzar `python docs/implementation/d2r-corporate-production-launch-v1/chromium_qa.py _site` con Chromium Playwright instalado, o `--chromium /ruta/al/binario`. En el workflow, el artefacto se construye también para los PR, pero no se despliega.
