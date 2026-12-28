# Animaciones técnicas

- `tabique.ts`: definición de las 12 escenas (narración, cámara, estado de cada capa). Fuente única.
- `GUION_VIDEO_tabique.md`: guion generado para producción de vídeo con herramientas audiovisuales.
- Reproductor 3D interactivo: `components/three/TabiqueAnimation.tsx` (React Three Fiber). Narración opcional con la voz del navegador.

Regenerar el guion: `npm run generate:assets`.

## Vídeo renderizado de la lección 1
`M1L1_Animacion_Que_es_el_sistema_PYL.mp4` (1280×720, 12 fps, ≈ 2 min 51 s): captura fotograma a fotograma de la animación 3D del campus
con subtítulos, tarjeta de título/cierre y narración sintetizada en español neutro (voz de IA; escenas 1-5 y 7-11).
**Las escenas 6 (aislamiento) y 12 (cierre) no tienen voz** porque se agotó la cuota de la cuenta de síntesis de voz; llevan los subtítulos. 
Para completarlas: generar `s06.mp3` y `s12.mp3` con el texto de `tabique.ts` y ejecutar
`python3 scripts/make_video.py <frames> <audios> <salida.mp4>` (los fotogramas se capturan con la animación en `/campus/leccion/1`).
Limitaciones: 12 fps, cámara fija por escena (en las escenas 8 y 10 el plano es de cerca y se ve poco), voz de IA, sin música.
El contenido sigue pendiente de revisión técnica por un profesional.

## Reel de venta (90 s, vertical)
- `PLADUR360_Reel_90s.mp4`: con narración de IA (voz «Alvaro», ElevenLabs). `PLADUR360_Reel_90s_sin_voz.mp4`: sin audio.
- Pasos: `node scripts/record_reel.js <clips>` (graba pantalla real) → `python3 scripts/make_reel.py <clips> <salida>` → `python3 scripts/mix_reel_audio.py <reel> <voces> <salida>`.
- El vídeo de la lección 1 ya tiene voz en las 12 escenas.
