# Reproducción de evidencias

Desde la raíz del repositorio:

```sh
node scripts/validate-d2r-3d.mjs
node --test $(rg --files -g '*.test.mjs' -g '*.test.js' | sort)
node scripts/package-notebook.mjs
node scripts/package-experience-engine.mjs --mode=preview
python -m http.server 8765 --bind 127.0.0.1
```

En otra terminal:

```sh
python docs/implementation/d2r-3d-v1/browser_qa.py /tmp/d2r-3d-qa http://127.0.0.1:8765
python docs/implementation/d2r-3d-v1/catalog_qa.py http://127.0.0.1:8765
```

Para repetir el baseline, servir un worktree de `557e2f7` en otro puerto y
usar ese puerto con `browser_qa.py`. Los PNG de escritorio se capturaron
a 1280 × 820 y los móviles a 390 × 844 con Chromium y SwiftShader.
La prueba del catálogo en EN abrió los dos iframes y comprobó el retorno
de foco. Las pruebas de contexto perdieron y recuperaron WebGL mediante
la extensión de ensayo del navegador. El ZIP descargado desde Cobot se
comprobó mediante `unzip -t`.

Las capturas son evidencia de simulación web. No acreditan validación de
TIA Portal, instalaciones, seguridad funcional ni FAT/SAT.

## Fase II

Ejecutar los generadores de Notebook y Experience antes del validador.
Usar `python docs/implementation/d2r-3d-v1/phase2_qa.py http://127.0.0.1:8765 /tmp/d2r-3d-phase2`
para reproducir las diez capturas, abrir el Notebook y la Experience
desde el simulador, descargar ambas fuentes y comprobar navegación, foco
y etiquetas ES/EN. El ensayo nominal se reproduce con `browser_qa.py`.

## Fase III

Con el mismo servidor local, ejecutar:

```sh
python docs/implementation/d2r-3d-v1/phase3_qa.py http://127.0.0.1:8765 /tmp/d2r-3d-phase3
python docs/implementation/d2r-3d-v1/phase3_scene_qa.py http://127.0.0.1:8765 /tmp/d2r-3d-phase3
```

Los CSV se descargaron desde Chromium y se verificaron contra número de
filas, dirección propuesta, interfaz eléctrica y procedencia. Las capturas
incluyen exploración, BOM, configuración, topología, fichas, mapa de E/S,
Watch, navegación y foco de escena, y pantalla móvil ES. Todas representan
datos de diseño o del simulador según la etiqueta del visor.

Las copias versionadas de los CSV usan finales de línea LF para revisión Git.
La descarga del navegador conserva CRLF y UTF-8 con marca de orden de bytes.

## Fase IV

Con el mismo servidor local y las dependencias Playwright/Chromium:

```sh
python docs/implementation/d2r-3d-v1/phase4_qa.py http://127.0.0.1:8765 /tmp/d2r-3d-phase4
python docs/implementation/d2r-3d-v1/browser_qa.py /tmp/d2r-3d-phase4-nominal http://127.0.0.1:8765
```

Se comprobaron las descargas de navegador por nombre, conteo, CRC e
igualdad byte a byte de las 24 fuentes históricas dentro de ambos ZIP
Cobot. Los CSV archivados usan LF. El ZIP contiene los CSV originales.
Las capturas de Chromium corresponden al explorador y al visor, no a TIA.

## Fases V–VI

Con el servidor local y Playwright/Chromium:

```sh
python docs/implementation/d2r-3d-v1/phase56_qa.py http://127.0.0.1:8765 /tmp/d2r-3d-phase56
python docs/implementation/d2r-3d-v1/browser_qa.py /tmp/d2r-3d-phase56-nominal http://127.0.0.1:8765
```

La prueba descargó los SVG y ZIP desde ambos simuladores, comprobó los
XML y CRC, y ejercitó zoom, desplazamiento, impresión SVG en iframe,
enlaces bidireccionales y vista ES móvil. El diálogo y la impresora nativos
no forman parte del ensayo headless. Los paquetes se construyen a partir
de fichas y fuentes canónicas y no contienen material de evaluación.
