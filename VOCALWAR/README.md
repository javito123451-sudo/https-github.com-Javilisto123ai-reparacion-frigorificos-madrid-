# VOCALWAR
Plataforma social musical: canta, aplica AutoTune real con IA/DSP, compite y comparte.

**Estado:** Fase 3 (Vocal Studio) funcional y probada. Fases 4–7: esquema de base de datos listo; lógica pendiente. Ver `docs/`.

## Ejecutar
```bash
npm install
npm test                      # 22 tests DSP + 5 tests API (necesita PostgreSQL, ver abajo)
npm run dev:studio            # http://localhost:5173  (el micrófono requiere localhost o HTTPS)
npm run build:studio && npm -w @vocalwar/studio run e2e   # E2E en Chromium con micrófono simulado

# API (PostgreSQL 16)
createdb vocalwar_test   # usuario/clave por defecto: vocalwar / vocalwar_dev  (o define DATABASE_URL)
npm run dev:api          # migra y arranca en :3001.  JWT_SECRET obligatorio en producción
```
## Móvil (iOS/Android)
`apps/studio` se empaqueta con Capacitor (`npx cap add ios|android`, requiere Xcode / Android Studio). Añadir permiso de micrófono (`NSMicrophoneUsageDescription`, `RECORD_AUDIO`) y plugin Filesystem/Share para guardar el WAV (la descarga por `<a download>` no funciona en WebView).
