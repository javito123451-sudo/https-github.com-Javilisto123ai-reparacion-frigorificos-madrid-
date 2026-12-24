# Simuladores del laboratorio virtual

Implementados en `components/lab/` (React + React Three Fiber) y accesibles en `/campus/laboratorio`.

| # | Simulador | Ruta | Qué hace |
|---|---|---|---|
| 1 | Montaje de tabique | `/campus/laboratorio/montaje` | Pasos ordenados (replanteo → canales → montantes → aislamiento → placa A → atornillado → placa B → juntas); errores explicados si se salta un paso; capas visibles/ocultas; vista de corte; información de cada componente. Al completar, registra el hito y concede puntos (una sola vez). |
| 2 | Calculadora de materiales | `/campus/laboratorio/calculadora` | Lee los parámetros de una **ficha de sistema**. Muestra hipótesis, fórmulas, desperdicio configurable (0 % por defecto), limitaciones y el aviso «estimación educativa». Si la ficha no documenta un dato, **no calcula** esa línea. |
| 3 | Trasdosados | `/campus/laboratorio/trasdosados` | Comparación visual directo vs autoportante, con capas y corte. |
| 4 | Techos | `/campus/laboratorio/techos` | Techo continuo suspendido: capas activables y sección transversal. |

**Regla de oro:** las cotas del modelo 3D son solo visuales. Separaciones, espesores y distancias de tornillos proceden
exclusivamente de la ficha del sistema (`system_sheets`). Las fichas incluidas son DEMO y están marcadas como no verificadas.
Lógica pura de la calculadora: `lib/calculator.ts` (con tests en `tests/unit/calculator.test.ts`).
