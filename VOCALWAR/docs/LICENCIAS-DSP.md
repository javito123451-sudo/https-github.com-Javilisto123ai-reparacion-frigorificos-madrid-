# Motores DSP y licencias (uso comercial)

> Verificado: `signalsmith-stretch` → licencia **MIT** según metadatos de npm (v1.3.2).
> El resto procede de mi conocimiento de cada proyecto; **antes de lanzar, revisión legal** de cada licencia.

| Motor | Licencia | ¿Uso comercial en app cerrada? | Qué hace | Decisión |
|---|---|---|---|---|
| **Propio (YIN + TD-PSOLA)** — `packages/dsp` | Propio | ✅ Sin restricciones | Detección de pitch, AutoTune, formant | **Usado.** Control total del tiempo de retune, algoritmo 100 % nuestro. |
| Signalsmith Stretch | MIT | ✅ | Time-stretch y pitch-shift de alta calidad (polifónico, con compensación de formantes). **No corrige afinación**: necesita un objetivo externo. | Candidato para transposición de pistas/coros y "Voz grave/aguda". No es necesario para AutoTune. |
| Rubber Band | GPL-2+ / comercial de pago | ❌ Solo con licencia comercial (Breakfast Quay) | Time-stretch/pitch-shift | Descartado (coste/copyleft). |
| SoundTouch | LGPL-2.1 | ⚠️ Posible con enlace dinámico; en iOS (enlace estático) es problemático | Pitch-shift/tempo | Descartado. |
| Superpowered | Propietaria (gratis bajo condiciones) | ⚠️ Depende de contrato | SDK de audio móvil | Descartado (dependencia de proveedor). |
| WORLD vocoder | BSD modificada | ✅ | Análisis/síntesis de voz (F0, envolvente, aperiodicidad) | Alternativa futura para mejor calidad en voces con mucho ruido. |
| CREPE / pYIN | MIT / GPL (Vamp pYIN) | CREPE ✅, pYIN-Vamp ❌ | Detección de pitch (ML / probabilística) | CREPE (TF.js/ONNX) sería mejora futura del detector. |
| aubio, Praat | GPL | ❌ | Pitch | Descartados. |

## Autotune ≠ pitch shift
Un **pitch shifter** mueve toda la señal una cantidad fija. **AutoTune**:
1. mide el pitch en cada instante (YIN),
2. lo compara con la nota más cercana de la escala elegida,
3. calcula una corrección **distinta en cada instante** que converge a la nota con una constante de tiempo (*Retune Speed*),
4. reinyecta la variación natural (*Humanize*),
5. aplica esa razón variable en el tiempo con PSOLA, que preserva el timbre (formantes).

Los tests lo demuestran: tres notas con desafinaciones distintas (+30¢, −25¢, +12¢) acaban todas exactas, y una voz ya afinada no se altera.
