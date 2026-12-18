# Cómo probar «¿Me engañan?» en tu ordenador

## 1. Requisitos
- Python 3.11 o superior (https://www.python.org/downloads/). En Windows, marca «Add Python to PATH» al instalarlo.
- Opcional pero recomendable: una clave de la API de OpenAI (https://platform.openai.com/api-keys). Sin clave funciona en «modo reglas».

## 2. Arrancar
1. Descarga el repositorio (en GitHub: botón verde **Code → Download ZIP**, rama `claude/fraud-detection-ai-platform-wafdae`) y descomprímelo.
2. **Mac/Linux:** abre una terminal en esa carpeta y ejecuta `./iniciar.sh`.
   **Windows:** haz doble clic en `iniciar.bat`.
3. Pega tu clave de OpenAI cuando la pida (o pulsa Enter para omitirla). No se guarda en ningún fichero.
4. Abre **http://127.0.0.1:8000** en el navegador. El chip de arriba dice «IA conectada · OpenAI gpt-4o» si la clave funciona, o «Modo reglas» si no.

## 3. Probarlo en el móvil (misma wifi)
Arranca con `HOST=0.0.0.0 ./iniciar.sh` (Windows: antes `set HOST=0.0.0.0`) y abre en el móvil `http://<IP-de-tu-ordenador>:8000`.
La cámara del móvil solo funciona por HTTPS o en localhost; para eso hay que desplegarlo (ver `docs/` y la propuesta de alojamiento).

## 4. Qué probar
- **Mensaje:** pega «Hazme una señal de 50€ por Bizum ahora mismo, es urgente» → riesgo alto. Pega un anuncio normal → riesgo bajo.
- **Enlace:** `https://wallapop-envios.top/pago` → dominio que imita a Wallapop.
- **Producto:** elige Reloj, marca Rolex, precio 100, describe «me lo ofrece un desconocido por la calle» → guía de comprobación.
- **Cuenta:** crea una cuenta, genera una clave de API, descarga un PDF.
- **Administración:** arranca con `FG_ADMIN_EMAIL=tu@email.com`, regístrate con ese email y abre `/admin.html`.

## 5. Dónde está la página
Es HTML/CSS/JS sencillo, sin compilar: `fraudguard/static/index.html` (estructura), `styles.css` (diseño), `app.js` (lógica),
`admin.html` + `admin.js` (panel). La sirve el propio servidor en `/`; la API está en `/api/...` (documentación en `/api/docs`).
Abrir `index.html` suelto con doble clic **no funciona**: necesita el servidor.
