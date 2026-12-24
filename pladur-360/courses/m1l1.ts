import type { LessonDef } from "./types";
import { single, tf } from "./types";

export const m1l1: LessonDef = {
  slug: "que-es-el-sistema-pyl",
  title: "¿Qué es el sistema PYL?",
  durationMin: 14,
  animation: "tabique",
  objectives: [
    "Comprender qué es el sistema de placa de yeso laminado (PYL).",
    "Reconocer las piezas que forman un sistema.",
    "Identificar la función de la placa.",
    "Comprender la función de la perfilería (canales y montantes).",
    "Reconocer el aislamiento y cuándo interviene.",
    "Diferenciar tabiques, trasdosados y techos.",
    "Entender por qué hay que seguir el sistema técnico seleccionado.",
  ],
  content: [
    { t: "h", text: "1. Qué es el PYL" },
    { t: "p", text: "PYL significa placa de yeso laminado. Es una técnica de construcción en seco: en lugar de levantar paredes con ladrillo y mortero, se monta una estructura ligera de perfiles metálicos y se reviste con placas atornilladas. No hay agua de amasado en el montaje de la estructura ni tiempos de fraguado entre capas, y por eso las obras son más limpias y rápidas." },
    { t: "p", text: "Lo importante es entender que el PYL no es solo «la placa». Es un sistema: un conjunto de piezas diseñadas para trabajar juntas, con unas prestaciones que dependen del conjunto completo y de que se monte como indica la documentación técnica del sistema." },
    { t: "h", text: "2. Las piezas del sistema" },
    { t: "ul", items: [
      "Placa de yeso laminado: un núcleo de yeso envuelto por láminas de cartón. Es la superficie visible y la que aporta, según su tipo, resistencia al fuego, a la humedad o mejor comportamiento acústico.",
      "Perfilería metálica: perfiles de acero galvanizado conformados en frío. Hay dos familias básicas: el canal (perfil en U que se fija a suelo y techo) y el montante (perfil en C que se coloca vertical dentro del canal).",
      "Aislamiento: paneles o mantas, normalmente de lana mineral, que se alojan en la cámara entre las placas cuando el sistema lo requiere (por ejemplo, para mejorar el comportamiento acústico o térmico).",
      "Fijaciones: tornillos autoperforantes para unir la placa al perfil, y anclajes adecuados al soporte para fijar los canales al forjado, suelo o paredes.",
      "Tratamiento de juntas: cinta de juntas y pasta, que hacen continua la superficie y la dejan lista para pintar.",
    ] },
    { t: "diagram", key: "seccion-tabique", caption: "Sección esquemática de un tabique PYL. Dibujo didáctico sin cotas: las medidas reales las fija el sistema técnico." },
    { t: "h", text: "3. La función de cada pieza" },
    { t: "p", text: "La placa cierra y da superficie: es lo que vemos y tocamos, y lo que recibe pintura o revestimientos. La perfilería ordena y sostiene: da forma a la pared y recibe los tornillos. Trabajan juntas: la estructura sola no cierra y la placa sola no se sostiene." },
    { t: "p", text: "El aislamiento no es decorativo: llena la cámara para reducir la transmisión del sonido y/o del calor. No todos los sistemas llevan aislamiento; depende de lo que se quiera conseguir y de lo que indique el sistema elegido." },
    { t: "p", text: "Los tornillos unen placa y perfil, y esa unión es lo que hace que el conjunto funcione como un solo elemento. La cinta y la pasta tapan las juntas entre placas para que la pared parezca de una sola pieza." },
    { t: "h", text: "4. Las tres familias de sistemas" },
    { t: "ul", items: [
      "Tabique: una pared interior que divide dos espacios. Lleva placas por las dos caras, con la estructura en medio.",
      "Trasdosado: un revestimiento que se coloca delante de un muro existente. Tiene placa solo por la cara vista; la otra cara es el propio muro. Puede ir adherido al muro o llevar su propia estructura (autoportante).",
      "Techo: una superficie de placas bajo el forjado, normalmente suspendida de este mediante perfilería y cuelgues. Puede ser continuo (sin juntas visibles) o registrable.",
    ] },
    { t: "diagram", key: "tres-familias", caption: "Tabique, trasdosado y techo: tres usos del mismo principio constructivo." },
    { t: "h", text: "5. Por qué hay que seguir el sistema técnico" },
    { t: "p", text: "Las prestaciones de un sistema (cuánto aísla del ruido, cuánto tiempo resiste al fuego, qué altura máxima alcanza, qué cargas admite) se determinan en ensayos sobre un conjunto concreto de componentes, montado de una manera concreta. Si cambias el tipo de placa, la separación de los montantes, la distancia entre tornillos o el aislamiento, el conjunto deja de ser el que se ensayó y esas prestaciones ya no están garantizadas." },
    { t: "warn", text: "Regla de oro del instalador: nunca «improvises» una solución. Los espesores, separaciones, distancias entre fijaciones, alturas máximas y encuentros salen de la documentación del sistema que se ha elegido. En este curso, cuando aparece un valor numérico concreto, siempre se indica que es un ejemplo didáctico." },
    { t: "verify", text: "Nota de revisión: este contenido es didáctico y general. Antes de su comercialización debe ser revisado por un profesional con experiencia y contrastado con la documentación técnica de los fabricantes y la normativa aplicable." },
    { t: "h", text: "6. Resumen" },
    { t: "ul", items: [
      "PYL = placa de yeso laminado, técnica de construcción en seco basada en un sistema de componentes.",
      "Piezas: placa, perfilería (canal + montante), aislamiento, fijaciones y tratamiento de juntas.",
      "Tres familias: tabique, trasdosado y techo.",
      "Las prestaciones solo se garantizan si se monta el sistema documentado, sin sustituir componentes ni cambiar parámetros.",
    ] },
  ],
  glossary: [
    { term: "PYL", def: "Placa de yeso laminado, y por extensión el sistema constructivo en seco que la utiliza." },
    { term: "Placa de yeso laminado", def: "Panel con núcleo de yeso y cartón en ambas caras. Existen tipos con prestaciones distintas." },
    { term: "Perfilería", def: "Conjunto de perfiles metálicos de acero galvanizado que forman la estructura del sistema." },
    { term: "Canal", def: "Perfil en U que se fija a suelo y techo (o forjado) y aloja los montantes." },
    { term: "Montante", def: "Perfil en C que se coloca en vertical dentro del canal y recibe los tornillos de las placas." },
    { term: "Tabique", def: "Pared interior de separación con placa por ambas caras y estructura en medio." },
    { term: "Trasdosado", def: "Revestimiento interior que se coloca delante de un muro existente." },
    { term: "Techo continuo", def: "Techo de placas suspendido del forjado cuyas juntas se tratan para formar una superficie sin cortes visibles." },
    { term: "Aislamiento", def: "Material (por ejemplo, lana mineral) alojado en la cámara para reducir la transmisión de ruido o calor." },
    { term: "Tornillo autoperforante para placa", def: "Tornillo diseñado para fijar la placa a la perfilería metálica sin taladro previo." },
    { term: "Cinta de juntas", def: "Banda que refuerza la unión entre placas en el tratamiento de juntas." },
    { term: "Pasta de juntas", def: "Material en pasta con el que se cubren juntas, cintas y cabezas de tornillo para dejar la superficie lisa." },
    { term: "Replanteo", def: "Marcado en obra de la posición de los elementos antes de montarlos." },
    { term: "Sistema técnico", def: "Conjunto documentado de componentes y reglas de montaje con unas prestaciones determinadas." },
    { term: "Ficha técnica", def: "Documento del fabricante con características, límites y condiciones de montaje de un sistema o producto." },
  ],
  activity: {
    title: "Actividad: etiqueta el tabique",
    instructions: "Asigna a cada número del esquema el nombre del componente que le corresponde. Cuando todo esté bien se marca la actividad como completada.",
    questions: [{
      id: "a1", type: "label",
      prompt: "Etiqueta cada componente de la sección del tabique.",
      payload: {
        diagram: "seccion-tabique-hotspots",
        hotspots: [
          { id: "h1", n: 1 }, { id: "h2", n: 2 }, { id: "h3", n: 3 }, { id: "h4", n: 4 }, { id: "h5", n: 5 },
        ],
        options: [
          { id: "placa", text: "Placa de yeso laminado" },
          { id: "montante", text: "Montante (perfil en C)" },
          { id: "aislamiento", text: "Aislamiento" },
          { id: "tornillo", text: "Tornillo" },
          { id: "junta", text: "Cinta y pasta de juntas" },
          { id: "canal", text: "Canal (perfil en U)" },
        ],
      },
      answer: { map: { h1: "placa", h2: "montante", h3: "aislamiento", h4: "tornillo", h5: "junta" } },
      explanation: "1 placa · 2 montante · 3 aislamiento · 4 tornillo · 5 cinta y pasta de juntas.",
    }, {
      id: "a2", type: "match",
      prompt: "Relaciona cada elemento con su función principal.",
      payload: {
        left: [
          { id: "l1", text: "Placa" }, { id: "l2", text: "Montante" }, { id: "l3", text: "Aislamiento" }, { id: "l4", text: "Cinta y pasta" },
        ],
        right: [
          { id: "r1", text: "Hacer continua y lisa la superficie en las juntas" },
          { id: "r2", text: "Cerrar y formar la superficie vista" },
          { id: "r3", text: "Reducir la transmisión de ruido o calor" },
          { id: "r4", text: "Dar forma y recibir los tornillos" },
        ],
      },
      answer: { pairs: { l1: "r2", l2: "r4", l3: "r3", l4: "r1" } },
      explanation: "La placa cierra; el montante estructura; el aislamiento mejora el comportamiento acústico/térmico; la cinta y la pasta tratan las juntas.",
    }],
  },
  quiz: [
    single("¿Qué significa PYL?", ["Perfil y listón", "Placa de yeso laminado", "Panel y lana", "Pared y losa"], 1,
      "PYL es la abreviatura de placa de yeso laminado.", "que-es-pyl"),
    tf("El PYL es solo la placa: los perfiles y tornillos no forman parte del sistema.", false,
      "El PYL es un sistema formado por placas, perfilería, aislamiento (cuando procede), fijaciones y tratamiento de juntas.", "que-es-pyl"),
    single("¿Cuál es la función principal de la placa en un tabique?", [
      "Soportar el peso del edificio", "Cerrar el sistema y formar la superficie vista", "Sustituir al aislamiento", "Fijar los canales al forjado"], 1,
      "La placa cierra el sistema y aporta la superficie que recibe el acabado; no es un elemento estructural del edificio.", "placa"),
    single("¿Qué perfil se fija a suelo y techo y aloja a los montantes?", ["Montante", "Canal", "Esquinero", "Cinta"], 1,
      "El canal es el perfil en U que se fija a suelo y techo; los montantes (en C) se insertan en él.", "perfileria"),
    { type: "match", prompt: "Relaciona cada pieza con su función.", payload: {
      left: [{ id: "l1", text: "Canal" }, { id: "l2", text: "Montante" }, { id: "l3", text: "Aislamiento" }, { id: "l4", text: "Tornillo" }],
      right: [{ id: "r1", text: "Une la placa al perfil" }, { id: "r2", text: "Perfil vertical que recibe la placa" }, { id: "r3", text: "Reduce la transmisión de ruido o calor" }, { id: "r4", text: "Perfil horizontal fijado a suelo y techo" }] },
      answer: { pairs: { l1: "r4", l2: "r2", l3: "r3", l4: "r1" } }, explanation: "Canal: horizontal en suelo/techo. Montante: vertical. Aislamiento: cámara. Tornillo: une placa y perfil.", topic: "componentes" },
    single("¿Qué sistema se coloca delante de un muro existente y lleva placa solo por una cara?", ["Tabique", "Techo continuo", "Trasdosado", "Foseado"], 2,
      "El trasdosado reviste un muro existente; el propio muro hace de segunda cara.", "familias"),
    { type: "identify", prompt: "En el esquema, el elemento resaltado en naranja es:", payload: { diagram: "seccion-tabique-highlight-montante", options: [
      { id: "a", text: "Una placa" }, { id: "b", text: "Un montante" }, { id: "c", text: "El aislamiento" }, { id: "d", text: "Un tornillo" }] },
      answer: { id: "b" }, explanation: "El perfil con forma de C vertical entre las dos placas es el montante.", topic: "perfileria" },
    { type: "order", prompt: "Ordena las piezas de un tabique desde el exterior de una cara hasta el exterior de la otra.", payload: { items: [
      { id: "s3", text: "Cámara con aislamiento y montantes" }, { id: "s1", text: "Tratamiento de juntas y acabado" }, { id: "s2", text: "Placa de la primera cara" }, { id: "s4", text: "Placa de la segunda cara" }, { id: "s5", text: "Tratamiento de juntas y acabado de la segunda cara" }] },
      answer: { order: ["s1", "s2", "s3", "s4", "s5"] }, explanation: "De fuera a dentro: acabado, placa, cámara con estructura y aislamiento, placa y acabado de la otra cara.", topic: "capas" },
    { type: "numeric", prompt: "Una pared de 5 m de longitud y 2,5 m de altura se reviste por una cara con una sola capa de placa. ¿Cuántos m² netos de placa hay que colocar (sin huecos ni desperdicio)?", payload: { unit: "m²" },
      answer: { value: 12.5, tolerance: 0.01 }, explanation: "Superficie = 5 × 2,5 = 12,5 m². En obra habría que añadir el desperdicio por cortes.", topic: "calculo" },
    { type: "case", prompt: "Caso práctico: un compañero propone sustituir la placa del sistema por otra «parecida» que le sobra, y separar más los montantes «porque total aguanta». ¿Qué debes hacer?", payload: { scenario: true, options: [
      { id: "a", text: "Aceptarlo: si aguanta a la vista, está bien." },
      { id: "b", text: "Montar el sistema tal y como indica su documentación técnica; si hay dudas, consultar al técnico responsable." },
      { id: "c", text: "Hacerlo, pero poner más tornillos." },
      { id: "d", text: "Mezclar componentes de distintos sistemas para ahorrar." }] },
      answer: { id: "b" }, explanation: "Las prestaciones solo se garantizan con los componentes y parámetros del sistema documentado. Cambiarlos invalida lo ensayado.", topic: "sistema-tecnico" },
  ],
  guion: `GUION DEL PROFESOR — Módulo 1, Lección 1: ¿Qué es el sistema PYL?  (duración objetivo 12-15 min)

[00:00] BIENVENIDA (45 s)
«Bienvenido a PLADUR 360. En esta primera lección vas a aprender qué es el sistema de placa de yeso laminado, que abreviaremos como PYL, y cuáles son las piezas que lo forman. No necesitas experiencia previa: empezamos desde cero.»

[00:45] OBJETIVOS (60 s)
«Al terminar sabrás explicar qué es PYL; reconocerás la placa, la perfilería, el aislamiento y las fijaciones; entenderás la función de cada pieza; diferenciarás un tabique, un trasdosado y un techo; y, lo más importante, sabrás por qué un sistema solo funciona si se monta tal y como indica su documentación técnica.»

[01:45] QUÉ ES PYL (2 min)
«PYL es una forma de construir en seco. En lugar de levantar una pared con ladrillos y mortero, se monta una estructura ligera de perfiles metálicos y se cubre con placas. Fíjate en que hablo de un sistema, no solo de una placa. Una placa sin estructura no se sostiene, y una estructura sin placas no cierra nada.»

[03:45] LA PLACA (2 min)
«La placa de yeso laminado tiene un núcleo de yeso y, en sus caras, láminas de cartón. Es la superficie que ves y tocas, y la que recibe la pintura. Existen distintos tipos, pensados para distintas necesidades, como zonas húmedas, protección frente al fuego o mejor comportamiento acústico. De ellos hablaremos en la lección 3.»

[05:45] LA PERFILERÍA (2 min)
«La perfilería está hecha de acero galvanizado. Tiene dos piezas fundamentales. El canal tiene forma de U y se fija al suelo y al techo. El montante tiene forma de C, se coloca en vertical y se inserta dentro del canal. Los montantes son los que reciben los tornillos de las placas.»

[07:45] AISLAMIENTO Y FIJACIONES (2 min)
«En la cámara, entre las dos placas, puede ir aislamiento, normalmente lana mineral. Su función es reducir el paso del ruido o del calor. Recuerda: no todos los sistemas lo llevan; depende de lo que indique el sistema elegido. Las placas se unen a los perfiles con tornillos autoperforantes, y las juntas se tratan con cinta y pasta para que la superficie quede continua.»

[09:45] TRES FAMILIAS (1,5 min)
«Con estas mismas piezas se construyen tres familias de sistemas. El tabique divide dos espacios y lleva placa en las dos caras. El trasdosado reviste un muro existente y lleva placa solo en la cara vista. Y el techo cierra por arriba, suspendido del forjado.»

[11:15] SEGUIR EL SISTEMA (2 min)
«Y llegamos a lo más importante. Las prestaciones de un sistema se miden en ensayos con unos componentes concretos montados de una manera concreta. Si cambias el tipo de placa, la separación entre montantes o la distancia entre tornillos, ya no estás montando el sistema ensayado. Por eso, en este curso nunca te daremos un valor numérico como si fuera universal: esos datos salen de la documentación del sistema que elijas.»

[13:15] RESUMEN Y SIGUIENTE PASO (1 min)
«Repasemos: PYL es un sistema de componentes; sus piezas son placa, perfilería, aislamiento, fijaciones y tratamiento de juntas; hay tres familias, y hay que montar el sistema documentado. Ahora abre la animación 3D, completa la actividad y haz el examen de diez preguntas. ¡Nos vemos en la lección 2!»`,
};
