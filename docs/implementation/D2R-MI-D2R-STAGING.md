# Mi D2R V1 · Guía de revisión y activación en pruebas

**Arquitectura. Solo staging.** Añade un área de cuenta ES/EN con el icono Account B3 de D2R. Usa Supabase Auth para registro por email y contraseña, confirmación por enlace, inicio/cierre de sesión y recuperación por enlace o código, según el perfil de compilación. No aloja contraseñas en D2R. El panel muestra los pases activos del usuario; la baja se solicita por correo y requiere atención manual. No introduce Stripe, productos, reglas, progreso, certificados ni contenido privado en Git.

## Límites
- El visitante no necesita cuenta para Notebook, About, ENV o los simuladores. Se mantiene la compilación corporativa y el empaquetador de contenidos. El bundle, el botón de cuenta y la configuración se generan exclusivamente en `.build/mi-d2r-preview`; no se añaden a `_site` ni al workflow Pages. El build regenera primero el artefacto con textos legales de prueba. **No se publica este artefacto.**
- Un permiso es informativo en el panel. El usuario autenticado solo puede leer su propia fila activa mediante RLS; no puede crear, prorrogar o revocar pases. Anónimos no tienen acceso. Las futuras APIs/buckets deberán repetir autorización en servidor; nunca confiar en el panel ni entregar contenido privado vía Pages.
- El SDK de Auth mantiene la sesión en `sessionStorage` por pestaña: sobrevive a recarga, no es un “recordarme” permanente. Los enlaces usan PKCE: vuelve un código de un solo uso, se retira de la URL antes del intercambio y no se registran URLs de retorno. Solo el verificador viaja entre pestañas del mismo navegador; la sesión no se guarda en localStorage. Una futura activación requiere revisar aislamiento de origen y cookies de servidor, pues Pages y simuladores incluyen JS de terceros. Los recursos de la pantalla de cuenta se cargan localmente, no desde CDN.
- El proyecto gratuito de pruebas en Irlanda está aislado; no se conecta producción. El perfil por código requiere SMTP propio de pruebas. Ningún valor administrativo se entrega al navegador.

## Configurar un proyecto de pruebas (una vez autorizado)
1. Proyecto Supabase aislado y de región aprobada. No conectar a producción. Habilitar email + contraseña, confirmaciones, longitud mínima 12, limitar el registro a cuentas de QA o acceso de staging cerrado. Configurar el remitente y límites de correo solo en este proyecto. No reconfigurar MX, SPF ni DKIM del dominio para esta prueba.
2. En **Authentication → URL Configuration**, registrar `http://127.0.0.1:8765/mi-d2r/` como Site URL y redirección exacta. Usar **Confirm signup** y **Reset password** con los enlaces predeterminados y una cuenta que ya pertenezca al equipo Supabase. Abrir el enlace en el mismo navegador y dispositivo donde se inició el flujo, y completar una prueba antes de empezar otra; un flujo nuevo invalida el anterior. El correo integrado limita destinatarios y envíos: no es para clientes ni sustituye un SMTP de producción.
3. Aplicar `supabase/migrations/20261204110000_d2r_account_access.sql`. Comprobar que la Data API expone el esquema `public` y que las operaciones de gestión están limitadas al operador. Crear dos alumnos de QA; conceder un SKU de prueba a uno mediante la consola o backend autorizado, nunca desde la web.
4. Generar y servir por loopback (Node 24; usar terminal del repo):
   ```sh
   node scripts/package-notebook.mjs
   node scripts/package-experience-engine.mjs --mode=publish
   npm --prefix scripts/account-preview ci
   export D2R_SUPABASE_URL='https://<referencia>.supabase.co'
   export D2R_SUPABASE_PUBLISHABLE_KEY='<clave pública sb_publishable_ de staging>'
   npm --prefix scripts/account-preview run build
   node scripts/account-preview/serve.mjs
   ```
   En PowerShell usar `$env:D2R_SUPABASE_URL = '…'` y `$env:D2R_SUPABASE_PUBLISHABLE_KEY = '…'`. Abrir `http://127.0.0.1:8765/` y elegir el icono Account. Se acepta además HTTP para el endpoint Auth local de loopback; para un proyecto alojado solo se acepta el origen HTTPS oficial.
5. Con el proyecto de pruebas: hacer alta, probar enlace válido/caducado, repetir inicio con clave incorrecta/correcta, recargar, cerrar sesión, recuperar contraseña, revisar entrega y probar A/B con y sin pase. Probar revocación y caducidad. Confirmar que no se filtran correos o códigos en logs y que el retorno se limpie tras abrirlo.
6. Antes de vender: aprobar proveedor y región, operación de bajas y retención, textos de privacidad actualizados, remitente, y la protección del contenido real. No unir ni desplegar sin autorización del titular.

## Validación reproducible
- `npm --prefix scripts/account-preview test`: allowlist de origen/clave y pruebas de la política con PostgreSQL (PGlite), incluyendo lectura cruzada, pase futuro, caducado o revocado y escrituras sin permiso.
- `scripts/account-preview/browser-check.py`: Chromium con el SDK real compilado y respuestas simuladas de la API. Requiere Playwright Python y Chromium, y compilar con `D2R_SUPABASE_URL=http://127.0.0.1:54321` y una clave pública sintética con prefijo permitido. Opcional: `D2R_CHROMIUM` indica la ruta de un Chromium compatible. No sustituye una prueba con correos auténticos.
- Artefacto de publicación: seguir ejecutando el workflow de validación habitual y comprobar que no existe `_site/mi-d2r`. No se cambian contratos de Notebook o Experience Engine.

## Reversión
Descartar la rama y borrar `.build/mi-d2r-preview`; la publicación actual no necesita reversión. En un proyecto de pruebas ya configurado, retirar el acceso de staging y borrar solo sus cuentas/datos de prueba conforme al alcance autorizado. No aplicar un `DROP` en una futura base de producción.

## Piloto privado de recuperación por código

El build privado conserva enlaces por defecto. Activar `D2R_RECOVERY_MODE=code` solo en un entorno de pruebas cuyo SMTP aprobado esté confirmado y cuya plantilla de **recuperación** sea `supabase/templates/recovery-code.html`, asunto «Mi D2R · Código de recuperación / Recovery code». La plantilla de alta no cambia. La plantilla de recuperación usa el código de un solo uso, sin enlaces ni recursos externos. Verificar que la longitud del OTP configurado en Auth coincide con los ocho dígitos del formulario. No convertir el código en número: puede empezar por cero. No cambiar registros DNS ni usar un buzón corporativo para el piloto sin autorización.

Prueba de aceptación: solicitar una vez, verificar entrega en un buzón de pruebas autorizado, escribir los ocho dígitos, pulsar «Verificar código» y comprobar que aparece «Nueva contraseña», guardar una contraseña de prueba nueva e iniciar sesión con ella. «Ya tengo un código» debe permitir introducirlo sin solicitar otro correo, incluso al volver a abrir la página. Los códigos incorrectos, caducados y reutilizados no deben abrir el formulario. No copiar códigos ni contraseñas a chats o registros. Si no se puede validar el remitente, mantener la variante desactivada. Reversión: restaurar la plantilla anterior y la versión privada con modo `link`. No publicar cambios en GitHub Pages.
