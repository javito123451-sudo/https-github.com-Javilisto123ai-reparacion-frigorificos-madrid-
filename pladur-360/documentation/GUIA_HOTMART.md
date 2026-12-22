# Guía Hotmart

## Modelo
Hotmart **vende**; el campus **enseña**. Una compra aprobada crea/activa una matrícula; un reembolso o contracargo la revoca.

## Estado de la integración
Implementada en `lib/hotmart.ts` y `app/api/hotmart/webhook/route.ts` según el formato público conocido del webhook
(cabecera `X-HOTMART-HOTTOK`, campos `event`, `data.buyer.email`, `data.purchase.transaction`).
**No se ha probado contra Hotmart real** (faltan cuenta, producto y credenciales). Verifica los nombres de campos con la
documentación vigente de Hotmart antes de salir a producción.

| Evento | Efecto |
|---|---|
| `PURCHASE_APPROVED`, `PURCHASE_COMPLETE` | Matrícula `activa` (se enlaza al usuario por correo, antes o después de registrarse) |
| `PURCHASE_REFUNDED`, `PURCHASE_CHARGEBACK` | `reembolsada` → acceso revocado |
| `PURCHASE_CANCELED`, `SUBSCRIPTION_CANCELLATION` | `revocada` |
| otros | solo se registran |

Garantías probadas en `tests/e2e`: token ausente/falso → 401; evento duplicado ignorado (`hotmart_events.event_id` único);
reembolso revoca descargas y exámenes; nueva compra reactiva.
Panel: `/admin/hotmart` (registro de eventos y simulador, solo con `HOTMART_TEST_MODE=true`, marcado como "prueba").

## Pasos para publicar (requieren decisión y autorización tuya)
1. Crear el producto en Hotmart (nombre, precio de referencia 39 €, política de reembolso, textos legales). **No se ha creado ninguno.**
2. Configuración → Webhook: URL `https://<dominio>/api/hotmart/webhook`; eventos de compra, reembolso y contracargo; copiar el `hottok`.
3. En el servidor: `HOTMART_HOTTOK`, `HOTMART_PRODUCT_ID`, `ENROLLMENT_MODE=hotmart`, `HOTMART_TEST_MODE=false`.
4. Compra de prueba con el modo sandbox de Hotmart; comprobar en `/admin/hotmart` que llega el evento y que el comprador accede tras registrarse con el mismo correo.
5. Configurar la página de acceso post-compra de Hotmart hacia `https://<dominio>/registro`.
6. Revisar IVA, facturación y textos legales (Aviso legal, Privacidad, Términos): **pendientes, no incluidos**.
