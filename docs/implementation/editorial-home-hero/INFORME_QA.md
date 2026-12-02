# Recursos editoriales — implementación y QA del hero

## Alcance

El segundo ZIP aportado, `D2R-recursos-editoriales.zip` (SHA256 `a5873995ef617d3b2a7f0681fc8696e97bd9d3ec29516561e6d47058904d920f`), contenía `D2R-periodico.png`, su versión WebP y `D2R-boceto-hero.png`; no incluía un contrato escrito. Se tomó el boceto como referencia visual de la portada y se integró el periódico como fondo decorativo del hero de Engineering Notebook. El texto sobreimpreso en el boceto no se publicó como imagen para conservar el titular real traducible ES/EN.

## Archivos

| Ruta | Uso |
| --- | --- |
| `Frontend/assets/images/d2r-editorial-newspaper.webp` | Recurso activo de 1122 × 1402, copia exacta del WebP del ZIP (659 560 bytes). |
| `Frontend/styles/layout.css` | Composición del periódico a la derecha, velos para contraste y ajuste móvil. |
| `assets/editorial/home-hero/D2R-periodico.png` | Fuente PNG conservada sin modificación. |
| `assets/editorial/home-hero/D2R-boceto-hero.png` | Boceto de referencia conservado; no se sirve como contenido. |

El periódico es una ilustración editorial. La fecha y los diagramas impresos en él no se presentan como evidencia técnica ni como registro histórico. La procedencia es el archivo entregado por el usuario; el ZIP no declara autor ni licencia separada. No se modificaron Experiences, Engine, Notebook, rutas, selector de idioma ni el contenido del hero.

## QA

- [Integridad y dimensiones](assets-qa.json): los tres archivos coinciden byte a byte con los del ZIP, se abren correctamente y conservan sus dimensiones.
- [Chromium](browser-results.json): 24/24 comprobaciones correctas a 1440, 768, 390 y 320px. El fondo resuelve, no hay desbordamiento ni errores JS, titular ES/EN legible, flecha visible y operativa, foco en el Notebook y navegación a Experience Lab conservados.
- Vista y recarga de `#engineering-notes` bajo la base `/Digital2Real/`: imagen WebP HTTP 200, 659 560 bytes, y URL CSS correcta.
- [Capturas](screenshots/1440-en.png): escritorio EN; [tablet](screenshots/768-en.png), [móvil EN](screenshots/390-en.png), [móvil ES](screenshots/390-es.png) y [320px](screenshots/320-en.png). El estado anterior a este segundo cambio se conserva en [capturas del primer paquete](../identity-master-v1/INFORME_QA.md).
- Suite compartida de Node: 639/639 después del cambio.

El fondo usa CSS y queda fuera del árbol accesible; el encabezado real sigue siendo texto HTML localizado. La versión móvil oscurece más la ilustración para evitar que la tipografía impresa compita con el titular. El corte de QA inicial se realizó sin commit, push, merge ni deploy; el usuario autorizó después la publicación.
