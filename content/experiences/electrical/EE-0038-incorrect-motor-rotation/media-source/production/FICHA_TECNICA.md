# EE-0038 — Ficha técnica maestra
Estado: borrador técnico de producción local, revisión humana pendiente.
Clasificación: EXPERIENCE / CONTENT; INTENTIONAL REUSE para variantes de recursos existentes.
Objetivo: representar el diagnóstico de una permuta local de dos fases en M4, preservar decisiones/evidencias y demostrar la recuperación solo mediante el registro final canónico.

## Fuente y hechos establecidos
SSOT: experience.yaml/locales ES/EN existentes y EXP-EL-08 de ENV-004/source-editorial-es.md. ID EXP-ELECTRICAL-ROTATION-038; editorial EE-0038; ENV-004 hotspot8. ES El motor gira en sentido contrario / EN Motor rotates in the wrong direction.
M4 es motor trifásico de transportador sustituido. D1 confirma arranque directo sin variador y plano L1→U1,L2→V1,L3→W1. D2 adquiere inspección aislada: L1→V1,L2→U1,L3→W1. D3 confirma permuta LOCAL L1/L2, no una medida de secuencia del suministro general. D4 restituye según plano, sin recuperación asumida. D5 verifica sentido, carga, resguardos, enclavamientos y documentación.
Camino correcto A,A,B,A,B. No se cambian opciones, corrección, feedback, registros, evaluación ni IDs. Referencias Notebook article-014/022/024/025/026/033 son textos históricos a notas retiradas; no se restituyen notas ni se inventa que resuelvan en catálogo.

## Datos desconocidos y límites
No están establecidos fabricante/modelo, U/f/I/kW/RPM, placa, puentes Y/Δ, esquema de protección/mando, PLC/direcciones, orientación de observación del eje, CW/CCW absoluto o movimiento izquierda/derecha de la cinta. No se añaden WatchTable, fase-secuencímetro, multímetro ni números de medida.
Las fotos reutilizadas representan equipos/contexto, no el motor real averiado. No se atribuye ninguna foto o captura externa a una instalación D2R ni se falsifica un ensayo de campo. Esquemas y registros son didácticos, no planos ejecutables ni certificados de fabricante.

## Conexiones, antes de dibujar
Extracto limitado a terminaciones de alimentación del motor; protección/mando y bobinados internos quedan fuera del recorte.
Plano aprobado: N1 L1–M4:U1; N2 L2–M4:V1; N3 L3–M4:W1.
Registro instalado aislado: N1 L1–M4:V1; N2 L2–M4:U1; N3 L3–M4:W1.
Corrección autorizada: restituir el mapa aprobado; no intercambiar PE. PE, cuando aparezca como referencia, une solo carcasa y conductor de protección; nunca neutro ni fase. Sin dibujar puentes Y/Δ ni agregar terminales comerciales no documentados.
Una transposición es una permutación impar; el modelo muestra inversión relativa al montaje validado. No fija sentido horario sin punto de vista ni demuestra estado del suministro aguas arriba.

## Seguridad y revelación
Antes de D2: inspección invasiva representada como registro aislado, desenergizado, consignado y con ausencia de tensión verificada según procedimiento aplicable; control de energía/riesgo mecánico y personal autorizado. Sin inventar pasos LOTO, EPI o umbrales. Antes D4: restauración de terminales solo tras aislamiento autorizado; no maniobra real del alumno.
ART001 portada contextual sin DOL confirmado, bornas abiertas o causa visible.
ART002 stage1: registro de sentido contrario RELATIVO, solo información del incidente; sin mapa ni sentido absoluto.
ART003 despuésD1: extracto aprobado de terminales y DOL confirmado.
ART004 despuésD2: registro de conexiones aisladas intercambiadas; físico si existe base real cualificada o una alternativa técnicamente revisada.
ART005 despuésD3: comparación determinista aprobada vs instalada y permuta local confirmada.
ART006 despuésD4: terminales restaurados, sin proclamar recuperación.
ART007 despuésD5: registro funcional final con los cinco criterios de la fuente, sin valores ni medidas inventadas.

## Política de recursos y derechos
Antes de cada asset: revisar biblioteca/ZIPs/originales D2R, fotos reales autorizadas, fabricantes y recursos públicos con permiso verificable. Registrar cada decisión en el manifiesto de búsqueda. Accesibilidad pública no implica licencia. No se importan gráficos de manuales del fabricante sin autorización específica. Las fuentes ABB se consultan como autoridad técnica, no como permiso de copiar imágenes.
Fotografías Commons CC BY-SA4.0 solo se usan después de descargar, inspeccionar y atribuir autor/URL/licencia/cambios; derivadas conservan CC BY-SA4.0. Originales intactos. Recursos D2R sintéticos se identifican como tales; nunca se llaman fotografías auténticas. Si falta foto física válida, se documenta el hueco y se elige la siguiente opción de la política, sin sustituir una interfaz real completa por IA.
No publicación automática ni falsa aprobación. Falta de derechos, discrepancia técnica o recurso pendiente mantiene publication_allowed=false.
