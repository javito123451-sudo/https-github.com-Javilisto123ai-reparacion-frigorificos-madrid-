# Guía de despliegue

> **Estado: la aplicación NO está desplegada públicamente.** Solo se ha ejecutado en local. Esta guía describe cómo hacerlo; desplegar y contratar servicios requiere decisión y credenciales del propietario.

## Opción A · Plataforma con Node + PostgreSQL gestionado (la más sencilla)
Ejemplos: Render, Railway, Fly.io, un VPS. Pasos genéricos:
1. Crear PostgreSQL gestionado y obtener `DATABASE_URL` (con SSL si el proveedor lo exige).
2. Crear servicio web Node con `npm ci && npm run build` y arranque `npm start`.
3. Variables: `DATABASE_URL`, `APP_URL=https://tu-dominio`, `AUTO_ENROLL_DEMO=false`, `SEED_DEMO_ACCOUNTS=false`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (contraseña larga y única), `HOTMART_MODE=live`, `HOTMART_HOTTOK`, `HOTMART_PRODUCT_ID`, `HOTMART_CHECKOUT_URL`.
4. Primera vez: `npm run db:migrate && npm run db:seed` (nunca `db:reset` en producción: borra todo). El seed con `ADMIN_EMAIL/ADMIN_PASSWORD` crea el primer administrador.
5. Disco persistente para `storage/uploads` **o** migrar subidas a almacenamiento de objetos.
6. HTTPS obligatorio (la cookie de sesión debe viajar solo por HTTPS) y dominio propio.
7. Copias de seguridad diarias de PostgreSQL y prueba de restauración.

## Opción B · Vercel + Neon
Next.js encaja en Vercel y PostgreSQL en Neon, pero el sistema de archivos de Vercel no es persistente: **antes hay que mover subidas a almacenamiento de objetos** y comprobar que `pdfkit` y `pg` funcionan en el runtime Node (están declarados como paquetes externos). No se ha probado en esta plataforma.

## Lista de comprobación antes de abrir al público
- [ ] Revisión técnica del contenido por una persona cualificada (y revisión legal de textos de privacidad y condiciones).
- [ ] Contraseñas de demo eliminadas; sin cuentas `@academia360.test`.
- [ ] `AUTO_ENROLL_DEMO=false`.
- [ ] Webhook Hotmart probado con una compra real de bajo importe (ver `HOTMART.md`).
- [ ] Copias de seguridad, monitorización y registro de errores.
- [ ] Recuperación de contraseña por correo (pendiente de implementar).


## Despliegue de demostración en Render
`render.yaml` (raíz del repositorio) define una base de datos PostgreSQL y un servicio web **gratuitos** (región Frankfurt): migraciones y semilla se ejecutan al arrancar; `AUTO_ENROLL_DEMO=true` para que los alumnos de prueba vean el curso. Limitaciones: el plan gratuito hiberna tras ~15 min, la BD caduca a los 90 días del plan gratuito vigente y el disco es efímero (los archivos subidos se pierden). **Es una demo, no producción**; ver `LANZAMIENTO.md`. Variables de correo y textos legales: `.env.example`.
