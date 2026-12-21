from write_lessons import mk_order
D = "courses/electricidad-desde-cero/modulo-01/leccion-02"
def q(type, prompt, data, solution, explanation, topic, points=1): return {"type": type, "prompt": prompt, "points": points, "review_topic": topic, "data": data, "solution": solution, "explanation": explanation}
S = lambda id, title, bullets, narration, visual=None: {"id": id, "title": title, "bullets": bullets, "narration": narration, "visual": visual}

slides = [
 S("portada", "Lección 2 · Tensión, intensidad y resistencia", ["Electricidad desde cero · Módulo 1", "Magnitudes eléctricas fundamentales"],
   "Bienvenido de nuevo a Academia Eléctrica 360. En la lección anterior viste qué es la electricidad: cargas, átomos y corriente. Hoy damos un paso más: vamos a ponerle nombre y medida a lo que ocurre en un circuito. Aprenderás tres magnitudes que vas a usar en absolutamente todo el curso: la tensión, la intensidad y la resistencia. Si las comprendes bien ahora, todo lo que viene después, empezando por la ley de Ohm, te resultará natural.", "00-portada-02"),
 S("objetivos", "Qué vas a aprender", ["Qué es la tensión y cómo se mide", "Qué es la intensidad de corriente", "Qué es la resistencia y de qué depende", "Una analogía con el agua para entenderlas", "Cómo se relacionan las tres, de forma cualitativa"],
   "Al terminar esta lección podrás explicar con palabras sencillas qué son la tensión, la intensidad y la resistencia, y con qué unidades se miden. Entenderás de qué depende la resistencia de un cable, y verás cómo las tres magnitudes se influyen entre sí. Empezaremos con una analogía hidráulica, que es una herramienta muy útil para formarse una imagen mental. Recuerda que es solo una analogía: ayuda a entender, pero no sustituye a las leyes de la electricidad."),
 S("analogia", "Una analogía con el agua", ["Tensión ≈ desnivel o presión del agua", "Intensidad ≈ caudal: cuánta agua pasa por segundo", "Resistencia ≈ estrechamiento de la tubería"],
   "Imagina un depósito de agua elevado conectado a una tubería. El desnivel del depósito empuja el agua: eso se parece a la tensión eléctrica, el empuje que mueve las cargas. El caudal, es decir, la cantidad de agua que pasa por la tubería cada segundo, se parece a la intensidad de corriente. Y un tramo estrecho de tubería, que dificulta el paso del agua, se parece a la resistencia eléctrica. Con más desnivel, pasa más agua; con una tubería más estrecha, pasa menos. Guarda esta imagen, porque vamos a volver a ella.", "09-analogia-agua"),
 S("tension", "Tensión eléctrica", ["Es el «empuje» que mueve las cargas", "Se llama también diferencia de potencial", "Símbolo: V · Unidad: voltio (V)", "1 V = 1 julio por cada culombio"],
   "La tensión eléctrica, también llamada diferencia de potencial, es la energía que se transfiere a cada unidad de carga entre dos puntos de un circuito. Dicho de forma sencilla, es el empuje que pone en movimiento a los electrones. Se representa con la letra V y se mide en voltios. Un voltio equivale a un julio de energía por cada culombio de carga. Fíjate en que la tensión siempre se define entre dos puntos: no tiene sentido hablar de la tensión de un solo punto, sino de la tensión entre un punto y otro."),
 S("tension-valores", "¿De dónde sale la tensión?", ["Pilas, baterías, generadores...", "Pila pequeña típica: 1,5 V", "Batería de automóvil: 12 V nominales", "Red doméstica en España: 230 V en corriente alterna"],
   "La tensión la proporciona una fuente: una pila, una batería, un generador o, en casa, la red eléctrica. Algunos valores de referencia: una pila cilíndrica común ofrece 1,5 voltios; la batería de un automóvil, unos 12 voltios nominales; y la red doméstica en España es de 230 voltios en corriente alterna. Que te los cuente no significa que puedas probarlos: las tensiones bajas de pilas pequeñas son seguras para experimentar, pero la red doméstica puede causar daños graves y solo deben trabajar con ella profesionales cualificados."),
 S("intensidad", "Intensidad de corriente", ["Cantidad de carga que pasa por segundo", "I = Q / t", "Símbolo: I · Unidad: amperio (A)", "1 A = 1 C/s"],
   "La intensidad de corriente mide cuánta carga eléctrica atraviesa una sección del conductor cada segundo. Se calcula con la fórmula I igual a Q dividido entre t, donde Q es la carga en culombios y t el tiempo en segundos. Se representa con la letra I y su unidad es el amperio, que equivale a un culombio por segundo. Si por un cable pasan veinte culombios en cuatro segundos, la intensidad es de veinte entre cuatro: cinco amperios. Es el caudal de la analogía del agua, trasladado al mundo eléctrico.", "04-corriente"),
 S("sentido", "Sentido de la corriente", ["Sentido convencional: del polo + al polo −", "Los electrones se mueven al revés: de − a +", "Es una convención histórica; los cálculos no cambian"],
   "Hay un detalle que suele confundir al principio: el sentido de la corriente. Por convención histórica, se dice que la corriente va del polo positivo al negativo. Sin embargo, en los metales las cargas que realmente se mueven son los electrones, que tienen carga negativa y circulan en sentido contrario. No te preocupes: se usa siempre el sentido convencional y todos los cálculos funcionan igual. Lo importante es que la corriente necesita un circuito cerrado y una fuente que la impulse."),
 S("resistencia", "Resistencia eléctrica", ["Oposición de un material al paso de la corriente", "Símbolo: R · Unidad: ohmio (Ω)", "Todo conductor real tiene algo de resistencia", "Una resistencia limita la corriente"],
   "La resistencia eléctrica es la oposición que presenta un material al paso de la corriente. Se representa con la letra R y se mide en ohmios, cuyo símbolo es la letra griega omega mayúscula. Todos los conductores reales tienen alguna resistencia, aunque sea pequeña. Y existen componentes, llamados precisamente resistencias, que se fabrican para limitar la corriente en un circuito. Siguiendo la analogía, es el estrechamiento de la tubería: cuanto más estrecha, menos agua pasa para un mismo desnivel."),
 S("factores", "¿De qué depende la resistencia?", ["Del material (resistividad ρ)", "De la longitud: más largo, más resistencia", "De la sección: más grueso, menos resistencia", "De la temperatura (en los metales aumenta con ella)", "R = ρ · L / S"],
   "La resistencia de un conductor depende de varios factores. Primero, del material: el cobre resiste poco y por eso se usa en cables. Segundo, de la longitud: cuanto más largo es el cable, mayor es su resistencia. Tercero, de la sección: cuanto más grueso, menor resistencia, igual que una tubería ancha deja pasar más agua. Y cuarto, de la temperatura: en los metales, la resistencia aumenta al calentarse. Todo esto se resume en la fórmula R igual a rho por L dividido entre S, donde rho es la resistividad del material."),
 S("ejemplo", "Ejemplo resuelto", ["100 m de cable de cobre de 1,5 mm²", "Resistividad del cobre ≈ 0,0172 Ω·mm²/m", "R = 0,0172 × 100 / 1,5 ≈ 1,15 Ω", "Con el doble de longitud, el doble de resistencia"],
   "Veamos un ejemplo numérico. Tenemos cien metros de cable de cobre con una sección de uno coma cinco milímetros cuadrados. La resistividad del cobre es aproximadamente cero coma cero uno siete dos ohmios por milímetro cuadrado y metro. Aplicamos la fórmula: cero coma cero uno siete dos por cien, dividido entre uno coma cinco, y obtenemos aproximadamente uno coma quince ohmios. Si dobláramos la longitud, la resistencia se duplicaría; si dobláramos la sección, se reduciría a la mitad. Son valores de referencia a unos veinte grados."),
 S("relacion", "Cómo se relacionan las tres", ["Más tensión → más intensidad", "Más resistencia → menos intensidad", "La relación exacta es la ley de Ohm: V = I × R", "La verás en detalle en el módulo 2"],
   "¿Cómo se relacionan estas tres magnitudes? De forma cualitativa: si aumentas la tensión manteniendo la resistencia, la intensidad aumenta. Si aumentas la resistencia manteniendo la tensión, la intensidad disminuye. La relación exacta es la ley de Ohm, que dice que la tensión es igual a la intensidad por la resistencia. La estudiaremos con calma en el siguiente módulo, pero si quieres adelantarte, el laboratorio virtual tiene un simulador de la ley de Ohm donde puedes probar valores y ver el desarrollo del cálculo.", "06-circuito-abierto-cerrado"),
 S("seguridad", "Seguridad: teoría no es permiso", ["Esta lección es teórica y educativa", "No manipules enchufes, cables ni aparatos conectados", "Los trabajos en instalaciones los hacen profesionales cualificados", "Los simuladores son virtuales"],
   "Un recordatorio importante. Todo lo que aprendes aquí es teoría y práctica en simuladores virtuales. Conocer qué es la tensión o la intensidad no te capacita para trabajar en una instalación real ni para manipular enchufes, cables o aparatos conectados. Los trabajos en instalaciones eléctricas deben realizarlos profesionales cualificados y habilitados, conforme a la normativa vigente. Esta academia ofrece formación teórica y educativa, no es un centro acreditado ni te habilita para ejercer.", "07-seguridad"),
 S("resumen", "Resumen", ["Tensión (V): empuje que mueve las cargas", "Intensidad (A): carga por segundo, I = Q / t", "Resistencia (Ω): oposición al paso de la corriente", "R depende de material, longitud, sección y temperatura"],
   "Repasemos. La tensión, medida en voltios, es el empuje que mueve las cargas. La intensidad, medida en amperios, es la carga que pasa cada segundo. La resistencia, medida en ohmios, es la oposición al paso de la corriente, y depende del material, la longitud, la sección y la temperatura. Más tensión significa más corriente; más resistencia, menos corriente. Con la analogía del agua tienes una imagen mental sólida de las tres.", "08-resumen"),
 S("cierre", "Ahora te toca a ti", ["1. Repasa los apuntes y descarga el manual", "2. Haz la actividad interactiva", "3. Experimenta en el laboratorio virtual (Ley de Ohm)", "4. Realiza el examen de 10 preguntas"],
   "Has terminado la clase. Ahora te toca practicar: repasa los apuntes, descarga el manual en PDF, haz la actividad interactiva y prueba el laboratorio virtual. Cuando te sientas seguro, realiza el examen de diez preguntas. Nos vemos en la siguiente lección, donde hablaremos del circuito eléctrico y de sus componentes. Gracias por estudiar con nosotros.", "00-portada-02"),
]

notes = """## 1. Tres magnitudes para describir un circuito

En un circuito eléctrico intervienen tres magnitudes fundamentales: la **tensión**, la **intensidad** y la **resistencia**.

> **Analogía hidráulica.** Una tubería conectada a un depósito elevado: el desnivel es la tensión, el caudal es la intensidad y un estrechamiento es la resistencia. Es solo una analogía: ayuda a imaginar, pero no sustituye a las leyes de la electricidad.

![Analogía con el agua](/illustrations/09-analogia-agua.svg)

| Magnitud | Símbolo | Unidad | Analogía |
|---|---|---|---|
| Tensión | V | voltio (V) | Desnivel / presión |
| Intensidad | I | amperio (A) | Caudal |
| Resistencia | R | ohmio (Ω) | Estrechamiento |

## 2. Tensión eléctrica

- Es la energía transferida por unidad de carga entre **dos puntos**: también se llama **diferencia de potencial**.
- **1 V = 1 J / 1 C** (un julio por culombio).
- La proporciona una **fuente**: pila, batería, generador, red eléctrica.
- Valores de referencia: pila cilíndrica común, 1,5 V; batería de automóvil, 12 V nominales; red doméstica en España, 230 V en corriente alterna.

> **Seguridad.** Que una tensión sea habitual no la hace inocua. La red doméstica puede causar daños graves. No la manipules.

## 3. Intensidad de corriente

- Es la carga que atraviesa una sección del conductor **por unidad de tiempo**.
- **I = Q / t** (A = C / s).
- Ejemplo: 20 C en 4 s → I = 20 / 4 = **5 A**.
- **Sentido convencional**: del polo + al polo −. Los electrones, en los metales, se mueven en sentido contrario; los cálculos se hacen con el sentido convencional.

## 4. Resistencia eléctrica

- Es la oposición de un material al paso de la corriente. Símbolo **R**, unidad **ohmio (Ω)**.
- Depende de:
  - el **material** (resistividad ρ);
  - la **longitud** L (más largo → más resistencia);
  - la **sección** S (más grueso → menos resistencia);
  - la **temperatura** (en los metales, aumenta al calentarse).

**R = ρ · L / S**

**Ejemplo.** 100 m de cobre de 1,5 mm², con ρ ≈ 0,0172 Ω·mm²/m (a unos 20 °C):

R = 0,0172 × 100 / 1,5 ≈ **1,15 Ω**

## 5. Cómo se relacionan (adelanto)

- Más tensión, con la misma resistencia → **más** intensidad.
- Más resistencia, con la misma tensión → **menos** intensidad.
- La relación exacta es la **ley de Ohm**, **V = I × R**, que verás en el módulo 2.

> **Practica:** *Laboratorio virtual → Ley de Ohm*. Cambia los valores y observa el desarrollo del cálculo.

## 6. Seguridad

Esta lección es **teórica y educativa**. No manipules enchufes, cables ni aparatos conectados. Los trabajos en instalaciones eléctricas deben realizarlos profesionales cualificados y habilitados.

![Seguridad eléctrica](/illustrations/07-seguridad.svg)

## 7. Resumen

1. **Tensión (V):** empuje que mueve las cargas; se mide en voltios.
2. **Intensidad (I):** carga por segundo, I = Q / t; se mide en amperios.
3. **Resistencia (R):** oposición al paso de la corriente; se mide en ohmios.
4. R depende de material, longitud, sección y temperatura: R = ρ · L / S.
5. Más tensión → más intensidad; más resistencia → menos intensidad.
"""

glossary = [
 {"term": "Tensión eléctrica", "definition": "Energía transferida por unidad de carga entre dos puntos de un circuito. También se llama diferencia de potencial. Se mide en voltios (V)."},
 {"term": "Voltio (V)", "definition": "Unidad de tensión eléctrica. 1 V equivale a 1 julio por culombio."},
 {"term": "Diferencia de potencial", "definition": "Otro nombre de la tensión eléctrica: siempre se define entre dos puntos."},
 {"term": "Fuente de tensión", "definition": "Dispositivo que proporciona tensión a un circuito: pila, batería, generador o red eléctrica."},
 {"term": "Intensidad de corriente", "definition": "Carga eléctrica que atraviesa una sección de un conductor cada segundo. I = Q / t. Se mide en amperios (A)."},
 {"term": "Amperio (A)", "definition": "Unidad de intensidad de corriente. 1 A equivale a 1 culombio por segundo."},
 {"term": "Sentido convencional", "definition": "Sentido de la corriente que se adopta por convención: del polo positivo al negativo. Los electrones se mueven en sentido contrario."},
 {"term": "Resistencia eléctrica", "definition": "Oposición de un material al paso de la corriente. Se mide en ohmios (Ω)."},
 {"term": "Ohmio (Ω)", "definition": "Unidad de resistencia eléctrica. Se representa con la letra griega omega mayúscula."},
 {"term": "Resistividad (ρ)", "definition": "Propiedad de cada material que indica cuánto se opone al paso de la corriente. La del cobre es aproximadamente 0,0172 Ω·mm²/m a unos 20 °C."},
 {"term": "Sección", "definition": "Área de la superficie transversal de un conductor, normalmente en mm². A mayor sección, menor resistencia."},
 {"term": "Resistencia (componente)", "definition": "Componente fabricado para limitar la corriente en un circuito."},
 {"term": "Analogía hidráulica", "definition": "Comparación didáctica entre el circuito eléctrico y un circuito de agua. Ayuda a imaginar, pero no sustituye a las leyes eléctricas."},
]

activity = {"kind": "activity", "title": "Actividad: tensión, intensidad y resistencia", "intro": "Ocho ejercicios de práctica. Se corrigen al instante, puedes repetirlos las veces que quieras y cada uno explica la respuesta. Necesitas un 60 % para darla por superada.", "pass_percent": 60, "max_attempts": 0, "questions": [
 q("match", "Relaciona cada magnitud con su unidad.", {"left": ["Tensión", "Intensidad", "Resistencia"], "right": ["Voltio (V)", "Amperio (A)", "Ohmio (Ω)"]}, {"pairs": [0, 1, 2]}, "La tensión se mide en voltios, la intensidad en amperios y la resistencia en ohmios.", "Magnitudes y unidades", 3),
 q("fill", "Completa con la analogía del agua.", {"text": "El desnivel del depósito se parece a la {0}; el caudal, a la {1}; y el estrechamiento de la tubería, a la {2}.", "blanks": [{"options": ["tensión", "intensidad", "resistencia"]}, {"options": ["resistencia", "intensidad", "tensión"]}, {"options": ["tensión", "resistencia", "intensidad"]}]}, {"answers": [0, 1, 1]}, "Desnivel ≈ tensión; caudal ≈ intensidad; estrechamiento ≈ resistencia.", "Analogía hidráulica", 3),
 q("calc", "Por un conductor pasan 30 C en 6 s. ¿Qué intensidad circula? (I = Q / t)", {"unit": "A", "hint": "Escribe solo el número. Puedes usar coma decimal."}, {"value": 5, "tolerancePct": 1}, "I = Q / t = 30 C / 6 s = 5 A.", "Intensidad de corriente", 2),
 q("tf", "La tensión se define entre dos puntos de un circuito.", {}, {"correct": True}, "Verdadero. Es una diferencia de potencial: siempre entre dos puntos.", "Tensión eléctrica"),
 q("tf", "Un cable más largo, del mismo material y sección, tiene menos resistencia.", {}, {"correct": False}, "Falso. A mayor longitud, mayor resistencia.", "Resistencia eléctrica"),
 q("mcq", "¿Qué ocurre con la resistencia de un cable si aumentamos su sección (más grueso)?", {"options": ["Aumenta", "Disminuye", "No cambia nunca", "Se anula"]}, {"correct": 1}, "R = ρ·L/S: al aumentar S, disminuye R.", "Resistencia eléctrica"),
 q("calc", "Un cable de cobre tiene L = 50 m y S = 2,5 mm². Con ρ = 0,0172 Ω·mm²/m, ¿cuál es su resistencia? (R = ρ·L/S)", {"unit": "Ω", "hint": "Escribe solo el número. Puedes usar coma decimal."}, {"value": 0.344, "tolerancePct": 2}, "R = 0,0172 × 50 / 2,5 = 0,344 Ω.", "Resistencia eléctrica", 2),
 q("mcq", "Con la misma resistencia, si aumenta la tensión de la fuente, la intensidad…", {"options": ["Aumenta", "Disminuye", "Se mantiene siempre igual", "Se invierte"]}, {"correct": 0}, "Más empuje con el mismo obstáculo: circula más corriente (relación que precisa la ley de Ohm).", "Relación entre magnitudes"),
]}

exam = {"kind": "exam", "title": "Examen de la lección 2: Tensión, intensidad y resistencia", "intro": "Diez preguntas. Nota mínima para aprobar: 70 %. Dispones de 3 intentos; cuenta la mejor nota. Tras cada intento verás la corrección completa y un repaso recomendado.", "pass_percent": 70, "max_attempts": 3, "questions": []}
shown, order = mk_order(["La fuente aplica una tensión al circuito", "El circuito está cerrado", "Circula una intensidad de corriente", "La resistencia del circuito limita esa intensidad"], 7)
exam["questions"] = [
 q("mcq", "¿En qué unidad se mide la tensión eléctrica?", {"options": ["Amperio", "Ohmio", "Voltio", "Culombio"]}, {"correct": 2}, "La tensión se mide en voltios (V).", "Magnitudes y unidades"),
 q("tf", "1 amperio equivale a 1 culombio por segundo.", {}, {"correct": True}, "Verdadero. I = Q / t, por eso A = C / s.", "Intensidad de corriente"),
 q("mcq", "En la analogía hidráulica, ¿a qué se parece la intensidad de corriente?", {"options": ["Al desnivel del depósito", "Al caudal de agua", "Al estrechamiento de la tubería", "Al material de la tubería"]}, {"correct": 1}, "La intensidad es la cantidad de carga que pasa por segundo: el caudal.", "Analogía hidráulica"),
 q("match", "Relaciona cada magnitud con su símbolo.", {"left": ["Tensión", "Intensidad", "Resistencia"], "right": ["V", "I", "R"]}, {"pairs": [0, 1, 2]}, "Tensión V, intensidad I, resistencia R.", "Magnitudes y unidades"),
 q("calc", "Por un conductor circulan 20 C en 4 s. ¿Cuál es la intensidad?", {"unit": "A", "hint": "Escribe solo el número. Puedes usar coma decimal."}, {"value": 5, "tolerancePct": 1}, "I = Q / t = 20 / 4 = 5 A.", "Intensidad de corriente"),
 q("mcq", "¿Cuál de estos cambios AUMENTA la resistencia de un cable de cobre?", {"options": ["Acortarlo", "Aumentar su sección", "Alargarlo", "Cambiarlo por otro idéntico"]}, {"correct": 2}, "R = ρ·L/S: al aumentar L, aumenta R.", "Resistencia eléctrica"),
 q("tf", "Los electrones se mueven por el conductor en el mismo sentido que el sentido convencional de la corriente.", {}, {"correct": False}, "Falso. Los electrones circulan en sentido contrario al convencional (de − a +).", "Sentido de la corriente"),
 q("order", "Ordena la secuencia lógica de lo que ocurre en un circuito sencillo.", {"items": shown}, {"order": order}, "La fuente aplica tensión, el circuito cerrado permite la circulación, aparece una intensidad y la resistencia limita su valor.", "Relación entre magnitudes"),
 q("calc", "100 m de cobre de 1,5 mm² con ρ = 0,0172 Ω·mm²/m. ¿Resistencia aproximada?", {"unit": "Ω", "hint": "Escribe solo el número. Puedes usar coma decimal."}, {"value": 1.1467, "tolerancePct": 2}, "R = 0,0172 × 100 / 1,5 ≈ 1,15 Ω.", "Resistencia eléctrica"),
 q("case", "Caso práctico: seguridad", {"scenario": "Un compañero propone «medir cuántos voltios tiene» un enchufe de casa introduciendo cables pelados para comprobar que lo que has aprendido es cierto. ¿Qué es lo más adecuado?", "options": ["Probarlo, porque 230 V no es peligroso.", "Hacerlo solo con las manos secas.", "No hacerlo: la red doméstica puede causar daños graves; practica en el laboratorio virtual y deja la medida en instalaciones reales a profesionales.", "Hacerlo si alguien le sujeta los cables."]}, {"correct": 2}, "La teoría no capacita para manipular la red. La práctica segura es el simulador; en instalaciones reales trabajan profesionales cualificados.", "Seguridad eléctrica"),
]

LESSON = {"slug": "magnitudes-electricas", "dir": D, "num": 2, "title": "Magnitudes eléctricas: tensión, intensidad y resistencia", "objectives": ["Definir la tensión y su unidad, el voltio.", "Definir la intensidad de corriente y calcularla con I = Q / t.", "Definir la resistencia y explicar de qué depende.", "Usar la analogía hidráulica con sus límites.", "Relacionar cualitativamente tensión, intensidad y resistencia."], "slides": slides, "notes": notes, "glossary": glossary, "activity": activity, "exam": exam,
 "resources": [
  {"title": "Manual de la lección 2 (PDF)", "kind": "pdf", "file": "manuales/leccion-02-magnitudes-electricas.pdf", "mime": "application/pdf"},
  {"title": "Presentación de la lección 2 (PowerPoint)", "kind": "pptx", "file": "presentaciones/leccion-02-magnitudes-electricas.pptx", "mime": "application/vnd.openxmlformats-officedocument.presentationml.presentation"},
  {"title": "Guion del profesor y narración (PDF)", "kind": "pdf", "file": "manuales/leccion-02-guion-y-narracion.pdf", "mime": "application/pdf"},
  {"title": "Solucionario del examen (PDF — solo personal docente)", "kind": "pdf", "file": "evaluaciones/leccion-02-solucionario.pdf", "mime": "application/pdf", "staffOnly": True}]}
