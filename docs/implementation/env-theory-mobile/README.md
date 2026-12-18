# Navegación móvil de la teoría
Clasificación: ENGINE. No cambia el catálogo, las prácticas, las imágenes ni el contrato de contenido.

- Continuar alinea el título de la nueva lección debajo de la navegación. Atrás/Adelante conservan la posición histórica; los cambios entre mapa y hotspot siguen conservando el encuadre.
- La teoría se reutiliza por URL/idioma en la sesión. Los fallos no permanecen en la caché. El lector ya no monta el mapa intermedio al cambiar de lección.
- Para las doce láminas de ENV-001 se reserva el espacio manteniendo su proporción y tamaño máximo. Las portadas del catálogo usan carga diferida; según la ventana y el motor pueden empezar a cargarse al entrar.

## Evidencia
- En la web publicada se observó una solicitud a theory.en.json por lección, una única lámina por lección y el siguiente título fuera de pantalla al heredar el scroll.
- En el artefacto publish se comparó el código original con el candidato en WebKit y Chromium con perfil táctil de iPhone, ES/EN, una demora controlada de 650 ms para el JSON y de 1 s para cada lámina. Primer salto: de 873–1198 ms a 71–169 ms en ese ensayo, no una medición de red de producción. La primera lámina desplazaba la posición del botón 185 px; con el cambio, 0 px. La primera lección nueva queda alineada bajo la cabecera. Los recorridos del candidato avanzaron por las doce lecciones, volvieron a la doce por el historial, retornaron al mapa con diez prácticas y abrieron el primer hotspot, sin errores JavaScript.
- Reversión: revertir el cambio en Git y regenerar Pages. No requiere DNS ni ajustes de servicios.

## Índice de ENV-001
El índice plegable, junto al encabezado de cada lección, agrupa las doce lecciones de fundamentos en Electricidad, Lectura de planos, Neumática y Diagnóstico de PLC, y conserva las otras veintitrés en Lecturas complementarias. Los enlaces reutilizan las rutas existentes; saltar una lección no marca progreso. No se toca el contrato ni el contenido de los cuatro ENV.
Se verificaron los 35 destinos y los rótulos ES/EN en el artefacto publish: WebKit a 390 px y Chromium a 390, 768 y 1440 px. La prueba cubrió salto a Neumática, imagen retrasada, Siguiente al encabezado, Atrás, acceso a la última lección, navegación por teclado en escritorio y vuelta a los diez hotspots sin errores de JavaScript.
