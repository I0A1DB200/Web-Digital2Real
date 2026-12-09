# Mi D2R · Cuenta y certificados, sin pagos

## Alcance

- Cuenta ES/EN: alta por correo, inicio y cierre de sesión, recuperación por código y cambio de contraseña con la actual. No se almacenan contraseñas en D2R.
- Mis módulos muestra las asignaciones activas por cuenta. No restringe ni altera los recursos actualmente públicos. El precio y Stripe quedan fuera de esta entrega.
- Mis certificados lista y descarga únicamente los PDF emitidos y no revocados del usuario conectado. No hay emisión al comprar, autocertificación, ni verificación pública de nombres o identificadores.

## Operación de certificados

1. Un responsable verifica de manera manual la evidencia de haber superado la práctica final. No emitir a partir de un clic o un progreso que declare el navegador. Los criterios de superación se aprueban por separado para cada módulo.
2. Generar el PDF de finalización con el diseño aprobado (Digital2Real como emisor, nombre consentido, módulo, fecha y referencia), sin marca de muestra, fuera de este repositorio público. Usar un UUID como referencia de expedición.
3. En el proyecto del entorno correcto, subir el PDF al bucket **privado** `d2r-certificates`, en `<user_uuid>/<certificate_uuid>.pdf`. Guardar la evidencia en el canal privado de operación; no colocar datos de clientes en Git.
4. Insertar, como operador autorizado, el registro correspondiente en `public.d2r_certificates` con el mismo UUID, usuario, SKU, fecha y una referencia interna de evidencia. No guardar en `evidence_ref` contraseñas, texto del alumno ni enlaces públicos. Leer la ficha desde su cuenta para verificar. La carga sin ficha es inaccesible desde la web.
5. Para revocar, fijar `revoked_at`; deja de listarse y descargarse. Una copia ya descargada no se puede retirar. Para corregir una emisión, revocar y crear otra. El borrado de cuenta debe eliminar también sus objetos privados según el procedimiento aprobado.

## Antes de habilitar en la web

- Mantener separados el proyecto real y el de pruebas. Aplicar las dos migraciones con operador autorizado y revisar las políticas existentes. Probar en el proyecto elegido con dos identidades y correos de prueba independientes, tanto la ficha como la descarga y la revocación. El test automatizado usa PostgreSQL embebido, no reemplaza Supabase Storage alojado.
- Configurar el remitente transaccional verificado, con entrega a usuarios externos, confirmación de alta y recuperación por código. No reutilizar el remitente de desarrollo. Ajustar URL del sitio y redirecciones a `https://d2rautomation.com/mi-d2r/`, sin comodines. Verificar límites, longitud del código, política de contraseña y recuperación en Safari/Chromium. Nunca usar una clave administrativa en el navegador.
- Aprobar y publicar el aviso de privacidad para cuentas y certificados, definir retención y resolver el borrado de PDF. Revisar la interfaz de alta, controles antiabuso y compatibilidad del cambio de contraseña con la política real de Auth. No habilitar el cambio seguro por nonce sin implementar y validar su flujo.
- Definir las variables de GitHub Pages: `D2R_PRODUCTION_SUPABASE_URL`, `D2R_PRODUCTION_SUPABASE_PUBLISHABLE_KEY` y `D2R_STAGING_SUPABASE_URL`. Solo tras las verificaciones, integrar el PR revisado y ejecutar manualmente Deploy Pages desde main con `publish_mi_d2r` activado, junto a las aprobaciones existentes de publicación.
- Reversión: volver a ejecutar Pages desde la revisión aprobada con `publish_mi_d2r` desactivado; desaparece la ruta y el acceso de navegación sin eliminar cuentas ni certificados. Para una incidencia de Auth o acceso, además suspender nuevas altas y revisar las sesiones del proyecto afectado. No borrar migraciones ni buckets sobre datos reales.

## Pruebas

`npm ci --prefix scripts/account-preview && npm test --prefix scripts/account-preview` comprueba recuperación, cambio de contraseña, descarga y permisos con datos ficticios. El build corporativo estándar sigue sin incluir Mi D2R. La publicación opcional exige un proyecto HTTPS independiente y recuperación por código. Sin Stripe, claves de servicio, datos personales ni PDF reales en este repo.
