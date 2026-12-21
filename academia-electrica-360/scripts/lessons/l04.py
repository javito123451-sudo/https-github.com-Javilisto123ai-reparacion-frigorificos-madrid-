from write_lessons import mk_order
from lessons.l02 import q, S
D = "courses/electricidad-desde-cero/modulo-01/leccion-04"
HINT = {"unit": None, "hint": "Escribe solo el número, sin espacios ni separador de miles. Puedes usar coma decimal."}
def calc(prompt, unit, value, expl, topic, pts=1, tol=1): return q("calc", prompt, {"unit": unit, "hint": HINT["hint"]}, {"value": value, "tolerancePct": tol}, expl, topic, pts)

slides = [
 S("portada", "Lección 4 · Unidades y prefijos del Sistema Internacional", ["Electricidad desde cero · Módulo 1", "Leer y escribir cualquier valor eléctrico"],
   "Bienvenido a la última lección del módulo uno. Hasta ahora has conocido la tensión, la intensidad, la resistencia y el circuito. Hoy aprenderás el lenguaje con el que se expresan todas esas magnitudes: las unidades del Sistema Internacional y sus prefijos. Parece un tema menor, pero la mayoría de los errores de cálculo en electricidad no vienen de la teoría, sino de confundir miliamperios con amperios o kiloohmios con ohmios.", "00-portada-04"),
 S("objetivos", "Qué vas a aprender", ["Qué es el Sistema Internacional de Unidades", "Unidades eléctricas básicas y sus símbolos", "Prefijos: kilo, mega, mili, micro", "Convertir entre múltiplos y submúltiplos", "Evitar los errores más frecuentes"],
   "Al terminar esta lección sabrás qué es el Sistema Internacional de Unidades y cuáles son las unidades de las magnitudes eléctricas que ya conoces. Dominarás los prefijos más habituales y sabrás convertir valores de un prefijo a otro. Y conocerás los errores más frecuentes, para no cometerlos. Tendrás además un laboratorio virtual donde el simulador de ley de Ohm te deja elegir miliamperios y kiloohmios."),
 S("si", "El Sistema Internacional de Unidades", ["Sistema de unidades de uso mundial en ciencia y técnica", "Siete unidades básicas; el resto se derivan de ellas", "Escribir bien una unidad evita errores"],
   "El Sistema Internacional de Unidades, abreviado SI, es el sistema de medida que se utiliza en ciencia y técnica en casi todo el mundo. Parte de siete unidades básicas, entre ellas el segundo para el tiempo y el amperio para la intensidad de corriente, y el resto de unidades se derivan de ellas. Usar un sistema común permite que un técnico en un país entienda las medidas de otro. Por eso es tan importante escribir correctamente cada unidad y su símbolo."),
 S("unidades", "Unidades eléctricas básicas", ["Tensión: voltio (V)", "Intensidad: amperio (A)", "Resistencia: ohmio (Ω)", "Carga: culombio (C) · Tiempo: segundo (s)", "Potencia: vatio (W) · Energía: julio (J)"],
   "Estas son las unidades que más vas a usar. La tensión se mide en voltios, con símbolo V mayúscula. La intensidad, en amperios, A mayúscula. La resistencia, en ohmios, con la letra griega omega mayúscula. La carga, en culombios, C. El tiempo, en segundos, con s minúscula. Y avanzando en el curso conocerás la potencia, en vatios, y la energía, en julios. Observa que los símbolos de unidades que provienen de nombres de personas se escriben con mayúscula, como V de Volta o A de Ampère, mientras que el segundo se escribe con minúscula."),
 S("prefijos", "Prefijos más habituales", ["giga G = 10⁹ · mega M = 10⁶ · kilo k = 10³", "mili m = 10⁻³ · micro µ = 10⁻⁶ · nano n = 10⁻⁹", "Cada paso de la escalera multiplica o divide por 1 000"],
   "Los valores eléctricos pueden ser enormes o diminutos, así que se usan prefijos. Kilo, con k minúscula, significa mil. Mega, con M mayúscula, significa un millón. Giga significa mil millones. En el otro sentido, mili, con m minúscula, significa una milésima; micro, con la letra griega mu, una millonésima; y nano, una milmillonésima. Cada escalón de la escalera multiplica o divide por mil. Fíjate en que la diferencia entre m minúscula y M mayúscula es de mil millones de veces: es el error más grave que puedes cometer.", "11-prefijos"),
 S("conversion", "Cómo convertir", ["Para pasar a la unidad base: multiplica o divide por 1 000 por cada escalón", "mA → A: dividir entre 1 000", "kΩ → Ω: multiplicar por 1 000", "Comprueba que el resultado tiene sentido"],
   "Convertir es muy sencillo si piensas en la escalera. Para pasar de miliamperios a amperios, divides entre mil, porque un amperio contiene mil miliamperios. Para pasar de kiloohmios a ohmios, multiplicas por mil, porque un kiloohmio contiene mil ohmios. Siempre que termines una conversión, comprueba que el resultado tiene sentido: si conviertes a una unidad mayor, el número debe hacerse más pequeño; si conviertes a una unidad menor, el número debe hacerse más grande.", "11-prefijos"),
 S("ejemplos", "Ejemplos resueltos", ["250 mA = 0,25 A", "4,7 kΩ = 4 700 Ω", "1 500 mV = 1,5 V", "470 µA = 0,00047 A = 0,47 mA"],
   "Veamos ejemplos. Doscientos cincuenta miliamperios son cero coma veinticinco amperios, porque dividimos entre mil. Cuatro coma siete kiloohmios son cuatro mil setecientos ohmios, porque multiplicamos por mil. Mil quinientos milivoltios son uno coma cinco voltios. Y cuatrocientos setenta microamperios son cero coma cero cero cero cuatrocientos setenta y siete amperios, o lo que es lo mismo, cero coma cuarenta y siete miliamperios. Practica cada uno en voz alta hasta que te resulte natural."),
 S("cientifica", "Notación científica", ["Se escribe un número como a × 10ⁿ", "4 700 Ω = 4,7 × 10³ Ω", "0,00047 A = 4,7 × 10⁻⁴ A", "Los prefijos son un atajo de la notación científica"],
   "Otra forma de escribir números muy grandes o muy pequeños es la notación científica, que usa potencias de diez. Cuatro mil setecientos ohmios son cuatro coma siete por diez a la tres. Cuarenta y siete diezmilésimas de amperio son cuatro coma siete por diez a la menos cuatro. Verás que los prefijos no son más que un atajo para no escribir las potencias de diez: kilo es diez a la tres, mili es diez a la menos tres, y así sucesivamente. Tu calculadora y el laboratorio virtual manejan ambos formatos."),
 S("errores", "Errores frecuentes", ["m (mili) ≠ M (mega)", "k es minúscula; K no es el prefijo de kilo", "Escribir A, V u Ω sin el prefijo cuando lo había", "Olvidar convertir antes de calcular"],
   "Los errores más frecuentes son estos. Confundir mili con mega: una m minúscula o una M mayúscula cambian el valor mil millones de veces. Escribir kilo con mayúscula, cuando el símbolo correcto es k minúscula. Dejar un valor sin su prefijo, por ejemplo escribir veinte amperios cuando eran veinte miliamperios. Y olvidar convertir las unidades antes de calcular: si una resistencia está en kiloohmios y la tensión en voltios, la intensidad saldrá en miliamperios, y debes tenerlo en cuenta."),
 S("laboratorio", "Practica en el laboratorio virtual", ["Entra en Laboratorio virtual → Ley de Ohm", "Prueba el selector A / mA y Ω / kΩ", "Observa cómo cambia el desarrollo del cálculo"],
   "En el laboratorio virtual, el simulador de la ley de Ohm te deja introducir las intensidades en amperios o miliamperios y las resistencias en ohmios o kiloohmios. Prueba con doce voltios y dos kiloohmios, observa el resultado y fíjate en cómo se desarrolla la cuenta paso a paso. Cambia después a miliamperios y comprueba que el resultado es coherente. Es una forma excelente de interiorizar las conversiones.", "04-corriente"),
 S("seguridad", "Seguridad: leer valores no es manipular", ["Lección teórica y educativa", "Una unidad bien leída no hace seguro un equipo", "No manipules instalaciones ni aparatos conectados", "Trabajos reales: profesionales cualificados"],
   "Una última advertencia. Saber leer valores y convertir unidades es una competencia teórica; no te capacita para intervenir en instalaciones o aparatos conectados. Las placas de características y los datos técnicos de un equipo los interpretan, y los equipos los manipulan, profesionales cualificados y habilitados, conforme a la normativa vigente. Esta academia ofrece formación teórica y educativa.", "07-seguridad"),
 S("resumen", "Resumen", ["V, A, Ω, C, s, W, J", "k = 10³ · M = 10⁶ · G = 10⁹ · m = 10⁻³ · µ = 10⁻⁶ · n = 10⁻⁹", "Convierte multiplicando o dividiendo por 1 000 por escalón", "m ≠ M: cuidado con la mayúscula"],
   "Repasemos. Las unidades básicas son el voltio, el amperio, el ohmio, el culombio y el segundo, y más adelante el vatio y el julio. Los prefijos kilo, mega y giga multiplican por mil, un millón y mil millones; mili, micro y nano dividen entre mil, un millón y mil millones. Convierte siempre por escalones de mil y comprueba que el resultado tiene sentido. Y cuidado con confundir la m minúscula con la M mayúscula.", "08-resumen"),
 S("cierre", "Has completado el módulo 1", ["1. Repasa los apuntes y descarga el manual", "2. Haz la actividad con conversiones", "3. Practica en el laboratorio virtual", "4. Realiza el examen de 10 preguntas"],
   "Has completado la última clase del módulo uno. Repasa los apuntes, haz la actividad con conversiones y realiza el examen. En el siguiente módulo estudiaremos la ley de Ohm, la potencia y la energía eléctrica, y todo lo que has aprendido aquí te servirá de base. Gracias por estudiar con nosotros.", "00-portada-04"),
]

notes = """## 1. El Sistema Internacional de Unidades (SI)

El **SI** es el sistema de medida de uso mundial en ciencia y técnica. Parte de siete unidades básicas (entre ellas el **segundo** y el **amperio**); las demás se derivan de ellas. Escribir bien unidades y símbolos evita errores.

## 2. Unidades eléctricas

| Magnitud | Símbolo de la magnitud | Unidad | Símbolo |
|---|---|---|---|
| Tensión | V | voltio | V |
| Intensidad | I | amperio | A |
| Resistencia | R | ohmio | Ω |
| Carga | Q | culombio | C |
| Tiempo | t | segundo | s |
| Potencia | P | vatio | W |
| Energía | E | julio | J |

Los símbolos de unidades que provienen de nombres de personas llevan mayúscula (V, A, W, J, C); el segundo, minúscula (s).

## 3. Prefijos

![Escalera de prefijos](/illustrations/11-prefijos.svg)

| Prefijo | Símbolo | Factor |
|---|---|---|
| giga | G | 10⁹ (1 000 000 000) |
| mega | **M** (mayúscula) | 10⁶ (1 000 000) |
| kilo | **k** (minúscula) | 10³ (1 000) |
| — | — | 1 |
| mili | **m** (minúscula) | 10⁻³ (0,001) |
| micro | µ | 10⁻⁶ (0,000 001) |
| nano | n | 10⁻⁹ |

> **Cuidado:** m (mili) y M (mega) se diferencian por un factor de mil millones.

## 4. Cómo convertir

Cada escalón de la escalera multiplica o divide por **1 000**.

- **mA → A:** dividir entre 1 000. **250 mA = 0,25 A**
- **kΩ → Ω:** multiplicar por 1 000. **4,7 kΩ = 4 700 Ω**
- **mV → V:** dividir entre 1 000. **1 500 mV = 1,5 V**
- **µA → mA:** dividir entre 1 000. **470 µA = 0,47 mA = 0,00047 A**

> **Comprobación.** Al pasar a una unidad **mayor**, el número se hace **menor**; al pasar a una unidad **menor**, el número se hace **mayor**.

## 5. Notación científica

Se escribe un número como **a × 10ⁿ**.

- 4 700 Ω = 4,7 × 10³ Ω
- 0,00047 A = 4,7 × 10⁻⁴ A

Los prefijos son un atajo de las potencias de diez.

## 6. Errores frecuentes

1. Confundir **m** y **M**.
2. Escribir **K** en lugar de **k** para kilo.
3. Omitir el prefijo de un valor.
4. No convertir las unidades **antes** de calcular.

## 7. Practica en el laboratorio virtual

*Laboratorio virtual → Ley de Ohm*: usa los selectores **A / mA** y **Ω / kΩ** y observa el desarrollo del cálculo.

## 8. Seguridad

> **Aviso.** Esta lección es **teórica y educativa**. Saber leer valores no te capacita para intervenir en instalaciones o aparatos conectados. Los trabajos reales los realizan profesionales cualificados y habilitados.

![Seguridad eléctrica](/illustrations/07-seguridad.svg)

## 9. Resumen

1. Unidades: voltio (V), amperio (A), ohmio (Ω), culombio (C), segundo (s), vatio (W), julio (J).
2. k = 10³, M = 10⁶, G = 10⁹; m = 10⁻³, µ = 10⁻⁶, n = 10⁻⁹.
3. Convierte por escalones de 1 000 y comprueba que el resultado tiene sentido.
4. Cuidado con m y M.
"""

glossary = [
 {"term": "Sistema Internacional de Unidades (SI)", "definition": "Sistema de unidades de uso mundial en ciencia y técnica, basado en siete unidades básicas."},
 {"term": "Unidad básica", "definition": "Cada una de las siete unidades fundamentales del SI. Las demás unidades se derivan de ellas."},
 {"term": "Culombio (C)", "definition": "Unidad de carga eléctrica. 1 A equivale a 1 C/s."},
 {"term": "Segundo (s)", "definition": "Unidad de tiempo del SI. Su símbolo se escribe con minúscula."},
 {"term": "Vatio (W)", "definition": "Unidad de potencia. Se estudiará en el módulo 2."},
 {"term": "Julio (J)", "definition": "Unidad de energía. 1 V equivale a 1 J por cada culombio."},
 {"term": "Prefijo", "definition": "Parte que se antepone al símbolo de una unidad para indicar un múltiplo o submúltiplo (por ejemplo kilo, mili)."},
 {"term": "Kilo (k)", "definition": "Prefijo que multiplica por 1 000 (10³). Se escribe con k minúscula."},
 {"term": "Mega (M)", "definition": "Prefijo que multiplica por 1 000 000 (10⁶). Se escribe con M mayúscula."},
 {"term": "Mili (m)", "definition": "Prefijo que divide entre 1 000 (10⁻³). Se escribe con m minúscula."},
 {"term": "Micro (µ)", "definition": "Prefijo que divide entre 1 000 000 (10⁻⁶). Se representa con la letra griega mu."},
 {"term": "Notación científica", "definition": "Forma de escribir un número como a × 10ⁿ."},
 {"term": "Conversión de unidades", "definition": "Expresar un mismo valor con otro prefijo, multiplicando o dividiendo por potencias de 1 000."},
]

activity = {"kind": "activity", "title": "Actividad: unidades y conversiones", "intro": "Ocho ejercicios de práctica. Se corrigen al instante, puedes repetirlos las veces que quieras y cada uno explica la respuesta. Necesitas un 60 % para darla por superada.", "pass_percent": 60, "max_attempts": 0, "questions": [
 q("match", "Relaciona cada prefijo con su factor.", {"left": ["kilo (k)", "mega (M)", "mili (m)", "micro (µ)"], "right": ["10³", "10⁶", "10⁻³", "10⁻⁶"]}, {"pairs": [0, 1, 2, 3]}, "kilo 10³, mega 10⁶, mili 10⁻³ y micro 10⁻⁶.", "Prefijos", 4),
 calc("Convierte 250 mA a amperios.", "A", 0.25, "250 / 1 000 = 0,25 A.", "Conversión de unidades", 2),
 calc("Convierte 4,7 kΩ a ohmios.", "Ω", 4700, "4,7 × 1 000 = 4 700 Ω.", "Conversión de unidades", 2),
 calc("Convierte 1 500 mV a voltios.", "V", 1.5, "1 500 / 1 000 = 1,5 V.", "Conversión de unidades", 2),
 q("tf", "El símbolo correcto de kilo es la K mayúscula.", {}, {"correct": False}, "Falso. Kilo se escribe con k minúscula; M mayúscula es mega.", "Errores frecuentes"),
 q("mcq", "¿Qué valor es mayor?", {"options": ["5 mA", "5 A", "5 µA", "5 nA"]}, {"correct": 1}, "5 A es mil veces 5 mA, un millón de veces 5 µA y mil millones de veces 5 nA.", "Prefijos"),
 q("fill", "Completa.", {"text": "Al pasar a una unidad {0}, el número se hace {1}.", "blanks": [{"options": ["mayor", "menor"]}, {"options": ["menor", "mayor"]}]}, {"answers": [0, 0]}, "Por ejemplo 1 000 mA = 1 A: la unidad es mayor y el número menor.", "Conversión de unidades", 2),
 calc("Convierte 0,003 A a miliamperios.", "mA", 3, "0,003 × 1 000 = 3 mA.", "Conversión de unidades", 2),
]}

exam = {"kind": "exam", "title": "Examen de la lección 4: Unidades y prefijos del Sistema Internacional", "intro": "Diez preguntas. Nota mínima para aprobar: 70 %. Dispones de 3 intentos; cuenta la mejor nota. Tras cada intento verás la corrección completa y un repaso recomendado.", "pass_percent": 70, "max_attempts": 3, "questions": [
 q("match", "Relaciona cada magnitud con su unidad del SI.", {"left": ["Tensión", "Intensidad", "Resistencia", "Carga"], "right": ["Voltio (V)", "Amperio (A)", "Ohmio (Ω)", "Culombio (C)"]}, {"pairs": [0, 1, 2, 3]}, "Tensión: V; intensidad: A; resistencia: Ω; carga: C.", "Unidades eléctricas", 1),
 q("mcq", "¿Qué factor representa el prefijo mega (M)?", {"options": ["10³", "10⁶", "10⁻³", "10⁹"]}, {"correct": 1}, "Mega = 10⁶ = un millón.", "Prefijos"),
 q("mcq", "¿Qué factor representa el prefijo mili (m)?", {"options": ["10⁻³", "10⁻⁶", "10³", "10⁶"]}, {"correct": 0}, "Mili = 10⁻³ = una milésima.", "Prefijos"),
 calc("Convierte 470 mA a amperios.", "A", 0.47, "470 / 1 000 = 0,47 A.", "Conversión de unidades"),
 calc("Convierte 2,2 kΩ a ohmios.", "Ω", 2200, "2,2 × 1 000 = 2 200 Ω.", "Conversión de unidades"),
 calc("Convierte 3 500 mV a voltios.", "V", 3.5, "3 500 / 1 000 = 3,5 V.", "Conversión de unidades"),
 calc("Convierte 0,0005 A a microamperios.", "µA", 500, "0,0005 A = 0,5 mA = 500 µA.", "Conversión de unidades", 1, 1),
 q("tf", "5 mA y 5 MA representan el mismo valor.", {}, {"correct": False}, "Falso. m es mili (10⁻³) y M es mega (10⁶): difieren en mil millones de veces.", "Errores frecuentes"),
 q("fill", "Completa la escritura correcta de símbolos.", {"text": "El símbolo de kilo es {0}, el de mega es {1} y el del segundo es {2}.", "blanks": [{"options": ["k", "K", "kk"]}, {"options": ["m", "M", "MM"]}, {"options": ["s", "S", "sg"]}]}, {"answers": [0, 1, 0]}, "kilo = k (minúscula), mega = M (mayúscula) y segundo = s (minúscula).", "Errores frecuentes", 1),
 q("case", "Caso práctico: lectura de valores", {"scenario": "En un ejercicio del simulador, una resistencia tiene 2 kΩ y la tensión es de 12 V. Un compañero anota «I = 6 A» al calcular V/R con 12/2. ¿Qué debes responderle?", "options": ["Que está bien: 12 dividido entre 2 es 6 A.", "Que olvidó convertir: 2 kΩ son 2 000 Ω y 12 / 2 000 = 0,006 A = 6 mA.", "Que la unidad correcta es el culombio.", "Que da igual, el simulador lo corrige."]}, {"correct": 1}, "Antes de calcular hay que convertir: 2 kΩ = 2 000 Ω; I = 12 / 2 000 = 0,006 A = 6 mA. (La ley de Ohm la estudiarás en detalle en el módulo 2.)", "Conversión de unidades"),
]}

LESSON = {"slug": "unidades-y-prefijos", "dir": D, "num": 4, "title": "Unidades y prefijos del Sistema Internacional", "objectives": ["Explicar qué es el Sistema Internacional de Unidades.", "Nombrar las unidades eléctricas básicas y sus símbolos.", "Usar los prefijos k, M, G, m, µ, n.", "Convertir entre múltiplos y submúltiplos.", "Evitar los errores más frecuentes (m frente a M)."], "slides": slides, "notes": notes, "glossary": glossary, "activity": activity, "exam": exam,
 "resources": [
  {"title": "Manual de la lección 4 (PDF)", "kind": "pdf", "file": "manuales/leccion-04-unidades-y-prefijos.pdf", "mime": "application/pdf"},
  {"title": "Presentación de la lección 4 (PowerPoint)", "kind": "pptx", "file": "presentaciones/leccion-04-unidades-y-prefijos.pptx", "mime": "application/vnd.openxmlformats-officedocument.presentationml.presentation"},
  {"title": "Guion del profesor y narración (PDF)", "kind": "pdf", "file": "manuales/leccion-04-guion-y-narracion.pdf", "mime": "application/pdf"},
  {"title": "Solucionario del examen (PDF — solo personal docente)", "kind": "pdf", "file": "evaluaciones/leccion-04-solucionario.pdf", "mime": "application/pdf", "staffOnly": True}]}
