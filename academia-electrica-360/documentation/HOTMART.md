# Integración con Hotmart

## Qué hace el MVP
- Endpoint `POST /api/hotmart` que recibe notificaciones (webhook).
- Verifica el token `hottok` (cabecera `X-HOTMART-HOTTOK`) comparándolo en tiempo constante con `HOTMART_HOTTOK`. Sin token configurado responde 503; con token incorrecto, 401.
- Registra cada evento en `hotmart_events` con su `event_id` único: un evento repetido se responde como duplicado y **no** se procesa dos veces.
- Compra aprobada → registra la compra y matricula al alumno cuyo correo coincide; si todavía no existe, el acceso se aplica al registrarse con ese correo.
- Reembolso / cancelación → retira el acceso (solo si no queda otra compra aprobada del mismo curso).
- Compra retrasada → se registra sin conceder acceso.
- No se almacena ningún dato de tarjeta; Hotmart gestiona el pago.
- Modo de pruebas (`HOTMART_MODE=test`): el panel **Admin → Hotmart** genera eventos *simulados* etiquetados «PRUEBA». Son simulaciones internas, **no** compras reales ni confirmaciones de Hotmart.

## Qué NO está verificado
La estructura del payload (`event`, `data.buyer.email`, `data.purchase.transaction`, `data.product.id`…) se ha implementado según la documentación pública de Hotmart conocida, pero **no se ha probado contra Hotmart real** (no hay credenciales ni producto). Antes de producción hay que contrastar con la documentación vigente y con un evento de prueba enviado desde Hotmart, y ajustar `lib/hotmart/adapter.ts` si difiere.

## Puesta en marcha (cuando existan credenciales)
1. Crear el producto en Hotmart y copiar su ID a `HOTMART_PRODUCT_ID` (o guardarlo en `courses.hotmart_product_id`).
2. En Hotmart → Herramientas → Webhook, configurar la URL `https://tu-dominio/api/hotmart` y copiar el **hottok** a `HOTMART_HOTTOK`.
3. Poner `HOTMART_MODE=live`, `AUTO_ENROLL_DEMO=false`.
4. Enviar el evento de prueba de Hotmart y revisar **Admin → Hotmart → Eventos recibidos**.
5. Hacer una compra real de bajo importe y comprobar la matrícula; probar un reembolso.
6. Enlazar el botón de compra de la landing con `HOTMART_CHECKOUT_URL`.
