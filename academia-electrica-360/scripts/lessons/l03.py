from write_lessons import mk_order
from lessons.l02 import q, S
D = "courses/electricidad-desde-cero/modulo-01/leccion-03"

slides = [
 S("portada", "Lección 3 · El circuito eléctrico y sus componentes", ["Electricidad desde cero · Módulo 1", "Fuente, conductores, receptor y maniobra"],
   "Bienvenido a la tercera lección del módulo uno. Ya sabes qué son la tensión, la intensidad y la resistencia. Ahora vamos a ver dónde ocurren: en el circuito eléctrico. Aprenderás de qué partes se compone, cómo se representan con símbolos, qué diferencia hay entre un circuito abierto y uno cerrado, y cómo se conectan los receptores en serie o en paralelo. Al final podrás practicar montando circuitos en el laboratorio virtual.", "00-portada-03"),
 S("objetivos", "Qué vas a aprender", ["Qué es un circuito eléctrico", "Sus partes: fuente, conductores, receptor, maniobra y protección", "Símbolos básicos", "Circuito abierto, cerrado y cortocircuito", "Conexión en serie y en paralelo (introducción)"],
   "En esta lección aprenderás qué es un circuito eléctrico y cuáles son sus partes fundamentales. Conocerás los símbolos básicos con los que se dibujan los esquemas. Distinguirás el circuito abierto del cerrado y entenderás, a nivel conceptual, qué es un cortocircuito y por qué es peligroso. Y verás de forma introductoria las dos formas básicas de conectar receptores: en serie y en paralelo, que estudiaremos en detalle en el módulo tres."),
 S("que-es", "¿Qué es un circuito eléctrico?", ["Camino cerrado para la corriente", "Une los dos polos de una fuente", "Incluye al menos un receptor que aprovecha la energía"],
   "Un circuito eléctrico es un conjunto de elementos conectados que forman un camino cerrado por el que puede circular la corriente. Ese camino parte de un polo de la fuente, atraviesa los receptores y regresa al otro polo. Sin camino cerrado no hay corriente, por muy grande que sea la tensión. Piensa en una linterna: la pila, los contactos, el interruptor y la bombilla forman un circuito completo.", "06-circuito-abierto-cerrado"),
 S("partes", "Partes de un circuito", ["Fuente: proporciona la tensión", "Conductores: unen los elementos", "Receptor: transforma la energía (luz, calor, movimiento)", "Elementos de maniobra: interruptor, pulsador", "Elementos de protección: fusible y similares"],
   "Un circuito básico tiene cuatro o cinco partes. La fuente, que proporciona la tensión: una pila o una batería. Los conductores, normalmente cables de cobre, que unen todos los elementos. El receptor, que transforma la energía eléctrica en otra forma: luz en una bombilla, calor en una estufa, movimiento en un motor. Los elementos de maniobra, como el interruptor, que permiten abrir o cerrar el circuito. Y los elementos de protección, como el fusible, que limitan los riesgos si algo falla.", "10-componentes-circuito"),
 S("simbolos", "Símbolos básicos", ["Batería: dos rayas, una larga y una corta", "Interruptor: contacto móvil", "Bombilla: círculo con aspa o filamento", "Resistencia: zigzag o rectángulo", "Fusible: rectángulo atravesado por una línea"],
   "Para dibujar los circuitos se usan símbolos normalizados, de forma que cualquier persona pueda leer un esquema. La batería se dibuja con dos rayas paralelas, una larga que es el polo positivo y una corta que es el negativo. El interruptor, como una línea con un contacto móvil. La bombilla, como un círculo con un filamento o un aspa. La resistencia, como un zigzag o un pequeño rectángulo. Y el fusible, como un rectángulo atravesado por una línea. En el laboratorio virtual verás estos símbolos en acción.", "10-componentes-circuito"),
 S("abierto-cerrado", "Circuito abierto y cerrado", ["Cerrado: camino continuo → circula corriente", "Abierto: camino interrumpido → no circula corriente", "El interruptor abre o cierra el camino"],
   "Un circuito cerrado tiene un camino continuo entre los dos polos de la fuente, y por él circula la corriente: la bombilla luce. Un circuito abierto tiene el camino interrumpido, por ejemplo con un interruptor abierto o un cable desconectado, y no circula corriente: la bombilla no luce. Fíjate en algo importante: en un circuito abierto sigue habiendo tensión en la fuente, pero no hay corriente. La tensión está disponible, pero no hay camino por el que moverse.", "06-circuito-abierto-cerrado"),
 S("serie", "Conexión en serie", ["Los receptores forman un único camino", "Misma intensidad en todos", "Las tensiones se reparten", "Si uno se interrumpe, se interrumpe todo"],
   "Cuando conectamos varios receptores uno detrás de otro, formando un único camino, decimos que están en serie. Por todos pasa la misma intensidad de corriente, y la tensión de la fuente se reparte entre ellos. Si uno de ellos se interrumpe, por ejemplo una bombilla que se funde, se interrumpe el camino y los demás dejan de funcionar. Era el caso de algunas guirnaldas antiguas de luces: si una bombilla fallaba, se apagaba toda la guirnalda."),
 S("paralelo", "Conexión en paralelo", ["Cada receptor tiene su propio camino (rama)", "Misma tensión en todos", "Las intensidades se suman", "Si uno falla, los demás siguen funcionando"],
   "En la conexión en paralelo, cada receptor tiene su propia rama conectada directamente a los dos polos de la fuente. Todos reciben la misma tensión, y la intensidad total que entrega la fuente es la suma de las intensidades de cada rama. Si un receptor falla, los demás siguen funcionando. Por eso las instalaciones de una vivienda están pensadas con receptores en paralelo: apagar una lámpara no apaga el resto. En el módulo tres calcularás con detalle ambos casos."),
 S("cortocircuito", "Cortocircuito: concepto", ["Camino de muy poca resistencia entre los polos", "La intensidad se dispara", "Se genera mucho calor", "Por eso existen las protecciones"],
   "Un cortocircuito se produce cuando los dos polos de una fuente quedan unidos por un camino de resistencia muy pequeña, sin pasar por un receptor. Como la resistencia es mínima, la intensidad puede alcanzar valores muy elevados, y eso genera un calentamiento intenso que puede dañar los conductores, provocar incendios o causar otros accidentes. Por eso los circuitos reales incluyen protecciones, como los fusibles, que cortan el circuito cuando la corriente supera un valor seguro. Es un concepto que debes conocer, nunca algo que debas provocar."),
 S("proteccion", "Fusible: protección básica", ["Un hilo calibrado que se funde si pasa demasiada corriente", "Abre el circuito y evita daños mayores", "Se sustituye, no se «puentea»", "Existen otras protecciones, que verás más adelante"],
   "El fusible es la protección más sencilla de entender: contiene un hilo calibrado que se funde si la corriente supera su valor nominal, abriendo el circuito. Así se evita que los conductores se calienten peligrosamente. Un fusible fundido nunca debe puentearse ni sustituirse por algo que no esté diseñado para ello. Existen otros dispositivos de protección más modernos, que conocerás en módulos posteriores. Por ahora basta con entender la idea: proteger es parte esencial del diseño de cualquier circuito."),
 S("laboratorio", "Practica en el laboratorio virtual", ["Entra en Laboratorio virtual → Circuito básico", "Añade batería, interruptor y bombilla y conecta los terminales", "Abre y cierra el interruptor y observa", "Resuelve los retos «Circuito cerrado» y «Circuito abierto»"],
   "Ahora te propongo una práctica en el laboratorio virtual. Entra en el simulador de circuito básico. Añade una batería, un interruptor y una bombilla. Conecta los terminales haciendo clic en un círculo y luego en otro. Cierra el interruptor y comprueba que la bombilla luce. Ábrelo y observa que se apaga. Después, prueba a resolver los retos de circuito cerrado y circuito abierto. Es un entorno completamente virtual: puedes equivocarte tantas veces como quieras sin ningún riesgo.", "06-circuito-abierto-cerrado"),
 S("seguridad", "Seguridad: simulador no es instalación real", ["Lección teórica y educativa", "No montes circuitos con la red doméstica", "No manipules enchufes ni aparatos conectados", "Los trabajos reales los hacen profesionales cualificados"],
   "Recuerda siempre la diferencia entre el simulador y la realidad. Aquí puedes crear un cortocircuito virtual y no pasa nada. En la realidad, un cortocircuito puede provocar quemaduras, incendios o algo peor. Por eso no debes montar circuitos con la red doméstica, ni manipular enchufes o aparatos conectados. Los trabajos en instalaciones reales deben hacerlos profesionales cualificados y habilitados, conforme a la normativa vigente.", "07-seguridad"),
 S("resumen", "Resumen", ["Circuito = camino cerrado: fuente, conductores, receptor, maniobra y protección", "Cerrado: circula corriente; abierto: no", "Serie: misma intensidad; paralelo: misma tensión", "Cortocircuito: mucha intensidad y calor; las protecciones lo limitan"],
   "Resumamos. Un circuito es un camino cerrado formado por fuente, conductores, receptores, elementos de maniobra y de protección. Si está cerrado circula corriente, si está abierto no. En serie, la intensidad es la misma y la tensión se reparte. En paralelo, la tensión es la misma y las intensidades se suman. Un cortocircuito produce intensidades muy altas y calor, y por eso existen las protecciones.", "08-resumen"),
 S("cierre", "Ahora te toca a ti", ["1. Repasa los apuntes y descarga el manual", "2. Haz la actividad interactiva", "3. Monta los circuitos en el laboratorio virtual", "4. Realiza el examen de 10 preguntas"],
   "Has terminado la clase. Repasa los apuntes, descarga el manual, haz la actividad y, sobre todo, practica en el laboratorio. Cuando te sientas seguro, realiza el examen. En la próxima lección veremos las unidades del Sistema Internacional y los prefijos, para que puedas leer y escribir cualquier valor eléctrico. Gracias por estudiar con nosotros.", "00-portada-03"),
]

notes = """## 1. El circuito eléctrico

Un **circuito eléctrico** es un conjunto de elementos conectados que forman un **camino cerrado** por el que puede circular la corriente. Parte de un polo de la fuente, atraviesa los receptores y vuelve al otro polo. Sin camino cerrado no hay corriente, aunque haya tensión.

## 2. Partes de un circuito

![Componentes de un circuito](/illustrations/10-componentes-circuito.svg)

| Parte | Función | Ejemplos |
|---|---|---|
| **Fuente** | Proporciona la tensión | Pila, batería, generador |
| **Conductores** | Unen los elementos | Cables de cobre |
| **Receptor** | Transforma la energía eléctrica | Bombilla (luz), estufa (calor), motor (movimiento) |
| **Maniobra** | Abre o cierra el circuito | Interruptor, pulsador |
| **Protección** | Limita riesgos si algo falla | Fusible |

## 3. Símbolos básicos

- **Batería:** dos rayas paralelas, la larga es el polo positivo.
- **Interruptor:** línea con contacto móvil.
- **Bombilla:** círculo con filamento o aspa.
- **Resistencia:** zigzag o rectángulo.
- **Fusible:** rectángulo atravesado por una línea.

## 4. Circuito abierto y cerrado

- **Cerrado:** camino continuo → circula corriente → la bombilla luce.
- **Abierto:** camino interrumpido → no circula corriente → la bombilla no luce. **Sigue habiendo tensión en la fuente**, pero sin camino no hay corriente.

![Circuito abierto y cerrado](/illustrations/06-circuito-abierto-cerrado.svg)

## 5. Serie y paralelo (introducción)

| | **Serie** | **Paralelo** |
|---|---|---|
| Caminos | Uno solo | Uno por rama |
| Intensidad | La misma en todos | Se reparte; las de las ramas se suman |
| Tensión | Se reparte entre los receptores | La misma en todos |
| Si un receptor se interrumpe | Se interrumpe todo | Los demás siguen funcionando |

El cálculo de resistencias equivalentes lo verás en el módulo 3.

## 6. Cortocircuito (concepto)

Un **cortocircuito** une los dos polos de una fuente por un camino de resistencia muy pequeña, sin receptor. La intensidad puede alcanzar valores muy altos y generar un calentamiento intenso, con riesgo de daños e incendio. Por eso los circuitos incorporan **protecciones**.

> **Fusible.** Contiene un hilo calibrado que se funde si pasa más corriente de la prevista y abre el circuito. Nunca se «puentea» ni se sustituye por algo no diseñado para ello.

## 7. Practica en el laboratorio virtual

*Laboratorio virtual → Circuito básico*: añade batería, interruptor y bombilla, conecta los terminales (clic en un círculo y luego en otro), abre y cierra el interruptor y resuelve los retos.

## 8. Seguridad

> **Aviso.** Esta lección es **teórica y educativa**. El simulador permite crear situaciones (como un cortocircuito) que en la realidad son peligrosas. **No montes circuitos con la red doméstica ni manipules enchufes o aparatos conectados.** Los trabajos en instalaciones los realizan profesionales cualificados y habilitados.

![Seguridad eléctrica](/illustrations/07-seguridad.svg)

## 9. Resumen

1. Circuito = camino cerrado con fuente, conductores, receptor, maniobra y protección.
2. Cerrado: circula corriente; abierto: no, aunque haya tensión.
3. Serie: misma intensidad; paralelo: misma tensión.
4. Cortocircuito: intensidad muy alta y calor; las protecciones lo limitan.
"""

glossary = [
 {"term": "Circuito eléctrico", "definition": "Conjunto de elementos conectados que forman un camino cerrado por el que puede circular la corriente."},
 {"term": "Fuente", "definition": "Elemento que proporciona la tensión del circuito: pila, batería, generador."},
 {"term": "Conductor", "definition": "Elemento (normalmente un cable de cobre) que une los componentes del circuito y permite el paso de la corriente."},
 {"term": "Receptor", "definition": "Elemento que transforma la energía eléctrica en otra forma de energía: luz, calor, movimiento."},
 {"term": "Elemento de maniobra", "definition": "Componente que permite abrir o cerrar el circuito, como un interruptor o un pulsador."},
 {"term": "Interruptor", "definition": "Elemento de maniobra que abre o cierra el camino de la corriente."},
 {"term": "Fusible", "definition": "Elemento de protección con un hilo calibrado que se funde si pasa más corriente de la prevista, abriendo el circuito."},
 {"term": "Circuito cerrado", "definition": "Circuito con camino continuo; circula corriente."},
 {"term": "Circuito abierto", "definition": "Circuito con el camino interrumpido; no circula corriente aunque haya tensión en la fuente."},
 {"term": "Conexión en serie", "definition": "Receptores conectados uno tras otro formando un único camino. Misma intensidad en todos; la tensión se reparte."},
 {"term": "Conexión en paralelo", "definition": "Cada receptor tiene su propia rama conectada a los mismos puntos. Misma tensión en todos; las intensidades se suman."},
 {"term": "Cortocircuito", "definition": "Unión de los polos de una fuente por un camino de resistencia muy pequeña. Provoca intensidades muy altas y calentamiento."},
 {"term": "Esquema eléctrico", "definition": "Dibujo del circuito mediante símbolos normalizados."},
]

activity = {"kind": "activity", "title": "Actividad: el circuito eléctrico", "intro": "Ocho ejercicios de práctica. Se corrigen al instante, puedes repetirlos las veces que quieras y cada uno explica la respuesta. Necesitas un 60 % para darla por superada.", "pass_percent": 60, "max_attempts": 0, "questions": [
 q("match", "Relaciona cada parte del circuito con su función.", {"left": ["Fuente", "Conductor", "Receptor", "Interruptor"], "right": ["Proporciona la tensión", "Une los elementos", "Transforma la energía eléctrica", "Abre o cierra el circuito"]}, {"pairs": [0, 1, 2, 3]}, "Fuente: tensión. Conductor: une. Receptor: transforma la energía. Interruptor: abre o cierra.", "Partes de un circuito", 4),
 q("tf", "En un circuito abierto no hay tensión en los bornes de la fuente.", {}, {"correct": False}, "Falso. La fuente sigue teniendo tensión; lo que no hay es corriente, porque no hay camino cerrado.", "Circuito abierto y cerrado"),
 q("fill", "Completa.", {"text": "En un circuito {0} circula corriente; en uno {1} no circula, aunque la fuente tenga tensión.", "blanks": [{"options": ["cerrado", "abierto"]}, {"options": ["cerrado", "abierto"]}]}, {"answers": [0, 1]}, "Cerrado: camino continuo. Abierto: camino interrumpido.", "Circuito abierto y cerrado", 2),
 q("mcq", "En una conexión en serie, ¿qué magnitud es la misma en todos los receptores?", {"options": ["La tensión", "La intensidad", "La resistencia", "La potencia"]}, {"correct": 1}, "En serie hay un solo camino: la misma intensidad.", "Serie y paralelo"),
 q("mcq", "En una conexión en paralelo, ¿qué magnitud es la misma en todos los receptores?", {"options": ["La tensión", "La intensidad", "La resistencia", "El color"]}, {"correct": 0}, "En paralelo todas las ramas están conectadas a los mismos puntos: misma tensión.", "Serie y paralelo"),
 q("calc", "Dos bombillas en serie son atravesadas por 0,5 A en la primera. ¿Qué intensidad atraviesa la segunda?", {"unit": "A", "hint": "Escribe solo el número. Puedes usar coma decimal."}, {"value": 0.5, "tolerancePct": 1}, "En serie, la misma intensidad: 0,5 A.", "Serie y paralelo", 2),
 q("order", "Ordena los pasos para montar un circuito básico en el simulador.", {"items": mk_order(["Añadir batería, interruptor y bombilla", "Conectar los terminales formando un camino", "Cerrar el interruptor", "Comprobar que la bombilla luce"], 3)[0]}, {"order": mk_order(["Añadir batería, interruptor y bombilla", "Conectar los terminales formando un camino", "Cerrar el interruptor", "Comprobar que la bombilla luce"], 3)[1]}, "Primero se colocan los componentes, luego se conectan, se cierra el camino y se comprueba el resultado.", "Practica en el laboratorio", 2),
 q("mcq", "¿Cuál es la función de un fusible?", {"options": ["Aumentar la tensión", "Abrir el circuito si pasa más corriente de la prevista", "Almacenar carga", "Iluminar"]}, {"correct": 1}, "Su hilo calibrado se funde y abre el circuito para evitar daños.", "Cortocircuito y protección"),
]}

shown, order = mk_order(["Se coloca la fuente y se conectan los conductores", "Se añade el receptor al camino", "Se cierra el elemento de maniobra", "El camino queda completo y circula corriente"], 11)
exam = {"kind": "exam", "title": "Examen de la lección 3: El circuito eléctrico y sus componentes", "intro": "Diez preguntas. Nota mínima para aprobar: 70 %. Dispones de 3 intentos; cuenta la mejor nota. Tras cada intento verás la corrección completa y un repaso recomendado.", "pass_percent": 70, "max_attempts": 3, "questions": [
 q("mcq", "¿Qué es un circuito eléctrico?", {"options": ["Un conjunto de elementos que forman un camino cerrado para la corriente", "Un tipo de pila", "Un material aislante", "Una unidad de medida"]}, {"correct": 0}, "Es un camino cerrado formado por los elementos conectados.", "El circuito eléctrico"),
 q("identify", "Identifica cada símbolo de un circuito básico.", {"items": [{"icon": "switch"}, {"icon": "resistor"}, {"icon": "bulb"}, {"icon": "battery"}], "options": ["Batería", "Bombilla", "Resistencia", "Interruptor"]}, {"answers": [3, 2, 1, 0]}, "Interruptor (contacto móvil), resistencia (zigzag), bombilla (círculo con filamento) y batería (rayas larga y corta).", "Símbolos básicos", 1),
 q("tf", "En un circuito abierto circula corriente porque la fuente tiene tensión.", {}, {"correct": False}, "Falso. Sin camino cerrado no circula corriente, aunque haya tensión.", "Circuito abierto y cerrado"),
 q("match", "Relaciona cada elemento con su categoría.", {"left": ["Pila", "Cable de cobre", "Bombilla", "Interruptor", "Fusible"], "right": ["Fuente", "Conductor", "Receptor", "Maniobra", "Protección"]}, {"pairs": [0, 1, 2, 3, 4]}, "Pila: fuente. Cable: conductor. Bombilla: receptor. Interruptor: maniobra. Fusible: protección.", "Partes de un circuito", 1),
 q("mcq", "En un circuito en serie, si se interrumpe uno de los receptores…", {"options": ["Los demás siguen funcionando", "Se interrumpe todo el circuito", "Aumenta la tensión", "Disminuye la resistencia a cero"]}, {"correct": 1}, "En serie solo hay un camino: si se corta en un punto, no circula corriente.", "Serie y paralelo"),
 q("calc", "Dos bombillas idénticas conectadas en paralelo a una batería de 12 V. ¿Qué tensión recibe cada una?", {"unit": "V", "hint": "Escribe solo el número."}, {"value": 12, "tolerancePct": 1}, "En paralelo cada rama está conectada a los mismos puntos: 12 V.", "Serie y paralelo"),
 q("order", "Ordena la secuencia para que circule corriente en un circuito básico.", {"items": shown}, {"order": order}, "Se monta el camino con fuente y conductores, se añade el receptor, se cierra el elemento de maniobra y circula corriente.", "El circuito eléctrico"),
 q("mcq", "¿Qué caracteriza a un cortocircuito?", {"options": ["Resistencia muy pequeña entre los polos e intensidad muy alta", "Resistencia muy alta e intensidad nula", "Ausencia de fuente", "Tensión de cero voltios siempre"]}, {"correct": 0}, "Al ser mínima la resistencia, la intensidad se dispara y genera calor.", "Cortocircuito y protección"),
 q("tf", "Si un fusible se funde, es una buena solución sustituirlo por un trozo de cable para que el aparato funcione.", {}, {"correct": False}, "Falso. Puentear un fusible elimina la protección y puede provocar sobrecalentamiento e incendio.", "Cortocircuito y protección"),
 q("case", "Caso práctico: seguridad", {"scenario": "Has aprendido en el simulador que unir los polos de una batería provoca un cortocircuito. Un conocido te propone «comprobarlo» con la toma de corriente de una pared usando un cable. ¿Qué es lo más adecuado?", "options": ["Probarlo con cuidado, ya sabes lo que pasa.", "No hacerlo: en la realidad provoca calor extremo y riesgo de quemaduras, incendio o descarga; el simulador existe para practicar sin riesgo.", "Hacerlo solo un instante.", "Hacerlo con guantes de tela."]}, {"correct": 1}, "Un cortocircuito real es peligroso. La teoría y el simulador no capacitan para provocarlo ni manipularlo en instalaciones.", "Seguridad eléctrica"),
]}

LESSON = {"slug": "el-circuito-electrico", "dir": D, "num": 3, "title": "El circuito eléctrico y sus componentes", "objectives": ["Definir circuito eléctrico e identificar sus partes.", "Reconocer los símbolos básicos.", "Distinguir circuito abierto y cerrado.", "Explicar la diferencia entre serie y paralelo (introducción).", "Entender qué es un cortocircuito y por qué existen las protecciones."], "slides": slides, "notes": notes, "glossary": glossary, "activity": activity, "exam": exam,
 "resources": [
  {"title": "Manual de la lección 3 (PDF)", "kind": "pdf", "file": "manuales/leccion-03-el-circuito-electrico.pdf", "mime": "application/pdf"},
  {"title": "Presentación de la lección 3 (PowerPoint)", "kind": "pptx", "file": "presentaciones/leccion-03-el-circuito-electrico.pptx", "mime": "application/vnd.openxmlformats-officedocument.presentationml.presentation"},
  {"title": "Guion del profesor y narración (PDF)", "kind": "pdf", "file": "manuales/leccion-03-guion-y-narracion.pdf", "mime": "application/pdf"},
  {"title": "Solucionario del examen (PDF — solo personal docente)", "kind": "pdf", "file": "evaluaciones/leccion-03-solucionario.pdf", "mime": "application/pdf", "staffOnly": True}]}
