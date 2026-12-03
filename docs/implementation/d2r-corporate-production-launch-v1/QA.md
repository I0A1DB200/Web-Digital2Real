# Evidencias reproducibles

Base main `c8f1120`, Node `v24.22.3`, Google Chrome for Testing headless `151.0.7922.34`. Navegador real local con WebGL SwiftShader y sin cambios al despliegue. PDFs descargados y cabecera validada en ambos simuladores; a 1440 se descargaron ambos ZIP y se comprobó su inventario de PDF. Las rutas directas a ENV no publicado o EE sin ENV destino regresaron al catálogo sin mostrar contenido.

```text
PASS 390x844: root; home, About, Notebook, Lab, keyboard, ES/EN, both live simulators/PDF, clean local requests; ZIP not run
PASS 768x1024: legacy Pages subpath; home, About, Notebook, Lab, keyboard, ES/EN, both live simulators/PDF, clean local requests; ZIP not run
PASS 1440x900: root; home, About, Notebook, Lab, keyboard, ES/EN, both live simulators/PDF, clean local requests; ZIP verified
{
  "mode": "publish",
  "files": 263,
  "bytes": 76186861,
  "pdfs": 40,
  "experiences": [
    "EXP-SENSOR-INTERMITTENT-002",
    "EXP-SENSOR-SIGNAL-001"
  ],
  "environments": [],
  "diagnosticScenarios": 0,
  "catalogSha256": "b16e074639a33c717dd7828f382f4e76f27638e1770e36a3b3d982bcd6f543ef"
}
✔ evidence-only media packages in both locales and missing physical files fail without replacing the package (3152.425884ms)
✔ ENV-002 is authored as a V2 field instrumentation environment (552.046875ms)
✔ preview packages every eligible canonical Experience (1542.344952ms)
✔ published browser files contain no reserved runtime data or authoring document (1288.791492ms)
✔ packaging is deterministic and removes obsolete browser artifacts (2495.201412ms)
✔ a validation failure preserves the previous generated package (1439.559058ms)
✔ publish excludes technical-review experiences while preview includes them (1470.088927ms)
✔ concurrent preview and publish builds keep separate complete catalogs (1436.399881ms)
✔ Theory packaging copies only media referenced by canonical sections (1296.051739ms)
```

La suite completa pasó 641/641; preview y publish validaron los dos contratos 3D. Una primera ejecución agotó /tmp copiando fixtures, corregido con TMPDIR dedicado, no con cambios de prueba. `git diff --check` pasó. El patrón CI de firmas conocidas no halló resultados en texto rastreado; no es prueba de ausencia universal ni saneamiento del historial. Los cuatro JSON de prácticas no contienen los campos de autorado privado del Engine. La proyección desplegable coincide byte a byte con los archivos del catálogo publish (salvo directorios vacíos no empaquetados). El listado de SHA-256 por archivo ordenado con `find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum` dio `3ca25d0c0264c4eca64078ec33641d33fafa6058055767490b178b28fdca42d8`.

No se hizo una auditoría WCAG completa ni se probó DNS/HTTPS de la candidata, correo real actual o configuración autenticada de Pages/Namecheap. No se validó hardware físico, TIA, PLCSIM, FAT, SAT ni safety.
