# ENV-004 — cambios del pase de aceptación

Fecha: 30 de noviembre de 2026 · Rama: `work-ee0038-real-asset-first` · Base: `36f3db5b9aa26622c93bbaf6a679abc590296e8f`.

## Contenido y medios

- **EE-0031 / ART-004:** reemplazo de una imagen que situaba la punta cerca de ET 200SP por un esquema determinista que identifica +24 V/0 V en los propios bornes de PS1 y las tres condiciones temporales 24,2/17,8/24,1 V. Original preservado en `media-source/final-acceptance/`.
- **EE-0031 / ART-006:** reemplazo de una comparación visual de fuentes 5 A/10 A, que no acreditaba la solución, por un registro final cualitativo de peor arranque repetido, tensión dentro de diseño, ausencia de reinicios remotos y protecciones conservadas. Original preservado. Se actualizaron hashes, dimensiones, alt/caption ES/EN e inventario; ART-005 ya mostraba 1,20/6,70 A en el binario activo, por lo que su incidencia se precisó sin declarar validada la capacidad dinámica.
- **EE-0032:** la inferencia de dos lecturas +24 V alrededor de S0 deja de llamarse «continuidad funcional» y se limita a ausencia de caída observada en ese estado; se aclara que no certifica el contacto bajo carga. Se actualizaron YAML ES/EN, fuente editorial y traza de decisión, sin cambiar opción correcta ni lógica.
- **EE-0036:** el 24 V de A2 con retorno abierto se atribuye a conducción por bobina con medida de alta impedancia, evitando el término equívoco «acoplamiento». Se actualizaron YAML ES/EN, fuente editorial y manifiesto de evidencia; sin cambio de magnitudes, ruta ni lógica.
- **EE-0038 / ART-001/002:** se retiró del runtime el derivado del transportador Notebook de autor/derechos no acreditados. Se incorporó una ilustración sintética original del motor y transportador protegido, y un registro relativo derivado de ella. Original nuevo y versiones anteriores archivados con hashes y relación de procedencia. No se introdujo giro absoluto, calibre o puente Y/Δ.
- **EE-0039 / ART-002…007 y EE-0040 / ART-003/004/006/007:** se revisaron y mantienen archivados/ocultos por discrepancias técnicas. Las evidencias activas son las seis y ocho imágenes limitadas y registradas previamente; no se promocionó una fotografía solo por estar disponible.

## Producción y QA

- `scripts/package-experience-engine.mjs`: la salida `publish` usa `.build/experience-engine-publish`, con directorio temporal propio, mientras `preview` mantiene `Frontend/generated/experience-engine`. La colisión concurrente observada se reproduce y verifica en una prueba de regresión. `.gitignore` excluye `.build/`. El workflow de despliegue existente empaqueta `preview`; no se cambió el Experience Engine ni el frontend.
- Se actualizó la prueba de procedencia de EE-0031 para verificar **ambos** hashes: original del ZIP y binario derivado activo. Se preservan las pruebas de decisiones, bloqueo y temporización de evidencias.
- Se generaron matriz de 10 casos, auditoría individual de 75 assets, manifiesto consolidado, resultados de QA, capturas y ZIP consolidado. Las 65 imágenes visibles y 10 ocultas se distinguen explícitamente.
- Toda decisión de publicación sigue bloqueada (`metadata.status=technical_review`, validación técnica `pending`, `publication_allowed=false`). Sin merge, push ni deploy. No se crea commit local en este pase.

## Clasificación de las actuaciones

Los cambios de caso son `CONTENT`; la portada anterior de EE-0038 es `INTENTIONAL REUSE` histórico archivado. Los originales ocultos de EE-0039/40 son `UNUSED` en runtime y `TECHNICAL DEBT` para eventual recuperación. La colisión de empaquetado es `TECHNICAL DEBT` de tooling resuelta con salidas independientes. No se identificó un defecto del Experience Engine que exija modificarlo.
