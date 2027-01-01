# VOCALWAR
Plataforma social musical: canta, aplica AutoTune real con IA/DSP, compite y comparte.

**Estado (todo gratis, sin servicios de pago):**
- Vocal Studio: grabar, AutoTune real, formant, reverb/delay, pista de fondo, exportar WAV, compartir (Web Share).
- API: auth, tomas, competiciones (solo/versus/battle/duo/equipos/diario/torneo) con puntuación de afinación en servidor, rankings, gamificación (XP, niveles, monedas, logros), tienda con monedas virtuales, red social (feed, likes, comentarios, seguidores, perfiles), WebSocket de salas.
- App: 6 pantallas conectadas a la API (Studio, Feed vertical, Competir + sala en vivo, Ranking/equipos, Tienda, Perfil/logros) con login.
- Vídeo vertical 9:16 generado en el navegador (+ conversión a MP4 en servidor con ffmpeg).
- Torneos de eliminación directa (4/8/16 jugadores, byes, plazos, premios) con cuadro visual.
- Pendiente: pagos (requieren tu autorización), proyectos nativos iOS/Android. Ver `docs/`.

## Probar sin instalar nada
Abre **`vocalwar-studio.html`** con doble clic en Chrome/Edge (un único archivo, funciona sin internet ni servidor). Incluye el Vocal Studio completo; competición/feed/tienda/torneos requieren el servidor (ver abajo). Se regenera con `npm -w @vocalwar/studio run build:standalone`.

## Ejecutar
```bash
npm install
npm test                      # 23 tests DSP + 26 tests API (necesita PostgreSQL, ver abajo)
npm run dev:studio            # http://localhost:5173  (el micrófono requiere localhost o HTTPS)
npm run build:studio && npm -w @vocalwar/studio run e2e   # 2 suites E2E en Chromium (micrófono simulado + API + PostgreSQL). Requiere PostgreSQL en marcha

# API (PostgreSQL 16)
createdb vocalwar_test   # usuario/clave por defecto: vocalwar / vocalwar_dev  (o define DATABASE_URL)
npm run dev:api          # migra y arranca en :3001.  JWT_SECRET obligatorio en producción
```
## Móvil (iOS/Android)
`apps/studio` se empaqueta con Capacitor (`npx cap add ios|android`, requiere Xcode / Android Studio). Añadir permiso de micrófono (`NSMicrophoneUsageDescription`, `RECORD_AUDIO`) y plugin Filesystem/Share para guardar el WAV (la descarga por `<a download>` no funciona en WebView).
