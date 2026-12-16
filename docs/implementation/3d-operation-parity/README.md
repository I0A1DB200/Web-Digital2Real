# Célula y Cobot: operación con el mismo flujo

La Célula de Inspección es la referencia de interacción. Ambos se abren desde Experience Lab y ofrecen START, STOP al acabar la unidad actual, RESET, AUTO, pausa/reanudación y PLC Watch de solo lectura. En el Cobot, AUTO desactivado ejecuta una caja por START y la entrada de cajas es un control de la práctica: si se cierra, no se admite otra caja hasta reabrirla. Si ya hay una caja en ciclo, la termina primero.

La práctica del Cobot es un estado controlado en el navegador y usa posiciones nominales de la traza para representar el movimiento. No añade un PLC ejecutable ni una conexión a robot. PLC Watch distingue los valores de la práctica como simulados, los de la traza V1.9 como registrados, y las coordenadas del visor como derivadas. La entrada virtual no se atribuye a DI_BoxSensor ni a una dirección real; las tres señales ausentes en V1.9 siguen desconocidas. La traza histórica conserva sus controles de reproducción y navegación por scan, y no puede sustituir una operación que esté en curso.

Se conservan geometría, secuencia nominal, fuentes SCL, la traza V1.9, casos históricos, planos, PDFs y ZIP de ambos equipos. Las acciones de operación son didácticas; STOP no representa parada de seguridad.

## Verificación

1. Desde Experience Lab abre cada 3D. Comprueba los cinco mandos de máquina, inicia un ciclo y pasa a Diagnóstico para comprobar que PLC Watch sigue siendo de solo lectura.
2. En Cobot, desactiva entrada de cajas y pulsa START. Debe mostrar espera, sin avance. PLC Watch informa SIM_FeedEnabled = FALSE con origen simulado.
3. Vuelve a Simulación, habilita la entrada y reanuda. Pide STOP durante el ciclo; solo debe contabilizar la caja en curso. RESET pone el contador a cero sin arrancar.
4. Abre Traza histórica y avanza un scan. En Diagnóstico, DI_VacuumOk figura como registrada y DI_BoxSensor permanece sin valor. Volver a la práctica no mueve el mecanismo por sí solo.
5. Con los catálogos generados, ejecuta `node --test scripts/tests/d2r3d*.test.mjs` y `node scripts/validate-d2r-3d.mjs`.
