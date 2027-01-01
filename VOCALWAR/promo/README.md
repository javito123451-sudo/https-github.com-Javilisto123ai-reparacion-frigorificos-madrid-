# Vídeo promocional
`vocalwar-promo.mp4` (1080×1920, 26 s). Todo se genera con código, sin servicios externos ni costes:
- `build-audio.ts`: música sintética + voz de demostración antes/después con el DSP de VOCALWAR (`cd promo && npx tsx build-audio.ts`).
- `promo.html` + `build.ts`: escenas animadas con capturas reales de la app, renderizadas fotograma a fotograma y codificadas con ffmpeg (`npx tsx build.ts`).
- `assets/shot-*.png`: capturas reales (las genera `apps/studio/e2e/app.e2e.ts`).
La voz es **sintética** (así consta en el propio vídeo). Dice «Próximamente»: no promete disponibilidad en tiendas.
