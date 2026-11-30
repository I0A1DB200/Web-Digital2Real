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
