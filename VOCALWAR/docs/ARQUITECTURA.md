# Arquitectura VOCALWAR

```
VOCALWAR/
├─ packages/dsp        Núcleo DSP en TypeScript puro (YIN, AutoTune PSOLA, formant, delay, reverb, WAV). 22 tests.
├─ apps/studio         App Vocal Studio: React + Vite. Mismo código en web y móvil (Capacitor).
├─ apps/api            Backend Fastify + PostgreSQL 16 (auth JWT, tomas de audio, migraciones). 5 tests.
└─ docs
```

## Decisiones clave (ADR resumidos)
| # | Decisión | Motivo | Alternativas descartadas |
|---|---|---|---|
| 1 | **App web/PWA empaquetada con Capacitor** para iOS y Android | Un solo código; Web Audio + AudioWorklet funcionan en WKWebView y Android WebView; iteración rápida | Flutter/React Native: DSP de voz en nativo = 2 implementaciones (Swift/Kotlin) o FFI; no hay Xcode/Flutter en este entorno para probarlas |
| 2 | **DSP propio en TypeScript**, aislado en `packages/dsp` | Testeable en Node, cero licencias, reutilizable en web, móvil y servidor (puntuación de competiciones) | Rubber Band (GPL), SoundTouch (LGPL) |
| 3 | **Procesado offline en Web Worker** (grabar → procesar → escuchar) | Calidad máxima y UI fluida; el tiempo real con monitorización requiere latencia <20 ms, que el WebView móvil no garantiza | Procesado en vivo (fase posterior, con Oboe/AAudio y AVAudioEngine nativos) |
| 4 | **PCM crudo vía AudioWorklet**, sin AGC/eco/NS | El procesado del navegador destruye el canto y el detector | MediaRecorder (códec con pérdidas) |
| 5 | **PostgreSQL** con migraciones SQL versionadas y transaccionales | Relacional: social, rankings, economía virtual con integridad (`coins >= 0`) | NoSQL |
| 6 | **Fastify + JWT + bcrypt + zod + rate limit** | Rápido, tipado, ecosistema WebSocket (`@fastify/websocket`) | Express |
| 7 | **Almacenamiento tras interfaz `Storage`** (hoy disco) | Cambiar a S3/R2/Cloudflare sin tocar rutas | — |
| 8 | **WebSockets** para versus/battles en vivo (Fase 4) | Salas y presencia en tiempo real | Polling |
| 9 | Vídeo/transcodificación con **ffmpeg en el servidor** (Fase 5) | Ya disponible; cola de trabajos con Postgres (`SKIP LOCKED`) sin Redis al inicio | Servicio gestionado de pago |
| 10 | Pagos: **solo esquema** (`subscriptions`); proveedor sin activar | Requiere tu autorización (RevenueCat/Stripe + reglas de Apple/Google) | — |

## Esquema de datos (migraciones 001–004)
users, takes · posts, likes, comments, follows · teams, competitions (solo/versus/battle/duet/team/daily/tournament), entries · player_stats, xp_events, achievements, shop_items, inventory, subscriptions.

## Flujo del Vocal Studio
micrófono → AudioWorklet (PCM) → Worker: YIN → plan de corrección (escala + retune + humanize) → PSOLA (+formant) → delay → reverb → limitador → reproducción / WAV 16-24 bit.
