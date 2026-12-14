# Mi D2R V1: cuentas por invitación (candidato, no desplegar)
La publicación corporativa y el piloto privado no cambian. Este candidato solo tiene entrada, activación por código de recuperación, cambio de contraseña, cierre de sesión, módulos asignados y solicitud de baja. No registra usuarios desde el navegador, no consulta certificados y no hay pagos.
 
## Compilación y pruebas
Con las dependencias fijadas de `scripts/account-preview` instaladas, ejecutar `node --test scripts/account-preview/invite-policy.spec.mjs`. Para generar el candidato, ejecutar `node scripts/account-preview/build-invite-candidate.mjs` con `D2R_INVITE_CANDIDATE=build-only`, la URL exacta de producción EU y una clave pública de navegador. El directorio de salida es `.build/mi-d2r-invite-candidate`. Nunca publicar la salida de `account-preview/build.mjs`, ni conectar el piloto público a un proyecto de ensayo, ni añadir esta distribución a GitHub Pages.
 
## Puerta de apertura
- La privacidad corporativa enlazada es provisional. Sustituirla por el aviso ES/EN específico y aprobado, con baja y plazos reales de conservación verificados.
- Comparar el acabado visual con el piloto aprobado, probar escritorio e iPhone y aprobar su paridad. Verificar los enlaces a la web corporativa.
- Portal exacto `https://mi.d2rautomation.com/`; no despliegues públicos de la versión de ensayo ni versiones previas accesibles. Verificar dominio, sitio de destino, cabeceras, protección de vistas previas y artefacto exacto antes de modificar visibilidad. No reutilizar un sitio con artefactos de ensayo potencialmente accesibles tras cambiar su visibilidad.
- Registro y acceso anónimo desactivados también en Supabase. Configurar y verificar dominio de retorno y plantilla de recuperación de ocho dígitos, no reenviar invitaciones ni usar cuentas reales en QA. Probar identidad ficticia autorizada, activación vía código, recontraseña, recarga, salida, y un control sin cuenta. Los usuarios aún se provisionan por un operador, no por una ruta pública.
- Confirmar aislamiento efectivo de módulos en producción y que no existe ninguna concesión o PDF real activo en esta fase. Antes de emitir certificados, exigir descarga mediada sin caché, negar descarga directa y pasar el ensayo del dominio privado.
- Parar si la clave, el backend, el dominio, la visibilidad o el artefacto no coinciden. Al revertir, restaurar la visibilidad privada y el despliegue base verificado; no tocar DNS ni correo corporativo. No activar pagos ni registro público como parte de esta salida.

## Ensayo por código sin Netlify
La misma interfaz admite un paquete exclusivamente de ensayo, separado del candidato de producción. Ejecutar `node scripts/account-preview/build-invite-candidate.mjs --qa-loopback` con `D2R_INVITE_CANDIDATE=qa-loopback`, la URL exacta de Supabase EU de ensayo y su clave pública. Servir `.build/mi-d2r-invite-qa-local` ligado solo a `127.0.0.1:4173`. El paquete rechaza el dominio real y cualquier otro origen, muestra un aviso de ensayo y no se sube a ningún hosting. No cambiar DNS, visibilidad, Site URL ni redirecciones de Supabase para el código de ocho dígitos.
