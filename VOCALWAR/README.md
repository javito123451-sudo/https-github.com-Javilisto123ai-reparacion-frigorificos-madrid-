# VOCALWAR
Plataforma social musical: canta, aplica AutoTune real con IA/DSP, compite y comparte.

**Estado (todo gratis, sin servicios de pago):**
- Vocal Studio: grabar, AutoTune real, formant, reverb/delay, pista de fondo, exportar WAV, compartir (Web Share).
- API: auth, tomas, competiciones (solo/versus/battle/duo/equipos/diario/torneo) con puntuación de afinación en servidor, rankings, gamificación (XP, niveles, monedas, logros), tienda con monedas virtuales, red social (feed, likes, comentarios, seguidores, perfiles), WebSocket de salas.
- Pendiente: pantallas de la app para competición/social/tienda, vídeo, pagos (requieren tu autorización), proyectos nativos iOS/Android. Ver `docs/`.

## Ejecutar
```bash
npm install
npm test                      # 23 tests DSP + 14 tests API (necesita PostgreSQL, ver abajo)
npm run dev:studio            # http://localhost:5173  (el micrófono requiere localhost o HTTPS)
npm run build:studio && npm -w @vocalwar/studio run e2e   # E2E en Chromium con micrófono simulado

# API (PostgreSQL 16)
createdb vocalwar_test   # usuario/clave por defecto: vocalwar / vocalwar_dev  (o define DATABASE_URL)
npm run dev:api          # migra y arranca en :3001.  JWT_SECRET obligatorio en producción
```
## Móvil (iOS/Android)
`apps/studio` se empaqueta con Capacitor (`npx cap add ios|android`, requiere Xcode / Android Studio). Añadir permiso de micrófono (`NSMicrophoneUsageDescription`, `RECORD_AUDIO`) y plugin Filesystem/Share para guardar el WAV (la descarga por `<a download>` no funciona en WebView).
